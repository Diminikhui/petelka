(() => {
  'use strict';
  const one=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=one('.time-toggle');
  const burst=(node,cls='hop')=>{
    node.classList.remove(cls);void node.offsetWidth;node.classList.add(cls);
  };
  const scene=one('.hero');
  function timeOfDay(night){
    document.body.classList.toggle('night',night);
    document.querySelector('meta[name="theme-color"]').content=night?'#222b5a':'#fff5dd';
    toggle.setAttribute('aria-pressed',String(night));
    toggle.title=night?'Вернуть день':'Включить ночь';
    toggle.setAttribute('aria-label',toggle.title);
    burst(toggle);
    if(!reduced.matches&&night)shoot();
  }
  toggle.addEventListener('click',()=>timeOfDay(!document.body.classList.contains('night')));
  function shoot(){
    const a=document.createElement('span');a.className='shooting';a.setAttribute('aria-hidden','true');
    one('.fireflies').append(a);a.addEventListener('animationend',()=>a.remove(),{once:true});
  }
  let visible=true;
  const maps=[
    ['Земляничный лес','У Петельки в окне горит свет. Здесь начинается первый свитер и прячутся ключи от сундуков.'],
    ['Снежные пики','Вагончик везёт клубки над заснеженными елями. Упрямый лёд тает с каждой вплетённой ниткой.'],
    ['Сады сакуры','Пока лепестки кружатся над красным мостиком, нитки завязались в узлы. Пригодятся ножницы!'],
    ['Коралловый риф','Между ракушками прячутся входы в тоннели. Угадаешь, откуда вынырнет ниточка?'],
    ['Звёздный порт','Отсюда видны кольца планет. Клубки тоже кружатся, меняясь местами в лотках.'],
    ['Медовые луга','Здесь пахнет мёдом. Пчёлки жужжат у домика, а в мягких клубках можно найти ключи.'],
    ['Тыквенная долина','Вместо листьев под ногами шуршит шерсть. Чтобы распутать цепь, освободи лоток со звеном.'],
    ['Янтарные пески','Ветер запутал нитки у ворот дворца. Пора достать ножницы и разрезать узлы.'],
    ['Облачные острова','Над облаками крутится мельница. Следи за стрелками, чтобы не потерять нужный клубок.'],
    ['Северное сияние','Последний огонёк вдали зовёт погреться. Под салютом из сияющих нитей лёд отступит.']
  ];
  let world=0;
  const pins=list('[data-map]');
  function visit(index){
    world=(index+maps.length)%maps.length;
    const [label,copy]=maps[world];
    pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(world===k)));
    const photo=one('.landscape');photo.className='landscape world'+world;
    one('#world').textContent=label;one('#lore').textContent=copy;
    one('#range').textContent='Мир '+(world+1)+' · Уровни '+(world*100+1)+'–'+(world+1)*100;
    burst(one('.fieldnotes'),'pop');burst(pins[world].querySelector('b'));
  }
  pins.forEach((pin,i)=>{
    pin.addEventListener('click',()=>visit(i));
    pin.addEventListener('keydown',e=>{
      const delta={ArrowLeft:i>=5?1:-1,ArrowRight:i>=5?-1:1,ArrowDown:9-2*i,ArrowUp:9-2*i}[e.key];
      if(delta!==undefined){e.preventDefault();visit(i+delta);pins[world].focus({preventScroll:true})}
    });
  });
  list('[data-map-step]').forEach(b=>b.addEventListener('click',()=>visit(world+Number(b.dataset.mapStep))));
  const cards={
    berry:['Из Земляничного леса','Обнимаю! Петелька в полосатом свитере с сердечком'],
    snow:['Из-под Северного сияния','С теплом! Петелька в голубом свитере со снежинкой'],
    flowers:['С Медовых лугов','Для тебя! Петелька с букетом в зелёном свитере с ромашкой']
  };
  const picture=one('#postcard'),sign=one('#post-sign'),download=one('#download-card'),skeins=list('[data-color]');
  let desired='berry';
  skeins.forEach(b=>b.addEventListener('click',async()=>{
    const k=desired=b.dataset.color;
    const file='/assets/img/postcard-'+k+'.jpg';
    const candidate=new Image();candidate.src=file;
    skeins.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    burst(b.querySelector('span'),'rollink');
    download.setAttribute('aria-busy','true');
    try{await candidate.decode()}catch{}
    if(desired!==k)return;
    picture.src=file;picture.alt=cards[k][1];sign.firstChild.nodeValue=cards[k][0]+' ';
    download.href=file;download.download='Petelka-'+k+'.jpg';download.removeAttribute('aria-busy');
    burst(one('.polaroid'),'flip');
  }));
  download.addEventListener('click',e=>{if(download.hasAttribute('aria-busy'))e.preventDefault()});
  function prize(){
    one('#prize-copy').textContent=(document.querySelectorAll('[data-flower][aria-pressed="true"]').length===3?'Букет собран! ':'')+'Забирай на память обои «Лунный лес».';
  }
  list('[data-flower], [data-open="gift"], [data-open="reward"]').forEach(el=>el.addEventListener('click',prize));
  const how=one('.tutorial'),guide=one('.strand'),curve=guide.querySelector('path');
  const ball=document.createElement('span');ball.className='rolling-ball sprite yarn';ball.setAttribute('aria-hidden','true');
  how.append(ball);
  const length=curve.getTotalLength();
  curve.style.strokeDasharray=String(length);
  let frame=0;
  function paint(){
    frame=0;
    const top=how.getBoundingClientRect();
    const progress=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight-top.top)/(innerHeight+top.height*.59)));
    if(progress===0||progress===1){ball.hidden=true;curve.style.strokeDashoffset=String(length*(1-progress));return}
    const g=curve.getScreenCTM();if(!g)return;
    const p=curve.getPointAtLength(progress*length);
    curve.style.strokeDashoffset=String(length*(1-progress));
    const x=g.a*p.x+g.c*p.y+g.e-top.left,y=g.b*p.x+g.d*p.y+g.f-top.top;
    ball.hidden=innerWidth<701||x>top.width*.4;
    ball.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+Math.round(progress*730)+'deg)';
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  queue();
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(events=>events.forEach(e=>{
      if(e.target===scene)visible=e.isIntersecting;
      e.target.classList.toggle('resting',!e.isIntersecting);
      if(e.isIntersecting&&!e.target.classList.contains('entered'))e.target.classList.add('entered');
    }),{rootMargin:'35px 0px'});
    list('.hero,.pocket,.numbers,.tutorial,.atlas,.friends,.mail-room,.gallery,.invite').forEach(el=>obs.observe(el));
    setInterval(()=>{if(visible&&!document.hidden&&!one('#modal').open&&document.body.classList.contains('night')&&!reduced.matches)shoot()},10500);
  }
})();
