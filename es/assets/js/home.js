(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollMode=()=>motion.matches?'auto':'smooth';
  const modal=$('#modal'), video=$('video'), play=$('#play-area');
  const areas={demo:play,video:$('#cinema'),photo:$('.photo-view'),gift:$('.present'),reward:$('.reward'),completed:$('.completed')};
  const titles={demo:'Primeros 6 niveles',video:'Primer jersey',gift:'El secreto de Pelusa',reward:'Regalo de Pelusa',completed:'¡Seis de seis!'};
  let frame,focusBack,lastY=0;
  let found=new Set();
  const flowers=all('[data-flower]');
  let giftTarget=null,toastTimer=0;
  function toast(msg){
    const t=$('#toast');
    t.textContent=msg;t.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>{ t.hidden=true },3500);
  }
  function stop(){
    if(frame){frame.remove();frame=null}
    if(video.hasAttribute('src')){video.pause();video.removeAttribute('src');video.load()}
    for(const element of Object.values(areas))element.hidden=true;
  }
  function open(mode){
    if(mode==='gift'&&found.size===3)mode='reward';
    if(!areas[mode])return;
    if(!modal.open){
      focusBack=document.activeElement;lastY=scrollY;
      document.documentElement.classList.add('has-modal');
    }
    stop();
    $('#toast').hidden=true;
    modal.dataset.mode=mode;areas[mode].hidden=false;
    $('#modal-heading').textContent=titles[mode]||'En el juego';
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;$('.dismiss').focus({preventScroll:true});
    if(mode==='demo'){
      frame=document.createElement('iframe');
      frame.title='Primeros 6 niveles';
      frame.setAttribute('referrerpolicy','no-referrer');
      frame.src='/demo/?lang='+document.documentElement.lang;
      play.append(frame);
    }
    if(mode==='video'){
      video.src='/en/assets/sweater.mp4';video.play().catch(()=>{});
    }
    if(mode==='gift')updateGift();
  }
  function close(){if(modal.open)modal.close()}
  modal.addEventListener('close', ()=>{
    if(modal.open)return;
    stop();
    document.documentElement.classList.remove('has-modal');
    if(giftTarget){
      const target=giftTarget;giftTarget=null;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center',behavior:scrollMode()});
      target.classList.remove('seek');void target.offsetWidth;target.classList.add('seek');
    }else{
      if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
      if(Math.abs(scrollY-lastY)>2)window.scrollTo({top:lastY,behavior:'instant'});
    }
  });
  $('.dismiss').addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  all('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));
  window.addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||(location.protocol!=='file:'&&e.origin!==location.origin))return;
    if(e.data==='petelka-demo-complete')open('completed');
    else if(typeof e.data==='string'&&/^petelka-won-[1-6]$/.test(e.data)){
      $('#modal-heading').textContent='Completados '+e.data.slice(-1)+' / 6';
    }
  });
  const actions=['¡Holaaa!','¿Te doy un abrazo?','¡Encontré la lana más suave!','Mi casita huele a fresas.','¿El hilo también te hace cosquillas?'];
  const quips=[
    ['Petelka','Lana cálida.','Resta tres a cada contador de hielo.','¡Te abrigaré hasta la nariz!'],
    ['Humo','Vista de lince.','Revela los colores bajo los signos de interrogación. En cada saco solo se ve el primer ovillo.','Miau… ¡Veo azul!'],
    ['Chispa','Llamita.','Derrite todo el hielo de esta planta.','¡Chis! Es la nieve derritiéndose.'],
    ['Pelusa','Salto.','Añade un hueco a la siguiente cinta. Después de la última viene A.','¡Salta y atrapa!'],
    ['Bambú','Bolsillo extra.','Añade un hueco a su propia cinta.','¡Aquí también hay una galleta!'],
    ['Tofi','Patas fuertes.','Rompe todas las cadenas de esta planta.','Con estas patas también doy abrazos.'],
    ['Avellana','Escondite.','Guarda un ovillo fuera de la cinta. Elige uno y toca «Guardar».','¡Hay sitio hasta para mis bellotas!'],
    ['Nube','Punto fácil.','Llena la última clavija del soporte de cada compañero.','Chis… Se me durmió una nube encima.'],
    ['Arce','Llave maestra.','Abre cofres incluso sin llaves.','Mi hoja parece una estrella, ¿verdad?'],
    ['Púas','Tijeras.','Corta todos los nudos que quedan.','¡Pinchos fuera, ternura dentro!'],
    ['Chispín','Mensajero.','Te da 5 monedas extra al superar un nivel por primera vez.','¡Correo del bosque! ¿Lo oyes crujir?'],
    ['Astilla','Puente.','Pasa el último hilo de A a B o al revés. Toca «Puente» mientras se mueve.','Ya hice el puente. ¿Quién teje las barandas?'],
    ['Ocho','Ocho brazos.','Acepta dos colores a la vez. Empieza por el que quieras.','¡Cuatro pares de manoplas, por favor!'],
    ['Kiwi','Paleta.','Intercambia los colores de dos ovillos una vez. Elige uno y toca «Color».','Me puse verde y me perdí en la hierba.'],
    ['Luna','Previsión.','Muestra bajo el tablero los tres próximos pedidos de cada cinta.','¿Ya amaneció? ¡Si acabo de acostarme!'],
    ['Seda','Telaraña.','Desenreda todos los hilos de esta planta.','Tejí una hamaca para dos gotas de rocío.']
  ];
  let hi=0,friend=0;
  const timers=new WeakMap();
  function say(bubble,text){
    bubble.textContent=text;bubble.classList.add('show');
    clearTimeout(timers.get(bubble));
    timers.set(bubble,setTimeout(()=>bubble.classList.remove('show'),3100));
  }
  function puff(el,kind){
    if(motion.matches||!Element.prototype.animate)return;
    const r=el.getBoundingClientRect();
    for(let i=0;i<9;i++){
      const n=document.createElement('span');n.className='puff';n.setAttribute('aria-hidden','true');
      n.textContent=i%2?'✦':kind;
      n.style.color=['#ffe08e','#ffad30','#ff766d','#fff3c4','#f3494d'][i%5];
      n.style.left=(r.x+r.width*.5-10)+'px';n.style.top=(r.y+r.height*.5-10)+'px';
      document.body.append(n);
      const x=Math.round((i-4)*Math.min(32,r.width*.21+12));
      const y=Math.round(32+Math.random()*65+r.height*.17);
      n.animate([{transform:'scale(.16)',opacity:.1},{transform:'translate('+x*.5+'px,-'+y*.45+'px) scale(1.05)',opacity:1,offset:.35},{transform:'translate('+x+'px,-'+y+'px) rotate('+x*.4+'deg) scale(.6)',opacity:0}],{duration:900+Math.random()*270,easing:'ease-out'}).onfinish=()=>n.remove();
    }
  }
  $('.say-hi').addEventListener('click',e=>{puff(e.currentTarget,'♥');say($('.say-hi .speech'),actions[hi++%actions.length])});
  const positions=[[10,41],[15,11],[32,14],[46,12],[51,37],[56,28],[62,21],[68,9],[85,15],[93,41],[97,55],[56,70],[12,75],[4,53],[93,76],[58,52],[46,61],[27,10],[82,31],[72,70]];
  if(!motion.matches)positions.forEach(([x,y],i)=>{
    const dot=document.createElement('i');
    dot.style.left=x+'%';dot.style.top=y+'%';dot.style.setProperty('--size',(2+i%4)+'px');
    dot.style.setProperty('--life',(3+i%5*.66)+'s');dot.style.setProperty('--delay',(-i*1.6)+'s');
    $('.fireflies').append(dot);
  });
  function animate(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
  function wave(){animate($('#pet'),'wave')}
  all('[data-friend]').forEach((btn,idx)=>btn.addEventListener('click',()=>{
    friend=idx;const [name,talent,power]=quips[friend];
    all('[data-friend]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    $('#pet .toy').className='toy t'+friend;
    $('#pet').setAttribute('aria-label','Acariciar '+name);
    $('#pet-name').textContent=name;$('#talent').textContent=talent;$('#power').textContent=power;
    $('.pet-speech').classList.remove('show');wave();
  }));
  all('[data-peek]').forEach(a=>a.addEventListener('click',()=>{
    const friendButton=$('[data-friend="'+a.dataset.peek+'"]');
    friendButton.click();
    if(a.matches(':focus-visible'))friendButton.focus({preventScroll:true});
  }));
  $('#pet').addEventListener('click',()=>{
    say($('.pet-speech'),quips[friend][3]);puff($('#pet'),'♥');wave();
  });
  all('[data-step]').forEach(btn=>btn.addEventListener('click',()=>{
    all('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
    const pic=$('#sample');pic.src='/en/assets/shots/'+btn.dataset.step+'.webp';pic.alt=btn.dataset.alt;animate(pic,'appear');
    const rectangle=pic.getBoundingClientRect();
    if(rectangle.bottom<innerHeight*.28)pic.scrollIntoView({block:'center',behavior:scrollMode()});
  }));
  const rail=$('.rail'),snaps=all('[data-photo]'),large=$('#photo-large'),beads=$('.beads');
  let current=0,touch=null;
  function photo(index){
    current=(index+snaps.length)%snaps.length;
    const shot=snaps[current],img=shot.querySelector('img');
    large.classList.remove('full');large.src=img.src;large.alt=img.alt;
    $('#modal-heading').textContent=shot.querySelector('strong').textContent;
    $('.photo-count').textContent=(current+1)+' / '+snaps.length;
    modal.scrollTop=0;
  }
  function nudge(delta){photo(current+delta)}
  snaps.forEach((s,i)=>s.addEventListener('click',()=>{open('photo');photo(i)}));
  all('[data-swipe]').forEach(b=>b.addEventListener('click',()=>nudge(Number(b.dataset.swipe))));
  modal.addEventListener('keydown',e=>{
    if(modal.dataset.mode==='photo'&&['ArrowLeft','ArrowRight'].includes(e.key)){nudge(e.key==='ArrowRight'?1:-1);e.preventDefault()}
  });
  large.addEventListener('click',()=>large.classList.toggle('full'));
  large.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  large.addEventListener('touchend',e=>{
    if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))nudge(dx<0?1:-1);
  },{passive:true});
  const step=()=>snaps[1].getBoundingClientRect().left-snaps[0].getBoundingClientRect().left;
  function railUpdate(){
    const max=Math.max(0,rail.scrollWidth-rail.clientWidth),count=Math.round(max/step())+1,at=Math.round(rail.scrollLeft/step());
    if(!Number.isFinite(count)||count>snaps.length)return;
    if(beads.children.length!==count)beads.replaceChildren(...Array.from({length:count},()=>document.createElement('i')));
    Array.from(beads.children).forEach((bead,i)=>bead.classList.toggle('current',i===at));
    $('[data-scroll="-1"]').disabled=rail.scrollLeft<2;
    $('[data-scroll="1"]').disabled=rail.scrollLeft>max-2;
  }
  all('[data-scroll]').forEach(b=>b.addEventListener('click',()=>rail.scrollBy({left:step()*Number(b.dataset.scroll),behavior:scrollMode()})));
  rail.addEventListener('scroll',railUpdate,{passive:true});
  window.addEventListener('resize',railUpdate);railUpdate();
  function updateGift(){
    const count=found.size;
    $('.counter').textContent=count===3?'✓':String(count);
    $('.counter').hidden=count===0;
    $('.gift').setAttribute('aria-label',count===3?'Recoger el regalo de Pelusa':'Regalo. Margaritas recogidas '+count+' de 3');
    $('.bouquet').replaceChildren(...flowers.map((f,i)=>{
      const clone=f.querySelector('.petals').cloneNode(true);clone.classList.toggle('found',found.has(i));return clone;
    }));
    $('#flower-status').textContent='Margaritas '+count+' de 3';
  }
  flowers.forEach((f,i)=>f.addEventListener('click',()=>{
    if(found.has(i)){open('gift');return}
    found.add(i);puff(f,'✿');
    if(found.size===2)$('.reward img').loading='eager';
    f.setAttribute('aria-pressed','true');f.setAttribute('aria-label','Ver ramo');f.title='Ver ramo';
    updateGift();
    if(found.size===3)open('reward');
    else toast(found.size===1?'¡La primera margarita! Busca dos más.':'¡Falta una! Mira en el regalo para ver una pista.');
  }));
  $('#locate').addEventListener('click',()=>{giftTarget=flowers.find((f,i)=>!found.has(i));close()});
})();
