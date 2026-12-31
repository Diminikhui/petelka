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
    toggle.title=night?'切换到白天':'切换到夜晚';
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
    ['草莓森林','佩缇卡家的窗户亮着灯。织出第一件毛衣，找找藏起来的宝箱钥匙吧。'],
    ['雪山之巅','缆车载着毛线球飞过积雪的冷杉。每织一针，冰就融化一点。'],
    ['樱花庭院','花瓣飞过红桥，毛线打了结。该用剪刀啦！'],
    ['珊瑚礁','贝壳之间藏着隧道入口。毛线会从哪儿钻出来呢？'],
    ['星光港','看到行星的光环了吗？毛线球也在转动，互换位置。'],
    ['蜂蜜草地','空气里有蜂蜜的香味，蜜蜂在小屋旁嗡嗡叫。毛线球里藏着钥匙。'],
    ['南瓜谷','毛线像落叶一样沙沙响。清空带链环的托盘就能解开锁链。'],
    ['琥珀沙漠','风把宫门口的线吹乱了。用剪刀剪开绳结吧。'],
    ['云端群岛','云端的风车转呀转。跟着箭头找毛线球。'],
    ['北极光','最后一盏灯邀你来取暖。发光的线如雨落下，冰块融化了。']
  ];
  let world=0;
  const pins=list('[data-map]');
  function visit(index){
    world=(index+maps.length)%maps.length;
    const [label,copy]=maps[world];
    pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(world===k)));
    const photo=one('.landscape');photo.className='landscape world'+world;
    one('#world').textContent=label;one('#lore').textContent=copy;
    one('#range').textContent='世界 '+(world+1)+' · 关卡 '+(world*100+1)+'–'+(world+1)*100;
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
    berry:['寄自草莓森林','佩缇卡 · 爱心条纹毛衣'],
    snow:['北极光','佩缇卡 · 蓝色雪花毛衣'],
    flowers:['蜂蜜草地','佩缇卡 · 绿色雏菊毛衣']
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
    one('#prize-copy').textContent=(document.querySelectorAll('[data-flower][aria-pressed="true"]').length===3?'花束扎好了！ ':'')+'把《月光森林》壁纸带回家，留住一缕月光。';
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
