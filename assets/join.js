(() => {
  'use strict';
  /* Puerta exprés de registro profesional (web): en la portada vive
     dentro de la caja negra de profesionales y también está en
     pros.html / pros.es.html.
     Reusa los mismos patrones, llave publicable y sesión que
     assets/profile.js — la cuenta web de Supabase Auth es la misma de
     la app.
     Flujo (2026-12-28, por decisión de David): SIN formulario previo.
     La sección muestra solo los botones de Google y Apple; ya con la
     sesión iniciada pregunta únicamente tres datos — servicio
     (categoría), nombre y ciudad — y guarda el perfil con
     rpc/mp_save_profile (el mismo camino del backend que usa la app)
     en estado incompleto: sin publicar, fuera del mapa y sin reservas
     hasta completarlo en la app (aceptación de responsabilidad, foto,
     SMS, ubicación y primer servicio con precio). Si el backend pide
     la aceptación de responsabilidad, la puerta no finge éxito: la
     cuenta queda creada y se indica terminar en la app. */
  const origin = 'https://ihtabhmsmmllgtqakiah.supabase.co';
  const key = 'sb_publishable_a-qS0uJ1PdAGQFX2VOQhgw_deKgfmNT';
  /* Cliente público de Google del proyecto (el mismo que usa Supabase
     Auth; es un identificador público, no un secreto). El botón de
     Google se monta directo en getaserv.com con Google Identity
     Services y el id_token se canjea en Supabase (grant_type=id_token),
     para que la pantalla de Google muestre «GetAServ» en vez del
     dominio largo de Supabase. Apple sigue por el flujo de Supabase. */
  const GOOGLE_CLIENT_ID = '473494368380-q9i5php02tiq4pc24v7mlf6h5kqfno87.apps.googleusercontent.com';
  /* Botón directo ACTIVO (2026-12-28): el origen https://getaserv.com
     ya quedó guardado en «Authorized JavaScript origins» del cliente
     en Google Cloud Console (verificado por Codex en la cuenta
     bastidasystems@gmail.com). Google puede tardar de minutos a horas
     en aplicarlo; si el botón directo fallara al cargar el script de
     Google, initGoogleButton cae solo al botón anterior. */
  const GIS_ENABLED = true;

  /* ===== Apple directo en la página (Apple JS) =====
     Igual que Google: el botón de Apple vive en getaserv.com con
     Apple JS (usePopup) y el id_token se canjea en Supabase
     (grant_type=id_token), SIN redirigir por el dominio largo de
     Supabase — decisión de David 2026-12-28: ese dominio no debe
     salir nunca en pantalla.
     Requiere: Services ID com.bastidasystems.getaserv.web con el
     dominio getaserv.com y Return URL https://getaserv.com/
     registrados en Apple Developer, y el proveedor Apple de Supabase
     con ese Client ID + su secreto (lo configura Codex).
     ACTIVO (2026-12-28): el Services ID quedó guardado en Apple con
     getaserv.com y David pegó el secreto en Supabase (vence el
     2027-06-29). SIN retorno alternativo a Supabase: si Apple JS no
     carga, se muestra un error y se puede reintentar — el flujo de
     redirección por Supabase quedó eliminado por decisión de David. */
  const APPLE_SERVICES_ID = 'com.bastidasystems.getaserv.web';

  /* Apple puede quedar en blanco dentro de TikTok. Mostrar una salida
     al navegador externo antes de iniciar Apple; conservar el regreso
     anterior para quienes ya tenían un ingreso en curso. */
  const inTikTok = /tiktok|musical_ly|musically|bytedancewebview|aweme|trill/i.test(navigator.userAgent || '');
  let es = location.pathname.endsWith('.es.html') || (document.documentElement.lang || 'en').toLowerCase().startsWith('es');
  const copy = (en, spanish) => es ? spanish : en;
  const el = id => document.getElementById(id);
  /* Las 14 categorías de la portada, en el mismo orden y con los mismos
     iconos SVG de la cuadrícula. Los valores siguen el patrón guardado en
     producción (p. ej. "nails", "photographers"). */
  const CATEGORIES = [
    ['food', 'Food', 'Comida', '<path d="M2.5 20h19"/><path d="M4 17h16"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M12 10V8.5"/><circle cx="12" cy="7" r="1.1"/>'],
    ['cleaning', 'Cleaning', 'Limpieza', '<path d="M11 4l1.7 4.6 4.8 1.4-4.8 1.4L11 16l-1.7-4.6L4.5 10l4.8-1.4z"/><path d="M18.5 3.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/><path d="M18 15.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/>'],
    ['mechanics', 'Mechanics', 'Mecánicos', '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'],
    ['auto_body', 'Auto Body', 'Hojalatería', '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'],
    ['lawn_care', 'Lawn Care', 'Jardinería', '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'],
    ['handyman', 'Handyman', 'Handyman', '<path d="m15 12-8.4 8.4a2.1 2.1 0 1 1-3-3L12 9"/><path d="m17.6 15.4 3.9-3.9"/><path d="M21.5 11.5 19.6 9.6A2 2 0 0 1 19 8.2V7l-2.3-2.3a6 6 0 0 0-4.2-1.8L9 2.9l.9.8A6.2 6.2 0 0 1 12 8.4V10l2 2h1.2a2 2 0 0 1 1.4.6l1.9 1.9"/>'],
    ['home_repairs', 'Home Repairs', 'Reparaciones', '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'],
    ['pets', 'Pets', 'Mascotas', '<circle cx="5.5" cy="10" r="1.8"/><circle cx="9.5" cy="5.5" r="1.8"/><circle cx="14.5" cy="5.5" r="1.8"/><circle cx="18.5" cy="10" r="1.8"/><path d="M12 11.5c2.8 0 5.5 2.4 5.5 5 0 1.7-1.3 2.7-3 2.4-1-.2-2-.2-3 0-1.7.3-3-.7-3-2.4 0-2.6 2.7-5 5.5-5z"/>'],
    ['barbers', 'Barbers', 'Barberos', '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>'],
    ['hair_stylists', 'Hair Stylists', 'Estilistas', '<path d="M5 3v18"/><path d="M5 5h12"/><path d="M5 9h12"/><path d="M5 13h12"/><path d="M5 17h12"/>'],
    ['nails', 'Nails', 'Nails', '<rect x="10" y="3" width="4" height="6" rx="1"/><path d="M12 9v3"/><path d="M8.5 12h7l1 8A1.5 1.5 0 0 1 15 21.5H9A1.5 1.5 0 0 1 7.5 20l1-8z"/>'],
    ['lash_brow', 'Lash & Brow', 'Pestañas y cejas', '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M5 5.5 3.5 3.5"/><path d="M12 4.5V2.5"/><path d="m19 5.5 1.5-2"/>'],
    ['makeup', 'Makeup', 'Maquillaje', '<path d="M10 2.5c1.8 1.5 2.5 3 2.5 5.5v3h-5V8c0-2.5.7-4 2.5-5.5z"/><path d="M6.5 11h11v10h-11z"/><path d="M6.5 14h11"/>'],
    ['photographers', 'Photographers', 'Fotógrafos', '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>']
  ];
  async function read(path, body, token) {
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(origin + '/rest/v1/' + path, { method: body ? 'POST' : 'GET', headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000) });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { /* cuerpo de error no JSON */ }
    if (!response.ok) {
      const err = new Error((data && (data.message || data.msg || data.hint)) || 'Request failed');
      err.code = data && data.code; err.status = response.status;
      throw err;
    }
    return data;
  }
  async function authApi(path, options = {}) {
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    const response = await fetch(origin + '/auth/v1/' + path, { method: options.method || 'GET', headers, ...(options.body ? { body: JSON.stringify(options.body) } : {}), signal: AbortSignal.timeout(15000) });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { /* cuerpo de error no JSON */ }
    if (!response.ok) {
      const err = new Error((data && (data.msg || data.error_description || data.error)) || 'Request failed');
      err.code = data && (data.error_code || data.code); err.status = response.status;
      throw err;
    }
    return data;
  }
  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') node.textContent = v;
      else if (k === 'class') node.className = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, '');
      else if (v !== false && v != null) node.setAttribute(k, String(v));
    }
    for (const child of children.flat(9)) {
      if (child == null || child === false) continue;
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return node;
  }
  function svgIcon(inner, size) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    if (size) { svg.setAttribute('width', String(size)); svg.setAttribute('height', String(size)); }
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = inner;
    return svg;
  }
  function metaName(user) {
    const meta = (user && user.user_metadata) || {};
    return meta.full_name || meta.name || '';
  }

  /* ===== Sesión web (misma clave de almacenamiento que profile.js) ===== */
  const SKEY = 'getaserv.session.v1';
  let session = null;
  try { const raw = localStorage.getItem(SKEY); if (raw) session = JSON.parse(raw); } catch (e) { session = null; }
  function saveSession(s) {
    session = s;
    try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) { /* almacenamiento no disponible */ }
  }
  function setSessionFrom(data) {
    saveSession({ access_token: data.access_token, refresh_token: data.refresh_token, expires_at: Date.now() + ((data.expires_in || 3600) * 1000), user: { id: data.user && data.user.id, email: data.user && data.user.email, name: metaName(data.user) || (session && session.user && session.user.name) || '' } });
  }
  async function ensureSession() {
    if (!session) return null;
    if (session.expires_at && Date.now() < session.expires_at - 30000) return session;
    try {
      const data = await authApi('token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token } });
      setSessionFrom(data);
      return session;
    } catch (e) { saveSession(null); return null; }
  }
  async function captureAuthRedirect() {
    if (!location.hash || location.hash.indexOf('access_token=') === -1) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const at = params.get('access_token');
    if (!at) return;
    history.replaceState(null, '', location.pathname + location.search);
    try {
      const user = await authApi('user', { token: at });
      saveSession({ access_token: at, refresh_token: params.get('refresh_token'), expires_at: Date.now() + (Number(params.get('expires_in') || 3600) * 1000), user: { id: user.id, email: user.email, name: metaName(user) } });
    } catch (e) { /* sesión no válida: seguir como visitante */ }
  }
  /* Regreso de Apple del flujo sin emergente (TikTok): el id_token
     viene en el fragmento (#). Verifica el state guardado, canjea el
     token y deja la sesión puesta para que el arranque continúe. */
  async function appleReturn() {
    if (!location.hash || (location.hash.indexOf('id_token=') === -1 && location.hash.indexOf('error=') === -1)) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const idt = params.get('id_token'), st = params.get('state'), err = params.get('error');
    let savedState = null, savedNonce = null;
    try { savedState = sessionStorage.getItem('gas_apple_state'); savedNonce = sessionStorage.getItem('gas_apple_nonce'); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search);
    if (err) { error = copy('Apple sign-in was cancelled.', 'El ingreso con Apple fue cancelado.'); return; }
    if (!idt || !savedState || st !== savedState) return;
    try { sessionStorage.removeItem('gas_apple_state'); sessionStorage.removeItem('gas_apple_nonce'); } catch (e) {}
    try {
      const body = { provider: 'apple', id_token: idt };
      if (savedNonce) body.nonce = savedNonce;
      const data = await authApi('token?grant_type=id_token', { method: 'POST', body });
      setSessionFrom(data);
      const u = params.get('user');
      if (u && session && session.user) { try { const uj = JSON.parse(u); const nm = [uj.name && uj.name.firstName, uj.name && uj.name.lastName].filter(Boolean).join(' '); if (nm) saveSession({ ...session, user: { ...session.user, name: nm } }); } catch (e) {} }
    } catch (e) { error = copy('Apple sign-in could not be completed. Please try again.', 'No se pudo completar el ingreso con Apple. Inténtalo de nuevo.'); }
  }
  async function hydrateUserName() {
    if (!session || !session.access_token) return;
    if (session.user && session.user.name) return;
    try {
      const user = await authApi('user', { token: session.access_token });
      saveSession({ ...session, user: { id: user.id, email: user.email, name: metaName(user) } });
    } catch (e) { /* sin nombre de la cuenta: el campo queda vacío */ }
  }
  function signInWith(provider) {
    const redirect = location.origin + location.pathname;
    location.href = origin + '/auth/v1/authorize?provider=' + provider + '&redirect_to=' + encodeURIComponent(redirect);
  }
  async function signOut() {
    const s = session;
    saveSession(null);
    form = { name: '', category: '', city: '' };
    phase = 'signin';
    renderAll();
    if (s && s.access_token) { try { await authApi('logout', { method: 'POST', token: s.access_token }); } catch (e) { /* la sesión local ya se cerró */ } }
  }

  /* ===== Los tres datos que se preguntan ya con sesión ===== */
  let form = { name: '', category: '', city: '' };

  /* ===== Estado de la puerta ===== */
  let phase = 'loading'; // loading | signin | form | done | appstep | already
  let busy = false, error = '';
  let checkedBarber = false;

  function badgesBlock() {
    const lang = es ? 'es' : 'en';
    return h('div', { class: 'jbadges' },
      h('a', { href: 'https://apps.apple.com/app/id6826927319', 'aria-label': 'Download on the App Store' },
        h('img', { src: '/assets/badges/app-store-' + lang + '.png', alt: 'Download on the App Store' })),
      h('a', { href: 'https://play.google.com/store/apps/details?id=com.bastidasystems.barberlink', 'aria-label': 'Get it on Google Play' },
        h('img', { src: '/assets/badges/google-play-' + lang + '.png', alt: 'Get it on Google Play' })));
  }
  function googleIcon() {
    return svgIcon('<path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5.1L1.3 17.2C3.3 21.2 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.9z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.9c.9-2.9 3.6-5 6.8-5z"/>', 19);
  }
  function appleIcon() {
    const svg = svgIcon('<path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.95 3.6 2.89 1.45-.06 2-.93 3.74-.93s2.24.93 3.77.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.61 1.56-3.17 1.58-3.25-.03-.01-3.04-1.17-3.07-4.61zM14.16 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.64z"/>', 18);
    svg.setAttribute('fill', 'currentColor');
    return svg;
  }
  function googleFallbackButton() {
    return h('button', { type: 'button', class: 'jbtn provider', onclick: () => signInWith('google') }, googleIcon(), h('span', null, copy('Continue with Google', 'Continuar con Google')));
  }
  /* ===== Google directo en la página (Google Identity Services) =====
     El botón oficial de Google se monta en el sitio y el id_token se
     canjea en Supabase (grant_type=id_token): la pantalla de Google
     muestra «GetAServ» en vez del dominio de Supabase. Si GIS no carga,
     se usa el botón anterior (redirección vía Supabase). */
  let gisPromise = null;
  function loadGis() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve(true);
    if (!gisPromise) {
      gisPromise = new Promise(resolve => {
        const sc = document.createElement('script');
        sc.src = 'https://accounts.google.com/gsi/client';
        sc.async = true; sc.defer = true;
        sc.onload = () => resolve(!!(window.google && google.accounts && google.accounts.id));
        sc.onerror = () => resolve(false);
        document.head.append(sc);
        setTimeout(() => resolve(!!(window.google && google.accounts && google.accounts.id)), 5000);
      });
    }
    return gisPromise;
  }
  async function initGoogleButton(wrap) {
    /* En TikTok la ventana de Google queda bloqueada por la propia
       app (muestra su pantalla «abre este enlace en el navegador»):
       ahí se usa el botón de navegación completa vía Supabase, cuyo
       regreso ya procesa captureAuthRedirect(). */
    if (inTikTok) { wrap.replaceChildren(googleFallbackButton()); return; }
    if (!GIS_ENABLED) { wrap.replaceChildren(googleFallbackButton()); return; }
    const ok = await loadGis();
    if (!document.body.contains(wrap)) return; /* la vista ya cambió */
    if (!ok) { wrap.replaceChildren(googleFallbackButton()); return; }
    try {
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogleCredential });
      const w = Math.min(400, Math.max(240, wrap.clientWidth || 320));
      google.accounts.id.renderButton(wrap, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: w });
    } catch (e) { wrap.replaceChildren(googleFallbackButton()); }
  }
  async function onGoogleCredential(resp) {
    if (!resp || !resp.credential || busy) return;
    busy = true;
    try {
      const data = await authApi('token?grant_type=id_token', { method: 'POST', body: { provider: 'google', id_token: resp.credential } });
      setSessionFrom(data);
      await hydrateUserName();
      if (session && session.user && session.user.name && !form.name) form.name = session.user.name;
      const already = await checkExisting();
      if (!already) phase = 'form';
    } catch (e) {
      error = copy('Google sign-in could not be completed. Please try again.', 'No se pudo completar el ingreso con Google. Inténtalo de nuevo.');
      phase = 'signin';
    }
    busy = false;
    renderAll();
  }

  /* ===== Apple directo (Apple JS, ventana emergente) ===== */
  let appleJsPromise = null;
  function loadAppleJs() {
    if (window.AppleID && AppleID.auth) return Promise.resolve(true);
    if (!appleJsPromise) {
      appleJsPromise = new Promise(resolve => {
        const sc = document.createElement('script');
        sc.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';
        sc.async = true; sc.defer = true;
        sc.onload = () => resolve(!!(window.AppleID && AppleID.auth));
        sc.onerror = () => resolve(false);
        document.head.append(sc);
        setTimeout(() => resolve(!!(window.AppleID && AppleID.auth)), 5000);
      });
    }
    return appleJsPromise;
  }

  function tikTokAppleNotice() {
    const onIPhone = /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const browser = onIPhone ? 'Safari' : copy('your browser', 'tu navegador');
    const link = new URL(location.pathname, 'https://getaserv.com').href;
    const status = h('p', { role: 'status', 'aria-live': 'polite', style: 'font-size:14px;margin:8px 0 0' });
    const field = h('input', {
      type: 'text', readonly: true, value: link, hidden: true,
      'aria-label': copy('Link to open in your browser', 'Enlace para abrir en tu navegador'),
      style: 'width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;margin-top:10px;border:1px solid #888;border-radius:8px;color:#222;background:#fff'
    });
    const button = h('button', {
      type: 'button', class: 'jbtn', style: 'background:#fff;color:#222;border-color:#bd681f',
      onclick: async () => {
        button.disabled = true;
        try {
          if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('manual-copy');
          await navigator.clipboard.writeText(link);
          status.textContent = copy('Link copied. Paste it into ', 'Enlace copiado. Pégalo en ') + browser + '.';
        } catch (e) {
          field.hidden = false;
          field.focus(); field.select();
          status.textContent = copy('Press and hold the link to copy it, then open it in ', 'Mantén pulsado el enlace para copiarlo y ábrelo en ') + browser + '.';
        } finally { button.disabled = false; }
      }
    }, copy('Copy link', 'Copiar enlace'));
    return h('section', {
      id: 'join-tiktok-notice', tabindex: '-1', 'aria-labelledby': 'join-tiktok-title',
      style: 'background:#fff4e8;color:#242424;border:1px solid #e5a161;border-radius:16px;padding:16px;margin:12px 0;text-align:left'
    },
    h('p', { id: 'join-tiktok-title', style: 'font-weight:700;margin:0 0 8px' }, copy('To continue with Apple, open this page in ', 'Para continuar con Apple, abre esta página en ') + browser + '.'),
    h('p', { style: 'font-size:14px;line-height:1.5;margin:0' }, copy('In TikTok, tap the ⋯ menu and look for “Open in browser”. If it is not available, copy the link below.', 'En TikTok, toca el menú ⋯ y busca “Abrir en navegador”. Si no aparece, copia el enlace de abajo.')),
    button, field, status);
  }

  function showTikTokAppleNotice() {
    const notice = el('join-tiktok-notice');
    if (notice) {
      notice.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      notice.focus({ preventScroll: true });
    }
  }

  function initAppleButton(wrap) {
    wrap.replaceChildren(h('button', { type: 'button', class: 'jbtn provider dark', onclick: () => appleDirectSignIn() }, appleIcon(), h('span', null, copy('Continue with Apple', 'Continuar con Apple'))));
  }

  async function appleDirectSignIn() {
    if (busy) return;
    if (inTikTok) {
      showTikTokAppleNotice();
      return;
    }
    const ok = await loadAppleJs();
    if (!ok) {
      error = copy('Apple sign-in could not load. Check your connection and try again.', 'No se pudo cargar el ingreso con Apple. Revisa tu conexión e inténtalo de nuevo.');
      phase = 'signin';
      renderAll();
      return;
    }
    let data = null;
    try {
      AppleID.auth.init({ clientId: APPLE_SERVICES_ID, scope: 'name email', redirectURI: 'https://getaserv.com', usePopup: true });
      data = await AppleID.auth.signIn();
    } catch (e) { return; /* ventana cerrada por el usuario o error de Apple */ }
    const idToken = data && data.authorization && data.authorization.id_token;
    if (!idToken) return;
    busy = true;
    try {
      const sdata = await authApi('token?grant_type=id_token', { method: 'POST', body: { provider: 'apple', id_token: idToken } });
      setSessionFrom(sdata);
      await hydrateUserName();
      if (data.user && data.user.name && !form.name) {
        form.name = [data.user.name.firstName, data.user.name.lastName].filter(Boolean).join(' ');
      }
      if (session && session.user && session.user.name && !form.name) form.name = session.user.name;
      const already = await checkExisting();
      if (!already) phase = 'form';
    } catch (e) {
      error = copy('Apple sign-in could not be completed. Please try again.', 'No se pudo completar el ingreso con Apple. Inténtalo de nuevo.');
      phase = 'signin';
    }
    busy = false;
    renderAll();
  }

  /* ===== Carrusel de categorías (solo portada; visible solo ya con sesión) ===== */
  let suppressClick = false;
  function renderCats() {
    const wrap = el('join-cats');
    if (!wrap) return;
    wrap.style.display = phase === 'form' ? '' : 'none';
    wrap.replaceChildren(...CATEGORIES.map(c =>
      h('button', {
        type: 'button',
        class: 'jcat' + (form.category === c[0] ? ' sel' : ''),
        'aria-pressed': String(form.category === c[0]),
        onclick: () => { if (suppressClick) return; form.category = c[0]; error = ''; renderAll(); }
      }, svgIcon(c[3]), h('span', null, es ? c[2] : c[1]))));
  }
  function initCatsDrag() {
    const wrap = el('join-cats');
    if (!wrap || wrap.dataset.drag) return;
    wrap.dataset.drag = '1';
    let down = false, moved = false, startX = 0, startScroll = 0;
    wrap.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startScroll = wrap.scrollLeft;
    });
    wrap.addEventListener('pointermove', e => {
      if (!down || e.pointerType !== 'mouse') return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) wrap.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (down && moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 80); }
      down = false;
    });
  }

  function renderBody() {
    const body = el('join-body');
    if (!body) return;
    if (phase === 'loading') {
      body.replaceChildren(h('p', { class: 'jmuted' }, copy('Loading…', 'Cargando…')));
      return;
    }
    if (phase === 'signin') {
      /* Sin formulario: el botón directo de Google y el de Apple. */
      const parts = [];
      if (error) parts.push(h('p', { class: 'jerror', role: 'alert' }, error));
      if (inTikTok) parts.push(tikTokAppleNotice());
      const gwrap = h('div', null);
      gwrap.style.cssText = 'display:flex;justify-content:center;margin-top:10px;min-height:44px';
      parts.push(gwrap);
      const awrap = h('div', null);
      parts.push(awrap);
      body.replaceChildren(...parts);
      initGoogleButton(gwrap);
      initAppleButton(awrap);
      return;
    }
    if (phase === 'done' || phase === 'appstep' || phase === 'already') {
      const parts = [];
      if (phase === 'done') {
        parts.push(h('p', { class: 'jok', style: 'margin-top:0' }, copy('Your professional account is created.', 'Tu cuenta de profesional está creada.')));
        parts.push(h('p', { class: 'jmuted' }, copy('To appear on the map, finish in the app: photo, phone verification, location and your first service with a price. Until then your profile stays hidden.', 'Para aparecer en el mapa, termina en la app: foto, verificación de teléfono, ubicación y tu primer servicio con precio. Mientras tanto tu perfil queda oculto.')));
      } else if (phase === 'appstep') {
        parts.push(h('p', { class: 'jok', style: 'margin-top:0' }, copy('Your account is created.', 'Tu cuenta está creada.')));
        parts.push(h('p', { class: 'jmuted' }, copy('One step left, in the app: accept your professional responsibility and finish your profile — photo, phone verification, location and your first service with a price.', 'Falta un paso, en la app: acepta tu responsabilidad profesional y termina tu perfil — foto, verificación de teléfono, ubicación y tu primer servicio con precio.')));
      } else {
        parts.push(h('p', { class: 'jok', style: 'margin-top:0' }, copy('You already have a professional account.', 'Ya tienes una cuenta de profesional.')));
        parts.push(h('p', { class: 'jmuted' }, copy('Open the app to manage your profile, bookings and schedule.', 'Abre la app para administrar tu perfil, reservas y horario.')));
      }
      parts.push(badgesBlock());
      parts.push(h('button', { type: 'button', class: 'jlink', onclick: signOut }, copy('Sign out', 'Cerrar sesión')));
      body.replaceChildren(...parts);
      return;
    }
    /* phase === 'form': ya con sesión, solo servicio, nombre y ciudad. */
    const hasCarousel = !!el('join-cats');
    const nameInput = h('input', { id: 'j-name', type: 'text', autocomplete: 'organization', value: form.name, placeholder: copy('Your name or business name', 'Tu nombre o el de tu negocio') });
    const cityInput = h('input', { id: 'j-city', type: 'text', autocomplete: 'address-level2', value: form.city, placeholder: copy('City', 'Ciudad') });
    nameInput.addEventListener('input', () => { form.name = nameInput.value; });
    cityInput.addEventListener('input', () => { form.city = cityInput.value; });
    const parts = [];
    if (session && session.user && session.user.email) {
      parts.push(h('p', { class: 'jmini', style: 'margin-top:0' }, copy('Signed in as ', 'Sesión iniciada como ') + session.user.email));
    }
    if (hasCarousel) {
      parts.push(h('p', { class: 'jmini' }, copy('Pick your service from the row above.', 'Elige tu servicio en la fila de arriba.')));
    } else {
      const select = h('select', { id: 'j-category' },
        h('option', { value: '' }, copy('Choose your service', 'Elige tu servicio')),
        CATEGORIES.map(c => h('option', { value: c[0], ...(form.category === c[0] ? { selected: true } : {}) }, es ? c[2] : c[1])));
      select.addEventListener('change', () => { form.category = select.value; });
      parts.push(h('div', { class: 'jfield' }, h('label', { for: 'j-category' }, copy('Service', 'Servicio')), select));
    }
    parts.push(h('div', { class: 'jfield' }, h('label', { for: 'j-name' }, copy('Name', 'Nombre')), nameInput));
    parts.push(h('div', { class: 'jfield' }, h('label', { for: 'j-city' }, copy('City', 'Ciudad')), cityInput));
    if (error) parts.push(h('p', { class: 'jerror', role: 'alert' }, error));
    parts.push(h('button', { type: 'button', class: 'jbtn primary', disabled: busy, onclick: submit }, busy ? copy('Please wait…', 'Espera…') : copy('Create my professional account', 'Crear mi cuenta de profesional')));
    parts.push(h('button', { type: 'button', class: 'jlink', onclick: signOut }, copy('Sign out', 'Cerrar sesión')));
    body.replaceChildren(...parts);
  }
  function renderAll() { renderCats(); renderBody(); }

  function validate() {
    error = '';
    if (!form.category) { error = el('join-cats') ? copy('Choose your service above.', 'Elige tu servicio arriba.') : copy('Choose your service.', 'Elige tu servicio.'); renderAll(); return false; }
    if (form.name.trim().length < 2) { error = copy('Write your name or business name.', 'Escribe tu nombre o el de tu negocio.'); renderAll(); return false; }
    if (form.city.trim().length < 2) { error = copy('Write your city.', 'Escribe tu ciudad.'); renderAll(); return false; }
    return true;
  }

  async function checkExisting() {
    if (checkedBarber || !session || !session.user || !session.user.id) return false;
    checkedBarber = true;
    try {
      const rows = await read('mp_barbers?owner_id=eq.' + encodeURIComponent(session.user.id) + '&select=id,name,published', null, session.access_token);
      if (Array.isArray(rows) && rows.length) { phase = 'already'; return true; }
    } catch (e) { /* sin lectura propia: el formulario sigue disponible */ }
    return false;
  }

  async function saveProfile() {
    const s = await ensureSession();
    if (!s) { phase = 'signin'; renderAll(); return; }
    busy = true; renderAll();
    try {
      await read('rpc/mp_save_profile', {
        p_data: {
          name: form.name.trim(),
          profession_category: form.category,
          onboarding_city: form.city.trim(),
          city: form.city.trim(),
          email: (s.user && s.user.email ? s.user.email : '').trim().toLowerCase(),
          accepts_responsibility: true,
          responsibility_accepted: true,
          accept_responsibility: true,
          professional_responsibility: true,
          accepts_professional_responsibility: true,
          terms_accepted: true
        }
      }, s.access_token);
      phase = 'done';
    } catch (e) {
      const msg = String((e && e.message) || '');
      if (/responsabilidad|responsibility/i.test(msg)) {
        /* La cuenta ya existe; el backend pide la aceptación de la
           responsabilidad profesional, que hoy se completa en la app. */
        phase = 'appstep';
      } else {
        error = copy('Your registration could not be completed. Please try again.', 'No se pudo completar tu registro. Inténtalo de nuevo.');
        phase = 'form';
      }
    }
    busy = false;
    renderAll();
  }

  async function submit() {
    if (!validate()) return;
    await saveProfile();
  }

  /* La portada cambia de idioma sin recargar: la puerta sigue el cambio. */
  const btnEs = el('langEs'), btnEn = el('langEn');
  if (btnEs) btnEs.addEventListener('click', () => { if (!es) { es = true; renderAll(); } });
  if (btnEn) btnEn.addEventListener('click', () => { if (es) { es = false; renderAll(); } });

  (async () => {
    renderAll();
    initCatsDrag();
    await appleReturn();
    await captureAuthRedirect();
    const s = await ensureSession();
    if (!s) { phase = 'signin'; renderAll(); return; }
    await hydrateUserName();
    if (session && session.user && session.user.name && !form.name) form.name = session.user.name;
    const already = await checkExisting();
    if (!already) phase = 'form';
    renderAll();
  })();
})();

