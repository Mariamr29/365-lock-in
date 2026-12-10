'use strict';
/* 365 lock-in: repaso espaciado.
   Lo que fallas (preguntas no acertadas a la primera, flashcards que no sabías, comprobaciones falladas)
   entra en el repaso y vuelve a salir al cabo de 1 día; si lo aciertas, a los 3, 7 y 21 días;
   si lo aciertas en la etapa de 21 días, queda aprendido. Si lo fallas, vuelve a empezar.
   Se guarda dentro del progreso (datos.historial), así que se sincroniza con la nube:
     «repaso:it:fecha:tipoN»  un elemento   { it, fecha, tipo, i, etapa, entrada, vuelve, aprendido, rev }
     «repasodia:fecha»        el repaso de ese día   { ids: [...], res: { id: 'si' | 'no' } }
   Se carga antes que app.js y solo usa lo de app.js cuando se le llama. */

const ETAPAS = [1, 3, 7, 21];          // días hasta que vuelve, según la etapa
const MAX_REPASO = 10;                 // elementos como máximo al día
const PUNTOS_REPASO = 2;               // por elemento repasado, aciertes o no
const MAX_PUNTOS_REPASO = 10;          // como máximo al día (antes del multiplicador)

function idRepaso(it, fecha, tipo, i) { return `repaso:${it}:${fecha}:${tipo}${i}`; }
function claveSesion(fecha) { return 'repasodia:' + fecha; }
function esClaveRepaso(k) { return k.startsWith('repaso:') || k.startsWith('repasodia:'); }
function puntosRepaso(n) { return Math.min(MAX_PUNTOS_REPASO, PUNTOS_REPASO * n); }

/* Lo que falló en un reto. Solo el formato nuevo (varias preguntas): el antiguo no se repasa. */
function fallosDe(r, rt) {
  const out = [];
  if (!r || !rt || rt.formato !== 2) return out;
  rt.preguntas.forEach((p, i) => {
    const q = r.q?.[i];
    if (q?.fin && (!q.ok || q.n > 1)) out.push({ tipo: 'q', i });
  });
  if (rt.flashcards) (r.fc || []).forEach((x, i) => { if (x === 'no') out.push({ tipo: 'f', i }); });
  else if (rt.comprobacion && r.comprobacion !== null && r.comprobacion !== undefined
    && rt.comprobacion.opciones[r.comprobacion]?.correcta !== true) out.push({ tipo: 'c', i: 0 });
  return out;
}

/* Mete en el repaso lo fallado que aún no está. Lo aprendido no vuelve a entrar. Devuelve true si añade algo. */
function sincronizarRepaso() {
  if (MODO_PRUEBA) return false;
  const hoy = hoyISO();
  let cambio = false;
  for (const [k, r] of Object.entries(datos.historial)) {
    if (esClaveRepaso(k)) continue;
    const { it, fecha } = partirClave(k);
    if (!ITINERARIOS[it] || fecha > hoy) continue;
    const rt = retoDe(it, fecha);
    for (const f of fallosDe(r, rt)) {
      const id = idRepaso(it, fecha, f.tipo, f.i);
      if (datos.historial[id]) continue;
      datos.historial[id] = { it, fecha, tipo: f.tipo, i: f.i, etapa: 0, entrada: hoy, vuelve: sumarDias(hoy, 1), aprendido: false, rev: 0 };
      cambio = true;
    }
  }
  return cambio;
}

function elementosRepaso() {
  return Object.entries(datos.historial)
    .filter(([k, v]) => k.startsWith('repaso:') && v && typeof v === 'object')
    .map(([id, v]) => ({ id, ...v }));
}

function porAntiguedad(a, b) {
  return String(a.vuelve).localeCompare(String(b.vuelve)) || String(a.entrada).localeCompare(String(b.entrada)) || a.id.localeCompare(b.id);
}

/* Lo que toca hoy: los que llevan más tiempo pendientes primero. */
function pendientesRepaso(hoy = hoyISO()) {
  return elementosRepaso().filter((e) => !e.aprendido && e.vuelve && e.vuelve <= hoy).sort(porAntiguedad);
}

/* El repaso de hoy. Se fija la lista la primera vez (máximo 10) para que no cambie durante el día. */
function sesionRepaso(crear = false) {
  if (MODO_PRUEBA) return null;
  const k = claveSesion(hoyISO());
  if (!datos.historial[k] && crear) {
    const ids = pendientesRepaso().slice(0, MAX_REPASO).map((e) => e.id);
    if (!ids.length) return null;
    datos.historial[k] = { ids, res: {} };
    persistir();
  }
  const s = datos.historial[k];
  return s && Array.isArray(s.ids) && s.ids.length ? s : null;
}

