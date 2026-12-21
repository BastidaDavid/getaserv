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
  async function read(path, body) {
    const response = await fetch(origin + '/rest/v1/' + path, {method:body ? 'POST' : 'GET',headers:{apikey:key,'Content-Type':'application/json'},...(body ? {body:JSON.stringify(body)} : {}),signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Profile unavailable');
    return response.json();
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
    el('open-app').href='barberlink://b/'+encodeURIComponent(profile.slug || profile.id);
    el('open-app').textContent=copy('Open profile in GetAServ','Abrir perfil en GetAServ');
    el('download').textContent=copy('Book and contact this professional in the app.','Reserva y contacta a este profesional en la app.');
    el('badge-ios').src='/assets/badges/app-store-'+(es?'es':'en')+'.png';
    el('badge-android').src='/assets/badges/google-play-'+(es?'es':'en')+'.png';
  }
  el('language').addEventListener('click',()=>{es=!es;render();});
  el('open-app').addEventListener('click',event=>{
    const href=el('open-app').getAttribute('href');
    if(!href||href==='#')return;
    event.preventDefault();
    let left=false;
    window.addEventListener('pagehide',()=>{left=true;},{once:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)left=true;});
    window.location.href=href;
    setTimeout(()=>{
      if(left||document.hidden)return;
      const ua=navigator.userAgent;
      if(/android/i.test(ua))window.location.href='https://play.google.com/store/apps/details?id=com.bastidasystems.barberlink';
      else if(/iphone|ipad|ipod/i.test(ua))window.location.href='https://apps.apple.com/app/id6826927319';
    },1200);
  });
  render();
  (async()=>{
    if (!valid) throw new Error('Invalid profile');
    const list=await read('rpc/mp_discovery_catalog',{});
    profile=Array.isArray(list) ? list.find(item=>(item.slug===id || item.id===id) && item.published && !item.suspended) : null;
    if (!profile || typeof profile.name!=='string' || !/^[a-f0-9-]{36}$/i.test(profile.id)) throw new Error('Profile unavailable');
    render();
    const results=await Promise.allSettled([
      read('mp_services?barber_id=eq.'+encodeURIComponent(profile.id)+'&active=eq.true&select=name,price_cents,duration_min'),
      profile.place_id ? read('mp_places?id=eq.'+encodeURIComponent(profile.place_id)+'&select=address') : Promise.resolve([]),
    ]);
    if(results[0].status==='fulfilled' && Array.isArray(results[0].value)) services=results[0].value;
    if(results[1].status==='fulfilled' && Array.isArray(results[1].value) && typeof results[1].value[0]?.address==='string') address=results[1].value[0].address;
    render();
  })().catch(()=>{if(!profile){failed=true;render();}});
})();
