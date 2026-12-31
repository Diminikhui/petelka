(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollMode=()=>motion.matches?'auto':'smooth';
  const modal=$('#modal'), video=$('video'), play=$('#play-area');
  const areas={demo:play,video:$('#cinema'),photo:$('.photo-view'),gift:$('.present'),reward:$('.reward'),completed:$('.completed')};
  const titles={demo:'첫 6개 레벨',video:'첫 스웨터',gift:'보송이의 비밀',reward:'보송이의 선물',completed:'여섯 개 모두 성공!'};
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
    $('#modal-heading').textContent=titles[mode]||'게임 속 모습';
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;$('.dismiss').focus({preventScroll:true});
    if(mode==='demo'){
      frame=document.createElement('iframe');
      frame.title='첫 6개 레벨';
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
      $('#modal-heading').textContent='완료 '+e.data.slice(-1)+' / 6';
    }
  });
  const actions=['안녀엉!','꼭 안아 줄까?','제일 부드러운 털실을 찾았어!','우리 집에선 딸기 향이 나.','너도 실이 간지럽니?'];
  const quips=[
    ['페텔카','포근한 털실.','모든 얼음의 숫자가 3씩 줄어요.','코끝까지 따뜻하게 해 줄게!'],
    ['스모키','날카로운 눈.','물음표 뒤의 색을 보여 줘요. 주머니 안은 맨 위의 실뭉치만 보여요.','야옹… 파란색이 보여!'],
    ['반짝이','작은 불꽃.','이 층의 얼음을 전부 녹여요.','쉿! 눈이 녹는 소리야.'],
    ['보송이','깡충.','다음 벨트에 한 칸을 더해요. 마지막 다음은 A예요.','폴짝, 잡았다!'],
    ['밤부','여분 주머니.','자기 벨트에 한 칸을 더해요.','여기 과자도 있어!'],
    ['토피','왕발의 힘.','이 층의 사슬을 모두 끊어요.','이 발로 꼭 안아 줄 수도 있어.'],
    ['헤이즐','보관함.','벨트 밖에 실뭉치를 하나 둘 수 있어요. 고른 뒤 ‘보관’을 누르세요.','도토리 자리도 있지!'],
    ['마시멜로','가벼운 고리.','친구들 실걸이의 마지막 막대를 채워 줘요.','쉿… 머리 위에 구름이 잠들었어.'],
    ['단풍이','만능 열쇠.','열쇠 없이도 보물 상자를 열어요.','내 잎사귀, 별 같지?'],
    ['따끔이','가위.','남은 매듭을 모두 잘라요.','겉은 따끔, 속은 포근!'],
    ['번개','배달부.','레벨을 처음 깰 때 동전 5개를 더 줘요.','숲에서 편지가 왔어! 바스락 소리 들려?'],
    ['칩','다리.','마지막 실을 A와 B 사이로 옮겨요. 이동 중에 ‘다리’를 누르세요.','다리는 다 놨어. 난간은 누가 뜰래?'],
    ['옥토','여덟 팔.','두 색을 함께 받아요. 아무 색부터 시작해도 돼요.','벙어리장갑 네 켤레 주세요!'],
    ['키위','팔레트.','두 실뭉치의 색을 한 번 맞바꿔요. 실뭉치를 고르고 ‘색상’을 누르세요.','초록색이 돼서 풀숲에서 길을 잃었어.'],
    ['루나','미리 보기.','판 아래에 각 벨트의 다음 주문을 세 개씩 보여 줘요.','벌써 아침이야? 이제 막 누웠는데!'],
    ['실키','거미줄.','이 층의 엉킨 실을 모두 풀어요.','이슬 두 방울을 위한 해먹을 짰어.']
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
    $('#pet').setAttribute('aria-label','쓰다듬기 '+name);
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
    $('.gift').setAttribute('aria-label',count===3?'보송이의 선물 받기':'선물. 찾은 꽃 '+count+' / 3');
    $('.bouquet').replaceChildren(...flowers.map((f,i)=>{
      const clone=f.querySelector('.petals').cloneNode(true);clone.classList.toggle('found',found.has(i));return clone;
    }));
    $('#flower-status').textContent='모은 꽃 '+count+' / 3';
  }
  flowers.forEach((f,i)=>f.addEventListener('click',()=>{
    if(found.has(i)){open('gift');return}
    found.add(i);puff(f,'✿');
    if(found.size===2)$('.reward img').loading='eager';
    f.setAttribute('aria-pressed','true');f.setAttribute('aria-label','꽃다발 보기');f.title='꽃다발 보기';
    updateGift();
    if(found.size===3)open('reward');
    else toast(found.size===1?'첫 데이지예요! 두 송이 더 찾아요.':'한 송이 남았어요! 선물에 힌트가 있어요.');
  }));
  $('#locate').addEventListener('click',()=>{giftTarget=flowers.find((f,i)=>!found.has(i));close()});
})();
