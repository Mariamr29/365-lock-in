'use strict';
/* 365 lock-in: cuentas y copia en la nube con Supabase.
   Solo se activa si config.js tiene la dirección y la clave del proyecto.
   El móvil sigue guardando todo localmente; la nube es una copia que se
   sincroniza al entrar, al guardar y al recuperar la conexión. */

const Nube = (() => {
  const CFG = (typeof window !== 'undefined' && window.CONFIG_365) || {};
  const URL_BASE = (CFG.supabaseUrl || '').replace(/\/+$/, '');
  const CLAVE_API = CFG.supabaseClave || '';
  const CLAVE_SESION = '365lockin.sesion';
  let sesion = leerSesion();
  let refrescando = null;
  let temporizador = null;
  let estado = { tipo: 'ok', texto: '' };

  function activa() { return !!(URL_BASE && CLAVE_API); }
  function haySesion() { return !!sesion; }
  function correo() { return sesion?.user?.email || ''; }

  function leerSesion() {
    try { return JSON.parse(localStorage.getItem(CLAVE_SESION)); } catch (e) { return null; }
  }
  function guardarSesion(s) {
    sesion = s;
    if (s) localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
    else localStorage.removeItem(CLAVE_SESION);
  }
  function sesionDesdeRespuesta(j) {
    return {
      access_token: j.access_token,
      refresh_token: j.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      user: { id: j.user?.id, email: j.user?.email },
    };
  }

  const TRADUCCIONES = {
    invalid_credentials: 'Correo o contraseña incorrectos.',
    invalid_grant: 'Correo o contraseña incorrectos.',
    email_not_confirmed: 'Tienes que confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.',
    user_already_exists: 'Ya existe una cuenta con ese correo. Pulsa «Entrar».',
    weak_password: 'La contraseña es demasiado débil. Usa al menos 6 caracteres.',
    signup_disabled: 'No se pueden crear cuentas nuevas.',
    email_address_invalid: 'Ese correo no parece válido.',
    over_email_send_rate_limit: 'Demasiados intentos. Espera unos minutos.',
    over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
  };

  async function pedir(ruta, opciones = {}) {
    const cabeceras = { apikey: CLAVE_API, 'Content-Type': 'application/json', ...(opciones.cabeceras || {}) };
    const resp = await fetch(URL_BASE + ruta, { method: opciones.metodo || 'GET', headers: cabeceras, body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined });
    const texto = await resp.text();
    let j = null;
    try { j = texto ? JSON.parse(texto) : null; } catch (e) { /* respuesta sin JSON */ }
    if (!resp.ok) {
      const codigo = j?.error_code || j?.error || '';
      const err = new Error(TRADUCCIONES[codigo] || j?.msg || j?.error_description || j?.message || `Error ${resp.status}`);
      err.status = resp.status;
      err.codigo = codigo;
      throw err;
    }
    return j;
  }

  /* ---- Cuentas ---- */
  async function entrar(email, contrasena) {
    const j = await pedir('/auth/v1/token?grant_type=password', { metodo: 'POST', cuerpo: { email, password: contrasena } });
    alEntrar(sesionDesdeRespuesta(j));
  }

  async function crearCuenta(email, contrasena) {
    const j = await pedir('/auth/v1/signup', { metodo: 'POST', cuerpo: { email, password: contrasena } });
    if (j?.access_token) { alEntrar(sesionDesdeRespuesta(j)); return { dentro: true }; }
    return { dentro: false };   // Supabase pide confirmar el correo antes
  }

  function alEntrar(s) {
    // Si en este móvil había progreso de OTRA cuenta, se descarta del móvil (sigue en su nube).
    if (datos.usuario && datos.usuario !== s.user.id) datos.historial = {};
    datos.usuario = s.user.id;
    guardarLocal();
    guardarSesion(s);
  }

  async function salir() {
    const token = sesion?.access_token;
    guardarSesion(null);
    datos = { version: 1, historial: {} };
    localStorage.removeItem(CLAVE);
    if (token) pedir('/auth/v1/logout', { metodo: 'POST', cabeceras: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }

  async function token() {
    if (!sesion) throw new Error('Sin sesión');
    if (sesion.expires_at - Date.now() / 1000 > 60) return sesion.access_token;
    if (!refrescando) {
      refrescando = pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', cuerpo: { refresh_token: sesion.refresh_token } })
        .then((j) => { guardarSesion(sesionDesdeRespuesta(j)); })
        .catch((e) => {
          // Sesión caducada o anulada: hay que volver a entrar. El progreso local se conserva.
          if (e.status === 400 || e.status === 401) guardarSesion(null);
          throw e;
        })
        .finally(() => { refrescando = null; });
    }
    await refrescando;
    return sesion.access_token;
  }

  /* ---- Progreso ---- */
  const ORDEN_PASO = { basica: 0, avanzada: 1, solucion: 2 };

  /* La antigua pausa «Nivel básico terminado» equivale a estar ya en la primera avanzada:
     si no, la copia de la nube con esa pausa ganaba y deshacía el paso al avanzado. */
  const sinPausa = (r) => (r?.fase === 'eleccion' ? { ...r, fase: 'preguntas', actual: (r.actual || 0) + 1, avanzado: true } : r);

  function fusionarRegistro(a, b) {
    a = sinPausa(a); b = sinPausa(b);
    if (!a) return b;
    if (!b) return a;
    const elegir = (x, y) => (x === null || x === undefined ? y : x);
    // Formato nuevo: manda el registro que va más avanzado; cada pregunta suma lo de ambos.
    const FASE = { teoria: 0, preguntas: 1, comprobacion: 3 };
    const avance = (r) => (FASE[r.fase] || 0) * 1000 + (r.actual || 0) * 10 + (r.q || []).filter((q) => q?.fin).length + (r.fc || []).filter(Boolean).length;
    const base = avance(a) >= avance(b) ? a : b;
    const otro = base === a ? b : a;
    const qa = a.q || [], qb = b.q || [];
    const q = Array.from({ length: Math.max(qa.length, qb.length) }, (_, i) => {
      const x = qa[i], y = qb[i];
      if (!x) return y;
      if (!y) return x;
      return { n: Math.max(x.n || 0, y.n || 0), ok: !!(x.ok || y.ok), fin: !!(x.fin || y.fin), ultima: (base === a ? x : y).ultima || '' };
    });
    const fa = a.fc || [], fb = b.fc || [];
    const fc = Array.from({ length: Math.max(fa.length, fb.length) }, (_, i) => fa[i] || fb[i] || null);
    return {
      fc,
      fase: base.fase || otro.fase || 'teoria',
      actual: base.actual || 0,
      avanzado: elegir(base.avanzado, otro.avanzado),
      q,
      paso: (ORDEN_PASO[a.paso] || 0) >= (ORDEN_PASO[b.paso] || 0) ? a.paso : b.paso,
      intento: !!(a.intento || b.intento),
      acierto: !!(a.acierto || b.acierto),
      intentosB: Math.max(a.intentosB || 0, b.intentosB || 0),
      razonamiento: (a.razonamiento || '').length >= (b.razonamiento || '').length ? a.razonamiento || '' : b.razonamiento || '',
      intentosA: Math.max(a.intentosA || 0, b.intentosA || 0),
      aciertoA: !!(a.aciertoA || b.aciertoA),
      comprobacion: elegir(a.comprobacion, b.comprobacion),
      ultima: a.ultima || b.ultima || { b: '', a: '' },
    };
  }

  function fusionar(h1, h2) {
    const out = {};
    for (const f of new Set([...Object.keys(h1 || {}), ...Object.keys(h2 || {})])) {
      const a = h1?.[f], b = h2?.[f];
      if (f.startsWith('repaso:')) out[f] = !a ? b : !b ? a : (b.rev || 0) > (a.rev || 0) ? b : a;   // manda el más repasado
      else if (f.startsWith('repasodia:')) {
        if (!a || !b) out[f] = a || b;
        else {
          const res = { ...(b.res || {}), ...(a.res || {}) };
          const ids = (a.ids || []).length >= (b.ids || []).length ? a.ids : b.ids;
          out[f] = { ids: [...new Set([...(ids || []), ...Object.keys(res)])], res };
        }
      } else out[f] = fusionarRegistro(a, b);
    }
    return out;
  }

  function ponerEstado(tipo, texto) {
    estado = { tipo, texto };
    if (typeof pintarCuenta === 'function') pintarCuenta();
  }

  /* Descarga la copia de la nube, la junta con la del móvil y sube el resultado. */
  async function sincronizar() {
    if (!activa() || !sesion) return;
    if (!navigator.onLine) { ponerEstado('pendiente', 'Sin conexión: se subirá al volver a tener internet.'); return; }
    ponerEstado('sincronizando', 'Sincronizando…');
    let cambio = false;
    try {
      const t = await token();
      const id = sesion.user.id;
      const auth = { Authorization: `Bearer ${t}` };
      const filas = await pedir(`/rest/v1/progreso?select=historial&user_id=eq.${encodeURIComponent(id)}`, { cabeceras: auth });
      const antes = JSON.stringify(datos.historial);
      datos.historial = fusionar(datos.historial, filas?.[0]?.historial || {});
      datos.usuario = id;
      guardarLocal();
      await pedir('/rest/v1/progreso?on_conflict=user_id', {
        metodo: 'POST',
        cabeceras: { ...auth, Prefer: 'resolution=merge-duplicates,return=minimal' },
        cuerpo: { user_id: id, historial: datos.historial, actualizado: new Date().toISOString() },
      });
      ponerEstado('ok', 'Guardado en la nube ✓');
      cambio = JSON.stringify(datos.historial) !== antes;
    } catch (e) {
      if (!sesion) { ponerEstado('error', 'Tu sesión ha caducado. Vuelve a entrar.'); if (typeof mostrarLogin === 'function') mostrarLogin(); return; }
      ponerEstado('pendiente', e instanceof TypeError ? 'Sin conexión: se subirá más tarde.' : `No se pudo sincronizar: ${e.message}`);
    }
    // Si llegó progreso de otro móvil, se vuelve a pintar la pantalla.
    if (cambio && typeof render === 'function' && vista.tipo !== 'login') render();
  }

  function programarSubida() {
    if (!activa() || !sesion) return;
    ponerEstado('pendiente', 'Cambios pendientes de subir…');
    clearTimeout(temporizador);
    temporizador = setTimeout(sincronizar, 2000);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => sincronizar());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
  }

  return { activa, haySesion, correo, entrar, crearCuenta, salir, sincronizar, programarSubida, estado: () => estado, fusionar };
})();
