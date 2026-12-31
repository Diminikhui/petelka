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
    toggle.title=night?'Switch to day':'Switch to night';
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
    ['Strawberry Forest','A light glows in Petelka’s window. Knit your first sweater here and look for the keys to hidden chests.'],
    ['Snowy Peaks','A cable car carries yarn above snowy fir trees. Every stitch melts a little more ice.'],
    ['Cherry Gardens','As petals drift over the red bridge, the yarn gets tangled. Time to grab the scissors!'],
    ['Coral Reef','Tunnel entrances hide among the shells. Where will the yarn pop out?'],
    ['Star Harbor','Can you see the rings around the planets? The yarn spins too, swapping places in the trays.'],
    ['Honey Meadows','The air smells of honey. Bees buzz by the cottage, and keys hide in soft balls of yarn.'],
    ['Pumpkin Valley','Wool rustles underfoot like fallen leaves. Empty the tray with the chain link to break the chain.'],
    ['Amber Sands','The wind tangled the yarn by the palace gates. Snip the knots with your scissors.'],
    ['Cloud Islands','A windmill turns above the clouds. Follow the arrows to keep track of the yarn you need.'],
    ['Northern Lights','One last light invites you in to warm up. The ice melts under a shower of glowing threads.']
  ];
  let world=0;
  const pins=list('[data-map]');
  function visit(index){
    world=(index+maps.length)%maps.length;
    const [label,copy]=maps[world];
    pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(world===k)));
    const photo=one('.landscape');photo.className='landscape world'+world;
    one('#world').textContent=label;one('#lore').textContent=copy;
    one('#range').textContent='World '+(world+1)+' · Levels '+(world*100+1)+'–'+(world+1)*100;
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
    berry:['From Strawberry Forest','Hugs! Petelka in a striped sweater with a heart'],
    snow:['From the Northern Lights','Stay cozy! Petelka in a blue sweater with a snowflake'],
    flowers:['From Honey Meadows','For you! Petelka holds a bouquet and wears a green sweater with a daisy']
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
    one('#prize-copy').textContent=(document.querySelectorAll('[data-flower][aria-pressed="true"]').length===3?'Bouquet complete! ':'')+'Take a little moonlight home with the Moonlit Forest wallpaper.';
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
