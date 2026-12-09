'use strict';
/* 365 lock-in: lógica de la app.
   Lee los retos de la carpeta retos/, guía el recorrido del día,
   calcula puntos y racha, y guarda el progreso en el dispositivo. */

/* ========= Reglas ========= */
const CLAVE = '365lockin.v1';                 // nombre del almacén en el dispositivo
const MIN_RAZONAMIENTO = 20;                  // caracteres mínimos para ganar +5
const PUNTOS = { intento: 10, acierto: 10, razonamiento: 5, intentoAvanzada: 10, aciertoAvanzada: 10, comprobacion: 5 };

function multiplicador(racha) {
  if (racha >= 30) return 2;
  if (racha >= 14) return 1.5;
  if (racha >= 7) return 1.25;
  return 1;
}

/* ========= Estado ========= */
const MODO_PRUEBA = typeof location !== 'undefined' && new URLSearchParams(location.search).has('prueba');
let datos = cargarDatos();          // { historial: { 'AAAA-MM-DD': registro } }
const pruebaMem = {};               // en modo prueba nada se guarda
let indice = [];                    // [{ archivo, fecha }]
let reto = null;                    // reto abierto, ya interpretado
let fechaReto = null;
let fechaCargada = null;
let vista = { tipo: 'cargando' };
const ui = { pista: false, msg: { b: null, a: null } };

/* Otras partes de la app (p. ej. la nube) pueden escuchar cuándo se guarda. */
const alGuardar = [];

function cargarDatos() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && typeof d.historial === 'object' && d.historial) return d;
  } catch (e) { /* sin datos o sin localStorage */ }
  return { version: 1, historial: {} };
}

function guardarLocal() {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

function persistir() {
  if (MODO_PRUEBA) return;
  guardarLocal();
  alGuardar.forEach((f) => f());
}

function registroVacio() {
  return {
    paso: 'basica', intento: false, acierto: false, intentosB: 0,
    razonamiento: '', intentosA: 0, aciertoA: false, comprobacion: null,
    ultima: { b: '', a: '' },
  };
}

function registro() {
  const almacen = MODO_PRUEBA ? pruebaMem : datos.historial;
  if (!almacen[fechaReto]) almacen[fechaReto] = registroVacio();
  const r = almacen[fechaReto];
  for (const [k, v] of Object.entries(registroVacio())) if (r[k] === undefined) r[k] = v;
  return r;
}

/* ========= Utilidades ========= */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fechaISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function hoyISO() { return fechaISO(new Date()); }
function fechaLarga(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function fmt(n) { return Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 }); }
function sinAcentos(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

/* Lee números escritos a la española (1.234,5) o a la inglesa (1234.5). */
function parseNumero(s) {
  if (s == null) return null;
  let t = String(s).trim().replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(/%$/, '');
  if (!t) return null;
  const punto = t.includes('.'), coma = t.includes(',');
  if (punto && coma) {
    t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  } else if (coma) {
    t = /^-?\d{1,3}(,\d{3}){2,}$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  } else if (punto && /^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, '');
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t)) return null;
  return parseFloat(t);
}

/* ========= Markdown sencillo ========= */
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

