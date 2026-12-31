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
    toggle.title=night?'昼に戻す':'夜にする';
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
    ['いちごの森','ペテルカの窓に明かりがともったよ。初めてのセーターを編んで、隠れた宝箱の鍵を探そう。'],
    ['雪の峰','雪のモミの木の上を毛糸玉がロープウェイで進むよ。ひと目ごとに氷がとけるよ。'],
    ['桜の庭園','赤い橋に花びらが舞い、糸が絡まったよ。はさみの出番！'],
    ['サンゴ礁','貝殻の間にトンネルがあるよ。どこから糸が出てくるかな？'],
    ['星の港','惑星の輪が見える？毛糸玉も回って場所を入れ替えるよ。'],
    ['はちみつ草原','はちみつの香りとハチの羽音。ふわふわの玉の中に鍵があるよ。'],
    ['かぼちゃの谷','落ち葉みたいに毛糸が鳴るよ。鎖の輪があるトレイを空にして鎖を外そう。'],
    ['琥珀の砂漠','お城の門で風が糸を絡めたよ。はさみで結び目を切ろう。'],
    ['雲の島々','雲の上の風車が回るよ。矢印をたどって玉を見つけよう。'],
    ['オーロラ','最後の明かりでひと休み。光る糸の雨が氷をとかすよ。']
  ];
  let world=0;
  const pins=list('[data-map]');
  function visit(index){
    world=(index+maps.length)%maps.length;
    const [label,copy]=maps[world];
    pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(world===k)));
    const photo=one('.landscape');photo.className='landscape world'+world;
    one('#world').textContent=label;one('#lore').textContent=copy;
    one('#range').textContent='ワールド '+(world+1)+' · レベル '+(world*100+1)+'–'+(world+1)*100;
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
    berry:['いちごの森より','ペテルカ · ハート入りのしましまセーター'],
    snow:['オーロラ','ペテルカ · 雪の結晶がついた青いセーター'],
    flowers:['はちみつ草原','ペテルカ · ヒナギクのついた緑のセーター']
  };
  const picture=one('#postcard'),sign=one('#post-sign'),download=one('#download-card'),skeins=list('[data-color]');
  let desired='berry';
  skeins.forEach(b=>b.addEventListener('click',async()=>{
    const k=desired=b.dataset.color;
    const file='/en/assets/img/postcard-'+k+'.jpg';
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
    one('#prize-copy').textContent=(document.querySelectorAll('[data-flower][aria-pressed="true"]').length===3?'花束の完成！ ':'')+'壁紙「月夜の森」で月明かりを持ち帰ろう。';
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
