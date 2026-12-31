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
    toggle.title=night?'Tag einblenden':'Nacht einblenden';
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
    ['Erdbeerwald','In Petelkas Fenster brennt Licht. Stricke deinen ersten Pulli und suche Schlüssel für versteckte Truhen.'],
    ['Schneegipfel','Eine Gondel bringt Knäuel über verschneite Tannen. Jede Masche schmilzt etwas Eis.'],
    ['Kirschblütengarten','Blüten wirbeln über der roten Brücke. Die Fäden verknoten sich. Hol die Schere!'],
    ['Korallenriff','Zwischen Muscheln liegen Tunnel. Wo taucht der Faden auf?'],
    ['Sternenhafen','Siehst du die Planetenringe? Auch die Knäuel kreisen und tauschen die Plätze.'],
    ['Honigwiesen','Honigduft und Bienensummen am Haus. In der Wolle stecken Schlüssel.'],
    ['Kürbistal','Wolle raschelt wie Laub. Leere das Fach mit dem Kettenglied, um die Kette zu lösen.'],
    ['Bernsteinsand','Am Palasttor hat der Wind die Fäden verwirrt. Schneide die Knoten durch.'],
    ['Wolkeninseln','Über den Wolken dreht sich eine Mühle. Folge den Pfeilen zum Knäuel.'],
    ['Nordlicht','Ein letztes Licht lädt zum Aufwärmen ein. Leuchtende Fäden lassen das Eis schmelzen.']
  ];
  let world=0;
  const pins=list('[data-map]');
  function visit(index){
    world=(index+maps.length)%maps.length;
    const [label,copy]=maps[world];
    pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(world===k)));
    const photo=one('.landscape');photo.className='landscape world'+world;
    one('#world').textContent=label;one('#lore').textContent=copy;
    one('#range').textContent='Welt '+(world+1)+' · Level '+(world*100+1)+'–'+(world+1)*100;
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
    berry:['Grüße aus dem Erdbeerwald','Petelka · Streifenpulli mit Herz'],
    snow:['Nordlicht','Petelka · Blauer Pulli mit Schneeflocke'],
    flowers:['Honigwiesen','Petelka · Grüner Pulli mit Gänseblümchen']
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
    one('#prize-copy').textContent=(document.querySelectorAll('[data-flower][aria-pressed="true"]').length===3?'Strauß komplett! ':'')+'Hol dir ein wenig Mondlicht mit dem Hintergrund „Mondscheinwald“.';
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
