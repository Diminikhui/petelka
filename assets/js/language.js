(() => {
  'use strict';
  const page = document.documentElement;
  const key = 'petelka.site.language';
  const path = location.pathname;
  const missing = page.hasAttribute('data-missing');
  const current = page.lang;
  const url = new URL(location.href);
  const query = url.searchParams.get('lang');
  const choice = ['ru','en','auto'].includes(query) ? query : null;
  let pref = 'auto', stored = true;
  try {
    if (choice === 'auto') localStorage.removeItem(key);
    else if (choice) localStorage.setItem(key, choice);
    const value = localStorage.getItem(key);
    if (value === 'ru' || value === 'en') pref = value;
  } catch { stored = false; pref = choice || 'auto'; }
  const browser = /^ru(?:[-_]|$)/i.test(navigator.languages?.[0] || navigator.language || '') ? 'ru' : 'en';
  const resolve = lang => lang === 'auto' ? browser : lang;
  const lang = choice ? resolve(choice) : (current === 'en' || (missing && path.startsWith('/en/'))) ? 'en' : resolve(pref);
  function target(value) {
    const next = new URL(location.href);
    if (!missing) {
      next.pathname = (resolve(value) === 'en' ? '/en/' : '/') + path.replace(/^\/(?:en\/)?/,'').replace(/index\.html$/,'');
    } else if (value === 'auto' && path.startsWith('/en/')) {
      next.pathname = path.slice(3);
    }
    next.searchParams.set('lang',value);
    return next;
  }
  if (!missing && lang !== current) {
    const dest = target(lang);
    if (!choice) dest.searchParams.delete('lang');
    location.replace(dest.href);
    return;
  }
  if (choice && stored && !missing) {
    url.searchParams.delete('lang');
    history.replaceState(history.state,'',url.href);
  }
  if (missing && lang === 'en') page.lang='en';
  document.addEventListener('DOMContentLoaded',()=>{
    const picker=document.getElementById('language');
    if (!picker) return;
    if (!stored && lang==='ru') {
      document.querySelectorAll('a[href]').forEach(a=>{
        if(a.origin!==location.origin || a.getAttribute('href').startsWith('#') || !/^\/(support\/|privacy\/)?$/.test(a.pathname))return;
        const u=new URL(a.href);u.searchParams.set('lang','ru');a.href=u;
      });
    }
    picker.value=lang;
    picker.addEventListener('change',()=>location.assign(target(picker.value).href));
    window.addEventListener('pageshow',()=>picker.value=lang);
  });
})();