function md(texto) {
  let html = '', parrafo = [], lista = null;
  const cerrarP = () => { if (parrafo.length) { html += `<p>${inline(parrafo.join(' '))}</p>`; parrafo = []; } };
  const cerrarL = () => { if (lista) { html += `</${lista}>`; lista = null; } };
  for (const linea of String(texto).split('\n')) {
    const t = linea.trim();
    let m;
    if (!t) { cerrarP(); cerrarL(); continue; }
    if ((m = t.match(/^#{1,6}\s+(.*)$/))) { cerrarP(); cerrarL(); html += `<h4>${inline(m[1])}</h4>`; continue; }
    if ((m = t.match(/^[-*]\s+(.*)$/)) || (m = t.match(/^\d+[.)]\s+(.*)$/))) {
      const tipo = /^\d/.test(t) ? 'ol' : 'ul';
      cerrarP();
      if (lista !== tipo) { cerrarL(); html += `<${tipo}>`; lista = tipo; }
      html += `<li>${inline(m[1])}</li>`;
      continue;
    }
    cerrarL();
    parrafo.push(t);
  }
  cerrarP(); cerrarL();
  return html;
}

/* ========= Interpretar un reto ========= */
const CAMPOS = ['titulo', 'tema', 'respuesta', 'unidad', 'tolerancia', 'explicacion'];

function parsearBloque(lineas) {
  const p = { texto: '', opciones: [], respuesta: null, unidad: '', tolerancia: 2, explicacion: '', campos: {} };
  const texto = [];
  for (const l of lineas) {
    let m = l.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/);
    if (m) { p.opciones.push({ texto: m[2].trim(), correcta: m[1].toLowerCase() === 'x' }); continue; }
    m = l.match(/^\s*([A-Za-zÁÉÍÓÚáéíóúÑñ]+)\s*:\s*(.*)$/);
    if (m && CAMPOS.includes(sinAcentos(m[1]))) { p.campos[sinAcentos(m[1])] = m[2].trim(); continue; }
    texto.push(l);
  }
  p.texto = texto.join('\n').trim();
  if (p.campos.respuesta !== undefined) p.respuesta = parseNumero(p.campos.respuesta);
  if (p.campos.unidad) p.unidad = p.campos.unidad;
  if (p.campos.tolerancia) p.tolerancia = parseNumero(p.campos.tolerancia) ?? 2;
  if (p.campos.explicacion) p.explicacion = p.campos.explicacion;
  p.tipo = p.opciones.length ? 'opciones' : p.respuesta !== null ? 'numerica' : 'abierta';
  return p;
}

function parsearReto(texto) {
  const secc = {};
  let n = null, tituloH1 = '';
  for (const linea of texto.replace(/\r\n?/g, '\n').split('\n')) {
    const m = linea.match(/^##\s+(\d)\s*[.):-]?\s*(.*)$/);
    if (m) { n = Number(m[1]); secc[n] = []; continue; }
    if (n === null) { const h = linea.match(/^#\s+(.*)$/); if (h) tituloH1 = h[1].trim(); continue; }
    secc[n].push(linea);
  }
  const faltan = [1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !secc[i]);
  if (faltan.length) throw new Error(`Faltan los apartados ${faltan.join(', ')}. Cada apartado empieza con una línea «## número. nombre».`);
  const cab = parsearBloque(secc[1]);
  const r = {
    titulo: cab.campos.titulo || tituloH1 || 'Reto del día',
    tema: cab.campos.tema || '',
    contexto: secc[2].join('\n'),
    basica: parsearBloque(secc[3]),
    avanzada: parsearBloque(secc[4]),
    pista: secc[5].join('\n'),
    solucion: secc[6].join('\n'),
    comprobacion: parsearBloque(secc[7]),
    concepto: secc[8].join('\n'),
  };
  if (r.basica.tipo === 'abierta') throw new Error('La pregunta básica necesita una línea «Respuesta: número» u opciones «- [ ]» / «- [x]».');
  if (r.comprobacion.tipo !== 'opciones') throw new Error('La pregunta de comprobación necesita opciones «- [ ]» y «- [x]».');
  for (const [nombre, p] of [['básica', r.basica], ['avanzada', r.avanzada], ['de comprobación', r.comprobacion]]) {
    if (p.tipo === 'opciones' && !p.opciones.some((o) => o.correcta)) throw new Error(`La pregunta ${nombre} no tiene ninguna opción marcada como correcta con «- [x]».`);
  }
  return r;
}

function esCorrecta(p, valor) {
  if (p.tipo === 'opciones') return p.opciones[Number(valor)]?.correcta === true;
  const x = parseNumero(valor);
  if (x === null) return false;
  return Math.abs(x - p.respuesta) <= Math.abs(p.respuesta) * p.tolerancia / 100 + 1e-9;
}

/* ========= Puntos y racha ========= */
function razonamientoValido(r) { return (r.razonamiento || '').trim().length >= MIN_RAZONAMIENTO; }

function puntosBase(r) {
  if (!r || !r.intento) return 0;
  return PUNTOS.intento
    + (r.acierto ? PUNTOS.acierto : 0)
    + (razonamientoValido(r) ? PUNTOS.razonamiento : 0)
    + (r.intentosA > 0 ? PUNTOS.intentoAvanzada : 0)
    + (r.aciertoA ? PUNTOS.aciertoAvanzada : 0)
    + (r.comprobacion !== null && r.comprobacion !== undefined ? PUNTOS.comprobacion : 0);
}

/* Recorre los días desde el primer reto hecho hasta hoy.
   Un día "hecho" es aquel en que intentaste la pregunta básica.
   Los días sin reto publicado no cuentan como fallo.
   Un hueco de 1 o 2 días se cubre con el comodín del mes (si queda);
   si no, la racha vuelve a 0. Los puntos ya ganados nunca se pierden. */
function calcularEstado(historial, fechasRetos, hoy) {
  const res = { total: 0, racha: 0, hechoHoy: false, comodines: new Set(), puntosDia: {}, multDia: {} };
  const hechos = Object.keys(historial).filter((f) => historial[f]?.intento && f <= hoy).sort();
  if (!hechos.length) return res;
  const dias = [...new Set([...fechasRetos, ...hechos])].filter((f) => f >= hechos[0] && f <= hoy).sort();
  let racha = 0, hueco = [];
  const cerrarHueco = () => {
    if (!hueco.length) return;
    const mes = hueco[0].slice(0, 7);
    if (hueco.length <= 2 && !res.comodines.has(mes)) res.comodines.add(mes);
    else racha = 0;
    hueco = [];
  };
  for (const d of dias) {
    const r = historial[d];
    if (r && r.intento) {
      cerrarHueco();
      racha++;
      const m = multiplicador(racha);
      res.multDia[d] = m;
      res.puntosDia[d] = puntosBase(r) * m;
      res.total += res.puntosDia[d];
    } else if (d !== hoy) {
      hueco.push(d);
    }
  }
  cerrarHueco();
  res.racha = racha;
  res.hechoHoy = !!historial[hoy]?.intento;
  return res;
}

function estadoActual() {
  return calcularEstado(datos.historial, indice.map((e) => e.fecha), hoyISO());
}

/* ========= Pintar la pantalla ========= */
const $ = (id) => document.getElementById(id);

function renderMarcadores() {
  const est = estadoActual();
  const multHoy = multiplicador(est.hechoHoy ? est.racha : est.racha + 1);
  const comodinLibre = !est.comodines.has(hoyISO().slice(0, 7));
  const siguiente = [7, 14, 30].find((n) => n > est.racha);
  $('marcadores').innerHTML = `
    <div class="marcador"><strong>${fmt(est.total)}</strong><span>puntos</span></div>
    <div class="marcador"><strong>${est.racha}</strong><span>racha</span></div>
    <div class="marcador"><strong>x${fmt(multHoy)}</strong><span>hoy</span></div>
    <div class="marcador"><strong>${comodinLibre ? '1' : '0'}</strong><span>comodín</span></div>`;
  $('marcadores').title = siguiente ? `Te faltan ${siguiente - est.racha} días de racha para x${fmt(multiplicador(siguiente))}` : 'Multiplicador máximo';
}

function multiplicadorDelReto(r) {
  if (MODO_PRUEBA) return 1;
  const est = estadoActual();
  return r.intento ? est.multDia[fechaReto] || 1 : multiplicador(est.racha + 1);
}

function htmlPuntosHoy(r) {
  const mult = multiplicadorDelReto(r);
  const items = [
    ['Intento', PUNTOS.intento, r.intento],
    ['Acierto', PUNTOS.acierto, r.acierto],
    ['Razonamiento', PUNTOS.razonamiento, razonamientoValido(r)],
    ['Intento avanzada', PUNTOS.intentoAvanzada, r.intentosA > 0],
    ['Acierto avanzada', PUNTOS.aciertoAvanzada, r.aciertoA],
    ['Comprobación', PUNTOS.comprobacion, r.comprobacion !== null],
  ];
  return `<div class="chips">${items.map(([n, p, ok]) => `<span class="chip ${ok ? 'hecho' : ''}">${ok ? '✓' : '○'} ${n} +${p}</span>`).join('')}</div>
    <p class="total-hoy">${MODO_PRUEBA ? 'En prueba' : 'Hoy'}: <strong>${fmt(puntosBase(r) * mult)}</strong> puntos${mult > 1 ? ` · x${fmt(mult)} por tu racha` : ''}</p>`;
}

function htmlMensaje(m) {
  return m ? `<p class="mensaje ${m.tipo}" role="status">${esc(m.texto)}</p>` : '';
}

function htmlRespuestaCorrecta(p) {
  if (p.tipo === 'numerica') return `${fmt(p.respuesta)} ${esc(p.unidad)}`;
  return inline(p.opciones.find((o) => o.correcta)?.texto || '');
}

function htmlPregunta(p, clave, r) {
  const activa = clave === 'b' ? r.paso === 'basica' : r.paso === 'avanzada';
  const acertada = clave === 'b' ? r.acierto : r.aciertoA;
  const intentos = clave === 'b' ? r.intentosB : r.intentosA;
  let h = `<div class="enunciado">${md(p.texto)}</div>`;

  if (!activa) {
    if (p.tipo === 'abierta') return h;
    h += acertada
      ? `<p class="mensaje ok">✓ Acertada en ${intentos} ${intentos === 1 ? 'intento' : 'intentos'}.</p>`
      : `<p class="mensaje mal">No acertada. Respuesta correcta: ${htmlRespuestaCorrecta(p)}</p>`;
    return h;
  }

  if (!acertada && p.tipo === 'numerica') {
    h += `<div class="fila-respuesta">
        <input id="resp-${clave}" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta" value="${esc(r.ultima[clave])}" aria-label="Tu respuesta">
        <span class="unidad">${esc(p.unidad)}</span>
      </div>
      <p class="nota">Usa coma para los decimales. Se acepta un margen de ±${fmt(p.tolerancia)} %.</p>`;
  } else if (!acertada && p.tipo === 'opciones') {
    h += `<div class="opciones">${p.opciones.map((o, i) => `
        <label class="opcion"><input type="radio" name="op-${clave}" value="${i}" ${String(r.ultima[clave]) === String(i) ? 'checked' : ''}><span>${inline(o.texto)}</span></label>`).join('')}
      </div>`;
  }
  if (!acertada && p.tipo !== 'abierta') h += `<button class="boton" data-accion="comprobar-${clave}">Comprobar</button>`;
  h += htmlMensaje(ui.msg[clave]);

  h += `<button class="boton-texto" data-accion="pista" aria-expanded="${ui.pista}">${ui.pista ? 'Ocultar pista' : '💡 Ver pista'}</button>`;
  if (ui.pista) h += `<div class="pista">${md(reto.pista)}</div>`;

  if (clave === 'b' && intentos > 0) {
    h += `<button class="boton ${acertada ? '' : 'secundario'}" data-accion="siguiente-b">${acertada ? 'Siguiente: pregunta avanzada →' : 'Pasar a la avanzada sin acertar'}</button>`;
  }
  if (clave === 'a' && (intentos > 0 || p.tipo === 'abierta')) {
    h += `<button class="boton ${acertada || p.tipo === 'abierta' ? '' : 'secundario'}" data-accion="ver-solucion">${acertada || p.tipo === 'abierta' ? 'Ver la solución →' : 'Ver la solución sin acertar'}</button>`;
  }
  return h;
}

function htmlRazonamiento(r) {
  const bloqueado = r.paso === 'solucion';
  const n = (r.razonamiento || '').trim().length;
  if (bloqueado) {
    return n ? `<div class="razonamiento-guardado">${esc(r.razonamiento)}</div>` : '<p class="nota">No escribiste razonamiento.</p>';
  }
  return `<label for="razonamiento" class="nota">Explica cómo lo has pensado. Con al menos ${MIN_RAZONAMIENTO} caracteres ganas +${PUNTOS.razonamiento}. Puedes escribirlo hasta que veas la solución.</label>
    <textarea id="razonamiento" rows="4" placeholder="Primero he calculado…">${esc(r.razonamiento)}</textarea>
    <p class="nota" id="contador">${contadorTexto(n)}</p>`;
}

function contadorTexto(n) {
  return n >= MIN_RAZONAMIENTO ? `✓ ${n} caracteres: +${PUNTOS.razonamiento} conseguidos` : `${n}/${MIN_RAZONAMIENTO} caracteres`;
}

function tarjeta(id, titulo, cuerpo, clase = '') {
  return `<section class="tarjeta ${clase}" id="${id}"><h2>${titulo}</h2>${cuerpo}</section>`;
}

function htmlReto() {
  const r = registro();
  let h = `<section class="tarjeta portada">
      <p class="fecha">${esc(fechaLarga(fechaReto))}</p>
      ${reto.tema ? `<span class="tema">${esc(reto.tema)}</span>` : ''}
      <h1>${inline(reto.titulo)}</h1>
      <div id="puntos-hoy">${htmlPuntosHoy(r)}</div>
    </section>`;
  h += tarjeta('tarjeta-contexto', 'Contexto', md(reto.contexto));
  h += tarjeta('tarjeta-basica', 'Pregunta básica', htmlPregunta(reto.basica, 'b', r), r.paso === 'basica' ? 'activa' : '');
  h += tarjeta('tarjeta-razonamiento', 'Tu razonamiento', htmlRazonamiento(r));
  if (r.paso === 'avanzada' || r.paso === 'solucion') {
    h += tarjeta('tarjeta-avanzada', 'Pregunta avanzada', htmlPregunta(reto.avanzada, 'a', r), r.paso === 'avanzada' ? 'activa' : '');
  }
  if (r.paso === 'solucion') {
    h += tarjeta('tarjeta-solucion', 'Solución explicada', md(reto.solucion));
    const c = reto.comprobacion;
    const resp = r.comprobacion;
    let cuerpo = `<div class="enunciado">${md(c.texto)}</div><div class="opciones">`;
    c.opciones.forEach((o, i) => {
      if (resp === null) {
        cuerpo += `<button class="opcion boton-opcion" data-accion="comprobacion" data-i="${i}">${inline(o.texto)}</button>`;
      } else {
        const clase = o.correcta ? 'correcta' : i === resp ? 'incorrecta' : 'apagada';
        cuerpo += `<div class="opcion ${clase}">${o.correcta ? '✓ ' : i === resp ? '✗ ' : ''}${inline(o.texto)}</div>`;
      }
    });
    cuerpo += '</div>';
    if (resp !== null) {
      cuerpo += c.opciones[resp]?.correcta
        ? `<p class="mensaje ok">¡Correcto! +${PUNTOS.comprobacion} puntos.</p>`
        : `<p class="mensaje mal">No era esa, pero sumas +${PUNTOS.comprobacion} por responder.</p>`;
      if (c.explicacion) cuerpo += `<p class="nota">${inline(c.explicacion)}</p>`;
    }
    h += tarjeta('tarjeta-comprobacion', 'Pregunta de comprobación', cuerpo, resp === null ? 'activa' : '');
    if (resp !== null) {
      h += tarjeta('tarjeta-concepto', 'Concepto y dónde ampliar', md(reto.concepto));
      h += `<section class="tarjeta final"><h2>¡Reto completado!</h2>
        <p>Hoy has sumado <strong>${fmt(puntosBase(r) * multiplicadorDelReto(r))}</strong> puntos.${MODO_PRUEBA ? ' (Modo prueba: no cuenta.)' : ' Vuelve mañana para mantener la racha.'}</p></section>`;
    }
  }
  return h;
}

function render(irA) {
  renderMarcadores();
  const c = $('contenido');
  if (vista.tipo === 'login') c.innerHTML = htmlLogin();
  else if (vista.tipo === 'cargando') c.innerHTML = '<p class="cargando">Cargando…</p>';
  else if (vista.tipo === 'error') c.innerHTML = tarjeta('error', 'No se ha podido abrir el reto', `<p>${esc(vista.mensaje)}</p>`, 'error');
  else if (vista.tipo === 'sin-reto') c.innerHTML = tarjeta('sin-reto', 'Hoy no hay reto', vista.html);
  else c.innerHTML = htmlReto();
  if (irA) $(irA)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function actualizarPuntos() {
  renderMarcadores();
  const p = $('puntos-hoy');
  if (p) p.innerHTML = htmlPuntosHoy(registro());
}

/* ========= Acciones ========= */
function comprobar(clave) {
  const r = registro();
  const p = clave === 'b' ? reto.basica : reto.avanzada;
  if (r.paso !== (clave === 'b' ? 'basica' : 'avanzada')) return;
  let valor;
  if (p.tipo === 'numerica') {
    valor = $('resp-' + clave)?.value ?? '';
    if (parseNumero(valor) === null) { ui.msg[clave] = { tipo: 'aviso', texto: 'Escribe un número, por ejemplo 1234,5.' }; render(); return; }
  } else {
    const sel = document.querySelector(`input[name="op-${clave}"]:checked`);
    if (!sel) { ui.msg[clave] = { tipo: 'aviso', texto: 'Elige una opción.' }; render(); return; }
    valor = sel.value;
  }
  r.ultima[clave] = valor;
  const ok = esCorrecta(p, valor);
  if (clave === 'b') { r.intento = true; r.intentosB++; if (ok) r.acierto = true; }
  else { r.intentosA++; if (ok) r.aciertoA = true; }
  const n = clave === 'b' ? r.intentosB : r.intentosA;
  ui.msg[clave] = ok
    ? { tipo: 'ok', texto: `¡Correcto! Lo has conseguido en ${n} ${n === 1 ? 'intento' : 'intentos'}.` }
    : { tipo: 'mal', texto: `No es correcto (intento ${n}). Puedes volver a intentarlo tantas veces como quieras.` };
  persistir();
  render();
}

const acciones = {
  'pista': () => { ui.pista = !ui.pista; render(); },
  'comprobar-b': () => comprobar('b'),
  'comprobar-a': () => comprobar('a'),
  'siguiente-b': () => {
    const r = registro();
    if (!r.acierto && !confirm('¿Pasar a la avanzada sin acertar? Ya no podrás volver a responder la básica.')) return;
    r.paso = 'avanzada'; ui.pista = false;
    persistir(); render('tarjeta-avanzada');
  },
  'ver-solucion': () => {
    const r = registro();
    if (reto.avanzada.tipo !== 'abierta' && !r.aciertoA && !confirm('¿Ver la solución sin acertar la avanzada? Tu razonamiento quedará cerrado.')) return;
    r.paso = 'solucion'; ui.pista = false;
    persistir(); render('tarjeta-solucion');
  },
  'comprobacion': (b) => {
    const r = registro();
    if (r.paso !== 'solucion' || r.comprobacion !== null) return;
    r.comprobacion = Number(b.dataset.i);
    persistir(); render('tarjeta-comprobacion');
  },
  'reiniciar-prueba': () => {
    delete pruebaMem[fechaReto];
    ui.pista = false; ui.msg = { b: null, a: null };
    render();
  },
};

/* ========= Carga de retos ========= */
async function cargarIndice() {
  const resp = await fetch('retos/indice.json');
  if (!resp.ok) throw new Error('No se encontró retos/indice.json.');
  const j = await resp.json();
  const lista = Array.isArray(j) ? j : j.retos || [];
  return lista
    .filter((a) => typeof a === 'string' && /^\d{4}-\d{2}-\d{2}.*\.md$/.test(a))
    .map((a) => ({ archivo: a, fecha: a.slice(0, 10) }))
    .sort((x, y) => x.fecha.localeCompare(y.fecha));
}

async function abrirReto(entrada) {
  vista = { tipo: 'cargando' }; render();
  try {
    const resp = await fetch('retos/' + encodeURIComponent(entrada.archivo));
    if (!resp.ok) throw new Error(`No se encontró el archivo retos/${entrada.archivo}.`);
    reto = parsearReto(await resp.text());
    fechaReto = entrada.fecha;
    ui.pista = false; ui.msg = { b: null, a: null };
    vista = { tipo: 'reto' };
  } catch (e) {
    vista = { tipo: 'error', mensaje: e instanceof TypeError ? 'Parece que no hay conexión y este reto aún no está guardado en el móvil. Ábrelo una vez con internet.' : e.message };
  }
  render();
}

function etiqueta(e) {
  return `${e.fecha} · ${e.archivo.replace(/\.md$/, '').slice(11).replace(/-/g, ' ')}`;
}

async function iniciarVista() {
  fechaCargada = hoyISO();
  if (MODO_PRUEBA) {
    const sel = $('selector-prueba');
    sel.innerHTML = indice.map((e, i) => `<option value="${i}">${esc(etiqueta(e))}</option>`).join('');
    if (!indice.length) { vista = { tipo: 'error', mensaje: 'No hay retos en retos/indice.json.' }; render(); return; }
    const i = Math.max(0, indice.findIndex((e) => e.fecha === fechaCargada));
    sel.value = String(i);
    await abrirReto(indice[i]);
    return;
  }
  const deHoy = indice.find((e) => e.fecha === fechaCargada);
  if (deHoy) { await abrirReto(deHoy); return; }
  const proximo = indice.find((e) => e.fecha > fechaCargada);
  vista = {
    tipo: 'sin-reto',
    html: proximo
      ? `<p>El próximo reto es el <strong>${esc(fechaLarga(proximo.fecha))}</strong>.</p><p class="nota">Un día sin reto publicado no rompe tu racha.</p>`
      : '<p>Todavía no hay más retos publicados.</p><p class="nota">Un día sin reto publicado no rompe tu racha.</p>',
  };
  render();
}

async function iniciar() {
  if (MODO_PRUEBA) {
    $('aviso-prueba').hidden = false;
    $('selector-prueba').addEventListener('change', (e) => abrirReto(indice[Number(e.target.value)]));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-accion]');
    if (b && acciones[b.dataset.accion]) { e.preventDefault(); acciones[b.dataset.accion](b); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id?.startsWith('resp-')) { e.preventDefault(); comprobar(e.target.id.slice(5)); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'razonamiento') return;
    const r = registro();
    r.razonamiento = e.target.value;
    $('contador').textContent = contadorTexto(r.razonamiento.trim().length);
    persistir();
    actualizarPuntos();
  });
  // Si la app se queda abierta y cambia el día, carga el reto nuevo.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !MODO_PRUEBA && vista.tipo !== 'login' && fechaCargada !== hoyISO()) iniciarVista();
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'form-login') return;
    e.preventDefault();
    accionCuenta('entrar');
  });
  if (nubeActiva()) alGuardar.push(Nube.programarSubida);
  await arrancar();
}

