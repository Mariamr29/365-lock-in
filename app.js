'use strict';
/* 365 lock-in: lógica de la app.
   Lee los retos de los dos itinerarios (Clima en retos/, Quant en quant/) y los retos puente (puente/),
   guía el recorrido del día,
   calcula puntos y racha, y guarda el progreso en el dispositivo. */

/* ========= Reglas ========= */
const CLAVE = '365lockin.v1';                 // nombre del almacén en el dispositivo
const MIN_RAZONAMIENTO = 20;                  // caracteres mínimos para ganar +5
const INICIO_ANO = '2026-12-09';            // primer día de tu año de retos (la franja empieza aquí)
const DIAS_ANO = 365;
const PUNTOS = { intento: 10, acierto: 10, razonamiento: 5, intentoAvanzada: 10, aciertoAvanzada: 10, comprobacion: 5 };

/* Los itinerarios. Cada uno tiene su carpeta con un indice.json y un archivo por día. */
const ITINERARIOS = {
  quant: { nombre: 'Quant', carpeta: 'quant' },
  clima: { nombre: 'Clima', carpeta: 'retos' },
  puente: { nombre: 'Reto puente', carpeta: 'puente' },
};
const ORDEN_IT = ['quant', 'clima', 'puente'];
/* El progreso de Clima se guarda con la fecha sola (como siempre); el de los demás, con «quant:fecha» o «puente:fecha». */
function claveDia(it, fecha) { return it === 'clima' ? fecha : `${it}:${fecha}`; }
function partirClave(k) {
  const i = k.indexOf(':');
  return i < 0 ? { it: 'clima', fecha: k } : { it: k.slice(0, i), fecha: k.slice(i + 1) };
}
function claveArchivo(e) { return ITINERARIOS[e.it].carpeta + '/' + e.archivo; }

function multiplicador(racha) {
  if (racha >= 30) return 2;
  if (racha >= 14) return 1.5;
  if (racha >= 7) return 1.25;
  return 1;
}

/* ========= Estado ========= */
const MODO_PRUEBA = typeof location !== 'undefined' && new URLSearchParams(location.search).has('prueba');
let datos = cargarDatos();          // { historial: { 'AAAA-MM-DD': registro } }
const pruebaMem = {};               // en modo prueba o repaso nada se guarda
let contexto = 'hoy';               // 'hoy' (el reto del día) o 'repaso' (un reto pasado abierto desde el Archivo)
let ruta = { seccion: 'hoy', arg: null };
const retosCache = {};              // carpeta/archivo -> reto ya leído (null si no se pudo leer)
function sinPuntos() { return MODO_PRUEBA || contexto === 'repaso'; }
function nombreSinPuntos() { return contexto === 'repaso' ? 'repaso' : 'modo prueba'; }
let indice = [];                    // [{ it, archivo, fecha }] de todos los itinerarios
let reto = null;                    // reto abierto, ya interpretado
let fechaReto = null;
let itReto = 'clima';               // itinerario del reto abierto
let abierto = null;                 // en Hoy: la tarjeta desplegada (itinerario) o null
let enTarjeta = false;              // true mientras se pinta un reto dentro de su tarjeta de Hoy
let fechaCargada = null;
let vista = { tipo: 'cargando' };
const ui = { pista: false, msg: { b: null, a: null, q: null, r: null }, celebrar: false, fcVuelta: false, rVuelta: false, rVisto: null };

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
  if (sinPuntos()) return;
  if (typeof sincronizarRepaso === 'function') sincronizarRepaso();   // lo fallado entra en el repaso
  guardarLocal();
  alGuardar.forEach((f) => f());
}

function registroVacio() {
  return {
    paso: 'basica', intento: false, acierto: false, intentosB: 0,
    razonamiento: '', intentosA: 0, aciertoA: false, comprobacion: null,
    ultima: { b: '', a: '' },
    // Formato nuevo: fase del recorrido, pregunta actual y estado de cada pregunta.
    fase: 'teoria', actual: 0, avanzado: null, q: [],
    fc: [],   // flashcards: 'si' (la sabía), 'no' o null
  };
}

function registro() {
  const almacen = sinPuntos() ? pruebaMem : datos.historial;
  const k = claveDia(itReto, fechaReto);
  if (!almacen[k]) almacen[k] = registroVacio();
  const r = almacen[k];
  for (const [c, v] of Object.entries(registroVacio())) if (r[c] === undefined) r[c] = v;
  if (reto?.formato === 2) {
    while (r.q.length < reto.preguntas.length) r.q.push({ n: 0, ok: false, fin: false, ultima: '' });
    if (reto.flashcards) while (r.fc.length < reto.flashcards.length) r.fc.push(null);
    pasarAlAvanzado(r);
  }
  return r;
}

/* Después del básico siempre se sigue con el avanzado. Los progresos guardados con la
   antigua elección («Nivel básico terminado» o «Terminar aquí» sin acabar el reto) se
   llevan a la primera pregunta avanzada sin perder lo ya hecho. */
function pasarAlAvanzado(r) {
  const nB = reto.nBasicas, total = reto.preguntas.length;
  if (total <= nB) return;
  const sinAcabar = r.comprobacion === null || r.comprobacion === undefined;
  if (r.fase === 'eleccion' || (r.avanzado === false && r.fase === 'comprobacion' && sinAcabar)) {
    const pendiente = r.q.findIndex((q, i) => i >= nB && !q.fin);
    r.avanzado = true;
    if (pendiente === -1) r.fase = 'comprobacion';
    else { r.fase = 'preguntas'; r.actual = pendiente; }
  }
}

/* Solo lectura: el progreso guardado de un itinerario en una fecha. */
function registroDe(it, fecha) { return datos.historial[claveDia(it, fecha)]; }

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

/* Un bloque de código (```python … ```): tal cual, con letra de ancho fijo y un botón para copiarlo. */
function htmlCodigo(lineas, lenguaje) {
  while (lineas.length && !lineas[lineas.length - 1].trim()) lineas.pop();
  return `<div class="codigo">
      <div class="codigo-barra"><span>${esc(lenguaje || 'Código')}</span><button type="button" class="copiar-codigo" data-accion="copiar-codigo">Copiar código</button></div>
      <pre tabindex="0"><code>${esc(lineas.join('\n'))}</code></pre>
    </div>`;
}

/* Una imagen sola en su línea: a todo el ancho, con el texto como pie. Al tocarla se amplía. */
function htmlImagen(alt, ruta) {
  const src = esc(ruta.trim());
  return `<figure class="figura">
      <button type="button" class="figura-boton" data-accion="ampliar-imagen" data-src="${src}" data-alt="${esc(alt)}" aria-label="Ampliar la imagen">
        <img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async">
      </button>
      ${alt ? `<figcaption>${inline(alt)}</figcaption>` : ''}
    </figure>`;
}

/* Vídeos de YouTube: solo la miniatura hasta que se toca; entonces se carga el reproductor. */
const RE_YOUTUBE = /\[([^\]]+)\]\((https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?[^)\s]*v=|youtu\.be\/)([\w-]{11})[^)\s]*)\)/;
function htmlVideo(t) {
  const m = t.match(RE_YOUTUBE);
  const id = m[3];
  const resto = t.replace(m[0], '').trim().replace(/^[-–:·,]\s*/, '');
  return `<div class="video">
      <button type="button" class="video-boton" data-accion="ver-video" data-id="${id}" aria-label="Reproducir: ${esc(m[1])}">
        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
        <span class="video-play" aria-hidden="true"></span>
      </button>
      <p class="video-texto">${inline(m[1])}${resto ? ' ' + inline(resto) : ''} <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Abrir en YouTube</a></p>
    </div>`;
}

