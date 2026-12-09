'use strict';
/* 365 lock-in: navegación y secciones Progreso, Archivo, Recursos y Perfil.
   Se carga antes que app.js; solo usa lo de app.js cuando se le llama. */

const SECCIONES = ['hoy', 'progreso', 'archivo', 'recursos', 'perfil', 'repaso'];
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
let recursos = null;                 // { temas: [{ id, titulo, archivo }] }
const temasRecursos = {};            // id del tema -> categorías con apuntes y recursos (null si falta el archivo)
const filtroArchivo = { ver: 'todos', tema: '' };

/* ========= Navegación ========= */
function leerRuta() {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#\/?/, '');
  let [s, arg] = h.split('/');
  if (s === 'biblioteca') { s = 'recursos'; arg = null; }   // enlaces antiguos
  return { seccion: SECCIONES.includes(s) ? s : 'hoy', arg: arg ? decodeURIComponent(arg) : null };
}

async function alCambiarRuta() {
  ruta = leerRuta();
  if (vista.tipo === 'login') return;
  window.scrollTo(0, 0);
  if (ruta.seccion === 'hoy') {
    if (contexto === 'hoy' && fechaCargada === hoyISO() && vista.tipo !== 'cargando') render();
    else await iniciarVista();
  } else if (ruta.seccion === 'repaso') {
    const e = indice.find((x) => x.fecha === ruta.arg && x.fecha < hoyISO());
    if (!e) { location.hash = '#archivo'; return; }
    delete pruebaMem[e.fecha];         // cada repaso empieza de cero
    await abrirReto(e, 'repaso');
  } else {
    render();
    const seccion = ruta.seccion;
    const listo = seccion === 'recursos' ? Promise.all([cargarRecursos(), cargarTodos()]).then((x) => x.some(Boolean)) : cargarTodos();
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
  const pendientes = indice.filter((e) => e.fecha <= hoyISO() && !(e.archivo in retosCache));
  if (!pendientes.length) return false;
  await Promise.all(pendientes.map((e) => obtenerReto(e).catch(() => { retosCache[e.archivo] = null; })));
  return true;
}

function retoDe(fecha) {
  const e = indice.find((x) => x.fecha === fecha);
  return e ? retosCache[e.archivo] : undefined;
}

/* «Miércoles · Mercado de carbono · Bloque 1» → «Mercado de carbono» */
function temaLimpio(t) {
  const partes = String(t || '').split('·').map((s) => s.trim()).filter(Boolean)
    .filter((p) => !DIAS_SEMANA.includes(sinAcentos(p)) && !/^bloque\b/i.test(p));
  return partes.join(', ') || 'Sin tema';
}

/* Las preguntas respondidas de un día (acertando o rindiéndose), incluida la de comprobación. */
function respuestasDia(r, rt) {
  const res = [];
  if (!r || !rt) return res;
  if (rt.formato === 2) {
    rt.preguntas.forEach((p, i) => { const q = r.q?.[i]; if (q?.fin) res.push({ ok: !!q.ok, nivel: p.nivel }); });
  } else {
    if (r.acierto || (r.intento && r.paso !== 'basica')) res.push({ ok: !!r.acierto, nivel: 'basica' });
    if (rt.avanzada.tipo !== 'abierta' && (r.aciertoA || (r.paso === 'solucion' && r.intentosA > 0))) res.push({ ok: !!r.aciertoA, nivel: 'avanzada' });
  }
  if (r.comprobacion !== null && r.comprobacion !== undefined) {
    res.push({ ok: rt.comprobacion.opciones[r.comprobacion]?.correcta === true, nivel: 'comprobacion' });
  }
  return res;
}

function empezado(r) {
  if (!r) return false;
  return !!(r.intento || r.intentosB > 0 || (r.q || []).some((q) => q?.n > 0) || (r.fase && r.fase !== 'teoria'));
}

function estadisticasTemas() {
  const mapa = {};
  const hoy = hoyISO();
  for (const [f, r] of Object.entries(datos.historial)) {
    if (f > hoy) continue;
    const rt = retoDe(f);
    const resp = respuestasDia(r, rt);
    if (!resp.length) continue;
    const t = temaLimpio(rt.tema);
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
  for (const f of Object.keys(est.puntosDia)) {
    const r = datos.historial[f];
    const rt = retoDe(f);
    if (retoCompleto(r)) completos++;
    if (rt && puntosBase(r) >= puntosMaximos(rt)) plenos++;
    avanzadas += respuestasDia(r, rt).filter((x) => x.nivel === 'avanzada' && x.ok).length;
  }
  return [
    { nombre: 'Primer reto', texto: 'Termina el nivel básico de un reto.', actual: est.diasHechos, meta: 1 },
    { nombre: 'Pleno', texto: 'Consigue todos los puntos de un día.', actual: plenos, meta: 1 },
    { nombre: 'Una semana', texto: 'Llega a 7 días de racha.', actual: est.mejorRacha, meta: 7 },
    { nombre: 'Dos semanas', texto: 'Llega a 14 días de racha.', actual: est.mejorRacha, meta: 14 },
    { nombre: 'Un mes', texto: 'Llega a 30 días de racha.', actual: est.mejorRacha, meta: 30 },
    { nombre: '30 retos', texto: 'Completa 30 retos, hasta la pregunta de comprobación.', actual: completos, meta: 30 },
    { nombre: '100 retos', texto: 'Completa 100 retos.', actual: completos, meta: 100 },
    { nombre: 'Nivel avanzado', texto: 'Acierta 10 preguntas avanzadas.', actual: avanzadas, meta: 10 },
    { nombre: 'Año completo', texto: 'Haz 365 retos.', actual: est.diasHechos, meta: 365 },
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
  const completos = Object.keys(est.puntosDia).filter((f) => retoCompleto(datos.historial[f])).length;
  const temas = estadisticasTemas();
  const faltanRetos = indice.some((e) => e.fecha <= hoyISO() && !(e.archivo in retosCache));

  return `<section class="seccion">
      <h1 class="titulo-seccion">Progreso</h1>
      ${htmlFranja(est, true)}
      <ul class="leyenda">
        <li><span class="muestra m-completo"></span>Completo</li>
        <li><span class="muestra m-parcial"></span>Solo nivel básico</li>
        <li><span class="muestra m-comodin"></span>Comodín</li>
        <li><span class="muestra m-fallo"></span>Perdido</li>
      </ul>
      <dl class="cifras">
        <div><dt>Puntos</dt><dd>${fmt(est.total)}</dd><p>${completos} ${completos === 1 ? 'reto completado' : 'retos completados'}</p></div>
        <div><dt>Racha</dt><dd>${est.racha} <small>${est.racha === 1 ? 'día' : 'días'}</small></dd><p>Mejor racha: ${est.mejorRacha}</p></div>
        <div><dt>Multiplicador hoy</dt><dd>x${fmt(multHoy)}</dd><p>${siguiente ? `x${fmt(multiplicador(siguiente))} con ${siguiente - rachaHoy} ${siguiente - rachaHoy === 1 ? 'día' : 'días'} más de racha` : 'Tienes el máximo'}</p></div>
        <div><dt>Comodín de ${esc(mes)}</dt><dd>${comodinLibre ? 'Disponible' : 'Gastado'}</dd><p>Cubre 1 o 2 días seguidos sin reto.</p></div>
      </dl>
      <h2 class="subseccion">Acierto por tema</h2>
      ${temas.length ? `<ul class="temas">${temas.map((t) => {
        const pct = Math.round((t.ok / t.total) * 100);
        return `<li class="${pct < 60 ? 'flojo' : ''}">
            <div class="tema-fila"><span>${esc(t.tema)}</span><strong>${pct} %</strong></div>
            <div class="tema-barra" role="img" aria-label="${pct} % de acierto"><span style="width:${pct}%"></span></div>
            <p class="nota">${t.ok} de ${t.total} ${t.total === 1 ? 'pregunta acertada' : 'preguntas acertadas'}${pct < 60 ? '. Conviene repasarlo.' : ''}</p>
          </li>`;
      }).join('')}</ul>
      <p class="nota">Cuenta todas las preguntas que has respondido, también la de comprobación. Las que terminaste rindiéndote cuentan como falladas.</p>`
      : `<p class="nota">${faltanRetos ? 'Cargando tus retos…' : 'Aún no has respondido ninguna pregunta. Haz el reto de hoy para empezar.'}</p>`}
    </section>`;
}

/* ========= Archivo ========= */
function htmlArchivo() {
  const hoy = hoyISO();
  const filas = indice.filter((e) => e.fecha <= hoy).slice().reverse().map((e) => {
    const rt = retosCache[e.archivo];
    const r = datos.historial[e.fecha];
    const resp = respuestasDia(r, rt);
    let estado, clase;
    if (retoCompleto(r)) { estado = 'Completo'; clase = 'completo'; }
    else if (empezado(r)) { estado = 'A medias'; clase = 'medias'; }
    else if (e.fecha === hoy) { estado = 'Pendiente'; clase = 'pendiente'; }
    else { estado = 'Sin hacer'; clase = 'sin-hacer'; }
    return { e, rt, estado, clase, repasar: resp.some((x) => !x.ok), tema: rt ? temaLimpio(rt.tema) : '' };
  });
  const temas = [...new Set(filas.map((f) => f.tema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const visibles = filas.filter((f) => (filtroArchivo.ver !== 'repasar' || f.repasar) && (!filtroArchivo.tema || f.tema === filtroArchivo.tema));
  const nRepasar = filas.filter((f) => f.repasar).length;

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
    lista += `<li><a class="fila-archivo" href="${f.e.fecha === hoy ? '#hoy' : `#repaso/${f.e.fecha}`}">
        <span class="fa-fecha"><strong>${d}</strong>${esc(dia)}</span>
        <span class="fa-texto">
          <span class="fa-titulo">${titulo}</span>
          ${f.tema ? `<span class="fa-tema">${esc(f.tema)}</span>` : ''}
          ${f.repasar ? '<span class="etiqueta-repasar">Para repasar</span>' : ''}
        </span>
        <span class="fa-estado ${f.clase}">${f.estado}</span>
      </a></li>`;
  }
  if (mesActual) lista += '</ul>';

  const vacio = !filas.length
    ? '<p class="nota">Aquí aparecerán tus retos a partir de mañana.</p>'
    : !visibles.length
      ? `<p class="nota">${filtroArchivo.ver === 'repasar' ? 'No tienes retos con preguntas falladas.' : 'No hay retos de este tema.'}</p>`
      : '';

  return `<section class="seccion">
      <h1 class="titulo-seccion">Archivo</h1>
      <p class="nota">Toca un reto pasado para repetirlo. Los repasos no suman puntos ni cambian tu racha.</p>
      <div class="filtros" role="group" aria-label="Filtrar retos">
        <button class="filtro" data-accion="filtro-ver" data-valor="todos" aria-pressed="${filtroArchivo.ver === 'todos'}">Todos</button>
        <button class="filtro" data-accion="filtro-ver" data-valor="repasar" aria-pressed="${filtroArchivo.ver === 'repasar'}">Para repasar${nRepasar ? ` (${nRepasar})` : ''}</button>
        ${temas.length > 1 ? `<select id="filtro-tema" class="filtro-tema" aria-label="Filtrar por tema">
            <option value="">Todos los temas</option>
            ${temas.map((t) => `<option value="${esc(t)}" ${t === filtroArchivo.tema ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>` : ''}
      </div>
      ${lista}${vacio}
    </section>`;
}

/* ========= Recursos =========
   Un archivo por tema en recursos/. Dentro, un apartado «## Tipo» por categoría.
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

async function cargarRecursos() {
  let cambio = false;
  if (!recursos) {
    try {
      const j = await (await fetch('recursos/indice.json')).json();
      recursos = { temas: (j.temas || []).filter((t) => t && t.id && t.archivo) };
      cambio = true;
    } catch (e) {
      recursos = { temas: [], error: true };
      return true;
    }
  }
  await Promise.all(recursos.temas.filter((t) => !(t.id in temasRecursos)).map(async (t) => {
    try {
      const resp = await fetch('recursos/' + encodeURIComponent(t.archivo));
      temasRecursos[t.id] = resp.ok ? parsearRecursos(await resp.text()) : null;
    } catch (e) { temasRecursos[t.id] = null; }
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

function temaInicialRecursos() {
  const rt = retoDe(hoyISO());
  if (rt) {
    const t = sinAcentos(temaLimpio(rt.tema));
    const deHoy = recursos.temas.find((x) => sinAcentos(x.titulo) === t);
    if (deHoy) return deHoy.id;
  }
  return recursos.temas[0]?.id;
}

function htmlRecurso(r) {
  const e = enlaceSeguro(r.enlace);
  const titulo = e
    ? `<a class="recurso-titulo" href="${esc(e.href)}" target="_blank" rel="noopener">${esc(r.titulo)}</a>`
    : `<span class="recurso-titulo">${esc(r.titulo)}</span>`;
  const nivel = r.nivel ? `<span class="nivel ${r.nivel}">${r.nivel === 'avanzado' ? 'Avanzado' : 'Básico'}</span>` : '';
  return `<li class="recurso">
      <div class="recurso-cabeza">${titulo}${nivel}</div>
      ${e ? `<span class="recurso-web">${esc(e.web)}</span>` : ''}
      ${r.descripcion ? `<p class="recurso-desc">${inline(r.descripcion)}</p>` : ''}
    </li>`;
}

function htmlRecursos() {
  const cab = '<h1 class="titulo-seccion">Recursos</h1>';
  if (!recursos) return `<section class="seccion">${cab}<p class="cargando">Cargando…</p></section>`;
  if (recursos.error || !recursos.temas.length) {
    return `<section class="seccion">${cab}<p class="nota">No se pudo abrir recursos/indice.json. Si estás sin conexión, abre la app una vez con internet.</p></section>`;
  }
  const id = recursos.temas.some((t) => t.id === ruta.arg) ? ruta.arg : temaInicialRecursos();
  const tema = recursos.temas.find((t) => t.id === id);
  const pestanas = `<div class="pestanas" role="tablist" aria-label="Temas">
      ${recursos.temas.map((t) => `<a role="tab" class="pestana" href="#recursos/${encodeURIComponent(t.id)}" aria-selected="${t.id === id}" ${t.id === id ? 'id="pestana-activa"' : ''}>${esc(t.titulo)}</a>`).join('')}
    </div>`;
  let cuerpo;
  if (!(id in temasRecursos)) cuerpo = '<p class="cargando">Cargando…</p>';
  else {
    const datosTema = temasRecursos[id];
    let abierta = false;
    cuerpo = '<div class="categorias">' + CATEGORIAS.map((c) => {
      const d = datosTema?.[c.id] || { apuntes: '', recursos: [] };
      const n = d.recursos.length;
      const vacia = !n && !d.apuntes;
      const meta = vacia ? 'Vacío'
        : [d.apuntes ? 'Tus apuntes' : '', n ? `${n} ${n === 1 ? 'recurso' : 'recursos'}` : ''].filter(Boolean).join(' y ');
      const abrir = !vacia && !abierta;
      if (abrir) abierta = true;
      return `<details class="categoria ${vacia ? 'vacia' : ''}" ${abrir ? 'open' : ''}>
          <summary><span class="cat-nombre">${c.nombre}</span><span class="cat-meta">${meta}</span></summary>
          <div class="cat-cuerpo">
            ${d.apuntes ? `<div class="apuntes">${md(d.apuntes)}</div>` : ''}
            ${n ? `<ul class="lista-recursos ${d.apuntes ? 'con-apuntes' : ''}">${d.recursos.map(htmlRecurso).join('')}</ul>` : ''}
            ${vacia ? `<p class="nota">Aún no hay recursos. Añádelos en <code>recursos/${esc(tema.archivo)}</code>, en el apartado «## ${c.nombre}».</p>` : ''}
          </div>
        </details>`;
    }).join('') + '</div>';
  }
  return `<section class="seccion">${cab}${pestanas}${cuerpo}</section>`;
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
        <li>Responder la pregunta de comprobación: +5.</li>
        <li>El día cuenta para la racha al terminar el nivel básico.</li>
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
};
