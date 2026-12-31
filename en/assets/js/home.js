(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollMode=()=>motion.matches?'auto':'smooth';
  const modal=$('#modal'), video=$('video'), play=$('#play-area');
  const areas={demo:play,video:$('#cinema'),photo:$('.photo-view'),gift:$('.present'),reward:$('.reward'),completed:$('.completed')};
  const titles={demo:'First 6 levels',video:'First sweater',gift:'Plush’s secret',reward:'A gift from Plush',completed:'Six out of six!'};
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
    $('#modal-heading').textContent=titles[mode]||'In the game';
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;$('.dismiss').focus({preventScroll:true});
    if(mode==='demo'){
      frame=document.createElement('iframe');
      frame.title='Petelka. The first six levels';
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
      $('#modal-heading').textContent='Finished '+e.data.slice(-1)+' of 6';
    }
  });
  const actions=['Hellooo!','Can I give you a hug?','I found the softest yarn!','My cottage smells like strawberries.','Does the yarn tickle you too?'];
  const quips=[
    ['Petelka','Warm wool.','Takes three off each ice counter.','I’ll even keep your nose warm!'],
    ['Smokey','Sharp eyes.','Reveals hidden colors and shows the first ball in a bag.','Purrr. I spy blue!'],
    ['Spark','Little flame.','Melts all the ice on this floor.','Shhh! That’s the sound of snow melting.'],
    ['Plush','Hop.','Frees up an extra spot on the next belt.','Hop, skip, catch!'],
    ['Bambu','Spare pocket.','Adds an extra spot to this friend’s belt.','There’s a cookie in here too!'],
    ['Toffee','Mighty paws.','Breaks every chain on this floor.','These paws give great hugs too.'],
    ['Hazel','Secret stash.','Keeps one ball off the belt until you need it.','A place for everything. Even my acorns!'],
    ['Mallow','Light stitch.','Finishes the last spindle on each friend’s stand.','Shhh… A cloud fell asleep on my head.'],
    ['Maple','Lockpick.','Opens chests without a key.','It’s my leaf. Looks like a star, doesn’t it?'],
    ['Pip','Scissors.','Cuts all remaining knots.','Prickly on the outside, soft on the inside!'],
    ['Sparky','Courier.','Brings five extra coins the first time you beat a level.','A letter from the forest! Hear it rustle?'],
    ['Chip','Bridge.','Moves the last strand from one belt to another.','I built the bridge. Who’ll knit the railings?'],
    ['Octo','Eight arms.','Takes two colors at once. Start with either one.','Four pairs of mittens, please!'],
    ['Kiwi','Palette.','Swaps the colors of two balls once.','I turned green and got lost in the grass.'],
    ['Luna','Forecast.','Shows the next three orders on each belt.','Morning already? I just went to bed!'],
    ['Silky','Silky web.','Untangles every strand on this floor.','I spun a hammock for two drops of dew.']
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
    $('#pet').setAttribute('aria-label','Give this friend a pat. '+name);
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
    $('.gift').setAttribute('aria-label',count===3?'Get Plush’s gift':'Gift. Daisies found '+count+' of 3');
    $('.bouquet').replaceChildren(...flowers.map((f,i)=>{
      const clone=f.querySelector('.petals').cloneNode(true);clone.classList.toggle('found',found.has(i));return clone;
    }));
    $('#flower-status').textContent='Collected '+count+' of 3';
  }
  flowers.forEach((f,i)=>f.addEventListener('click',()=>{
    if(found.has(i)){open('gift');return}
    found.add(i);puff(f,'✿');
    if(found.size===2)$('.reward img').loading='eager';
    f.setAttribute('aria-pressed','true');f.setAttribute('aria-label','Daisy picked. View bouquet');f.title='View bouquet';
    updateGift();
    if(found.size===3)open('reward');
    else toast(found.size===1?'Your first daisy! Find two more.':'One daisy left! Look inside the gift for a hint.');
  }));
  $('#locate').addEventListener('click',()=>{giftTarget=flowers.find((f,i)=>!found.has(i));close()});
})();