/* Tablas: | a | b | con la segunda línea |---|---|. */
function celdas(fila) { return fila.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()); }
function htmlTabla(filas) {
  const [cab, , ...cuerpo] = filas.map(celdas);
  return `<div class="tabla" tabindex="0"><table>
      <thead><tr>${cab.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>
      <tbody>${cuerpo.map((f) => `<tr>${cab.map((_, i) => `<td>${inline(f[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

let mdCuenta = 0;   // para que los subtítulos tengan un id distinto en cada texto de la página
/* md(texto, { tema }) es la teoría: al final de cada apartado «### …» (o al final de todo, si no hay subtítulos)
   pone el botón «Pregunta a Claude» con ese apartado. */
function md(texto, teoria) {
  const lineas = String(texto).split('\n');
  const n = ++mdCuenta;
  let html = '', parrafo = [], lista = null, codigo = null, lenguaje = '', cita = null;
  const subtitulos = [];
  // El apartado que se está leyendo. Lo que va antes del primer «###» solo lleva botón si no hay ningún subtítulo.
  let apartado = teoria ? { titulo: teoria.titulo || 'Teoría', desde: 0, entrada: true } : null;
  const cerrarApartado = (hasta, alFinal) => {
    if (!apartado || (apartado.entrada && !alFinal)) return;
    html += htmlClaudeTeoria(teoria.tema, apartado.titulo, lineas.slice(apartado.desde, hasta).join('\n'));
  };
  const cerrarP = () => { if (parrafo.length) { html += `<p>${inline(parrafo.join(' '))}</p>`; parrafo = []; } };
  const cerrarL = () => { if (lista) { html += `</${lista}>`; lista = null; } };
  const cerrarC = () => { if (cita) { html += `<div class="recuadro">${md(cita.join('\n'))}</div>`; cita = null; } };
  const cerrar = () => { cerrarP(); cerrarL(); cerrarC(); };
  const esFila = (l) => /^\|.*\|$/.test((l ?? '').trim());
  for (let k = 0; k < lineas.length; k++) {
    const linea = lineas[k];
    const t = linea.trim();
    let m;
    if (codigo) {
      if (/^(```|~~~)\s*$/.test(t)) { html += htmlCodigo(codigo, lenguaje); codigo = null; }
      else codigo.push(linea.replace(/\r$/, ''));
      continue;
    }
    if ((m = t.match(/^(?:```|~~~)\s*([\w+#.-]*)/))) {
      cerrar();
      codigo = []; lenguaje = m[1] ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : '';
      continue;
    }
    if ((m = t.match(/^>\s?(.*)$/))) { cerrarP(); cerrarL(); (cita ||= []).push(m[1]); continue; }
    cerrarC();
    if (!t) { cerrarP(); cerrarL(); continue; }
    if (esFila(t) && /^\|?\s*:?-{2,}/.test((lineas[k + 1] ?? '').trim()) && esFila(lineas[k + 1])) {
      cerrarP(); cerrarL();
      const filas = [];
      while (k < lineas.length && esFila(lineas[k])) filas.push(lineas[k++]);
      k--;
      html += htmlTabla(filas);
      continue;
    }
    if ((m = t.match(/^!\[(.*?)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/))) { cerrarP(); cerrarL(); html += htmlImagen(m[1], m[2]); continue; }
    if ((m = t.match(/^###\s+(.*)$/))) {
      cerrarP(); cerrarL();
      cerrarApartado(k);
      if (teoria) apartado = { titulo: m[1].trim(), desde: k + 1 };
      const id = `st-${n}-${subtitulos.length}`;
      subtitulos.push({ id, texto: m[1] });
      html += `<h3 class="subtitulo-md" id="${id}">${inline(m[1])}</h3>`;
      continue;
    }
    if ((m = t.match(/^#{1,6}\s+(.*)$/))) { cerrarP(); cerrarL(); html += `<h4>${inline(m[1])}</h4>`; continue; }
    if ((m = t.match(/^[-*]\s+(.*)$/)) || (m = t.match(/^\d+[.)]\s+(.*)$/))) {
      cerrarP();
      if (RE_YOUTUBE.test(m[1])) { cerrarL(); html += htmlVideo(m[1]); continue; }
      const tipo = /^\d/.test(t) ? 'ol' : 'ul';
      if (lista !== tipo) { cerrarL(); html += `<${tipo}>`; lista = tipo; }
      html += `<li>${inline(m[1])}</li>`;
      continue;
    }
    cerrarL();
    if (RE_YOUTUBE.test(t)) { cerrarP(); html += htmlVideo(t); continue; }
    parrafo.push(t);
  }
  cerrar();
  if (codigo) html += htmlCodigo(codigo, lenguaje);   // bloque sin cerrar: se muestra igual
  cerrarApartado(lineas.length, true);
  if (subtitulos.length > 4) {
    const apartados = subtitulos.filter((s) => !/^parte\b/i.test(s.texto)).length;
    html = `<details class="indice-md"><summary>En esta teoría · ${apartados} apartados</summary><nav aria-label="En esta teoría"><ol>${subtitulos
      .map((s) => `<li${/^parte\b/i.test(s.texto) ? ' class="indice-parte"' : ''}><a href="#${s.id}" data-accion="ir-subtitulo" data-id="${s.id}">${inline(s.texto)}</a></li>`).join('')}</ol></nav></details>` + html;
  }
  return html;
}

/* ---- Imagen a pantalla completa, con zoom de dos dedos ---- */
function ampliarImagen(b) {
  cerrarVisor();
  const visor = document.createElement('div');
  visor.className = 'visor';
  visor.setAttribute('role', 'dialog');
  visor.setAttribute('aria-modal', 'true');
  visor.setAttribute('aria-label', 'Imagen ampliada');
  visor.innerHTML = `<button type="button" class="visor-cerrar" aria-label="Cerrar">×</button>
    <img src="${esc(b.dataset.src)}" alt="${esc(b.dataset.alt || '')}" draggable="false">`;
  document.body.appendChild(visor);
  document.body.classList.add('con-visor');
  const img = visor.querySelector('img');
  let escala = 1, x = 0, y = 0;
  const dedos = new Map();
  let inicio = null;
  const aplicar = () => { img.style.transform = `translate(${x}px, ${y}px) scale(${escala})`; };
  const distancia = () => { const [a, c] = [...dedos.values()]; return Math.hypot(a.x - c.x, a.y - c.y); };
  img.addEventListener('pointerdown', (e) => {
    img.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    inicio = { escala, x, y, d: dedos.size === 2 ? distancia() : 0, px: e.clientX, py: e.clientY };
  });
  img.addEventListener('pointermove', (e) => {
    if (!dedos.has(e.pointerId) || !inicio) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2 && inicio.d) escala = Math.min(5, Math.max(1, inicio.escala * distancia() / inicio.d));
    else if (dedos.size === 1 && escala > 1) { x = inicio.x + e.clientX - inicio.px; y = inicio.y + e.clientY - inicio.py; }
    if (escala === 1) { x = 0; y = 0; }
    aplicar();
  });
  const soltar = (e) => {
    dedos.delete(e.pointerId);
    const resto = [...dedos.values()][0];
    inicio = resto ? { escala, x, y, d: 0, px: resto.x, py: resto.y } : null;
  };
  img.addEventListener('pointerup', soltar);
  img.addEventListener('pointercancel', soltar);
  // Doble toque: ampliar o volver al tamaño normal.
  img.addEventListener('dblclick', () => { escala = escala > 1 ? 1 : 2.5; x = 0; y = 0; aplicar(); });
  img.addEventListener('wheel', (e) => { e.preventDefault(); escala = Math.min(5, Math.max(1, escala * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); if (escala === 1) { x = 0; y = 0; } aplicar(); }, { passive: false });
  visor.addEventListener('click', (e) => { if (e.target !== img) cerrarVisor(); });
  visor.querySelector('.visor-cerrar').focus();
}
function cerrarVisor() {
  document.querySelector('.visor')?.remove();
  document.body.classList.remove('con-visor');
}

function verVideo(b) {
  const id = b.dataset.id;
  if (!/^[\w-]{11}$/.test(id)) return;
  const marco = document.createElement('div');
  marco.className = 'video-marco';
  marco.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Vídeo de YouTube"
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  b.replaceWith(marco);
}

function irSubtitulo(a) {
  document.getElementById(a.dataset.id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

async function copiarCodigo(boton) {
  const texto = boton.closest('.codigo')?.querySelector('code')?.textContent ?? '';
  let ok = false;
  try { await navigator.clipboard.writeText(texto); ok = true; } catch (e) {
    // Navegadores sin portapapeles moderno: se copia con un cuadro de texto oculto.
    const area = document.createElement('textarea');
    area.value = texto; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area); area.select();
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    area.remove();
  }
  boton.textContent = ok ? 'Copiado' : 'No se pudo copiar';
  boton.classList.toggle('copiado', ok);
  clearTimeout(boton._t);
  boton._t = setTimeout(() => { boton.textContent = 'Copiar código'; boton.classList.remove('copiado'); }, 2000);
}

/* ========= Interpretar un reto ========= */
const CAMPOS = ['titulo', 'tema', 'tiempo', 'respuesta', 'unidad', 'tolerancia', 'explicacion', 'pista'];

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
  const secc = {}, nombres = {};
  let n = null, tituloH1 = '', enCodigo = false;
  for (const linea of texto.replace(/\r\n?/g, '\n').split('\n')) {
    if (/^\s*(```|~~~)/.test(linea)) enCodigo = !enCodigo;
    if (enCodigo || /^\s*(```|~~~)/.test(linea)) { if (n !== null) secc[n].push(linea); continue; }
    const m = linea.match(/^##\s+(\d)\s*[.):-]?\s*(.*)$/);
    if (m) { n = Number(m[1]); secc[n] = []; nombres[n] = m[2].trim(); continue; }
    if (n === null) { const h = linea.match(/^#\s+(.*)$/); if (h) tituloH1 = h[1].trim(); continue; }
    secc[n].push(linea);
  }
  // Formato nuevo: el apartado 3 tiene subapartados «### Pregunta N · Básica/Avanzada».
  if (secc[3]?.some((l) => /^###\s+/.test(l))) return parsearRetoNuevo(secc, tituloH1, nombres);
  const faltan = [1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !secc[i]);
  if (faltan.length) throw new Error(`Faltan los apartados ${faltan.join(', ')}. Cada apartado empieza con una línea «## número. nombre».`);
  const cab = parsearBloque(secc[1]);
  const r = {
    formato: 1,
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

/* Formato nuevo: 1 título, 2 teoría, 3 preguntas (### Pregunta N · Básica/Avanzada),
   4 comprobación (o flashcards, en Quant), 5 concepto clave, 6 fuentes. Primero van todas las básicas. */
function parsearFlashcards(lineas) {
  const tarjetas = [];
  for (const l of lineas) {
    const m = l.match(/^###\s+(.*)$/);
    if (m) { tarjetas.push({ frente: m[1].trim(), dorso: [] }); continue; }
    if (tarjetas.length) tarjetas[tarjetas.length - 1].dorso.push(l);
  }
  return tarjetas.map((t) => ({ frente: t.frente, dorso: t.dorso.join('\n').trim() })).filter((t) => t.frente && t.dorso);
}

function parsearRetoNuevo(secc, tituloH1, nombres = {}) {
  const faltan = [1, 2, 3, 4, 5, 6].filter((i) => !secc[i]);
  if (faltan.length) throw new Error(`Faltan los apartados ${faltan.join(', ')}. El formato nuevo tiene 6: título, teoría, preguntas, comprobación, concepto clave y fuentes.`);
  const cab = parsearBloque(secc[1]);
  const bloques = [];
  for (const l of secc[3]) {
    const m = l.match(/^###\s+(.*)$/);
    if (m) { bloques.push({ titulo: m[1].trim(), lineas: [] }); continue; }
    if (bloques.length) bloques[bloques.length - 1].lineas.push(l);
  }
  const preguntas = bloques.map((b) => {
    const iSol = b.lineas.findIndex((l) => /^\s*soluci[oó]n\s*:/i.test(l));
    const antes = iSol >= 0 ? b.lineas.slice(0, iSol) : b.lineas;
    const solucion = iSol >= 0
      ? [b.lineas[iSol].replace(/^\s*soluci[oó]n\s*:\s*/i, ''), ...b.lineas.slice(iSol + 1)].join('\n').trim()
      : '';
    const p = parsearBloque(antes);
    if (p.tipo === 'abierta') throw new Error(`«${b.titulo}» necesita una línea «Respuesta: número» u opciones «- [ ]» / «- [x]».`);
    if (p.tipo === 'opciones' && !p.opciones.some((o) => o.correcta)) throw new Error(`«${b.titulo}» no tiene ninguna opción marcada como correcta con «- [x]».`);
    return { ...p, titulo: b.titulo, nivel: /avanzad/.test(sinAcentos(b.titulo)) ? 'avanzada' : 'basica', pista: p.campos.pista || '', solucion };
  });
  const basicas = preguntas.filter((p) => p.nivel === 'basica');
  const avanzadas = preguntas.filter((p) => p.nivel === 'avanzada');
  if (!basicas.length) throw new Error('Hace falta al menos una pregunta «### Pregunta N · Básica».');
  let comprobacion = null, flashcards = null;
  if (/flashcard|tarjeta/.test(sinAcentos(nombres[4] || ''))) {
    flashcards = parsearFlashcards(secc[4]);
    if (!flashcards.length) throw new Error('El apartado de flashcards necesita al menos una tarjeta: una línea «### pregunta» y debajo la respuesta.');
  } else {
    comprobacion = parsearBloque(secc[4]);
    if (comprobacion.tipo !== 'opciones' || !comprobacion.opciones.some((o) => o.correcta)) {
      throw new Error('La pregunta de comprobación necesita opciones «- [ ]» y una correcta «- [x]».');
    }
  }
  return {
    formato: 2,
    titulo: cab.campos.titulo || tituloH1 || 'Reto del día',
    tema: cab.campos.tema || '',
    tiempo: cab.campos.tiempo || '',
    teoria: secc[2].join('\n'),
    preguntas: [...basicas, ...avanzadas],
    nBasicas: basicas.length,
    comprobacion,
    flashcards,
    concepto: secc[5].join('\n'),
    fuentes: secc[6].join('\n'),
  };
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
   Un día "hecho" es aquel en que terminaste el nivel básico de al menos un reto (Quant, Clima o puente).
   Los puntos del día son la suma de sus retos, por el multiplicador de la racha.
   Los días sin reto publicado no cuentan como fallo.
   Un hueco de 1 o 2 días se cubre con el comodín del mes (si queda);
   si no, la racha vuelve a 0. Los puntos ya ganados nunca se pierden. */
function calcularEstado(historial, fechasRetos, hoy) {
  const res = {
    total: 0, racha: 0, hechoHoy: false, diasHechos: 0, mejorRacha: 0, comodines: new Set(), cubiertos: new Set(), fallados: new Set(),
    puntosDia: {}, multDia: {}, puntosIt: { quant: 0, clima: 0, puente: 0, repaso: 0 }, puntosReg: {},
  };
  // El repaso suma +2 por elemento (máximo 10 al día), con el multiplicador si ese día hiciste un reto.
  // No mantiene la racha por sí solo.
  const repasoDia = {};
  for (const [k, s] of Object.entries(historial || {})) {
    if (!k.startsWith('repasodia:') || !s?.res) continue;
    const f = k.slice(10);
    if (f <= hoy) repasoDia[f] = Math.min(10, 2 * Object.keys(s.res).length);
  }
  const sumarRepaso = () => {
    for (const [f, base] of Object.entries(repasoDia)) {
      if (!base) continue;
      const p = base * (res.multDia[f] || 1);
      res.puntosIt.repaso += p;
      res.puntosDia[f] = (res.puntosDia[f] || 0) + p;
      res.total += p;
    }
  };
  const porDia = {};
  for (const [k, r] of Object.entries(historial || {})) {
    const { it, fecha } = partirClave(k);
    if (!r || !ITINERARIOS[it] || fecha > hoy) continue;
    (porDia[fecha] = porDia[fecha] || []).push({ k, it, r });
  }
  const hecho = (f) => (porDia[f] || []).some((x) => x.r.intento);
  const hechos = Object.keys(porDia).filter(hecho).sort();
  if (!hechos.length) { sumarRepaso(); return res; }
  const dias = [...new Set([...fechasRetos, ...hechos])].filter((f) => f >= hechos[0] && f <= hoy).sort();
  let racha = 0, hueco = [];
  const cerrarHueco = () => {
    if (!hueco.length) return;
    const mes = hueco[0].slice(0, 7);
    if (hueco.length <= 2 && !res.comodines.has(mes)) { res.comodines.add(mes); hueco.forEach((d) => res.cubiertos.add(d)); }
    else { racha = 0; hueco.forEach((d) => res.fallados.add(d)); }
    hueco = [];
  };
  for (const d of dias) {
    if (hecho(d)) {
      cerrarHueco();
      racha++;
      res.diasHechos++;
      res.mejorRacha = Math.max(res.mejorRacha, racha);
      const m = multiplicador(racha);
      res.multDia[d] = m;
      res.puntosDia[d] = 0;
      for (const x of porDia[d]) {
        const p = puntosBase(x.r) * m;
        res.puntosReg[x.k] = p;
        res.puntosIt[x.it] += p;
        res.puntosDia[d] += p;
      }
      res.total += res.puntosDia[d];
    } else if (d !== hoy) {
      hueco.push(d);
    }
  }
  cerrarHueco();
  res.racha = racha;
  res.hechoHoy = hecho(hoy);
  sumarRepaso();
  return res;
}

function estadoActual() {
  return calcularEstado(datos.historial, [...new Set(indice.map((e) => e.fecha))], hoyISO());
}

/* ========= Pintar la pantalla ========= */
const $ = (id) => document.getElementById(id);

function sumarDias(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return fechaISO(new Date(y, m - 1, d + n));
}
function diasEntre(a, b) {
  const utc = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((utc(b) - utc(a)) / 864e5);
}
function fechaCorta(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
}
function retoCompleto(r) { return !!r && r.comprobacion !== null && r.comprobacion !== undefined; }

/* La franja del año: una raya por día desde INICIO_ANO.
   Mitad de arriba, azul: Quant. Mitad de abajo, verde: Clima. El reto puente rellena la mitad que falte.
   Más clara: solo nivel básico. Ámbar: cubierto por el comodín. Baja y roja: fallado. Hoy lleva una marca debajo. */
function htmlFranja(est, grande = false) {
  const hoy = hoyISO();
  const idxHoy = diasEntre(INICIO_ANO, hoy);
  let barras = '';
  for (let i = 0; i < DIAS_ANO && i <= idxHoy; i++) {
    const f = sumarDias(INICIO_ANO, i);
    const recien = f === hoy && ui.celebrar ? ' recien' : '';
    const estadoDe = (r) => (r?.intento ? (retoCompleto(r) ? 'hecho' : 'hecho parcial') : null);
    const p = estadoDe(registroDe('puente', f));
    const arriba = estadoDe(registroDe('quant', f)) || p;
    const abajo = estadoDe(registroDe('clima', f)) || p;
    if (arriba || abajo) {
      if (arriba) barras += `<rect class="hq ${arriba}${recien}" x="${i}" y="0" width="1.02" height="11.6"/>`;
      if (abajo) barras += `<rect class="hc ${abajo}${recien}" x="${i}" y="12.4" width="1.02" height="11.6"/>`;
      continue;
    }
    let clase = null, y = 0, h = 24;
    if (est.cubiertos.has(f)) clase = 'comodin';
    else if (est.fallados.has(f)) { clase = 'fallo'; y = 18; h = 6; }
    if (!clase) continue;
    barras += `<rect class="${clase}" x="${i}" y="${y}" width="1.02" height="${h}"/>`;
  }
  const fin = sumarDias(INICIO_ANO, DIAS_ANO - 1);
  const dentro = idxHoy >= 0 && idxHoy < DIAS_ANO;
  const izquierda = idxHoy < 0 ? `Empieza el ${fechaCorta(INICIO_ANO)}` : dentro ? `Día ${idxHoy + 1} de ${DIAS_ANO}` : 'Año completado';
  const franja = `<div class="franja ${grande ? 'grande' : 'mini'}">
      <svg viewBox="0 0 ${DIAS_ANO} 24" preserveAspectRatio="none" role="img" aria-label="${esc(izquierda)}: ${est.diasHechos} ${est.diasHechos === 1 ? 'día' : 'días'} con reto hecho">
        <rect class="pista-ano" x="0" y="0" width="${DIAS_ANO}" height="24"/>${barras}
      </svg>
      ${dentro ? `<span class="marca-hoy" style="left:${((idxHoy + 0.5) / DIAS_ANO) * 100}%"></span>` : ''}
    </div>`;
  if (!grande) return franja;
  // Marcas de mes bajo la franja grande
  let meses = '';
  for (let i = 0; i < DIAS_ANO - 10; i++) {
    const f = sumarDias(INICIO_ANO, i);
    if (i > 0 && !f.endsWith('-01')) continue;
    const [y, m] = f.split('-').map(Number);
    const nombre = new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    meses += `<span style="left:${(i / DIAS_ANO) * 100}%">${esc(nombre)}</span>`;
  }
  return `${franja}<div class="meses" aria-hidden="true">${meses}</div>
    <div class="franja-pie"><span>${izquierda}</span><span>${fechaCorta(fin)}</span></div>`;
}

let totalMostrado = null;

function renderMarcadores() {
  const est = estadoActual();
  const rachaHoy = est.hechoHoy ? est.racha : est.racha + 1;
  const multHoy = multiplicador(rachaHoy);
  const siguiente = [7, 14, 30].find((n) => n > rachaHoy);
  const totalEl = $('total');
  if (totalMostrado !== null && est.total > totalMostrado && ui.celebrar) animarNumero(totalEl, totalMostrado, est.total);
  else totalEl.innerHTML = htmlTotal(est.total);
  totalMostrado = est.total;
  $('ano').innerHTML = ruta.seccion === 'progreso' ? '' : htmlFranja(est);
  $('ano').hidden = ruta.seccion === 'progreso';
  const idx = diasEntre(INICIO_ANO, hoyISO());
  const dia = idx < 0 ? `Empieza el ${fechaCorta(INICIO_ANO)}` : idx < DIAS_ANO ? `Día ${idx + 1} de ${DIAS_ANO}` : 'Año completado';
  $('marcadores').innerHTML = `
    <span>${dia}</span>
    <span><strong>${est.racha}</strong> ${est.racha === 1 ? 'día' : 'días'} de racha</span>
    <span><strong>x${fmt(multHoy)}</strong> hoy</span>`;
  $('marcadores').title = siguiente ? `Con ${siguiente - rachaHoy} días más de racha llegas a x${fmt(multiplicador(siguiente))}` : 'Tienes el multiplicador máximo';
}

function htmlTotal(n) { return `<strong>${fmt(n)}</strong> puntos`; }

function animarNumero(el, desde, hasta) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = htmlTotal(hasta); return; }
  const t0 = performance.now(), dur = 900;
  const paso = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    const v = desde + (hasta - desde) * (1 - Math.pow(1 - k, 3));
    el.innerHTML = htmlTotal(k < 1 ? Math.round(v) : hasta);
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

function multiplicadorDelReto(r) {
  if (sinPuntos()) return 1;
  const est = estadoActual();
  return est.multDia[fechaReto] || multiplicador(est.racha + 1);
}

function htmlPuntosHoy(r) {
  const mult = multiplicadorDelReto(r);
  let items;
  if (reto?.formato === 2) {
    const nB = reto.nBasicas, nA = reto.preguntas.length - nB;
    const hechasB = r.q.slice(0, nB).filter((q) => q.fin).length;
    const hechasA = r.q.slice(nB).filter((q) => q.fin).length;
    items = [
      [`Básicas: ${hechasB} de ${nB}`, PUNTOS.intento, r.intento],
      ['Básicas acertadas', PUNTOS.acierto, r.acierto],
      ['Razonamiento', PUNTOS.razonamiento, razonamientoValido(r)],
      ...(nA ? [[`Avanzadas: ${hechasA} de ${nA}`, PUNTOS.intentoAvanzada, r.intentosA > 0],
        ['Avanzadas acertadas', PUNTOS.aciertoAvanzada, r.aciertoA]] : []),
      [reto.flashcards ? 'Flashcards' : 'Comprobación', PUNTOS.comprobacion, retoCompleto(r)],
    ];
  } else {
    items = [
      ['Intentar la básica', PUNTOS.intento, r.intento],
      ['Acertar la básica', PUNTOS.acierto, r.acierto],
      ['Razonamiento', PUNTOS.razonamiento, razonamientoValido(r)],
      ['Intentar la avanzada', PUNTOS.intentoAvanzada, r.intentosA > 0],
      ['Acertar la avanzada', PUNTOS.aciertoAvanzada, r.aciertoA],
      ['Comprobación', PUNTOS.comprobacion, retoCompleto(r)],
    ];
  }
  const max = items.reduce((s, [, p]) => s + p, 0);
  const base = puntosBase(r);
  return `<div class="medidor" aria-hidden="true">${items.map(([, p, ok]) => `<span class="${ok ? 'si' : ''}" style="flex:${p}"></span>`).join('')}</div>
    <p class="puntos-linea"><span>${sinPuntos() ? (contexto === 'repaso' ? 'En repaso' : 'En prueba') : 'Hoy'}: <strong>${fmt(base)}</strong> de ${max} puntos</span>${mult > 1 ? `<span class="mult">${base > 0 ? `x${fmt(mult)} por racha: ${fmt(base * mult)}` : `x${fmt(mult)} por tu racha`}</span>` : ''}</p>
    <ul class="puntos-lista">${items.map(([n, p, ok]) => `<li class="${ok ? 'si' : ''}"><span>${n}</span><span>${ok ? '✓' : '+' + p}</span></li>`).join('')}</ul>`;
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
      ? `<p class="resultado ok">Acertada en ${intentos} ${intentos === 1 ? 'intento' : 'intentos'}.</p>`
      : `<p class="resultado mal">No acertada. Respuesta correcta: ${htmlRespuestaCorrecta(p)}</p>`;
    return h;
  }

  let zona = '';
  if (!acertada && p.tipo === 'numerica') {
    zona += `<div class="fila-respuesta">
        <input id="resp-${clave}" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta" value="${esc(r.ultima[clave])}" aria-label="Tu respuesta en ${esc(p.unidad)}">
        <span class="unidad">${esc(p.unidad)}</span>
      </div>
      <p class="nota">Decimales con coma. Margen aceptado: ±${fmt(p.tolerancia)} %.</p>`;
  } else if (!acertada && p.tipo === 'opciones') {
    zona += `<div class="opciones">${p.opciones.map((o, i) => `
        <label class="opcion"><input type="radio" name="op-${clave}" value="${i}" ${String(r.ultima[clave]) === String(i) ? 'checked' : ''}><span>${inline(o.texto)}</span></label>`).join('')}
      </div>`;
  }
  if (!acertada && p.tipo !== 'abierta') zona += `<button class="boton" data-accion="comprobar-${clave}">Comprobar</button>`;
  zona += htmlMensaje(ui.msg[clave]);
  if (zona) h += `<div class="respuesta">${zona}</div>`;

  h += `<button class="boton-texto" data-accion="pista" aria-expanded="${ui.pista}">${ui.pista ? 'Ocultar la pista' : 'Ver la pista'}</button>`;
  if (ui.pista) h += `<div class="pista">${md(reto.pista)}</div>`;
  h += botonClaude({ donde: clave });

  if (clave === 'b' && intentos > 0) {
    h += `<button class="boton ${acertada ? '' : 'secundario'}" data-accion="siguiente-b">${acertada ? 'Ir a la pregunta avanzada' : 'Pasar a la avanzada sin acertar'}</button>`;
  }
  if (clave === 'a' && (intentos > 0 || p.tipo === 'abierta')) {
    const lista = acertada || p.tipo === 'abierta';
    h += `<button class="boton ${lista ? '' : 'secundario'}" data-accion="ver-solucion">${lista ? 'Ver la solución' : 'Ver la solución sin acertar'}</button>`;
  }
  return h;
}

function htmlRazonamiento(r, bloqueado = r.paso === 'solucion', cuando = 'Se cierra al ver la solución.') {
  const n = (r.razonamiento || '').trim().length;
  if (bloqueado) {
    return `<div class="razonamiento"><h3>Tu razonamiento</h3>${n ? `<p class="razonamiento-guardado">${esc(r.razonamiento)}</p>` : '<p class="nota">No escribiste razonamiento.</p>'}</div>`;
  }
  return `<div class="razonamiento">
      <h3><label for="razonamiento">Tu razonamiento</label></h3>
      <p class="nota">Explica cómo lo has pensado. Con ${MIN_RAZONAMIENTO} caracteres o más sumas +${PUNTOS.razonamiento}. ${cuando}</p>
      <textarea id="razonamiento" rows="4" placeholder="Primero he calculado…">${esc(r.razonamiento)}</textarea>
      <p class="nota" id="contador">${contadorTexto(n)}</p>
    </div>`;
}

function contadorTexto(n) {
  return n >= MIN_RAZONAMIENTO ? `${n} caracteres: +${PUNTOS.razonamiento} conseguidos` : `${n} de ${MIN_RAZONAMIENTO} caracteres`;
}

/* Un panel sencillo para mensajes, errores y la pantalla de entrada. */
function tarjeta(id, titulo, cuerpo, clase = '') {
  return `<section class="panel ${clase}" id="${id}"><h2>${titulo}</h2>${cuerpo}</section>`;
}

/* Cada paso del reto: hecho, actual, abierto (visible pero no es el foco) o pendiente (bloqueado). */
function paso(id, titulo, estado, cuerpo) {
  return `<li class="paso ${estado}" id="${id}">
      <h2 class="paso-titulo">${titulo}</h2>
      ${cuerpo ? `<div class="paso-cuerpo">${cuerpo}</div>` : ''}
    </li>`;
}

function htmlReto() {
  if (reto.formato === 2) return htmlRetoNuevo();
  const r = registro();
  const fase = { basica: 0, avanzada: 1, solucion: 2 }[r.paso] ?? 0;
  const resp = r.comprobacion;
  const respondida = resp !== null && resp !== undefined;
  const pendiente = (texto) => `<p class="nota">${texto}</p>`;

  let h = `<header class="reto-cabecera">
      ${htmlTituloReto()}
      <div id="puntos-hoy" class="puntos-hoy">${htmlPuntosHoy(r)}</div>
    </header><ol class="pasos">`;

  h += paso('paso-contexto', 'Contexto', r.intento ? 'hecho' : 'abierto', md(reto.contexto));
  h += paso('paso-basica', 'Pregunta básica', fase === 0 ? 'actual' : 'hecho',
    htmlPregunta(reto.basica, 'b', r) + htmlRazonamiento(r));

  h += fase === 0
    ? paso('paso-avanzada', 'Pregunta avanzada', 'pendiente', pendiente('Se abre después de la pregunta básica.'))
    : paso('paso-avanzada', 'Pregunta avanzada', fase === 1 ? 'actual' : 'hecho', htmlPregunta(reto.avanzada, 'a', r));

  h += fase < 2
    ? paso('paso-solucion', 'Solución explicada', 'pendiente', pendiente('Se abre después de la pregunta avanzada.'))
    : paso('paso-solucion', 'Solución explicada', 'hecho', md(reto.solucion));

  if (fase < 2) {
    h += paso('paso-comprobacion', 'Pregunta de comprobación', 'pendiente', pendiente('Después de leer la solución.'));
  } else {
    const c = reto.comprobacion;
    let cuerpo = `<div class="enunciado">${md(c.texto)}</div><div class="opciones">`;
    c.opciones.forEach((o, i) => {
      if (!respondida) {
        cuerpo += `<button class="opcion boton-opcion" data-accion="comprobacion" data-i="${i}">${inline(o.texto)}</button>`;
      } else {
        const clase = o.correcta ? 'correcta' : i === resp ? 'incorrecta' : 'apagada';
        const marca = o.correcta ? '<span class="marca">✓</span>' : i === resp ? '<span class="marca">✗</span>' : '';
        cuerpo += `<div class="opcion ${clase}">${marca}<span>${inline(o.texto)}</span></div>`;
      }
    });
    cuerpo += '</div>';
    cuerpo += botonClaude({ donde: 'c' });
    if (respondida) {
      cuerpo += c.opciones[resp]?.correcta
        ? `<p class="resultado ok">Correcto. Sumas +${PUNTOS.comprobacion}.</p>`
        : `<p class="resultado mal">No era esa, pero sumas +${PUNTOS.comprobacion} por responder.</p>`;
      if (c.explicacion) cuerpo += `<p class="explicacion">${inline(c.explicacion)}</p>`;
    }
    h += paso('paso-comprobacion', 'Pregunta de comprobación', respondida ? 'hecho' : 'actual', cuerpo);
  }

  h += respondida
    ? paso('paso-concepto', 'Concepto y dónde ampliar', 'hecho', md(reto.concepto) + htmlAmpliar(reto, itReto))
    : paso('paso-concepto', 'Concepto y dónde ampliar', 'pendiente', pendiente('Al responder la comprobación.'));
  h += '</ol>';

  if (respondida) {
    const est = estadoActual();
    const dia = diasEntre(INICIO_ANO, fechaReto) + 1;
    const pts = fmt(puntosBase(r) * multiplicadorDelReto(r));
    h += `<section class="cierre" id="cierre">
        <h2>Reto completado</h2>
        ${sinPuntos()
          ? `<p>Has hecho ${pts} puntos. En ${nombreSinPuntos()} no cuentan.</p>`
          : `<p>Hoy sumas <strong>${pts} puntos</strong> y tu racha es de <strong>${est.racha} ${est.racha === 1 ? 'día' : 'días'}</strong>.</p>
             ${dia >= 1 && dia < DIAS_ANO ? `<p class="nota">Mañana, el día ${dia + 1} de ${DIAS_ANO}.</p>` : ''}`}
      </section>`;
  }
  return h;
}

/* El color de acento sigue al bloque que tienes delante: azul acero en Quant, verde pino en Clima. */
function acentoActual() {
  const s = ruta.seccion;
  if (s === 'hoy') return vista.tipo === 'hoy' ? abierto || 'clima' : itReto;
  if (s === 'repaso') return itReto;
  if (s === 'recursos') return itRecursos();
  if (s === 'progreso' || s === 'archivo') return prefIt;
  return 'clima';
}

function render(irA) {
  const login = vista.tipo === 'login';
  document.body.classList.toggle('sin-barra', login);
  const acento = login ? 'clima' : acentoActual();
  document.body.classList.toggle('acento-quant', acento === 'quant');
  document.body.classList.toggle('acento-puente', acento === 'puente');
  renderMarcadores();
  if (typeof pintarBarra === 'function') pintarBarra();
  if (MODO_PRUEBA) $('aviso-prueba').hidden = login || ruta.seccion !== 'hoy';
  const c = $('contenido');
  if (login) c.innerHTML = htmlLogin();
  else if (ruta.seccion !== 'hoy' && ruta.seccion !== 'repaso') c.innerHTML = htmlSeccion();
  else {
    const aviso = ruta.seccion === 'repaso' ? htmlAvisoRepaso() : '';
    if (vista.tipo === 'cargando') c.innerHTML = '<p class="cargando">Cargando…</p>';
    else if (vista.tipo === 'error') c.innerHTML = aviso + tarjeta('error', 'No se ha podido abrir el reto', `<p>${esc(vista.mensaje)}</p>`, 'error');
    else if (vista.tipo === 'sin-reto') c.innerHTML = tarjeta('sin-reto', 'Hoy no hay reto', vista.html);
    else if (vista.tipo === 'hoy') c.innerHTML = htmlHoy();
    else c.innerHTML = aviso + htmlReto();
  }
  if (ruta.seccion === 'perfil') pintarCuenta();
  ui.celebrar = false;
  if (irA) $(irA)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function actualizarPuntos() {
  renderMarcadores();
  const p = $('puntos-hoy');
  if (p) p.innerHTML = htmlPuntosHoy(registro());
}

/* ========= Acciones ========= */
function comprobar(clave) {
  if (clave === 'q') { comprobarNueva(); return; }
  if (clave === 'r') { comprobarRepaso(); return; }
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
    ? { tipo: 'ok', texto: `Correcto, en ${n} ${n === 1 ? 'intento' : 'intentos'}.` }
    : { tipo: 'mal', texto: `No es correcto (intento ${n}). Revisa el cálculo y vuelve a probar: no hay límite de intentos.` };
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
    persistir(); render('paso-avanzada');
  },
  'ver-solucion': () => {
    const r = registro();
    if (reto.avanzada.tipo !== 'abierta' && !r.aciertoA && !confirm('¿Ver la solución sin acertar la avanzada? Tu razonamiento quedará cerrado.')) return;
    r.paso = 'solucion'; ui.pista = false;
    persistir(); render('paso-solucion');
  },
  'comprobacion': (b) => {
    const r = registro();
    const abierta = reto.formato === 2 ? r.fase === 'comprobacion' : r.paso === 'solucion';
    if (!abierta || r.comprobacion !== null) return;
    r.comprobacion = Number(b.dataset.i);
    ui.celebrar = !sinPuntos();
    persistir(); render('paso-comprobacion');
  },
  'reiniciar-prueba': () => {
    delete pruebaMem[claveDia(itReto, fechaReto)];
    ui.pista = false; ui.msg = { b: null, a: null, q: null }; ui.fcVuelta = false;
    render();
  },
};

/* ========= Formato nuevo: teoría y varias preguntas ========= */

/* Marca los niveles como hechos. Una pregunta está "respondida" cuando se acierta
   o cuando te rindes después de intentarla. */
function actualizarNiveles(r) {
  const nB = reto.nBasicas;
  const B = r.q.slice(0, nB);
  const A = r.q.slice(nB, reto.preguntas.length);
  if (B.every((q) => q.fin)) r.intento = true;
  if (B.every((q) => q.ok)) r.acierto = true;
  if (A.length && A.every((q) => q.fin)) r.intentosA = Math.max(r.intentosA || 0, 1);
  if (A.length && A.every((q) => q.ok)) r.aciertoA = true;
}

function nombreFinal() { return reto.flashcards ? 'Flashcards' : 'Pregunta de comprobación'; }
function irAlFinal() { return reto.flashcards ? 'Ir a las flashcards' : 'Ir a la pregunta de comprobación'; }
function cuandoSeCierra() { return reto.flashcards ? 'Se cierra al pasar a las flashcards.' : 'Se cierra al pasar a la pregunta de comprobación.'; }

function etiquetaSiguiente(i) {
  const nB = reto.nBasicas, total = reto.preguntas.length;
  if (i === nB - 1) return total > nB ? 'Seguir con el nivel avanzado' : irAlFinal();
  if (i === total - 1) return irAlFinal();
  return 'Siguiente pregunta';
}

function htmlPreguntaNueva(p, q, i, r) {
  let h = `<div class="enunciado">${md(p.texto)}</div>`;
  if (!q.fin) {
    let zona = '';
    if (p.tipo === 'numerica') {
      zona += `<div class="fila-respuesta">
          <input id="resp-q" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta" value="${esc(q.ultima)}" aria-label="Tu respuesta en ${esc(p.unidad)}">
          <span class="unidad">${esc(p.unidad)}</span>
        </div>
        <p class="nota">Decimales con coma. Margen aceptado: ±${fmt(p.tolerancia)} %.</p>`;
    } else {
      zona += `<div class="opciones">${p.opciones.map((o, k) => `
          <label class="opcion"><input type="radio" name="op-q" value="${k}" ${String(q.ultima) === String(k) ? 'checked' : ''}><span>${inline(o.texto)}</span></label>`).join('')}
        </div>`;
    }
    zona += `<button class="boton" data-accion="comprobar-q">Comprobar</button>${htmlMensaje(ui.msg.q)}`;
    h += `<div class="respuesta">${zona}</div>`;
    if (p.pista) {
      h += `<button class="boton-texto" data-accion="pista" aria-expanded="${ui.pista}">${ui.pista ? 'Ocultar la pista' : 'Ver la pista'}</button>`;
      if (ui.pista) h += `<div class="pista">${md(p.pista)}</div>`;
    }
    if (q.n > 0) h += `<button class="boton secundario" data-accion="rendirse">Rendirme y ver la solución</button>`;
    h += botonClaude({ donde: 'q', i });
  } else {
    h += q.ok
      ? `<p class="resultado ok">Correcta, en ${q.n} ${q.n === 1 ? 'intento' : 'intentos'}.</p>`
      : `<p class="resultado mal">No acertada. Respuesta correcta: ${htmlRespuestaCorrecta(p)}</p>`;
    h += `<div class="solucion"><h3>Solución paso a paso</h3>${md(p.solucion || 'Este reto no trae la solución escrita.')}</div>`;
    h += botonClaude({ donde: 'q', i });
    h += `<button class="boton" data-accion="siguiente">${etiquetaSiguiente(i)}</button>`;
  }
  return h + htmlRazonamiento(r, false, cuandoSeCierra());
}

function htmlPreguntaHecha(p, q, i) {
  const resultado = q.ok
    ? `<p class="resultado ok">Correcta, en ${q.n} ${q.n === 1 ? 'intento' : 'intentos'}.</p>`
    : `<p class="resultado mal">No acertada. Respuesta correcta: ${htmlRespuestaCorrecta(p)}</p>`;
  return `${resultado}<details class="repaso"><summary>Ver el enunciado y la solución</summary>
      <div class="enunciado">${md(p.texto)}</div>
      <div class="solucion"><h3>Solución paso a paso</h3>${md(p.solucion || 'Este reto no trae la solución escrita.')}</div>
    </details>${botonClaude({ donde: 'q', i })}`;
}

function htmlComprobacion(r) {
  const c = reto.comprobacion;
  const resp = r.comprobacion;
  const respondida = resp !== null && resp !== undefined;
  let h = `<div class="enunciado">${md(c.texto)}</div><div class="opciones">`;
  c.opciones.forEach((o, i) => {
    if (!respondida) {
      h += `<button class="opcion boton-opcion" data-accion="comprobacion" data-i="${i}">${inline(o.texto)}</button>`;
    } else {
      const clase = o.correcta ? 'correcta' : i === resp ? 'incorrecta' : 'apagada';
      const marca = o.correcta ? '<span class="marca">✓</span>' : i === resp ? '<span class="marca">✗</span>' : '';
      h += `<div class="opcion ${clase}">${marca}<span>${inline(o.texto)}</span></div>`;
    }
  });
  h += '</div>';
  if (respondida) {
    h += c.opciones[resp]?.correcta
      ? `<p class="resultado ok">Correcto. Sumas +${PUNTOS.comprobacion}.</p>`
      : `<p class="resultado mal">No era esa, pero sumas +${PUNTOS.comprobacion} por responder.</p>`;
    if (c.explicacion) h += `<p class="explicacion">${inline(c.explicacion)}</p>`;
  }
  return h + botonClaude({ donde: 'c' });
}

/* Flashcards: una tarjeta cada vez. Piensas la respuesta, le das la vuelta y dices si la sabías. */
function htmlFlashcards(r) {
  const F = reto.flashcards;
  const i = r.fc.findIndex((x) => !x);
  if (i < 0) {
    const si = r.fc.filter((x) => x === 'si').length;
    return `<p class="resultado ok">Sabías ${si} de ${F.length}. Sumas +${PUNTOS.comprobacion}.</p>
      ${si < F.length ? '<p class="nota">Las que no sabías quedan en el Archivo como «Para repasar».</p>' : ''}
      <details class="repaso"><summary>Ver todas las tarjetas</summary>
        <ul class="lista-fc">${F.map((c, k) => `<li class="${r.fc[k] === 'si' ? 'sabia' : 'no-sabia'}">
            <p class="fc-frente">${inline(c.frente)}</p><div class="fc-dorso">${md(c.dorso)}</div>
            <p class="fc-marca">${r.fc[k] === 'si' ? 'La sabías' : 'No la sabías'}</p>${botonClaude({ donde: 'f', i: k })}</li>`).join('')}</ul>
      </details>`;
  }
  const c = F[i];
  return `<p class="fc-contador">Tarjeta ${i + 1} de ${F.length}</p>
    <div class="flashcard ${ui.fcVuelta ? 'vuelta' : ''}">
      <p class="fc-frente">${inline(c.frente)}</p>
      ${ui.fcVuelta ? `<div class="fc-dorso">${md(c.dorso)}</div>` : ''}
    </div>
    ${ui.fcVuelta
      ? `<div class="fc-botones">
          <button class="boton" data-accion="fc-si">La sabía</button>
          <button class="boton secundario" data-accion="fc-no">No la sabía</button>
        </div>`
      : '<button class="boton" data-accion="voltear">Ver la respuesta</button><p class="nota">Piensa la respuesta antes de darle la vuelta.</p>'}
    ${ui.fcVuelta ? botonClaude({ donde: 'f', i }) : ''}`;
}

function marcarFlashcard(valor) {
  const r = registro();
  if (!reto.flashcards || r.fase !== 'comprobacion' || !ui.fcVuelta) return;
  const i = r.fc.findIndex((x) => !x);
  if (i < 0) return;
  r.fc[i] = valor;
  ui.fcVuelta = false;
  if (r.fc.every(Boolean)) {
    r.comprobacion = r.fc.filter((x) => x === 'no').length;   // queda respondido: suma los +5
    ui.celebrar = !sinPuntos();
  }
  persistir();
  render('paso-comprobacion');
}

/* ========= Pregunta a Claude =========
   Una sola función, abrirEnClaude, abre claude.ai con el mensaje ya escrito. La usan la teoría (cada apartado),
   las preguntas y las flashcards. Si la dirección pasa de 7.500 caracteres, recorta el texto del contexto por el final. */
const MAX_URL_CLAUDE = 7500;

function abrirEnClaude({ antes = '', contexto = '', despues = '' }) {
  const url = (t) => 'https://claude.ai/new?q=' + encodeURIComponent(antes + t + despues);
  let texto = contexto;
  if (url(texto).length > MAX_URL_CLAUDE) {
    const letras = Array.from(contexto);   // por letras, para no partir un símbolo en dos
    let lo = 0, hi = letras.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (url(letras.slice(0, mid).join('').trimEnd() + ' (…)').length <= MAX_URL_CLAUDE) lo = mid; else hi = mid - 1;
    }
    texto = letras.slice(0, lo).join('').trimEnd() + ' (…)';
  }
  window.open(url(texto), '_blank', 'noopener');
}

/* ---- Teoría: un botón al final de cada apartado, que despliega «¿Qué no entiendes?» ---- */
const apartadosClaude = new Map();   // id -> { tema, titulo, texto }
let cuentaClaude = 0;

function htmlClaudeTeoria(tema, titulo, texto) {
  if (!texto.trim()) return '';
  const id = `ct-${++cuentaClaude}`;
  apartadosClaude.set(id, { tema, titulo, texto: texto.trim() });
  if (apartadosClaude.size > 400) apartadosClaude.delete(apartadosClaude.keys().next().value);
  return `<div class="claude-teoria">
      <button type="button" class="preguntar-claude" data-accion="claude-teoria" aria-expanded="false" aria-controls="${id}">${ICONO_CLAUDE}Pregunta a Claude</button>
      <div class="claude-panel" id="${id}" hidden>
        <label for="${id}-duda">¿Qué no entiendes?</label>
        <textarea id="${id}-duda" rows="3" placeholder="Puedes dejarlo vacío"></textarea>
        <button type="button" class="boton-claude" data-accion="abrir-claude-teoria" data-id="${id}">Abrir en Claude</button>
      </div>
    </div>`;
}

/* El apartado tal cual, en Markdown, pero cada imagen pasa a «(Gráfico: pie de foto)» y cada vídeo a su texto. */
function textoApartadoClaude(texto) {
  return texto
    .replace(/!\[(.*?)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, alt) => `(Gráfico: ${alt.trim()})`)
    .replace(new RegExp(RE_YOUTUBE.source, 'g'), '$1');
}

acciones['claude-teoria'] = (b) => {
  const panel = document.getElementById(b.getAttribute('aria-controls'));
  if (!panel) return;
  panel.hidden = !panel.hidden;
  b.setAttribute('aria-expanded', String(!panel.hidden));
  if (!panel.hidden) panel.querySelector('textarea')?.focus({ preventScroll: true });
};

acciones['abrir-claude-teoria'] = (b) => {
  const a = apartadosClaude.get(b.dataset.id);
  if (!a) return;
  const duda = (document.getElementById(b.dataset.id + '-duda')?.value || '').trim()
    || 'No lo he entendido bien. Explícamelo de otra forma.';
  abrirEnClaude({
    antes: `Estoy estudiando con mi app de retos. Tema: ${a.tema || 'sin tema'}. Este es el apartado "${a.titulo}" de la teoría:\n\n`,
    contexto: textoApartadoClaude(a.texto),
    despues: `\n\nMi duda: ${duda}\n\nExplícamelo en español, paso a paso, con un ejemplo numérico sencillo, sin perder el nivel de máster en finanzas cuantitativas. Si hay símbolos, dime qué significa cada uno. Termina con una pregunta corta para comprobar que lo he entendido.`,
  });
};

/* ---- Preguntas y flashcards ---- */
const ICONO_CLAUDE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/></svg>';

function botonClaude(datosBoton) {
  const attrs = Object.entries(datosBoton).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
  return `<button type="button" class="preguntar-claude" data-accion="preguntar-claude" ${attrs}>${ICONO_CLAUDE}Pregunta a Claude</button>`;
}

function textoRespuesta(p, valor) {
  if (valor === null || valor === undefined || String(valor).trim() === '') return '';
  if (p.tipo === 'opciones') return p.opciones[Number(valor)]?.texto || '';
  return `${String(valor).trim()}${p.unidad ? ' ' + p.unidad : ''}`;
}

function mensajeClaude(rt, it, partes) {
  const tema = [ITINERARIOS[it]?.nombre, rt.tema ? temaLimpio(rt.tema) : ''].filter(Boolean).join(': ');
  return {
    antes: `Reto: ${rt.titulo}\nTema: ${tema}\n\n`,
    contexto: partes.join('\n'),
    despues: '\n\nTengo una duda: ',
  };
}

function partesPregunta(p, titulo, valor, ok, conSolucion) {
  const out = [`${titulo}:`, p.texto.trim()];
  if (p.tipo === 'opciones') out.push('', 'Opciones:', ...p.opciones.map((o) => `- ${o.texto}`));
  const r = textoRespuesta(p, valor);
  if (r) out.push('', `Mi respuesta: ${r}${ok === true ? ' (correcta)' : ok === false ? ' (no era correcta)' : ''}`);
  const sol = p.solucion || p.explicacion;
  if (conSolucion && sol) out.push('', 'Solución paso a paso:', sol.trim());   // solo cuando ya se ve en pantalla
  return out;
}

function partesFlashcard(c, vista, marca) {
  const out = ['Flashcard:', c.frente];
  if (vista) out.push('', `Respuesta de la tarjeta: ${c.dorso}`);
  if (marca) out.push('', `Mi respuesta: ${marca === 'si' ? 'la sabía' : 'no la sabía'}`);
  return out;
}

function valorMarcado(nombre) { return document.querySelector(`input[name="${nombre}"]:checked`)?.value; }

function abrirClaude(b) {
  const d = b.dataset;
  let rt = reto, it = itReto, partes = null;
  if (d.donde === 'rep') {
    const e = datos.historial[d.id];
    if (!e) return;
    rt = retoDe(e.it, e.fecha); it = e.it;
    if (!rt) return;
    if (e.tipo === 'f') partes = partesFlashcard(rt.flashcards[e.i], ui.rVuelta || !!d.hecha, d.hecha ? (ui.rVisto?.ok ? 'si' : 'no') : null);
    else {
      const p = e.tipo === 'c' ? rt.comprobacion : rt.preguntas[e.i];
      const visto = ui.rVisto?.id === d.id ? ui.rVisto : null;
      const valor = visto ? visto.valor : p.tipo === 'numerica' ? $('resp-r')?.value : valorMarcado('op-r');
      partes = partesPregunta(p, e.tipo === 'c' ? 'Pregunta de comprobación' : p.titulo, valor, visto ? visto.ok : undefined, !!visto);
    }
  } else {
    if (!rt) return;
    const r = registro();
    const i = Number(d.i);
    if (d.donde === 'q') {
      const p = rt.preguntas[i], q = r.q[i];
      const valor = !q.fin && r.actual === i ? (p.tipo === 'numerica' ? $('resp-q')?.value : valorMarcado('op-q')) || q.ultima : q.ultima;
      partes = partesPregunta(p, p.titulo, valor, q.fin ? q.ok : undefined, q.fin);
    } else if (d.donde === 'b' || d.donde === 'a') {
      const p = d.donde === 'b' ? rt.basica : rt.avanzada;
      const hecha = d.donde === 'b' ? r.acierto : r.aciertoA;
      const valor = (p.tipo === 'numerica' ? $('resp-' + d.donde)?.value : valorMarcado('op-' + d.donde)) || r.ultima?.[d.donde];
      partes = partesPregunta(p, d.donde === 'b' ? 'Pregunta básica' : 'Pregunta avanzada', valor, hecha ? true : undefined);
    } else if (d.donde === 'c') {
      const resp = r.comprobacion;
      partes = partesPregunta(rt.comprobacion, 'Pregunta de comprobación', resp, resp === null || resp === undefined ? undefined : rt.comprobacion.opciones[resp]?.correcta === true);
    } else if (d.donde === 'f') {
      partes = partesFlashcard(rt.flashcards[i], ui.fcVuelta || !!r.fc[i], r.fc[i]);
    }
  }
  if (!partes) return;
  abrirEnClaude(mensajeClaude(rt, it, partes));
}
acciones['preguntar-claude'] = (b) => abrirClaude(b);

function htmlTituloReto() {
  if (enTarjeta) return '';
  return `<p class="fecha">${esc(fechaLarga(fechaReto))}</p>
      <h1>${inline(reto.titulo)}</h1>
      ${reto.tema ? `<p class="tema">${esc(reto.tema)}</p>` : ''}`;
}

function htmlCierre(r) {
  const est = estadoActual();
  const dia = diasEntre(INICIO_ANO, fechaReto) + 1;
  const pts = fmt(puntosBase(r) * multiplicadorDelReto(r));
  return `<section class="cierre" id="cierre">
      <h2>Reto completado</h2>
      ${sinPuntos()
        ? `<p>Has hecho ${pts} puntos. En ${nombreSinPuntos()} no cuentan.</p>`
        : `<p>Hoy sumas <strong>${pts} puntos</strong> y tu racha es de <strong>${est.racha} ${est.racha === 1 ? 'día' : 'días'}</strong>.</p>
           ${dia >= 1 && dia < DIAS_ANO ? `<p class="nota">Mañana, el día ${dia + 1} de ${DIAS_ANO}.</p>` : ''}`}
    </section>`;
}

function htmlRetoNuevo() {
  const r = registro();
  const P = reto.preguntas, nB = reto.nBasicas;
  const respondida = retoCompleto(r);
  const nota = (t) => `<p class="nota">${t}</p>`;

  let h = `<header class="reto-cabecera">
      ${htmlTituloReto()}
      ${reto.tiempo ? `<p class="tiempo">Tiempo: ${esc(reto.tiempo)}</p>` : ''}
      <div id="puntos-hoy" class="puntos-hoy">${htmlPuntosHoy(r)}</div>
    </header><ol class="pasos">`;

  h += r.fase === 'teoria'
    ? paso('paso-teoria', 'Teoría', 'actual', `${md(reto.teoria, { tema: reto.tema, titulo: reto.titulo })}<button class="boton" data-accion="empezar">Empezar las preguntas</button>`)
    : paso('paso-teoria', 'Teoría', 'hecho', `<details class="repaso"><summary>Volver a leer la teoría</summary>${md(reto.teoria, { tema: reto.tema, titulo: reto.titulo })}</details>`);

  P.forEach((p, i) => {
    const q = r.q[i];
    const id = `paso-p${i}`;
    if (r.fase === 'preguntas' && r.actual === i) h += paso(id, esc(p.titulo), 'actual', htmlPreguntaNueva(p, q, i, r));
    else if (q.fin) h += paso(id, esc(p.titulo), 'hecho', htmlPreguntaHecha(p, q, i));
    else if (p.nivel === 'avanzada' && r.avanzado === false) h += paso(id, esc(p.titulo), 'pendiente', nota('No la hiciste: terminaste en el nivel básico.'));
    else h += paso(id, esc(p.titulo), 'pendiente', nota(p.nivel === 'avanzada' && i === nB ? 'Nivel avanzado: se abre al terminar las básicas.' : 'Se abre al terminar la anterior.'));
  });

  h += r.fase === 'comprobacion'
    ? paso('paso-comprobacion', nombreFinal(), respondida ? 'hecho' : 'actual', (reto.flashcards ? htmlFlashcards(r) : htmlComprobacion(r)) + htmlRazonamiento(r, true))
    : paso('paso-comprobacion', nombreFinal(), 'pendiente', nota('Después de las preguntas.'));

  h += respondida
    ? paso('paso-concepto', 'Concepto clave y fuentes', 'hecho', `${md(reto.concepto)}<h3 class="subtitulo">Fuentes</h3><div class="fuentes">${md(reto.fuentes)}</div>${htmlAmpliar(reto, itReto)}`)
    : paso('paso-concepto', 'Concepto clave y fuentes', 'pendiente', nota(reto.flashcards ? 'Al terminar las flashcards.' : 'Al responder la pregunta de comprobación.'));
  h += '</ol>';
  if (respondida) h += htmlCierre(r);
  return h;
}

function comprobarNueva() {
  const r = registro();
  if (r.fase !== 'preguntas') return;
  const i = r.actual, p = reto.preguntas[i], q = r.q[i];
  if (!p || q.fin) return;
  let valor;
  if (p.tipo === 'numerica') {
    valor = $('resp-q')?.value ?? '';
    if (parseNumero(valor) === null) { ui.msg.q = { tipo: 'aviso', texto: 'Escribe un número, por ejemplo 1234,5.' }; render(); return; }
  } else {
    const sel = document.querySelector('input[name="op-q"]:checked');
    if (!sel) { ui.msg.q = { tipo: 'aviso', texto: 'Elige una opción.' }; render(); return; }
    valor = sel.value;
  }
  q.ultima = valor;
  q.n++;
  if (esCorrecta(p, valor)) {
    q.ok = true; q.fin = true; ui.msg.q = null; ui.pista = false;
  } else {
    ui.msg.q = { tipo: 'mal', texto: `No es correcto (intento ${q.n}). Revisa el cálculo y vuelve a probar: no hay límite de intentos.` };
  }
  actualizarNiveles(r);
  persistir();
  render(q.fin ? `paso-p${i}` : undefined);
}

Object.assign(acciones, {
  'empezar': () => {
    const r = registro();
    r.fase = 'preguntas'; r.actual = 0;
    persistir(); render('paso-p0');
  },
  'comprobar-q': () => comprobarNueva(),
  'copiar-codigo': (b) => { copiarCodigo(b); },
  'ampliar-imagen': (b) => { ampliarImagen(b); },
  'ver-video': (b) => { verVideo(b); },
  'ir-subtitulo': (a) => { irSubtitulo(a); },
  'voltear': () => { ui.fcVuelta = true; render(); },
  'fc-si': () => marcarFlashcard('si'),
  'fc-no': () => marcarFlashcard('no'),
  'rendirse': () => {
    const r = registro();
    const q = r.q[r.actual];
    if (r.fase !== 'preguntas' || !q || q.fin || q.n === 0) return;
    if (!confirm('¿Ver la solución? Esta pregunta quedará como no acertada.')) return;
    q.fin = true; ui.msg.q = null; ui.pista = false;
    actualizarNiveles(r);
    persistir(); render(`paso-p${r.actual}`);
  },
  'siguiente': () => {
    const r = registro();
    const i = r.actual, nB = reto.nBasicas, total = reto.preguntas.length;
    if (r.fase !== 'preguntas' || !r.q[i]?.fin) return;
    ui.pista = false; ui.msg.q = null;
    let destino;
    if (i === nB - 1 && total > nB) { r.avanzado = true; r.actual = nB; destino = `paso-p${nB}`; }
    else if (i === total - 1 || i === nB - 1) { r.fase = 'comprobacion'; destino = 'paso-comprobacion'; }
    else { r.actual = i + 1; destino = `paso-p${i + 1}`; }
    persistir(); render(destino);
  },
});

/* ========= Carga de retos ========= */
async function cargarIndice() {
  const listas = await Promise.all(ORDEN_IT.map(async (it) => {
    try {
      const resp = await fetch(ITINERARIOS[it].carpeta + '/indice.json');
      if (!resp.ok) throw new Error(`No se encontró ${ITINERARIOS[it].carpeta}/indice.json.`);
      const j = await resp.json();
      return (Array.isArray(j) ? j : j.retos || [])
        .filter((a) => typeof a === 'string' && /^\d{4}-\d{2}-\d{2}.*\.md$/.test(a))
        .map((a) => ({ it, archivo: a, fecha: a.slice(0, 10) }));
    } catch (e) {
      if (it === 'clima') throw e;   // sin la lista de Clima no hay app; las otras pueden faltar
      return [];
    }
  }));
  return listas.flat().sort((x, y) => x.fecha.localeCompare(y.fecha) || ORDEN_IT.indexOf(x.it) - ORDEN_IT.indexOf(y.it));
}

/* Descarga y lee un reto una sola vez; después lo guarda en memoria. */
async function obtenerReto(entrada) {
  const clave = claveArchivo(entrada);
  if (retosCache[clave]) return retosCache[clave];
  const carpeta = ITINERARIOS[entrada.it].carpeta;
  const resp = await fetch(carpeta + '/' + encodeURIComponent(entrada.archivo));
  if (!resp.ok) throw new Error(`No se encontró el archivo ${carpeta}/${entrada.archivo}.`);
  const r = parsearReto(await resp.text());
  retosCache[clave] = r;
  return r;
}

function mensajeError(e) {
  return e instanceof TypeError ? 'Parece que no hay conexión y este reto aún no está guardado en el móvil. Ábrelo una vez con internet.' : e.message;
}

function reiniciarUi() { ui.pista = false; ui.msg = { b: null, a: null, q: null, r: null }; ui.fcVuelta = false; ui.rVuelta = false; ui.rVisto = null; }

async function abrirReto(entrada, ctx = 'hoy') {
  contexto = ctx;
  vista = { tipo: 'cargando' }; render();
  try {
    reto = await obtenerReto(entrada);
    fechaReto = entrada.fecha;
    itReto = entrada.it;
    reiniciarUi();
    vista = { tipo: 'reto' };
  } catch (e) {
    itReto = entrada.it;
    vista = { tipo: 'error', mensaje: mensajeError(e) };
  }
  render();
}

function etiqueta(e) {
  return `${ITINERARIOS[e.it].nombre}, ${e.fecha}: ${e.archivo.replace(/\.md$/, '').slice(11).replace(/-/g, ' ')}`;
}

/* ========= Hoy: una tarjeta por itinerario ========= */
const CLAVE_ABIERTO = '365lockin.abierto';

function abrirTarjeta(it) {
  if (it === 'repaso') { abierto = 'repaso'; reiniciarUi(); return; }
  const t = vista.tarjetas?.find((x) => x.e.it === it);
  if (!t || !t.reto) { abierto = t ? it : null; return; }
  abierto = it; reto = t.reto; fechaReto = t.e.fecha; itReto = it;
  reiniciarUi();
}

function htmlTarjetaHoy(t) {
  const it = t.e.it, abierta = abierto === it;
  const r = registroDe(it, t.e.fecha);
  const rt = t.reto;
  let estado = 'Sin empezar';
  if (!rt) estado = 'No se ha podido abrir';
  else if (retoCompleto(r)) estado = 'Completo';
  else if (r?.intento) estado = 'Nivel básico hecho';
  else if (empezado(r)) estado = 'A medias';
  // En el puente, los dos temas que une («Mercado de carbono y Riesgo de mercado»).
  const tema = !rt ? '' : it === 'puente'
    ? temaLimpio(rt.tema).split(', ').filter((p) => sinAcentos(p) !== 'reto puente').join(' y ')
    : temaDeReto(rt, it);
  let cuerpo = '';
  if (abierta) {
    if (!rt) cuerpo = `<p class="mensaje mal">${esc(t.error)}</p>`;
    else {
      enTarjeta = true;
      try { cuerpo = htmlReto(); } finally { enTarjeta = false; }
    }
  }
  return `<section class="tarjeta-it it-${it} ${abierta ? 'abierta' : ''} ${retoCompleto(r) ? 'terminada' : ''}" id="tarjeta-${it}">
      <button class="tarjeta-cab" data-accion="abrir-tarjeta" data-it="${it}" aria-expanded="${abierta}">
        <span class="tc-texto">
          <span class="tc-it">${ITINERARIOS[it].nombre}${tema && tema !== 'Sin tema' ? `<span class="tc-tema">${esc(tema)}</span>` : ''}</span>
          <span class="tc-titulo">${rt ? inline(rt.titulo) : esc(t.e.archivo)}</span>
        </span>
        <span class="tc-estado">${rt ? `<strong>${fmt(r?.intento ? puntosBase(r) : 0)}</strong> de ${puntosMaximos(rt)}` : ''}<span class="tc-sub">${estado}</span></span>
      </button>
      ${abierta ? `<div class="tarjeta-cuerpo">${cuerpo}</div>` : ''}
    </section>`;
}

function htmlHoy() {
  const est = estadoActual();
  const repaso = typeof htmlTarjetaRepaso === 'function' ? htmlTarjetaRepaso() : '';
  return `<section class="seccion hoy">
      <p class="fecha">${esc(fechaLarga(fechaCargada))}</p>
      <h1 class="titulo-seccion">Hoy</h1>
      ${vista.tarjetas.length ? '' : `<div class="panel sin-reto-hoy"><h2>Hoy no hay reto</h2>${vista.sinReto || ''}</div>`}
      <div class="tarjetas-hoy">${vista.tarjetas.map(htmlTarjetaHoy).join('')}${repaso}</div>
      ${vista.tarjetas.length ? `<p class="nota nota-racha">${est.hechoHoy ? 'Hoy ya cuenta para tu racha.' : 'Termina el nivel básico de un reto y hoy contará para tu racha.'}${repaso ? ' El repaso suma puntos, pero no cuenta para la racha.' : ''}</p>` : ''}
    </section>`;
}

acciones['abrir-tarjeta'] = (b) => {
  const it = b.dataset.it;
  if (abierto === it) abierto = null;
  else abrirTarjeta(it);
  try { localStorage.setItem(CLAVE_ABIERTO, abierto ? `${fechaCargada}|${abierto}` : ''); } catch (e) { /* sin almacenamiento */ }
  render(abierto ? `tarjeta-${abierto}` : undefined);
};

async function iniciarVista() {
  fechaCargada = hoyISO();
  contexto = 'hoy';
  if (MODO_PRUEBA) {
    const sel = $('selector-prueba');
    sel.innerHTML = indice.map((e, i) => `<option value="${i}">${esc(etiqueta(e))}</option>`).join('');
    if (!indice.length) { vista = { tipo: 'error', mensaje: 'No hay retos en retos/indice.json.' }; render(); return; }
    const i = Math.max(0, indice.findIndex((e) => e.fecha === fechaCargada));
    sel.value = String(i);
    await abrirReto(indice[i]);
    return;
  }
  const deHoy = ORDEN_IT.map((it) => indice.find((e) => e.it === it && e.fecha === fechaCargada)).filter(Boolean);
  vista = { tipo: 'cargando' }; render();
  // Los retos pasados hacen falta para el repaso (y se quedan guardados para usarlos sin conexión).
  await cargarTodos().catch(() => {});
  if (typeof sincronizarRepaso === 'function') {
    if (sincronizarRepaso()) persistir();
    sesionRepaso(true);
  }
  const tarjetas = await Promise.all(deHoy.map(async (e) => {
    try { return { e, reto: await obtenerReto(e) }; } catch (err) { return { e, reto: null, error: mensajeError(err) }; }
  }));
  const hayRepaso = typeof sesionRepaso === 'function' && !!sesionRepaso();
  const proximo = indice.find((e) => e.fecha > fechaCargada);
  const sinReto = proximo
    ? `<p>El próximo reto es el <strong>${esc(fechaLarga(proximo.fecha))}</strong>.</p><p class="nota">Un día sin reto publicado no rompe tu racha.</p>`
    : '<p>Todavía no hay más retos publicados.</p><p class="nota">Un día sin reto publicado no rompe tu racha.</p>';
  if (!tarjetas.length && !hayRepaso) { vista = { tipo: 'sin-reto', html: sinReto }; render(); return; }
  vista = { tipo: 'hoy', tarjetas, sinReto };
  let guardado = '';
  try { guardado = localStorage.getItem(CLAVE_ABIERTO) || ''; } catch (e) { /* sin almacenamiento */ }
  const [fechaG, itG] = guardado.split('|');
  abierto = null;
  if (fechaG === fechaCargada && (tarjetas.some((t) => t.e.it === itG) || (itG === 'repaso' && hayRepaso))) abrirTarjeta(itG);
  else if (tarjetas.length === 1 && !hayRepaso) abrirTarjeta(tarjetas[0].e.it);
  render();
}

async function iniciar() {
  ruta = leerRuta();
  Object.assign(acciones, accionesSecciones, typeof accionesRepaso === 'object' ? accionesRepaso : {});
  window.addEventListener('hashchange', () => { alCambiarRuta(); });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'filtro-tema') { filtroArchivo.tema = e.target.value; render(); }
    if (e.target.id === 'tema-recursos') location.hash = `#recursos/${itRecursos()}/${encodeURIComponent(e.target.value)}`;
  });
  if (MODO_PRUEBA) {
    $('aviso-prueba').hidden = false;
    $('selector-prueba').addEventListener('change', (e) => abrirReto(indice[Number(e.target.value)], 'hoy'));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-accion]');
    if (b && acciones[b.dataset.accion]) { e.preventDefault(); acciones[b.dataset.accion](b); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarVisor();
    if (e.key === 'Enter' && e.target.id?.startsWith('resp-')) { e.preventDefault(); comprobar(e.target.id.slice(5)); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'buscar-recursos') { actualizarBusqueda(e.target.value); return; }
    if (e.target.id !== 'razonamiento') return;
    const r = registro();
    r.razonamiento = e.target.value;
    $('contador').textContent = contadorTexto(r.razonamiento.trim().length);
    persistir();
    actualizarPuntos();
  });
  // Si la app se queda abierta y cambia el día, carga el reto nuevo.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !MODO_PRUEBA && vista.tipo !== 'login' && ruta.seccion === 'hoy' && fechaCargada !== hoyISO()) iniciarVista();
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
  return `<section class="panel">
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
  await alCambiarRuta();
  // Lee los retos pasados (para Progreso y Archivo) y los deja guardados para usarlos sin conexión.
  cargarTodos().then((nuevos) => { if (nuevos && ['progreso', 'archivo', 'perfil'].includes(ruta.seccion)) render(); });
  indice.filter((e) => e.fecha > hoyISO()).forEach((e) => fetch(ITINERARIOS[e.it].carpeta + '/' + encodeURIComponent(e.archivo)).catch(() => {}));
  // Con los temas de Recursos cargados, los retos ya pueden enseñar su enlace «Ampliar en Recursos».
  cargarRecursos().then((nuevos) => { if (nuevos && ruta.seccion === 'hoy' && vista.tipo === 'hoy' && abierto && !document.activeElement?.closest?.('textarea, input')) render(); }).catch(() => {});
}

if (typeof document !== 'undefined') {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  iniciar();
}
