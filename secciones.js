'use strict';
/* 365 lock-in: navegación y secciones Progreso, Archivo, Recursos y Perfil.
   Se carga antes que app.js; solo usa lo de app.js cuando se le llama. */

const SECCIONES = ['hoy', 'progreso', 'archivo', 'recursos', 'perfil', 'repaso'];
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
let recursos = null;                 // { its: { quant: [{ id, titulo, archivo }], clima: [...] } }
const temasRecursos = {};            // «itinerario/id» -> categorías con apuntes y recursos (null si falta el archivo)
const filtroArchivo = { ver: 'todos', tema: '' };

/* El itinerario elegido en Progreso, Archivo y Recursos. Se recuerda entre visitas. */
const CLAVE_IT = '365lockin.itinerario';
let prefIt = (() => {
  try { return localStorage.getItem(CLAVE_IT) === 'quant' ? 'quant' : 'clima'; } catch (e) { return 'clima'; }
})();
function elegirIt(it) {
  if (it !== 'quant' && it !== 'clima') return;
  if (it !== prefIt) filtroArchivo.tema = '';
  prefIt = it;
  try { localStorage.setItem(CLAVE_IT, it); } catch (e) { /* sin almacenamiento */ }
}

function htmlSelectorIt(seccion) {
  const it = seccion === 'recursos' ? itRecursos() : prefIt;
  return `<div class="selector-it" role="group" aria-label="Itinerario">
      ${['quant', 'clima'].map((x) => `<button class="opcion-it it-${x}" data-accion="elegir-it" data-it="${x}" aria-pressed="${x === it}">${ITINERARIOS[x].nombre}</button>`).join('')}
    </div>`;
}

/* ========= Navegación ========= */
function leerRuta() {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#\/?/, '');
  let [s, ...resto] = h.split('/');
  let arg = resto.map((x) => decodeURIComponent(x)).join('/');
  if (s === 'biblioteca') { s = 'recursos'; arg = ''; }   // enlaces antiguos
  return { seccion: SECCIONES.includes(s) ? s : 'hoy', arg: arg || null };
}

async function alCambiarRuta() {
  ruta = leerRuta();
  if (vista.tipo === 'login') return;
  window.scrollTo(0, 0);
  busqueda = '';
  if (ruta.seccion === 'recursos' && rutaRecursos().it) elegirIt(rutaRecursos().it);
  if (ruta.seccion === 'hoy') {
    if (contexto === 'hoy' && fechaCargada === hoyISO() && vista.tipo !== 'cargando') render();
    else await iniciarVista();
  } else if (ruta.seccion === 'repaso') {
    // #repaso/quant/2027-01-05, o #repaso/2027-01-05 (Clima, enlaces antiguos)
    const partes = String(ruta.arg || '').split('/');
    const it = partes.length > 1 ? partes[0] : 'clima';
    const fecha = partes[partes.length - 1];
    const e = indice.find((x) => x.it === it && x.fecha === fecha && x.fecha < hoyISO());
    if (!e) { location.hash = '#archivo'; return; }
    delete pruebaMem[claveDia(e.it, e.fecha)];         // cada repaso empieza de cero
    await abrirReto(e, 'repaso');
  } else {
    render();
    const seccion = ruta.seccion;
    const listo = Promise.all([cargarRecursos().catch(() => false), cargarTodos()]).then((x) => {
      // Con los retos pasados cargados, lo fallado entra en el repaso.
      const nuevo = typeof sincronizarRepaso === 'function' && !MODO_PRUEBA && sincronizarRepaso();
      if (nuevo) persistir();
      return x.some(Boolean) || nuevo;
    });
    if (await listo && ruta.seccion === seccion) render();
  }
}

