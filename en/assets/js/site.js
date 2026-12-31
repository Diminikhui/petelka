(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const all = sel => document.querySelectorAll(sel);
  const config = window.PETELKA_SITE || {};
  const mailbox=String(config.email||'').trim();
  if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(mailbox)) {
    all('[data-petelka-contact]').forEach(slot=>{
      const p=document.createElement('p'),a=document.createElement('a');
      a.href='mailto:'+mailbox;
      a.textContent=mailbox;
      a.style.overflowWrap='anywhere';
      p.append('Email Team Petelka',document.createElement('br'),a);
      slot.replaceChildren(p);
    });
    all('[data-with-mail]').forEach(el=>el.hidden=false);
  }
  const button = $('.hamburger'), menu = $('#menu');
  function openMenu(on) {
    button.setAttribute('aria-expanded', String(on));
    button.setAttribute('aria-label', document.documentElement.lang==='en' ? (on?'Close menu':'Menu') : (on?'Close menu':'Menu'));
    menu.classList.toggle('expanded', on);
  }
  button.addEventListener('click', () => openMenu(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!button.contains(e.target)) openMenu(false) });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('expanded')) {openMenu(false);button.focus()}
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.header-inner')) openMenu(false);
  });
  if (/^https:\/\/apps\.apple\.com\/[^\s?#]*\/?id\d{6,14}(?:[/?#].*)?$/i.test(config.storeUrl || '')) {
    all('[data-store]').forEach(a => { a.href = config.storeUrl; a.hidden = false; a.target='_blank'; a.rel='noopener noreferrer' });
    all('[data-soon]').forEach(e => e.hidden = true);
    all('[data-released]').forEach(e => e.hidden = false);
  }
  const topLink=$('.to-top'),loop=$('.progress');
  let phase=0;
  function showTop(){
    phase=0;
    const pos=window.scrollY;
    topLink.hidden=pos<Math.max(500,innerHeight*.82);
    if(!topLink.hidden)loop.style.strokeDashoffset=String(100-100*Math.min(1,pos/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  }
  function scroll(){if(!phase)phase=requestAnimationFrame(showTop)}
  showTop();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
  if (!$('#copy-message')) return;
  const device=$('#device'),level=$('#level'),version=$('#version'),problem=$('#problem');
  const status=$('.copy-status'), emailAction=$('#email-message'), manual=$('#manual');
  const message = () => [
    'Hello, Team Petelka!',
    '',
    'Playing on — '+device.value,
    level.value.trim() ? 'Level '+level.value.trim() : '',
    version.value.trim(),
    '',
    problem.value.trim() || 'I have a question about the game.'
  ].join('\n').replace(/\n{3,}/g,'\n\n');
  function setLink() {
    status.textContent='';
    $('.fallback').hidden=true;
    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(config.email || '')) {
      emailAction.hidden=false;
      emailAction.href='mailto:'+config.email+'?subject='+encodeURIComponent('A question about Petelka')+'&body='+encodeURIComponent(message());
    }
  }
  [device,level,version,problem].forEach(el => {el.addEventListener('input',setLink);el.addEventListener('change',setLink)});
  setLink();
  $('#copy-message').addEventListener('click', async () => {
    const text=message();
    try {
      await navigator.clipboard.writeText(text);
      $('.fallback').hidden=true;
      status.textContent='Text copied. Save it or paste it into a message.';
    } catch {
      manual.value=text;
      $('.fallback').hidden=false;manual.focus();manual.select();manual.setSelectionRange(0, text.length);
      status.textContent='Copying is unavailable. Please copy the selected text above.';
    }
  });
})();