/* ========= Cuenta (solo si Supabase está configurado en config.js) ========= */
function nubeActiva() { return typeof Nube !== 'undefined' && Nube.activa(); }

function pintarCuenta() {
  const el = $('cuenta');
  if (!el) return;
  if (!nubeActiva()) { el.innerHTML = '<p>Tu progreso se guarda en este dispositivo.</p>'; return; }
  if (!Nube.haySesion()) { el.innerHTML = ''; return; }
  const est = Nube.estado();
  el.innerHTML = `<p>Sesión iniciada: <strong>${esc(Nube.correo())}</strong>${est.texto ? ` · <span class="estado-nube ${est.tipo}">${esc(est.texto)}</span>` : ''}</p>
    <button class="boton-texto" data-accion="salir">Cerrar sesión</button>`;
}

function htmlLogin() {
  return `<section class="tarjeta activa">
    <h2>Entra en tu cuenta</h2>
    <p>Tu progreso se guarda en este móvil y en la nube, así no se pierde si cambias de teléfono.</p>
    <form id="form-login" novalidate>
      <label class="campo">Correo electrónico
        <input type="email" id="login-email" autocomplete="username" inputmode="email" required></label>
      <label class="campo">Contraseña (mínimo 6 caracteres)
        <input type="password" id="login-pass" autocomplete="current-password" minlength="6" required></label>
      <button class="boton" type="submit">Entrar</button>
      <button class="boton secundario" type="button" data-accion="crear-cuenta">Crear cuenta nueva</button>
      <div id="login-msg"></div>
    </form>
  </section>`;
}