/* Lo que hay que enseñar de cada elemento: la pregunta o la flashcard original. */
function contenidoRepaso(e) {
  const rt = retoDe(e.it, e.fecha);
  if (!rt) return null;
  const tema = temaDeReto(rt, e.it);
  if (e.tipo === 'f') {
    const c = rt.flashcards?.[e.i];
    return c && { tipo: 'f', c, resumen: c.frente, tema };
  }
  if (e.tipo === 'q') {
    const p = rt.preguntas?.[e.i];
    return p && { tipo: 'q', p, solucion: p.solucion, resumen: resumenTexto(p.texto), tema };
  }
  if (e.tipo === 'c') {
    const p = rt.comprobacion;
    return p && { tipo: 'q', p, solucion: p.explicacion, resumen: resumenTexto(p.texto) || 'Pregunta de comprobación', tema };
  }
  return null;
}

function resumenTexto(t) {
  const plano = String(t || '').replace(/[#*`>_]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
  return plano.length > 90 ? plano.slice(0, 88).replace(/\s+\S*$/, '') + '…' : plano;
}

function textoEtapa(etapa) { const d = ETAPAS[etapa] ?? 1; return d === 1 ? '1 día' : `${d} días`; }

function cuandoVuelve(e) {
  if (e.aprendido) return 'Aprendido';
  const hoy = hoyISO();
  if (!e.vuelve || e.vuelve <= hoy) return 'Hoy';
  if (e.vuelve === sumarDias(hoy, 1)) return 'Mañana';
  return 'El ' + fechaCorta(e.vuelve).replace(/ \d{4}$/, '');
}

/* Apunta la respuesta del repaso y mueve el elemento de etapa. */
function responderRepaso(id, acierto) {
  const s = sesionRepaso();
  const e = datos.historial[id];
  if (!s || !e || s.res[id] || !s.ids.includes(id)) return;
  const hoy = hoyISO();
  s.res[id] = acierto ? 'si' : 'no';
  e.rev = (e.rev || 0) + 1;
  e.ultima = hoy;
  if (acierto && e.etapa >= ETAPAS.length - 1) { e.aprendido = true; e.vuelve = null; }
  else if (acierto) { e.etapa += 1; e.vuelve = sumarDias(hoy, ETAPAS[e.etapa]); }
  else { e.etapa = 0; e.vuelve = sumarDias(hoy, 1); }
  persistir();
}

/* ========= Tarjeta «Repaso de hoy» ========= */
function marcaIt(it) {
  return it === 'puente'
    ? '<span class="marca-puente" aria-hidden="true"></span>'
    : `<span class="punto-it it-${it}" aria-hidden="true"></span>`;
}

function htmlTarjetaRepaso() {
  const s = sesionRepaso();
  if (!s) return '';
  const total = s.ids.length;
  const hechos = s.ids.filter((id) => s.res[id]).length;
  const pend = total - hechos;
  const abierta = abierto === 'repaso';
  return `<section class="tarjeta-it it-repaso ${abierta ? 'abierta' : ''} ${pend ? '' : 'terminada'}" id="tarjeta-repaso">
      <button class="tarjeta-cab" data-accion="abrir-tarjeta" data-it="repaso" aria-expanded="${abierta}">
        <span class="tc-texto">
          <span class="tc-it">Repaso espaciado</span>
          <span class="tc-titulo">Repaso de hoy&nbsp;· ${pend ? `${pend} ${pend === 1 ? 'pendiente' : 'pendientes'}` : 'hecho'}</span>
        </span>
        <span class="tc-estado"><strong>+${fmt(puntosRepaso(hechos))}</strong> de ${puntosRepaso(total)}<span class="tc-sub">${hechos} de ${total}</span></span>
      </button>
      ${abierta ? `<div class="tarjeta-cuerpo">${htmlRepasoCuerpo(s)}</div>` : ''}
    </section>`;
}

function htmlCabeceraElemento(e, x, n, total) {
  return `<p class="rep-donde">${marcaIt(e.it)}<span class="res-it it-${e.it}">${ITINERARIOS[e.it].nombre}</span>${esc(x.tema)}</p>
    <p class="rep-contador">${n} de ${total}. Etapa: ${textoEtapa(e.etapa)}</p>`;
}

function htmlRepasoCuerpo(s) {
  const total = s.ids.length;
  // Recién respondida una pregunta: se ve si estaba bien y la solución.
  if (ui.rVisto && s.res[ui.rVisto.id]) {
    const e = { id: ui.rVisto.id, ...datos.historial[ui.rVisto.id] };
    const x = contenidoRepaso(e);
    const quedan = s.ids.some((id) => !s.res[id]);
    const n = s.ids.indexOf(e.id) + 1;
    return `<div class="rep-elemento it-${e.it}">
        ${x ? htmlCabeceraElemento({ ...e, etapa: ui.rVisto.etapa }, x, n, total) : ''}
        ${x ? `<div class="enunciado">${md(x.p.texto)}</div>` : ''}
        ${ui.rVisto.ok
          ? '<p class="resultado ok">Correcta.</p>'
          : `<p class="resultado mal">No es correcta. Respuesta correcta: ${x ? htmlRespuestaCorrecta(x.p) : ''}</p>`}
        ${x?.solucion ? `<div class="solucion"><h3>Solución paso a paso</h3>${md(x.solucion)}</div>` : ''}
        <p class="nota">${ui.rVisto.ok ? (e.aprendido ? 'Aprendida: ya no vuelve a salir.' : `Vuelve ${cuandoVuelve(e).toLowerCase()}, dentro de ${textoEtapa(e.etapa)}.`) : 'Vuelve mañana.'}</p>
        ${botonClaude({ donde: 'rep', id: e.id, hecha: '1' })}
        <button class="boton" data-accion="rep-siguiente">${quedan ? 'Siguiente' : 'Ver el resumen'}</button>
      </div>`;
  }
  const id = s.ids.find((x) => !s.res[x]);
  if (!id) return htmlResumenRepaso(s);
  const e = { id, ...datos.historial[id] };
  const x = contenidoRepaso(e);
  const n = s.ids.indexOf(id) + 1;
  if (!x) {
    return `<p class="mensaje mal">No se ha podido abrir este elemento: el reto del ${esc(fechaCorta(e.fecha))} no está guardado en el móvil. Abre la app una vez con internet.</p>
      <button class="boton secundario" data-accion="rep-saltar" data-id="${esc(id)}">Pasar al siguiente</button>`;
  }
  let h = `<div class="rep-elemento it-${e.it}">${htmlCabeceraElemento(e, x, n, total)}`;
  if (x.tipo === 'f') {
    h += `<div class="flashcard ${ui.rVuelta ? 'vuelta' : ''}">
        <p class="fc-frente">${inline(x.c.frente)}</p>
        ${ui.rVuelta ? `<div class="fc-dorso">${md(x.c.dorso)}</div>` : ''}
      </div>
      ${ui.rVuelta
        ? `<div class="fc-botones"><button class="boton" data-accion="rep-si">La sabía</button><button class="boton secundario" data-accion="rep-no">No la sabía</button></div>`
        : '<button class="boton" data-accion="rep-voltear">Ver la respuesta</button><p class="nota">Piensa la respuesta antes de darle la vuelta.</p>'}
      ${ui.rVuelta ? botonClaude({ donde: 'rep', id }) : ''}`;
  } else {
    const p = x.p;
    h += `<div class="enunciado">${md(p.texto)}</div><div class="respuesta">`;
    if (p.tipo === 'numerica') {
      h += `<div class="fila-respuesta">
          <input id="resp-r" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta" aria-label="Tu respuesta en ${esc(p.unidad)}">
          <span class="unidad">${esc(p.unidad)}</span>
        </div>
        <p class="nota">Un solo intento, sin pista. Decimales con coma. Margen aceptado: ±${fmt(p.tolerancia)} %.</p>`;
    } else {
      h += `<div class="opciones">${p.opciones.map((o, k) => `
          <label class="opcion"><input type="radio" name="op-r" value="${k}"><span>${inline(o.texto)}</span></label>`).join('')}
        </div><p class="nota">Un solo intento, sin pista.</p>`;
    }
    h += `<button class="boton" data-accion="rep-comprobar">Comprobar</button>${htmlMensaje(ui.msg.r)}</div>${botonClaude({ donde: 'rep', id })}`;
  }
  return h + '</div>';
}

function htmlResumenRepaso(s) {
  const si = s.ids.filter((id) => s.res[id] === 'si').length;
  const filas = s.ids.map((id) => {
    const e = { id, ...datos.historial[id] };
    const x = contenidoRepaso(e);
    return `<li class="it-${e.it}">
        <span class="rep-res ${s.res[id] === 'si' ? 'si' : 'no'}" aria-label="${s.res[id] === 'si' ? 'La sabías' : 'No la sabías'}">${s.res[id] === 'si' ? '✓' : '✗'}</span>
        <span class="rep-texto">${x ? inline(x.resumen) : esc(fechaCorta(e.fecha))}<span class="rep-tema">${marcaIt(e.it)}${x ? esc(x.tema) : ''}</span></span>
        <span class="rep-cuando">${esc(cuandoVuelve(e))}</span>
      </li>`;
  }).join('');
  return `<p class="resultado ok">Repaso hecho: sabías ${si} de ${s.ids.length}.</p>
    <p class="nota">Sumas +${fmt(puntosRepaso(s.ids.length))} antes del multiplicador de racha. Cuándo vuelve cada uno:</p>
    <ul class="rep-lista">${filas}</ul>`;
}

function comprobarRepaso() {
  const s = sesionRepaso();
  const id = s?.ids.find((x) => !s.res[x]);
  if (!id || ui.rVisto) return;
  const e = { id, ...datos.historial[id] };
  const x = contenidoRepaso(e);
  if (!x || x.tipo !== 'q') return;
  let valor;
  if (x.p.tipo === 'numerica') {
    valor = $('resp-r')?.value ?? '';
    if (parseNumero(valor) === null) { ui.msg.r = { tipo: 'aviso', texto: 'Escribe un número, por ejemplo 1234,5.' }; render(); return; }
  } else {
    const sel = document.querySelector('input[name="op-r"]:checked');
    if (!sel) { ui.msg.r = { tipo: 'aviso', texto: 'Elige una opción.' }; render(); return; }
    valor = sel.value;
  }
  const ok = esCorrecta(x.p, valor);
  ui.msg.r = null;
  ui.rVisto = { id, ok, etapa: e.etapa, valor };
  ui.celebrar = true;
  responderRepaso(id, ok);
  render('tarjeta-repaso');
}

function marcarRepasoFlashcard(ok) {
  const s = sesionRepaso();
  const id = s?.ids.find((x) => !s.res[x]);
  if (!id || !ui.rVuelta) return;
  ui.rVuelta = false;
  ui.celebrar = true;
  responderRepaso(id, ok);
  render('tarjeta-repaso');
}

const accionesRepaso = {
  'rep-voltear': () => { ui.rVuelta = true; render(); },
  'rep-si': () => marcarRepasoFlashcard(true),
  'rep-no': () => marcarRepasoFlashcard(false),
  'rep-comprobar': () => comprobarRepaso(),
  'rep-siguiente': () => { ui.rVisto = null; render('tarjeta-repaso'); },
  'rep-saltar': (b) => {
    // Sin el reto no se puede enseñar: cuenta como no sabida para que vuelva mañana.
    responderRepaso(b.dataset.id, false);
    render('tarjeta-repaso');
  },
};

/* ========= Archivo: «Para repasar» ========= */
function htmlListaRepaso(it) {
  const todos = elementosRepaso().filter((e) => e.it === it || e.it === 'puente');
  const activos = todos.filter((e) => !e.aprendido).sort(porAntiguedad);
  const aprendidos = todos.length - activos.length;
  const filas = activos.map((e) => {
    const x = contenidoRepaso(e);
    return `<li class="it-${e.it}"><a class="rep-fila" href="#repaso/${e.it}/${e.fecha}">
        <span class="rep-texto">${x ? inline(x.resumen) : esc(fechaCorta(e.fecha))}
          <span class="rep-tema">${marcaIt(e.it)}${x ? esc(x.tema) : ''}, ${esc(fechaCorta(e.fecha).replace(/ \d{4}$/, ''))}</span>
        </span>
        <span class="rep-cuando"><strong>${esc(cuandoVuelve(e))}</strong>Etapa: ${textoEtapa(e.etapa)}</span>
      </a></li>`;
  }).join('');
  return `<p class="contador-aprendidos"><strong>${aprendidos}</strong> ${aprendidos === 1 ? 'aprendido' : 'aprendidos'}: los acertaste en la etapa de 21 días.</p>
    ${activos.length
      ? `<ul class="rep-lista archivo-repaso">${filas}</ul>`
      : '<p class="nota">No tienes nada pendiente de repasar en este itinerario.</p>'}`;
}
