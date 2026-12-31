(() => {
  'use strict';
  const page = document.documentElement;
  const key = 'petelka.site.language';
  const codes = ['ru','en','es','de','fr','it','pt-BR','ja','zh-Hans','ko'];
  const match = tag => codes.find(c => c.split('-')[0] === String(tag).toLowerCase().split(/[-_]/)[0]);
  const browser = [...(navigator.languages || []),navigator.language].map(match).find(Boolean) || 'en';
  const resolve = v => v === 'auto' ? browser : v;
  const url = new URL(location.href);
  const path = url.pathname;
  const missing = page.hasAttribute('data-missing');
  const current = page.lang;
  const part = path.split('/')[1];
  const prefix = codes.find(c => c.toLowerCase() === part);
  const rest = path.slice(prefix ? part.length + 2 : 1);
  const query = url.searchParams.get('lang');
  const choice = query === 'auto' ? query : match(query);
  let pref = 'en', stored = true;
  try {
    if (choice === 'en') localStorage.removeItem(key);
    else if (choice) localStorage.setItem(key,choice);
    const saved = localStorage.getItem(key);
    pref = saved === 'auto' ? saved : match(saved) || 'en';
  } catch { stored = false; }
  const lang = resolve(choice || prefix || pref);
  const selected = (choice || pref) === 'auto' && lang === browser ? 'auto' : lang;
  function target(value) {
    const next = new URL(location.href);
    const code = resolve(value);
    if (!missing) next.pathname = (code === 'en' ? '/' : '/'+code.toLowerCase()+'/') + rest.replace(/index\.html$/,'');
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
  if (missing) page.lang=lang;
  document.addEventListener('DOMContentLoaded',()=>{
    const picker=document.getElementById('language');
    if (!picker) return;
    if (!stored && lang==='en') {
      document.querySelectorAll('a[href]').forEach(a=>{
        if(a.origin!==location.origin || a.getAttribute('href').startsWith('#') || !/^\/(support\/|privacy\/)?$/.test(a.pathname))return;
        const u=new URL(a.href);u.searchParams.set('lang','en');a.href=u;
      });
    }
    picker.value=selected;
    picker.addEventListener('change',()=>location.assign(target(picker.value).href));
    window.addEventListener('pageshow',()=>picker.value=selected);
  });
})();