function pintarBarra() {
  const activa = ruta.seccion === 'repaso' ? 'archivo' : ruta.seccion;
  document.querySelectorAll('.barra a').forEach((a) => {
    if (a.dataset.seccion === activa) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function htmlSeccion() {
  if (ruta.seccion === 'progreso') return htmlProgreso();
  if (ruta.seccion === 'archivo') return htmlArchivo();
  if (ruta.seccion === 'recursos') return htmlRecursos();
  if (ruta.seccion === 'perfil') return htmlPerfil();
  return '';
}

function htmlAvisoRepaso() {
  return `<div class="aviso-repaso" role="note">
      <p><strong>Repaso.</strong> Este reto no suma puntos ni cambia tu racha.</p>
      <a href="#archivo">Volver al archivo</a>
    </div>`;
}

/* ========= Datos de los retos pasados ========= */
/* Descarga y lee los retos hasta hoy. Devuelve true si había alguno nuevo. */
async function cargarTodos() {
  const pendientes = indice.filter((e) => e.fecha <= hoyISO() && !(claveArchivo(e) in retosCache));
  if (!pendientes.length) return false;
  await Promise.all(pendientes.map((e) => obtenerReto(e).catch(() => { retosCache[claveArchivo(e)] = null; })));
  return true;
}

function retoDe(it, fecha) {
  const e = indice.find((x) => x.it === it && x.fecha === fecha);
  return e ? retosCache[claveArchivo(e)] : undefined;
}

/* El tema de un reto para el % de acierto, el Archivo y las tarjetas de Hoy.
   Si la línea «Tema:» nombra un tema de Recursos («Valoración de instrumentos financieros · Forwards»),
   se agrupa por ese tema; si no, se usa la línea limpia. */
function temaDeReto(rt, it) {
  if (!rt) return '';
  if (it === 'puente') return 'Reto puente';
  return temaRecursoDe(rt, it)?.titulo || temaLimpio(rt.tema);
}

/* «Miércoles · Mercado de carbono · Bloque 1» → «Mercado de carbono» */
function temaLimpio(t) {
  const partes = String(t || '').split('·').map((s) => s.trim()).filter(Boolean)
    .filter((p) => !DIAS_SEMANA.includes(sinAcentos(p)) && !/^bloque\b/i.test(p));
  return partes.join(', ') || 'Sin tema';
}

/* Las preguntas respondidas de un reto (acertando o rindiéndose), incluida la de comprobación
   y cada flashcard (la sabías o no). */
function respuestasDia(r, rt) {
  const res = [];
  if (!r || !rt) return res;
  if (rt.formato === 2) {
    rt.preguntas.forEach((p, i) => { const q = r.q?.[i]; if (q?.fin) res.push({ ok: !!q.ok, nivel: p.nivel }); });
  } else {
    if (r.acierto || (r.intento && r.paso !== 'basica')) res.push({ ok: !!r.acierto, nivel: 'basica' });
    if (rt.avanzada.tipo !== 'abierta' && (r.aciertoA || (r.paso === 'solucion' && r.intentosA > 0))) res.push({ ok: !!r.aciertoA, nivel: 'avanzada' });
  }
  if (rt.flashcards) {
    (r.fc || []).forEach((x) => { if (x) res.push({ ok: x === 'si', nivel: 'flashcard' }); });
  } else if (r.comprobacion !== null && r.comprobacion !== undefined && rt.comprobacion) {
    res.push({ ok: rt.comprobacion.opciones[r.comprobacion]?.correcta === true, nivel: 'comprobacion' });
  }
  return res;
}

function empezado(r) {
  if (!r) return false;
  return !!(r.intento || r.intentosB > 0 || (r.q || []).some((q) => q?.n > 0) || (r.fase && r.fase !== 'teoria'));
}

/* Acierto por tema de un itinerario. Los retos puente salen en los dos, como un tema propio. */
function estadisticasTemas(it) {
  const mapa = {};
  const hoy = hoyISO();
  for (const [k, r] of Object.entries(datos.historial)) {
    const { it: i, fecha } = partirClave(k);
    if (fecha > hoy || (i !== it && i !== 'puente')) continue;
    const rt = retoDe(i, fecha);
    const resp = respuestasDia(r, rt);
    if (!resp.length) continue;
    const t = temaDeReto(rt, i);
    mapa[t] = mapa[t] || { tema: t, total: 0, ok: 0 };
    mapa[t].total += resp.length;
    mapa[t].ok += resp.filter((x) => x.ok).length;
  }
  return Object.values(mapa).sort((a, b) => b.total - a.total || a.tema.localeCompare(b.tema, 'es'));
}

function puntosMaximos(rt) {
  return rt?.formato === 2 && rt.preguntas.length === rt.nBasicas ? 30 : 50;
}

function calcularLogros(est) {
  let completos = 0, plenos = 0, avanzadas = 0;
  for (const k of Object.keys(est.puntosReg)) {
    const r = datos.historial[k];
    const { it, fecha } = partirClave(k);
    const rt = retoDe(it, fecha);
    if (retoCompleto(r)) completos++;
    if (rt && puntosBase(r) >= puntosMaximos(rt)) plenos++;
    avanzadas += respuestasDia(r, rt).filter((x) => x.nivel === 'avanzada' && x.ok).length;
  }
  return [
    { nombre: 'Primer reto', texto: 'Termina el nivel básico de un reto.', actual: est.diasHechos, meta: 1 },
    { nombre: 'Pleno', texto: 'Consigue todos los puntos de un reto.', actual: plenos, meta: 1 },
    { nombre: 'Una semana', texto: 'Llega a 7 días de racha.', actual: est.mejorRacha, meta: 7 },
    { nombre: 'Dos semanas', texto: 'Llega a 14 días de racha.', actual: est.mejorRacha, meta: 14 },
    { nombre: 'Un mes', texto: 'Llega a 30 días de racha.', actual: est.mejorRacha, meta: 30 },
    { nombre: '30 retos', texto: 'Completa 30 retos, hasta la pregunta de comprobación.', actual: completos, meta: 30 },
    { nombre: '100 retos', texto: 'Completa 100 retos.', actual: completos, meta: 100 },
    { nombre: 'Nivel avanzado', texto: 'Acierta 10 preguntas avanzadas.', actual: avanzadas, meta: 10 },
    { nombre: 'Año completo', texto: 'Cumple 365 días con al menos un reto.', actual: est.diasHechos, meta: 365 },
  ];
}

/* ========= Progreso ========= */
function htmlProgreso() {
  const est = estadoActual();
  const rachaHoy = est.hechoHoy ? est.racha : est.racha + 1;   // la racha que cuenta para el reto de hoy
  const multHoy = multiplicador(rachaHoy);
  const siguiente = [7, 14, 30].find((n) => n > rachaHoy);
  const comodinLibre = !est.comodines.has(hoyISO().slice(0, 7));
  const [yh, mh] = hoyISO().split('-').map(Number);
  const mes = new Date(yh, mh - 1, 1).toLocaleDateString('es-ES', { month: 'long' });
  const it = prefIt, nombre = ITINERARIOS[it].nombre;
  const completos = Object.keys(est.puntosReg).filter((k) => partirClave(k).it === it && retoCompleto(datos.historial[k])).length;
  const temas = estadisticasTemas(it);
  const faltanRetos = indice.some((e) => e.fecha <= hoyISO() && !(claveArchivo(e) in retosCache));
  const hayRetos = indice.some((e) => e.it === it);

  return `<section class="seccion">
      <h1 class="titulo-seccion">Progreso</h1>
      ${htmlSelectorIt('progreso')}
      ${htmlFranja(est, true)}
      <ul class="leyenda">
        <li><span class="muestra m-quant"></span>Quant, arriba</li>
        <li><span class="muestra m-clima"></span>Clima, abajo</li>
        <li><span class="muestra m-parcial"></span>Solo nivel básico</li>
        <li><span class="muestra m-comodin"></span>Comodín</li>
        <li><span class="muestra m-fallo"></span>Perdido</li>
      </ul>
      <dl class="cifras">
        <div><dt>Puntos en ${nombre}</dt><dd>${fmt(est.puntosIt[it])}</dd><p>${completos} ${completos === 1 ? 'reto completado' : 'retos completados'}. En total, ${fmt(est.total)}.</p></div>
        <div><dt>Racha</dt><dd>${est.racha} <small>${est.racha === 1 ? 'día' : 'días'}</small></dd><p>Común a Quant y Clima. Mejor racha: ${est.mejorRacha}</p></div>
        <div><dt>Multiplicador hoy</dt><dd>x${fmt(multHoy)}</dd><p>${siguiente ? `x${fmt(multiplicador(siguiente))} con ${siguiente - rachaHoy} ${siguiente - rachaHoy === 1 ? 'día' : 'días'} más de racha` : 'Tienes el máximo'}</p></div>
        <div><dt>Comodín de ${esc(mes)}</dt><dd>${comodinLibre ? 'Disponible' : 'Gastado'}</dd><p>Cubre 1 o 2 días seguidos sin reto.</p></div>
      </dl>
      <h2 class="subseccion">Acierto por tema en ${nombre}</h2>
      ${temas.length ? `<ul class="temas">${temas.map((t) => {
        const pct = Math.round((t.ok / t.total) * 100);
        return `<li class="${pct < 60 ? 'flojo' : ''}">
            <div class="tema-fila"><span>${esc(t.tema)}</span><strong>${pct} %</strong></div>
            <div class="tema-barra" role="img" aria-label="${pct} % de acierto"><span style="width:${pct}%"></span></div>
            <p class="nota">${t.ok} de ${t.total} ${t.total === 1 ? 'pregunta acertada' : 'preguntas acertadas'}${pct < 60 ? '. Conviene repasarlo.' : ''}</p>
          </li>`;
      }).join('')}</ul>
      <p class="nota">Cuenta todas las preguntas que has respondido, también la de comprobación y las flashcards. Las que terminaste rindiéndote, o las flashcards que no sabías, cuentan como falladas.</p>`
      : `<p class="nota">${faltanRetos ? 'Cargando tus retos…' : hayRetos ? `Aún no has respondido ninguna pregunta de ${nombre}.` : `Aún no hay retos de ${nombre} publicados.`}</p>`}
    </section>`;
}

/* ========= Archivo ========= */
function htmlArchivo() {
  const hoy = hoyISO();
  const it = prefIt;
  // Lo que queda por aprender en el repaso espaciado (de este itinerario y de los puentes).
  const conRepaso = typeof elementosRepaso === 'function';
  const pendientes = conRepaso ? elementosRepaso().filter((x) => !x.aprendido && (x.it === it || x.it === 'puente')) : [];
  const verRepaso = conRepaso && filtroArchivo.ver === 'repasar';
  const filas = indice.filter((e) => e.fecha <= hoy && (e.it === it || e.it === 'puente')).slice().reverse().map((e) => {
    const rt = retosCache[claveArchivo(e)];
    const r = registroDe(e.it, e.fecha);
    const resp = respuestasDia(r, rt);
    let estado, clase;
    if (retoCompleto(r)) { estado = 'Completo'; clase = 'completo'; }
    else if (empezado(r)) { estado = 'A medias'; clase = 'medias'; }
    else if (e.fecha === hoy) { estado = 'Pendiente'; clase = 'pendiente'; }
    else { estado = 'Sin hacer'; clase = 'sin-hacer'; }
    const repasar = conRepaso ? pendientes.some((x) => x.it === e.it && x.fecha === e.fecha) : resp.some((x) => !x.ok);
    return { e, rt, estado, clase, repasar, tema: temaDeReto(rt, e.it) };
  });
  const temas = [...new Set(filas.map((f) => f.tema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const visibles = filas.filter((f) => (filtroArchivo.ver !== 'repasar' || f.repasar) && (!filtroArchivo.tema || f.tema === filtroArchivo.tema));
  const nRepasar = conRepaso ? pendientes.length : filas.filter((f) => f.repasar).length;

  let lista = '', mesActual = '';
  for (const f of visibles) {
    const mes = f.e.fecha.slice(0, 7);
    if (mes !== mesActual) {
      if (mesActual) lista += '</ul>';
      const [y, m] = mes.split('-').map(Number);
      const nombre = new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      lista += `<h2 class="mes">${esc(nombre.charAt(0).toUpperCase() + nombre.slice(1))}</h2><ul class="archivo">`;
      mesActual = mes;
    }
    const [y, m, d] = f.e.fecha.split('-').map(Number);
    const dia = new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '');
    const titulo = f.rt ? inline(f.rt.titulo) : esc(etiqueta(f.e));
    lista += `<li class="it-${f.e.it}"><a class="fila-archivo" href="${f.e.fecha === hoy ? '#hoy' : `#repaso/${f.e.it}/${f.e.fecha}`}">
        <span class="fa-fecha"><strong>${d}</strong>${esc(dia)}</span>
        <span class="fa-texto">
          <span class="fa-titulo">${titulo}</span>
          ${f.e.it === 'puente' ? '<span class="fa-tema"><span class="marca-puente" aria-hidden="true"></span>Reto puente</span>' : f.tema ? `<span class="fa-tema">${esc(f.tema)}</span>` : ''}
          ${f.repasar ? '<span class="etiqueta-repasar">Para repasar</span>' : ''}
        </span>
        <span class="fa-estado ${f.clase}">${f.estado}</span>
      </a></li>`;
  }
  if (mesActual) lista += '</ul>';

  const vacio = !filas.length
    ? `<p class="nota">${indice.some((e) => e.it === it) ? `Aquí aparecerán tus retos de ${ITINERARIOS[it].nombre} pasados.` : `Aún no hay retos de ${ITINERARIOS[it].nombre} publicados.`}</p>`
    : !visibles.length
      ? `<p class="nota">${filtroArchivo.ver === 'repasar' ? 'No tienes retos con preguntas falladas.' : 'No hay retos de este tema.'}</p>`
      : '';

  return `<section class="seccion">
      <h1 class="titulo-seccion">Archivo</h1>
      ${htmlSelectorIt('archivo')}
      <p class="nota">${verRepaso
        ? 'Lo que fallaste vuelve a salir en «Repaso de hoy»: al día siguiente y, si lo aciertas, a los 3, 7 y 21 días.'
        : 'Toca un reto pasado para repetirlo. Repetirlo no suma puntos ni cambia tu racha.'}</p>
      <div class="filtros" role="group" aria-label="Filtrar retos">
        <button class="filtro" data-accion="filtro-ver" data-valor="todos" aria-pressed="${filtroArchivo.ver === 'todos'}">Todos</button>
        <button class="filtro" data-accion="filtro-ver" data-valor="repasar" aria-pressed="${filtroArchivo.ver === 'repasar'}">Para repasar${nRepasar ? ` (${nRepasar})` : ''}</button>
        ${temas.length > 1 && !verRepaso ? `<select id="filtro-tema" class="filtro-tema" aria-label="Filtrar por tema">
            <option value="">Todos los temas</option>
            ${temas.map((t) => `<option value="${esc(t)}" ${t === filtroArchivo.tema ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>` : ''}
      </div>
      ${verRepaso ? htmlListaRepaso(it) : lista + vacio}
    </section>`;
}

/* ========= Recursos =========
   Un archivo por tema en recursos/clima/ y recursos/quant/. Dentro, un apartado «## Tipo» por categoría.
   El texto antes del primer «###» de un apartado son tus apuntes (en Teoría).
   Cada recurso es un bloque «### Título» con las líneas Enlace, Nivel y Descripción. */
const CATEGORIAS = [
  { id: 'teoria', nombre: 'Teoría', clave: 'teoria' },
  { id: 'articulos', nombre: 'Artículos y papers', clave: 'articulo' },
  { id: 'manuales', nombre: 'Manuales y libros', clave: 'manual' },
  { id: 'fuentes', nombre: 'Fuentes oficiales y datos', clave: 'fuente' },
  { id: 'podcasts', nombre: 'Podcasts', clave: 'podcast' },
  { id: 'videos', nombre: 'Vídeos', clave: 'video' },
];
const IT_RECURSOS = ['quant', 'clima'];
const ultimoTema = {};               // itinerario -> último tema abierto en esta sesión
let busqueda = '';

async function cargarRecursos() {
  let cambio = false;
  if (!recursos) {
    try {
      const j = await (await fetch('recursos/indice.json')).json();
      recursos = { its: {} };
      IT_RECURSOS.forEach((it) => {
        recursos.its[it] = (j.itinerarios?.[it]?.temas || []).filter((t) => t && t.id && t.archivo);
      });
      cambio = true;
    } catch (e) {
      recursos = { its: { quant: [], clima: [] }, error: true };
      return true;
    }
  }
  const pendientes = IT_RECURSOS.flatMap((it) => recursos.its[it].map((t) => ({ it, t }))).filter(({ it, t }) => !(`${it}/${t.id}` in temasRecursos));
  await Promise.all(pendientes.map(async ({ it, t }) => {
    try {
      const resp = await fetch(`recursos/${it}/${encodeURIComponent(t.archivo)}`);
      temasRecursos[`${it}/${t.id}`] = resp.ok ? parsearRecursos(await resp.text()) : null;
    } catch (e) { temasRecursos[`${it}/${t.id}`] = null; }
    cambio = true;
  }));
  return cambio;
}

function parsearRecursos(texto) {
  const res = {};
  CATEGORIAS.forEach((c) => { res[c.id] = { apuntes: [], recursos: [] }; });
  let cat = null, rec = null;
  for (const linea of texto.replace(/\r\n?/g, '\n').split('\n')) {
    let m = linea.match(/^##\s+(.*)$/);
    if (m) {
      const n = sinAcentos(m[1]);
      cat = CATEGORIAS.find((c) => n.startsWith(c.clave))?.id || null;
      rec = null;
      continue;
    }
    if (!cat) continue;
    m = linea.match(/^###\s+(.*)$/);
    if (m) { rec = { titulo: m[1].trim(), enlace: '', nivel: '', descripcion: '' }; res[cat].recursos.push(rec); continue; }
    if (!rec) { res[cat].apuntes.push(linea); continue; }
    m = linea.match(/^\s*([A-Za-zÁÉÍÓÚáéíóúÑñ]+)\s*:\s*(.*)$/);
    const campo = m ? sinAcentos(m[1]) : '';
    if (campo === 'enlace' || campo === 'link' || campo === 'url') rec.enlace = m[2].trim();
    else if (campo === 'nivel') rec.nivel = /avanz/.test(sinAcentos(m[2])) ? 'avanzado' : /basic/.test(sinAcentos(m[2])) ? 'basico' : '';
    else if (campo === 'descripcion') rec.descripcion = m[2].trim();
    else if (linea.trim() && !rec.descripcion) rec.descripcion = linea.trim();
  }
  CATEGORIAS.forEach((c) => { res[c.id].apuntes = res[c.id].apuntes.join('\n').trim(); });
  return res;
}

function enlaceSeguro(url) {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? { href: u.href, web: u.hostname.replace(/^www\./, '') } : null;
  } catch (e) { return null; }
}

/* Ruta: #recursos, #recursos/quant o #recursos/quant/riesgo-de-mercado. */
function rutaRecursos() {
  const partes = String(ruta.arg || '').split('/').filter(Boolean);
  if (IT_RECURSOS.includes(partes[0])) return { it: partes[0], id: partes[1] || null };
  return { it: partes[0] ? 'clima' : null, id: partes[0] || null };   // enlaces antiguos: #recursos/mercado-de-carbono
}
function itRecursos() { return rutaRecursos().it || prefIt; }

/* Los temas de Recursos que corresponden a un reto, según su línea «Tema:».
   Un reto puente puede tener uno de Quant y otro de Clima. */
function temasRecursoDe(rt, it) {
  if (!recursos || !rt) return [];
  const partes = String(rt.tema || '').split('·').map((p) => sinAcentos(p.trim())).filter(Boolean);
  const out = [];
  for (const i of it === 'puente' ? IT_RECURSOS : [it]) {
    const t = (recursos.its[i] || []).find((x) => partes.includes(sinAcentos(x.titulo)));
    if (t) out.push({ it: i, id: t.id, titulo: t.titulo });
  }
  return out;
}
function temaRecursoDe(rt, it) { return temasRecursoDe(rt, it)[0] || null; }

function htmlAmpliar(rt, it) {
  return temasRecursoDe(rt, it).map((t) => `<a class="ampliar it-${t.it}" href="#recursos/${t.it}/${encodeURIComponent(t.id)}">Ampliar en Recursos: ${esc(t.titulo)}</a>`).join('');
}

function temaElegido(it) {
  const temas = recursos.its[it] || [];
  const { id } = rutaRecursos();
  if (temas.some((t) => t.id === id)) return id;
  if (temas.some((t) => t.id === ultimoTema[it])) return ultimoTema[it];
  const e = indice.find((x) => x.it === it && x.fecha === hoyISO());
  const deHoy = e ? temaRecursoDe(retosCache[claveArchivo(e)], it) : null;
  return deHoy?.id || temas[0]?.id;
}

function htmlRecurso(r) {
  const e = enlaceSeguro(r.enlace);
  const titulo = e
    ? `<a class="recurso-titulo" href="${esc(e.href)}" target="_blank" rel="noopener">${esc(r.titulo)}</a>`
    : `<span class="recurso-titulo">${esc(r.titulo)}</span>`;
  const nivel = r.nivel ? `<span class="nivel ${r.nivel}">${r.nivel === 'avanzado' ? 'Avanzado' : 'Básico'}</span>` : '';
  return `<div class="recurso-cabeza">${titulo}${nivel}</div>
      ${e ? `<span class="recurso-web">${esc(e.web)}</span>` : ''}
      ${r.descripcion ? `<p class="recurso-desc">${inline(r.descripcion)}</p>` : ''}`;
}

/* La teoría de los retos de Quant de un tema que ya han llegado a su fecha (sin los exámenes), en orden. */
function esExamen(e, rt) { return /examen/.test(sinAcentos(e.archivo)) || /examen/.test(sinAcentos(rt?.tema || '')); }
function capitulosDeTema(it, temaId) {
  if (it !== 'quant') return [];
  const hoy = hoyISO();
  return indice
    .filter((e) => e.it === 'quant' && e.fecha <= hoy)
    .map((e) => ({ e, rt: retosCache[claveArchivo(e)] }))
    .filter(({ e, rt }) => rt && rt.formato === 2 && rt.teoria?.trim() && !esExamen(e, rt) && temaRecursoDe(rt, 'quant')?.id === temaId)
    .map(({ e, rt }) => ({ fecha: e.fecha, titulo: rt.titulo, tema: rt.tema, teoria: rt.teoria }));
}

function htmlCapitulos(caps) {
  if (!caps.length) return '';
  return `<p class="etiqueta-retos">Teoría de tus retos</p><div class="capitulos-teoria">${caps.map((c) => `
      <details class="capitulo-teoria">
        <summary><span class="cap-titulo">${inline(c.titulo)}</span><span class="cap-fecha">${esc(fechaCorta(c.fecha))}</span></summary>
        <div class="cap-cuerpo">${md(c.teoria, { tema: c.tema, titulo: c.titulo })}</div>
      </details>`).join('')}</div>`;
}

function htmlCategorias(it, tema) {
  const datosTema = temasRecursos[`${it}/${tema.id}`];
  const caps = capitulosDeTema(it, tema.id);
  let abierta = false;
  return '<div class="categorias">' + CATEGORIAS.map((c) => {
    const d = datosTema?.[c.id] || { apuntes: '', recursos: [] };
    const n = d.recursos.length;
    const nc = c.id === 'teoria' ? caps.length : 0;
    const vacia = !n && !d.apuntes && !nc;
    const meta = vacia ? 'Vacío'
      : [d.apuntes ? 'Tus apuntes' : '', nc ? `${nc} ${nc === 1 ? 'capítulo' : 'capítulos'}` : '', n ? `${n} ${n === 1 ? 'recurso' : 'recursos'}` : '']
        .filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' y $1');
    const abrir = !vacia && !abierta;
    if (abrir) abierta = true;
    return `<details class="categoria ${vacia ? 'vacia' : ''}" ${abrir ? 'open' : ''}>
        <summary><span class="cat-nombre">${c.nombre}</span><span class="cat-meta">${meta}</span></summary>
        <div class="cat-cuerpo">
          ${d.apuntes ? `<div class="apuntes">${md(d.apuntes)}</div>` : ''}
          ${nc ? htmlCapitulos(caps) : ''}
          ${n ? `<ul class="lista-recursos ${d.apuntes || nc ? 'con-apuntes' : ''}">${d.recursos.map((r) => `<li class="recurso">${htmlRecurso(r)}</li>`).join('')}</ul>` : ''}
          ${vacia ? `<p class="nota">Aún no hay recursos. Añádelos en <code>recursos/${it}/${esc(tema.archivo)}</code>, en el apartado «## ${c.nombre}».</p>` : ''}
        </div>
      </details>`;
  }).join('') + '</div>';
}

/* Busca en los dos itinerarios: títulos, descripciones, webs, tus apuntes y nombres de tema. */
function buscarRecursos(q) {
  const terminos = sinAcentos(q).split(/\s+/).filter(Boolean);
  const encaja = (texto) => { const t = sinAcentos(texto); return terminos.every((x) => t.includes(x)); };
  const out = [];
  for (const it of IT_RECURSOS) {
    for (const tema of recursos.its[it] || []) {
      if (encaja(tema.titulo)) out.push({ tipo: 'tema', it, tema });
      for (const cap of capitulosDeTema(it, tema.id)) {
        if (encaja(cap.titulo + ' ' + cap.teoria)) out.push({ tipo: 'capitulo', it, tema, cat: CATEGORIAS[0], cap, texto: cap.teoria });
      }
      const d = temasRecursos[`${it}/${tema.id}`];
      if (!d) continue;
      for (const c of CATEGORIAS) {
        if (d[c.id].apuntes && encaja(d[c.id].apuntes)) out.push({ tipo: 'apuntes', it, tema, cat: c, texto: d[c.id].apuntes });
        for (const r of d[c.id].recursos) {
          if (encaja([r.titulo, r.descripcion, enlaceSeguro(r.enlace)?.web || '', c.nombre].join(' '))) out.push({ tipo: 'recurso', it, tema, cat: c, r });
        }
      }
    }
  }
  return { terminos, out };
}

function extracto(texto, terminos) {
  const plano = texto.replace(/[#*`>_]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
  const i = Math.max(0, sinAcentos(plano).indexOf(terminos[0] || ''));
  const desde = Math.max(0, i - 50);
  return (desde > 0 ? '…' : '') + plano.slice(desde, desde + 160) + (plano.length > desde + 160 ? '…' : '');
}

function htmlResultados(q) {
  if (!q.trim()) return '';
  if (!recursos) return '<p class="cargando">Cargando…</p>';
  const { terminos, out } = buscarRecursos(q);
  if (!out.length) return `<p class="nota">No hay nada con «${esc(q.trim())}» en Quant ni en Clima. Prueba con otra palabra.</p>`;
  const lista = out.slice(0, 60).map((x) => {
    const donde = `<span class="res-donde"><span class="res-it">${ITINERARIOS[x.it].nombre}</span>${esc(x.tema.titulo)}${x.cat ? `, ${esc(x.cat.nombre)}` : ''}</span>`;
    const enlaceTema = `#recursos/${x.it}/${encodeURIComponent(x.tema.id)}`;
    if (x.tipo === 'tema') return `<li class="resultado-busqueda it-${x.it}">${donde}<a class="recurso-titulo" href="${enlaceTema}">Abrir el tema ${esc(x.tema.titulo)}</a></li>`;
    if (x.tipo === 'capitulo') return `<li class="resultado-busqueda it-${x.it}">${donde}<a class="recurso-titulo" href="${enlaceTema}">${inline(x.cap.titulo)}</a><p class="recurso-desc">${esc(extracto(x.texto, terminos))}</p></li>`;
    if (x.tipo === 'apuntes') return `<li class="resultado-busqueda it-${x.it}">${donde}<a class="recurso-titulo" href="${enlaceTema}">Tus apuntes</a><p class="recurso-desc">${esc(extracto(x.texto, terminos))}</p></li>`;
    return `<li class="resultado-busqueda it-${x.it}">${donde}${htmlRecurso(x.r)}</li>`;
  }).join('');
  return `<p class="nota">${out.length} ${out.length === 1 ? 'resultado' : 'resultados'} en Quant y Clima</p><ul class="resultados">${lista}</ul>`;
}

function actualizarBusqueda(valor) {
  busqueda = valor;
  const zona = $('zona-tema'), res = $('resultados-busqueda');
  if (zona) zona.hidden = !!valor.trim();
  if (res) res.innerHTML = htmlResultados(valor);
}

function htmlRecursos() {
  const cab = '<h1 class="titulo-seccion">Recursos</h1>';
  if (!recursos) return `<section class="seccion">${cab}<p class="cargando">Cargando…</p></section>`;
  if (recursos.error) {
    return `<section class="seccion">${cab}<p class="nota">No se pudo abrir recursos/indice.json. Si estás sin conexión, abre la app una vez con internet.</p></section>`;
  }
  const it = itRecursos();
  const temas = recursos.its[it] || [];
  const id = temaElegido(it);
  const tema = temas.find((t) => t.id === id);
  if (tema) ultimoTema[it] = tema.id;
  let zona;
  if (!tema) zona = `<p class="nota">Aún no hay temas de ${ITINERARIOS[it].nombre}. Añádelos en <code>recursos/indice.json</code>.</p>`;
  else {
    zona = `<label class="elegir-tema"><span>Tema:</span>
        <select id="tema-recursos">${temas.map((t) => `<option value="${esc(t.id)}" ${t.id === tema.id ? 'selected' : ''}>${esc(t.titulo)}</option>`).join('')}</select>
      </label>
      ${`${it}/${tema.id}` in temasRecursos ? htmlCategorias(it, tema) : '<p class="cargando">Cargando…</p>'}`;
  }
  const hay = !!busqueda.trim();
  return `<section class="seccion">${cab}
      ${htmlSelectorIt('recursos')}
      <div class="buscador">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>
        <input type="search" id="buscar-recursos" placeholder="Buscar en Quant y Clima" aria-label="Buscar en los recursos de Quant y Clima" value="${esc(busqueda)}" autocomplete="off">
      </div>
      <div id="zona-tema" ${hay ? 'hidden' : ''}>${zona}</div>
      <div id="resultados-busqueda">${hay ? htmlResultados(busqueda) : ''}</div>
    </section>`;
}

/* ========= Perfil ========= */
function htmlPerfil() {
  const est = estadoActual();
  const logros = calcularLogros(est);
  const conseguidos = logros.filter((l) => l.actual >= l.meta).length;
  return `<section class="seccion">
      <h1 class="titulo-seccion">Perfil</h1>
      <h2 class="subseccion">Cuenta</h2>
      <div id="cuenta" class="cuenta"></div>

      <h2 class="subseccion">Logros <span class="cuenta-logros">${conseguidos} de ${logros.length}</span></h2>
      <ul class="logros">
        ${logros.map((l) => {
          const hecho = l.actual >= l.meta;
          const pct = Math.min(100, Math.round((l.actual / l.meta) * 100));
          return `<li class="${hecho ? 'conseguido' : ''}">
              <span class="logro-marca" aria-hidden="true">${hecho ? '✓' : ''}</span>
              <div class="logro-texto">
                <strong>${esc(l.nombre)}</strong>
                <span>${esc(l.texto)}</span>
                ${hecho ? '' : `<span class="logro-barra"><span style="width:${pct}%"></span></span>`}
              </div>
              <span class="logro-estado">${hecho ? 'Conseguido' : `${Math.min(l.actual, l.meta)} de ${l.meta}`}</span>
            </li>`;
        }).join('')}
      </ul>

      <h2 class="subseccion">Cómo se puntúa</h2>
      <ul class="reglas">
        <li>Responder todas las preguntas básicas: 10 puntos. Acertarlas todas: +10.</li>
        <li>Escribir tu razonamiento (mínimo ${MIN_RAZONAMIENTO} caracteres): +5.</li>
        <li>Responder todas las avanzadas: +10. Acertarlas todas: +10.</li>
        <li>Responder la pregunta de comprobación, o terminar las flashcards en Quant: +5.</li>
        <li>Cada reto da hasta 50 puntos; el reto puente de los domingos, hasta 30. Todo suma en un solo total.</li>
        <li>Repaso de hoy: +2 por cada elemento repasado, aciertes o no, hasta 10 al día, con el multiplicador de racha. El repaso no mantiene la racha por sí solo.</li>
        <li>La racha es común: el día cuenta al terminar el nivel básico de al menos un reto, de Quant o de Clima.</li>
        <li>Los sábados, Quant tiene examen semanal en lugar de tema nuevo.</li>
        <li>Racha de días seguidos: x1,25 desde 7 días, x1,5 desde 14 y x2 desde 30.</li>
        <li>Un comodín al mes cubre hasta 2 días seguidos sin hacer el reto.</li>
        <li>Si fallas sin comodín, la racha vuelve a 0, pero tus puntos se quedan.</li>
        <li>Los días sin reto publicado no rompen la racha.</li>
      </ul>

      <h2 class="subseccion">Modo prueba</h2>
      ${MODO_PRUEBA
        ? '<p class="nota">Estás en modo prueba.</p><a class="boton secundario" href="./">Salir del modo prueba</a>'
        : '<p class="nota">Abre cualquier reto, aunque no sea su día, sin que cuente para tus puntos ni tu racha.</p><a class="boton secundario" href="./?prueba">Abrir el modo prueba</a>'}
    </section>`;
}

/* ========= Acciones de las secciones (app.js las incorpora) ========= */
const accionesSecciones = {
  'filtro-ver': (b) => { filtroArchivo.ver = b.dataset.valor; render(); },
  'elegir-it': (b) => {
    elegirIt(b.dataset.it);
    if (ruta.seccion === 'recursos') location.hash = `#recursos/${prefIt}`;
    else render();
  },
};