function mostrarLogin() {
  vista = { tipo: 'login' };
  render();
}

async function accionCuenta(modo) {
  const email = $('login-email').value.trim();
  const pass = $('login-pass').value;
  const msg = $('login-msg');
  const aviso = (tipo, texto) => { msg.innerHTML = htmlMensaje({ tipo, texto }); };
  if (!/^\S+@\S+\.\S+$/.test(email)) return aviso('aviso', 'Escribe un correo válido.');
  if (pass.length < 6) return aviso('aviso', 'La contraseña debe tener al menos 6 caracteres.');
  if (!navigator.onLine) return aviso('aviso', 'Necesitas conexión a internet para entrar.');
  document.querySelectorAll('#form-login button').forEach((b) => { b.disabled = true; });
  aviso('aviso', modo === 'entrar' ? 'Entrando…' : 'Creando la cuenta…');
  try {
    if (modo === 'entrar') await Nube.entrar(email, pass);
    else {
      const r = await Nube.crearCuenta(email, pass);
      if (!r.dentro) {
        aviso('ok', 'Cuenta creada. Te hemos enviado un correo: pulsa el enlace para confirmarla y después vuelve aquí y pulsa «Entrar».');
        document.querySelectorAll('#form-login button').forEach((b) => { b.disabled = false; });
        return;
      }
    }
    await arrancar();
  } catch (e) {
    aviso('mal', e instanceof TypeError ? 'No hay conexión con el servidor. Inténtalo de nuevo.' : e.message);
    document.querySelectorAll('#form-login button').forEach((b) => { b.disabled = false; });
  }
}

acciones['crear-cuenta'] = () => accionCuenta('crear');
acciones['salir'] = async () => {
  if (!confirm('¿Cerrar sesión? Tu progreso está guardado en la nube y volverá al entrar.')) return;
  await Nube.sincronizar();   // sube lo último antes de salir
  await Nube.salir();
  pintarCuenta();
  mostrarLogin();
};

/* Pide entrar (si hace falta), carga la lista de retos y muestra el de hoy. */
async function arrancar() {
  pintarCuenta();
  if (nubeActiva() && !Nube.haySesion()) { mostrarLogin(); return; }
  vista = { tipo: 'cargando' };
  render();
  if (nubeActiva()) Nube.sincronizar();
  try {
    indice = await cargarIndice();
  } catch (e) {
    vista = { tipo: 'error', mensaje: 'No se pudo cargar la lista de retos. Si estás sin conexión, abre la app una vez con internet.' };
    render();
    return;
  }
  await iniciarVista();
  // Descarga todos los retos para que funcionen sin conexión.
  indice.forEach((e) => fetch('retos/' + encodeURIComponent(e.archivo)).catch(() => {}));
}

if (typeof document !== 'undefined') {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  iniciar();
}
