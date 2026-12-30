(() => {
  'use strict';
  const origin = 'https://ihtabhmsmmllgtqakiah.supabase.co';
  const key = 'sb_publishable_a-qS0uJ1PdAGQFX2VOQhgw_deKgfmNT';
  const id = new URLSearchParams(location.search).get('id') || '';
  const valid = /^[a-zA-Z0-9_-]{1,160}$/.test(id);
  let es = navigator.language.toLowerCase().startsWith('es');
  let profile, services = [], address = '', failed = false;
  const el = name => document.getElementById(name);
  const copy = (en, spanish) => es ? spanish : en;
  const categories = {barber:['Barbers','Barberos'],hair_stylist:['Hair Stylists','Estilistas'],nail_tech:['Nails','Nails'],lash_brow:['Lash & Brow Artists','Pestañas y Cejas'],makeup_artist:['Makeup Artists','Maquillistas'],photographer:['Photographers','Fotógrafos'],house_cleaner:['House Cleaners','Limpieza del Hogar'],mechanic:['Mechanics','Mecánicos'],auto_body_shop:['Auto Body Shops','Hojalatería'],lawn_care:['Lawn Care Pros','Jardinería'],handyman:['Handyman','Mantenimiento'],home_repairs:['Home Repairs','Reparaciones del Hogar'],pets:['Pets','Mascotas'],driver:['Drivers','Conductores'],drivers:['Drivers','Conductores'],seller:['Sellers','Vendedores'],food:['Food','Comida']};
  async function read(path, body, token) {
    const headers = {apikey:key,'Content-Type':'application/json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(origin + '/rest/v1/' + path, {method:body ? 'POST' : 'GET',headers,...(body ? {body:JSON.stringify(body)} : {}),signal:AbortSignal.timeout(15000)});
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
    const headers = {apikey:key,'Content-Type':'application/json'};
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    const response = await fetch(origin + '/auth/v1/' + path, {method:options.method || 'GET',headers,...(options.body ? {body:JSON.stringify(options.body)} : {}),signal:AbortSignal.timeout(15000)});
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
  function photo(path) {
    if (typeof path !== 'string' || !path) return '';
    if (/^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(path)) return path;
    if (/^https:\/\/ihtabhmsmmllgtqakiah\.supabase\.co\/storage\/v1\/object\/public\/mp-photos\//.test(path)) return path;
    if (path.includes('://') || path.split('/').some(part => !part || part === '.' || part === '..')) return '';
    return origin + '/storage/v1/object/public/mp-photos/' + path.split('/').map(encodeURIComponent).join('/');
  }
  function render() {
    document.documentElement.lang = es ? 'es' : 'en';
    el('language').textContent = es ? 'English' : 'Español';
    el('language').setAttribute('aria-label', copy('Change language','Cambiar idioma'));
    el('message').textContent = failed ? copy('This profile is unavailable.','Este perfil no está disponible.') : copy('Loading profile…','Cargando perfil…');
    el('main').setAttribute('aria-busy', String(!failed && !profile));
    if (!profile) return;
    el('message').hidden = true; el('profile').hidden = false;
    document.title = profile.name + ' · GetAServ';
    el('name').textContent = profile.name;
    const category = categories[profile.profession_category];
    el('category').textContent = category ? category[es ? 1 : 0] : copy('Local professional','Profesional local');
    el('verified').hidden = !profile.verified;
    el('verified').textContent = copy('Verified professional','Profesional verificado');
    const image = photo(profile.avatar_path);
    el('initials').textContent = profile.name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
    if (image && el('avatar').src !== image) {el('avatar').src=image;el('avatar').alt=profile.name;el('avatar').hidden=false;el('initials').hidden=true;}
    el('avatar').onerror=()=>{el('avatar').hidden=true;el('initials').hidden=false;};
    const bio = profile.show_bio === false ? '' : profile.bio;
    el('bio').textContent = typeof bio === 'string' ? bio : ''; el('bio').hidden = !el('bio').textContent;
    el('address').textContent = address; el('address').hidden = !address;
    const policies = typeof profile.policies === 'string' ? profile.policies.trim() : '';
    el('policies').textContent = policies; el('policies').hidden = !policies;
    el('directions').hidden = !address;
    if (address) { el('directions').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address); el('directions').textContent = copy('Get directions','Cómo llegar'); }
    el('services-title').textContent = copy('Services','Servicios');
    el('services-card').hidden = !services.length; el('services').replaceChildren();
    for (const service of services) {
      const row=document.createElement('li'), name=document.createElement('span'), price=document.createElement('span');
      name.className='service-name';name.textContent=service.name;price.className='price';
      price.textContent=new Intl.NumberFormat(es?'es-MX':'en-US',{style:'currency',currency:profile.currency==='MXN'?'MXN':'USD',currencyDisplay:'code'}).format(Number(service.price_cents)/100);
      row.append(name,price);el('services').append(row);
    }
    el('download').textContent=copy('Prefer to use the app? Download it.','¿Prefieres usar la app? Descárgala.');
    el('badge-ios').src='/assets/badges/app-store-'+(es?'es':'en')+'.png';
    el('badge-android').src='/assets/badges/google-play-'+(es?'es':'en')+'.png';
    el('appbanner-text').textContent=copy('Book faster in the GetAServ app','Reserva más rápido en la app de GetAServ');
    el('badge-ios-top').src='/assets/badges/app-store-'+(es?'es':'en')+'.png';
    el('badge-android-top').src='/assets/badges/google-play-'+(es?'es':'en')+'.png';
    renderBook();
    renderAccount();
  }
  el('language').addEventListener('click',()=>{es=!es;syncContactInputs();render();});
  render();
  (async()=>{
    if (!valid) throw new Error('Invalid profile');
    const list=await read('rpc/mp_discovery_catalog',{});
    profile=Array.isArray(list) ? list.find(item=>(item.slug===id || item.id===id) && item.published && !item.suspended) : null;
    if (!profile || typeof profile.name!=='string' || !/^[a-f0-9-]{36}$/i.test(profile.id)) throw new Error('Profile unavailable');
    render();
    const results=await Promise.allSettled([
      read('mp_services?barber_id=eq.'+encodeURIComponent(profile.id)+'&active=eq.true&select=id,name,price_cents,duration_min,deposit_cents,currency'),
      profile.place_id ? read('mp_places?id=eq.'+encodeURIComponent(profile.place_id)+'&select=address') : Promise.resolve([]),
    ]);
    if(results[0].status==='fulfilled' && Array.isArray(results[0].value)) services=results[0].value;
    if(results[1].status==='fulfilled' && Array.isArray(results[1].value) && typeof results[1].value[0]?.address==='string') address=results[1].value[0].address;
    buildDays();
    render();
  })().catch(()=>{if(!profile){failed=true;render();}});

  /* ================= Reserva web (invitado o con cuenta) ================= */
  const bk = { serviceId:null, day:null, days:[], slots:[], slot:null, slotsBusy:false, slotsError:'', busy:false, error:'', receipt:null, cap:null,
    contact:{ name:'', phone:'', email:'' }, accepted:false, slotsKey:'',
    find:{ contact:'', code:'', busy:false, error:'', receipt:null, notice:'' } };
  const svc = () => services.find(s => s.id === bk.serviceId) || null;
  const tz = () => (profile && profile.timezone) || 'UTC';
  const moneyFmt = (cents, currency) => new Intl.NumberFormat(es?'es-MX':'en-US',{style:'currency',currency:(currency==='MXN'||currency==='USD')?currency:'USD',currencyDisplay:'code'}).format((Number(cents)||0)/100);
  function depositPolicy(service) {
    const enabled = profile.deposit_enabled != null ? !!profile.deposit_enabled : (profile.deposit_cents || 0) > 0;
    const configured = enabled ? (service && service.deposit_cents != null ? service.deposit_cents : (profile.deposit_cents || 0)) : 0;
    return { configured, fee: configured > 0 ? (profile.no_show_fee_cents || 0) : 0 };
  }
  function dayString(addDays) {
    return new Intl.DateTimeFormat('en-CA',{timeZone:tz(),year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+addDays*864e5));
  }
  function buildDays() {
    bk.days = [];
    for (let i=0;i<14;i++) {
      const value = dayString(i);
      bk.days.push({ value, label:new Intl.DateTimeFormat(es?'es-MX':'en-US',{timeZone:tz(),weekday:'short',day:'numeric',month:'short'}).format(new Date(value+'T12:00:00Z')) });
    }
    if (!bk.day || !bk.days.some(d=>d.value===bk.day)) bk.day = bk.days.length ? bk.days[0].value : null;
  }
  function fmtTime(iso, full) {
    const opts = full
      ? {timeZone:tz(),weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}
      : {timeZone:tz(),hour:'numeric',minute:'2-digit'};
    return new Intl.DateTimeFormat(es?'es-MX':'en-US',opts).format(new Date(iso));
  }
  function statusText(status) {
    return { confirmed:copy('Confirmed','Confirmada'),
      pending_approval:copy('Pending approval — the professional will confirm it','Pendiente de aprobación: el profesional la confirmará'),
      pending_payment:copy('Pending payment','Pendiente de pago'),
      canceled:copy('Canceled','Cancelada'), completed:copy('Completed','Completada'), no_show:copy('No-show','No se presentó') }[status] || status || '';
  }
  function cleanPhoneInput(v) {
    let p = String(v || '').replace(/[^\d+]/g,'');
    if (p && !p.startsWith('+')) {
      if (/^\d{10}$/.test(p)) p = ((profile && profile.country_code === 'MX') ? '+52' : '+1') + p;
      else if (/^1\d{10}$/.test(p)) p = '+' + p;
    }
    return p;
  }
  const validPhone = p => /^\+[1-9][0-9]{6,14}$/.test(p || '');
  const validEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || '').trim());
  function syncContactInputs() {
    const n = el('bk-name'), p = el('bk-phone'), m = el('bk-email'), a = el('bk-accept');
    if (n) bk.contact.name = n.value;
    if (p) bk.contact.phone = p.value;
    if (m) bk.contact.email = m.value;
    if (a) bk.accepted = a.checked;
    const fc = el('find-contact'), fd = el('find-code');
    if (fc) bk.find.contact = fc.value;
    if (fd) bk.find.code = fd.value;
  }
  async function loadSlots() {
    if (!bk.serviceId || !bk.day || !profile) return;
    const requestKey = bk.serviceId + '|' + bk.day;
    bk.slotsKey = requestKey; bk.slotsBusy = true; bk.slotsError = ''; bk.slot = null;
    renderBook();
    try {
      const rows = await read('rpc/mp_available', { p_day:bk.day, p_barber:profile.id, p_place:null, p_template:null, p_service:bk.serviceId });
      if (bk.slotsKey !== requestKey) return;
      bk.slots = Array.isArray(rows) ? rows : [];
    } catch (e) {
      if (bk.slotsKey !== requestKey) return;
      bk.slots = []; bk.slotsError = copy('Availability could not be loaded. Try again.','No se pudo cargar la disponibilidad. Inténtalo de nuevo.');
    }
    bk.slotsBusy = false;
    renderBook();
  }
  function bookingSummary(receipt, withCode) {
    const rows = [
      [copy('Professional','Profesional'), receipt.barber_name || (profile && profile.name) || ''],
      [copy('Service','Servicio'), receipt.service_name || (svc() && svc().name) || ''],
      [copy('When','Cuándo'), receipt.starts_at ? fmtTime(receipt.starts_at, true) : ''],
      [copy('Total','Total'), moneyFmt(receipt.total_cents != null ? receipt.total_cents : receipt.price_cents, receipt.currency)],
      [copy('Status','Estado'), statusText(receipt.status)]
    ];
    const list = h('ul', null, rows.filter(r => r[1]).map(r => h('li', null, h('span', { class:'muted' }, r[0]), h('span', null, r[1]))));
    const parts = [list];
    if (withCode && receipt.confirmation_code) {
      parts.push(h('p', { class:'mini', style:'text-align:center;margin-bottom:0' }, copy('Your confirmation code — save it to find this booking later','Tu código de confirmación: guárdalo para recuperar esta reserva')));
      parts.push(h('p', { class:'code', text:receipt.confirmation_code }));
    }
    return parts;
  }
  function renderBook() {
    const card = el('book-card'), body = el('book-body');
    if (!card || !profile) return;
    card.hidden = false;
    el('book-title').textContent = copy('Book an appointment','Reservar una cita');
    if (bk.receipt) {
      const parts = [h('p', { class:'ok', style:'font-weight:600' }, bk.receipt.status === 'pending_approval' ? copy('Request sent','Solicitud enviada') : copy('All set','Listo'))];
      parts.push(...bookingSummary(bk.receipt, true));
      if (bk.cap && bk.receipt.status !== 'canceled') {
        parts.push(h('button', { class:'action secondary', style:'margin-top:16px', onclick:cancelOwnBooking }, copy('Cancel this booking','Cancelar esta reserva')));
      }
      if (bk.error) parts.push(h('p', { class:'error', role:'alert' }, bk.error));
      parts.push(h('button', { class:'action', style:'margin-top:16px', onclick:() => { bk.receipt = null; bk.cap = null; bk.slot = null; bk.error = ''; loadSlots(); } }, copy('Make another booking','Hacer otra reserva')));
      body.replaceChildren(...parts);
      return;
    }
    if (!services.length) {
      body.replaceChildren(h('p', { class:'muted', style:'margin:0' }, copy('This professional is not taking online bookings here yet. You can reach them in the GetAServ app.','Este profesional aún no recibe reservas en línea aquí. Puedes contactarlo en la app de GetAServ.')));
      return;
    }
    if (profile.on_break) {
      body.replaceChildren(h('p', { class:'muted', style:'margin:0' }, copy('This professional has bookings paused right now.','Este profesional tiene las reservas en pausa por el momento.')));
      return;
    }
    if (!bk.serviceId) bk.serviceId = services[0].id;
    const service = svc();
    const policy = service ? depositPolicy(service) : { configured:0, fee:0 };
    const parts = [];
    const select = h('select', { id:'bk-service', onchange:() => { bk.serviceId = select.value; bk.slot = null; loadSlots(); } },
      services.map(s => h('option', { value:s.id, ...(s.id === bk.serviceId ? { selected:true } : {}) }, s.name + ' · ' + s.duration_min + ' min · ' + moneyFmt(s.price_cents, s.currency || profile.currency))));
    parts.push(h('div', { class:'field' }, h('label', { for:'bk-service' }, copy('Service','Servicio')), select));
    if (policy.configured > 0) {
      parts.push(h('div', { class:'notice' }, h('p', { style:'margin:0' },
        copy('This professional requires a deposit of ', 'Este profesional pide un anticipo de ') + moneyFmt(policy.configured, (service && service.currency) || profile.currency) +
        copy(' to book. Deposits cannot be paid on the web yet — please book in the GetAServ app so your spot is held.', ' para reservar. Los anticipos aún no se pueden pagar en la web: reserva desde la app de GetAServ para apartar tu lugar.'))));
      body.replaceChildren(...parts);
      return;
    }
    const dayChips = h('div', { class:'chips', role:'group', 'aria-label':copy('Day','Día') },
      bk.days.map(d => h('button', { type:'button', class:'chip', 'aria-pressed':String(d.value === bk.day), onclick:() => { bk.day = d.value; loadSlots(); } }, d.label)));
    parts.push(h('div', { class:'field' }, h('label', null, copy('Day','Día')), dayChips));
    let slotArea;
    if (bk.slotsBusy) slotArea = h('p', { class:'muted' }, copy('Loading times…','Cargando horarios…'));
    else if (bk.slotsError) slotArea = h('p', { class:'error', role:'alert' }, bk.slotsError);
    else if (!bk.slots.length) slotArea = h('p', { class:'muted' }, copy('No times available this day. Try another day.','No hay horarios disponibles este día. Prueba con otro día.'));
    else slotArea = h('div', { class:'chips', role:'group', 'aria-label':copy('Time','Hora') },
      bk.slots.map(s => h('button', { type:'button', class:'chip', 'aria-pressed':String(!!bk.slot && bk.slot.starts_at === s.starts_at), onclick:() => { bk.slot = s; bk.error = ''; renderBook(); } }, fmtTime(s.starts_at))));
    parts.push(h('div', { class:'field' }, h('label', null, copy('Time','Hora')), slotArea));
    const total = bk.slot ? bk.slot.price_cents : (service ? service.price_cents : 0);
    const currency = (service && service.currency) || profile.currency;
    const nameInput = h('input', { id:'bk-name', type:'text', autocomplete:'name', value:bk.contact.name, placeholder:copy('Your full name','Tu nombre completo') });
    const phoneInput = h('input', { id:'bk-phone', type:'tel', autocomplete:'tel', value:bk.contact.phone, placeholder:'+1 702 555 0123' });
    const emailInput = h('input', { id:'bk-email', type:'email', autocomplete:'email', value:bk.contact.email, placeholder:'you@email.com' });
    nameInput.addEventListener('input', () => { bk.contact.name = nameInput.value; });
    phoneInput.addEventListener('input', () => { bk.contact.phone = phoneInput.value; });
    emailInput.addEventListener('input', () => { bk.contact.email = emailInput.value; });
    parts.push(h('div', { class:'field' }, h('label', { for:'bk-name' }, copy('Your name (required)','Tu nombre (obligatorio)')), nameInput));
    parts.push(h('div', { class:'field' }, h('label', { for:'bk-phone' }, copy('Phone or email — at least one, so the professional can reach you','Teléfono o correo: al menos uno, para que el profesional pueda contactarte')), phoneInput));
    parts.push(h('div', { class:'field' }, emailInput));
    const acceptBox = h('input', { id:'bk-accept', type:'checkbox', ...(bk.accepted ? { checked:true } : {}) });
    acceptBox.addEventListener('change', () => { bk.accepted = acceptBox.checked; });
    parts.push(h('label', { class:'check' }, acceptBox, h('span', null, copy('I accept the final price: ','Acepto el precio final: ') + moneyFmt(total, currency))));
    if (bk.error) parts.push(h('p', { class:'error', role:'alert' }, bk.error));
    parts.push(h('button', { class:'action', disabled:bk.busy, onclick:submitBooking }, bk.busy ? copy('Booking…','Reservando…') : copy('Book','Reservar')));
    const f = bk.find;
    const findContact = h('input', { id:'find-contact', type:'text', autocomplete:'email', value:f.contact, placeholder:copy('Phone or email you booked with','Teléfono o correo con el que reservaste') });
    const findCode = h('input', { id:'find-code', type:'text', value:f.code, placeholder:copy('Confirmation code','Código de confirmación'), style:'text-transform:uppercase' });
    findContact.addEventListener('input', () => { f.contact = findContact.value; });
    findCode.addEventListener('input', () => { f.code = findCode.value; });
    parts.push(h('div', { class:'divider' }, h('h2', { style:'font-size:15px' }, copy('Find my booking','Recuperar mi reserva'))));
    parts.push(h('div', { class:'field' }, findContact));
    parts.push(h('div', { class:'field' }, findCode));
    if (f.error) parts.push(h('p', { class:'error', role:'alert' }, f.error));
    if (f.notice) parts.push(h('p', { class:'notice' }, f.notice));
    if (f.receipt) parts.push(...bookingSummary(f.receipt, false), h('p', { class:'mini muted' }, copy('View only. To change or cancel it, contact the professional or use the GetAServ app.','Solo lectura. Para cambiarla o cancelarla, contacta al profesional o usa la app de GetAServ.')));
    parts.push(h('button', { class:'action secondary', disabled:f.busy, onclick:submitFind }, f.busy ? copy('Searching…','Buscando…') : copy('Find booking','Buscar reserva')));
    body.replaceChildren(...parts);
  }
  function friendlyBookingError(err) {
    const msg = String((err && err.message) || '');
    if (err && err.code === 'PGRST202') return copy('Online booking is being activated for this option. Please try the app.','La reserva en línea se está activando para esta opción. Inténtalo desde la app.');
    if (/acepta el precio|accept the final price/i.test(msg)) return copy('The price changed. Pick the time again to see the current price.','El precio cambió. Elige la hora de nuevo para ver el precio actual.');
    if (/ya no est[áa] disponible|ya est[áa] ocupad|solapa|no est[áa] disponible/i.test(msg)) return copy('That time was just taken. Pick another time.','Ese horario se acaba de ocupar. Elige otra hora.');
    if (/demasiadas reservas|too many/i.test(msg)) return copy('Too many bookings in a short time. Please wait a bit and try again.','Demasiadas reservas en poco tiempo. Espera un poco e inténtalo de nuevo.');
    if (/tel[ée]fono|phone/i.test(msg)) return copy('Check your phone number, with country code (for example +1).','Revisa tu número de teléfono, con código de país (por ejemplo +1).');
    return copy('The booking could not be completed. Please try again.','No se pudo completar la reserva. Inténtalo de nuevo.');
  }
  async function submitBooking() {
    syncContactInputs();
    bk.error = '';
    const service = svc();
    if (!bk.slot || !service) { bk.error = copy('Pick a service, a day and a time first.','Primero elige servicio, día y hora.'); renderBook(); return; }
    const name = bk.contact.name.trim();
    const phone = cleanPhoneInput(bk.contact.phone);
    const email = bk.contact.email.trim().toLowerCase();
    if (name.length < 2) { bk.error = copy('Write your name.','Escribe tu nombre.'); renderBook(); return; }
    if (!phone && !validEmail(email)) { bk.error = copy('Add a phone number or a valid email so the professional can reach you.','Agrega un teléfono o un correo válido para que el profesional pueda contactarte.'); renderBook(); return; }
    if (phone && !validPhone(phone)) { bk.error = copy('Check your phone number, with country code (for example +1 702 555 0123).','Revisa tu número, con código de país (por ejemplo +1 702 555 0123).'); renderBook(); return; }
    if (email && !validEmail(email)) { bk.error = copy('Check your email address.','Revisa tu correo.'); renderBook(); return; }
    if (!bk.accepted) { bk.error = copy('Accept the final price to continue.','Acepta el precio final para continuar.'); renderBook(); return; }
    const policy = depositPolicy(service);
    if (policy.configured > 0) { bk.error = copy('This professional requires a deposit, which cannot be paid on the web yet. Please book in the app.','Este profesional pide anticipo y aún no se puede pagar en la web. Reserva desde la app.'); renderBook(); return; }
    const payload = {
      service_id: bk.slot.service_id || service.id,
      expected_barber_id: bk.slot.barber_id || profile.id,
      expected_place_id: profile.place_id,
      expected_price_cents: bk.slot.price_cents,
      price_accepted: true,
      accepted_total_cents: bk.slot.price_cents,
      expected_currency: service.currency || profile.currency || 'USD',
      expected_deposit_cents: policy.configured,
      expected_approval_mode: profile.approval_mode,
      expected_fee_cents: policy.fee,
      expected_cancellation_hours: profile.cancellation_hours,
      expected_policies: profile.policies || '',
      starts_at: bk.slot.starts_at,
      name, phone, no_show_consent: false
    };
    if (email) payload.email = email;
    bk.busy = true; renderBook();
    try {
      const session = await ensureSession();
      let receipt;
      if (session) {
        receipt = await read('rpc/mp_create_booking', { p_data: payload }, session.access_token);
      } else {
        try {
          receipt = await read('rpc/mp_web_create_booking', { p_data: payload });
        } catch (e) {
          if (e && e.code === 'PGRST202' && phone) {
            receipt = await read('rpc/mp_create_booking', { p_data: payload });
          } else if (e && e.code === 'PGRST202') {
            bk.busy = false;
            bk.error = copy('Booking with email only is being activated. Add a phone number, or book in the GetAServ app.','La reserva solo con correo se está activando. Agrega un teléfono o reserva desde la app de GetAServ.');
            renderBook(); return;
          } else throw e;
        }
      }
      bk.receipt = receipt;
      bk.cap = receipt && receipt.access_token ? receipt.access_token : null;
      bk.error = '';
      if (session) loadMine(true);
    } catch (e) {
      bk.error = friendlyBookingError(e);
    }
    bk.busy = false;
    renderBook();
  }
  async function cancelOwnBooking() {
    if (!bk.receipt || !bk.cap) return;
    bk.busy = true; bk.error = ''; renderBook();
    try {
      const updated = await read('rpc/mp_cancel_booking', { p_id: bk.receipt.id, p_cap: bk.cap });
      if (updated) bk.receipt = updated;
    } catch (e) {
      bk.error = copy('The booking could not be canceled here. Try from the app.','No se pudo cancelar desde aquí. Inténtalo desde la app.');
    }
    bk.busy = false; renderBook();
  }
  async function submitFind() {
    syncContactInputs();
    const f = bk.find;
    f.error = ''; f.notice = ''; f.receipt = null;
    const contact = f.contact.trim();
    const code = f.code.trim();
    if (!contact || !code) { f.error = copy('Enter the phone or email you booked with, and your confirmation code.','Escribe el teléfono o correo con el que reservaste y tu código de confirmación.'); renderBook(); return; }
    f.busy = true; renderBook();
    try {
      const receipt = await read('rpc/mp_web_recover_booking', { p_contact: contact, p_code: code });
      if (receipt) f.receipt = receipt;
      else f.error = copy('No booking matches that contact and code. Check both and try again.','Ninguna reserva coincide con ese contacto y código. Revisa ambos e inténtalo de nuevo.');
    } catch (e) {
      if (e && e.code === 'PGRST202') f.notice = copy('Booking lookup is being activated. For now, your confirmation is the code you got when you booked — or open the GetAServ app.','La recuperación de reservas se está activando. Por ahora, tu confirmación es el código que recibiste al reservar, o abre la app de GetAServ.');
      else f.error = copy('Lookup failed. Please try again.','La búsqueda falló. Inténtalo de nuevo.');
    }
    f.busy = false; renderBook();
  }

  /* ================= Cuenta web (Supabase Auth: la misma de la app) ================= */
  const SKEY = 'getaserv.session.v1';
  let session = null;
  try { const raw = localStorage.getItem(SKEY); if (raw) session = JSON.parse(raw); } catch (e) { session = null; }
  let authMode = 'signin', authBusy = false, authError = '', authMsg = '';
  let authForm = { email:'', password:'' };
  let mine = null, mineBusy = false, mineError = '';
  function saveSession(s) {
    session = s;
    try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) { /* almacenamiento no disponible */ }
  }
  function setSessionFrom(data) {
    saveSession({ access_token:data.access_token, refresh_token:data.refresh_token, expires_at:Date.now()+((data.expires_in || 3600) * 1000), user:{ id:data.user && data.user.id, email:data.user && data.user.email } });
  }
  async function ensureSession() {
    if (!session) return null;
    if (session.expires_at && Date.now() < session.expires_at - 30000) return session;
    try {
      const data = await authApi('token?grant_type=refresh_token', { method:'POST', body:{ refresh_token:session.refresh_token } });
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
      saveSession({ access_token:at, refresh_token:params.get('refresh_token'), expires_at:Date.now() + (Number(params.get('expires_in') || 3600) * 1000), user:{ id:user.id, email:user.email } });
    } catch (e) { /* sesión no válida: seguir como invitado */ }
  }
  function syncAuthInputs() {
    const e = el('auth-email'), p = el('auth-password');
    if (e) authForm.email = e.value;
    if (p) authForm.password = p.value;
  }
  async function submitAuth() {
    syncAuthInputs();
    authError = ''; authMsg = '';
    const email = authForm.email.trim().toLowerCase(), password = authForm.password;
    if (!validEmail(email)) { authError = copy('Enter a valid email.','Escribe un correo válido.'); renderAccount(); return; }
    if (password.length < 6) { authError = copy('Password must be at least 6 characters.','La contraseña debe tener al menos 6 caracteres.'); renderAccount(); return; }
    authBusy = true; renderAccount();
    try {
      if (authMode === 'signup') {
        const data = await authApi('signup', { method:'POST', body:{ email, password } });
        if (data && data.access_token) { setSessionFrom(data); authMsg = copy('Account created. Welcome!','Cuenta creada. ¡Bienvenido!'); if (!bk.contact.email) bk.contact.email = email; }
        else authMsg = copy('Account created. Check your email to confirm it, then sign in.','Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.');
      } else {
        const data = await authApi('token?grant_type=password', { method:'POST', body:{ email, password } });
        setSessionFrom(data);
        if (!bk.contact.email) bk.contact.email = email;
      }
    } catch (e) {
      if (e.code === 'invalid_credentials') authError = copy('Wrong email or password.','Correo o contraseña incorrectos.');
      else if (e.code === 'user_already_exists') { authError = copy('This email already has an account. Sign in instead.','Este correo ya tiene una cuenta. Inicia sesión.'); authMode = 'signin'; }
      else if (e.code === 'email_not_confirmed') authError = copy('Confirm your account from the email we sent you first.','Primero confirma tu cuenta desde el correo que te enviamos.');
      else authError = copy('Something went wrong. Please try again.','Algo salió mal. Inténtalo de nuevo.');
    }
    authBusy = false;
    renderAccount();
    renderBook();
  }
  function signInWithGoogle() {
    const redirect = location.origin + location.pathname + location.search;
    location.href = origin + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(redirect);
  }
  async function signOut() {
    const s = session;
    saveSession(null); mine = null; mineError = '';
    renderAccount(); renderBook();
    if (s && s.access_token) { try { await authApi('logout', { method:'POST', token:s.access_token }); } catch (e) { /* la sesión local ya se cerró */ } }
  }
  async function loadMine(force) {
    const s = await ensureSession();
    if (!s || !s.user || !s.user.id) { mine = null; renderAccount(); return; }
    if (mineBusy || (mine && !force)) { renderAccount(); return; }
    mineBusy = true; mineError = '';
    try {
      const rows = await read('mp_bookings?customer_id=eq.' + encodeURIComponent(s.user.id) + '&order=starts_at.desc&limit=20&select=id', null, s.access_token);
      const receipts = [];
      for (const row of Array.isArray(rows) ? rows : []) {
        try { const r = await read('rpc/mp_read_booking', { p_id: row.id, p_cap: null }, s.access_token); if (r) receipts.push(r); } catch (e) { /* reserva no legible: se omite */ }
      }
      mine = receipts;
    } catch (e) { mine = []; mineError = copy('Your bookings could not be loaded.','No se pudieron cargar tus reservas.'); }
    mineBusy = false;
    renderAccount();
  }
  async function cancelMineBooking(bookingId) {
    const s = await ensureSession();
    if (!s) return;
    mineBusy = true; mineError = ''; renderAccount();
    try { await read('rpc/mp_cancel_booking', { p_id: bookingId, p_cap: null }, s.access_token); mine = null; }
    catch (e) { mineError = copy('That booking could not be canceled.','No se pudo cancelar esa reserva.'); }
    mineBusy = false;
    loadMine(true);
  }
  function mineRow(r) {
    const when = r.starts_at ? new Intl.DateTimeFormat(es?'es-MX':'en-US',{timeZone:r.timezone || tz(),weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(r.starts_at)) : '';
    const kids = [
      h('span', null, (r.barber_name || '') + (r.service_name ? ' · ' + r.service_name : '')),
      h('span', { class:'mini muted' }, when + (r.status ? ' · ' + statusText(r.status) : ''))
    ];
    if (r.confirmation_code) kids.push(h('span', { class:'mini muted' }, copy('Code: ','Código: ') + r.confirmation_code));
    if (r.status !== 'canceled' && r.status !== 'completed') kids.push(h('button', { type:'button', class:'mini', style:'color:#b00020;padding:4px 0;min-height:0', onclick:() => cancelMineBooking(r.id) }, copy('Cancel booking','Cancelar reserva')));
    return h('li', { class:'bkrow' }, kids);
  }
  function renderAccount() {
    const card = el('account-card'), body = el('account-body');
    if (!card || !profile) return;
    card.hidden = false;
    el('account-title').textContent = copy('Your account','Tu cuenta');
    if (session) {
      if (mine === null && !mineBusy) loadMine(false);
      const parts = [h('p', { class:'mini', style:'margin-top:0' }, copy('Signed in as ','Sesión iniciada como ') + ((session.user && session.user.email) || ''))];
      parts.push(h('h2', { style:'font-size:15px' }, copy('My bookings','Mis reservas')));
      if (mineBusy) parts.push(h('p', { class:'muted' }, copy('Loading…','Cargando…')));
      else if (mineError) parts.push(h('p', { class:'error', role:'alert' }, mineError));
      else if (mine && mine.length) parts.push(h('ul', null, mine.map(r => mineRow(r))));
      else if (mine) parts.push(h('p', { class:'muted' }, copy('You have no bookings yet.','Aún no tienes reservas.')));
      parts.push(h('button', { class:'action secondary', style:'margin-top:16px', onclick:signOut }, copy('Sign out','Cerrar sesión')));
      body.replaceChildren(...parts);
      return;
    }
    const emailInput = h('input', { id:'auth-email', type:'email', autocomplete:'email', value:authForm.email, placeholder:'you@email.com' });
    const passInput = h('input', { id:'auth-password', type:'password', autocomplete:authMode === 'signup' ? 'new-password' : 'current-password', value:authForm.password, placeholder:copy('Password','Contraseña') });
    emailInput.addEventListener('input', () => { authForm.email = emailInput.value; });
    passInput.addEventListener('input', () => { authForm.password = passInput.value; });
    const parts = [
      h('div', { class:'tabs' },
        h('button', { type:'button', class:'tab', 'aria-pressed':String(authMode === 'signin'), onclick:() => { authMode = 'signin'; authError = ''; authMsg = ''; renderAccount(); } }, copy('Sign in','Iniciar sesión')),
        h('button', { type:'button', class:'tab', 'aria-pressed':String(authMode === 'signup'), onclick:() => { authMode = 'signup'; authError = ''; authMsg = ''; renderAccount(); } }, copy('Create account','Crear cuenta'))),
      h('div', { class:'field' }, h('label', { for:'auth-email' }, copy('Email','Correo')), emailInput),
      h('div', { class:'field' }, h('label', { for:'auth-password' }, copy('Password','Contraseña')), passInput)
    ];
    if (authError) parts.push(h('p', { class:'error', role:'alert' }, authError));
    if (authMsg) parts.push(h('p', { class:'ok' }, authMsg));
    parts.push(h('button', { class:'action', disabled:authBusy, onclick:submitAuth }, authBusy ? copy('Please wait…','Espera…') : (authMode === 'signup' ? copy('Create account','Crear cuenta') : copy('Sign in','Iniciar sesión'))));
    parts.push(h('button', { class:'action secondary', onclick:signInWithGoogle }, copy('Continue with Google','Continuar con Google')));
    parts.push(h('p', { class:'mini muted' }, copy('Same account as the GetAServ app: if you already use the app, sign in with that email.','La misma cuenta de la app de GetAServ: si ya usas la app, entra con ese correo.')));
    body.replaceChildren(...parts);
  }
  captureAuthRedirect().then(() => ensureSession()).then(s => {
    if (s && s.user && s.user.email && !bk.contact.email) bk.contact.email = s.user.email;
    if (profile) render();
  });
})();
