'use strict';
/* 365 lock-in: navegación y secciones Progreso, Archivo, Biblioteca y Perfil.
   Se carga antes que app.js; solo usa lo de app.js cuando se le llama. */

const SECCIONES = ['hoy', 'progreso', 'archivo', 'biblioteca', 'perfil', 'repaso'];
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const NOMBRE_DIA = { lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sábado', domingo: 'Domingo' };
let biblioteca = null;               // { capitulos: [{ dia, titulo, archivo }] }
const capitulos = {};                // dia -> { teoria, papers, fuentes } (o null si falta el archivo)
const filtroArchivo = { ver: 'todos', tema: '' };

/* ========= Navegación ========= */
function leerRuta() {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#\/?/, '');
  const [s, arg] = h.split('/');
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
    const listo = seccion === 'biblioteca' ? cargarBiblioteca() : cargarTodos();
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
  if (ruta.seccion === 'biblioteca') return ruta.arg ? htmlCapitulo(ruta.arg) : htmlBiblioteca();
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

/* ========= Biblioteca ========= */
async function cargarBiblioteca() {
  let cambio = false;
  if (!biblioteca) {
    try {
      const j = await (await fetch('biblioteca/indice.json')).json();
      biblioteca = { capitulos: (j.capitulos || []).filter((c) => c && c.dia && c.archivo) };
      cambio = true;
    } catch (e) {
      biblioteca = { capitulos: [], error: true };
      return true;
    }
  }
  await Promise.all(biblioteca.capitulos.filter((c) => !(c.dia in capitulos)).map(async (c) => {
    try {
      const resp = await fetch('biblioteca/' + encodeURIComponent(c.archivo));
      capitulos[c.dia] = resp.ok ? parsearCapitulo(await resp.text()) : null;
    } catch (e) { capitulos[c.dia] = null; }
    cambio = true;
  }));
  return cambio;
}

/* Un capítulo tiene tres apartados: «## Teoría», «## Papers» y «## Fuentes oficiales». */
function parsearCapitulo(texto) {
  const partes = { teoria: [], papers: [], fuentes: [] };
  let actual = null;
  for (const linea of texto.replace(/\r\n?/g, '\n').split('\n')) {
    const m = linea.match(/^##\s+(.*)$/);
    if (m) {
      const n = sinAcentos(m[1]);
      actual = n.startsWith('teoria') ? 'teoria' : n.startsWith('paper') ? 'papers' : n.startsWith('fuente') ? 'fuentes' : null;
      continue;
    }
    if (actual) partes[actual].push(linea);
  }
  const res = {};
  for (const k of Object.keys(partes)) res[k] = partes[k].join('\n').trim();
  return res;
}

function contarEnlaces(t) { return (t || '').split('\n').filter((l) => /^\s*[-*]\s+\S/.test(l)).length; }

function resumenCapitulo(c) {
  if (!c) return 'Vacío';
  const trozos = [];
  if (c.teoria) trozos.push('Teoría');
  const p = contarEnlaces(c.papers), f = contarEnlaces(c.fuentes);
  if (p) trozos.push(`${p} ${p === 1 ? 'paper' : 'papers'}`);
  if (f) trozos.push(`${f} ${f === 1 ? 'fuente oficial' : 'fuentes oficiales'}`);
  return trozos.length ? trozos.join(', ') : 'Vacío';
}

function htmlBiblioteca() {
  if (!biblioteca) return '<section class="seccion"><h1 class="titulo-seccion">Biblioteca</h1><p class="cargando">Cargando…</p></section>';
  if (biblioteca.error) return `<section class="seccion"><h1 class="titulo-seccion">Biblioteca</h1><p class="nota">No se pudo abrir biblioteca/indice.json. Si estás sin conexión, abre la app una vez con internet.</p></section>`;
  const [y, m, d] = hoyISO().split('-').map(Number);
  const hoy = DIAS_SEMANA[new Date(y, m - 1, d).getDay()];
  return `<section class="seccion">
      <h1 class="titulo-seccion">Biblioteca</h1>
      <p class="nota">Un capítulo por día de la semana, con teoría, papers y fuentes oficiales.</p>
      <ul class="capitulos">
        ${biblioteca.capitulos.map((c) => `<li><a class="fila-capitulo ${c.dia === hoy ? 'de-hoy' : ''}" href="#biblioteca/${encodeURIComponent(c.dia)}">
            <span class="cap-dia">${esc(NOMBRE_DIA[c.dia] || c.dia)}${c.dia === hoy ? '<span class="cap-hoy">hoy</span>' : ''}</span>
            <span class="cap-titulo">${esc(c.titulo)}</span>
            <span class="cap-estado">${c.dia in capitulos ? esc(resumenCapitulo(capitulos[c.dia])) : '…'}</span>
          </a></li>`).join('')}
      </ul>
    </section>`;
}

function htmlCapitulo(dia) {
  const c = biblioteca?.capitulos.find((x) => x.dia === dia);
  const volver = '<a class="volver" href="#biblioteca">Biblioteca</a>';
  if (!biblioteca || !(dia in capitulos)) return `<section class="seccion">${volver}<p class="cargando">Cargando…</p></section>`;
  if (!c) return `<section class="seccion">${volver}<p class="nota">Este capítulo no existe.</p></section>`;
  const cap = capitulos[dia];
  const vacio = !cap || (!cap.teoria && !cap.papers && !cap.fuentes);
  let cuerpo;
  if (vacio) {
    cuerpo = `<div class="vacio">
        <p>Este capítulo aún no tiene contenido.</p>
        <p class="nota">Para añadirlo, rellena el archivo <code>biblioteca/${esc(c.archivo)}</code> con sus tres apartados: Teoría, Papers y Fuentes oficiales.</p>
      </div>`;
  } else {
    const bloque = (titulo, t, vacioTexto) => `<h2 class="subseccion">${titulo}</h2>${t ? `<div class="${titulo === 'Teoría' ? 'texto-capitulo' : 'fuentes'}">${md(t)}</div>` : `<p class="nota">${vacioTexto}</p>`}`;
    cuerpo = bloque('Teoría', cap.teoria, 'Sin teoría todavía.')
      + bloque('Papers', cap.papers, 'Sin papers todavía.')
      + bloque('Fuentes oficiales', cap.fuentes, 'Sin fuentes oficiales todavía.');
  }
  return `<section class="seccion">
      ${volver}
      <p class="fecha">${esc(NOMBRE_DIA[c.dia] || c.dia)}</p>
      <h1 class="titulo-capitulo">${esc(c.titulo)}</h1>
      ${cuerpo}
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
