/* Petelka. The head, ears, body and gaze have separate pivots. Distances are
   normalized to the puppet so a phone and a wide screen get the same motion. */
(()=>{
  'use strict';
  const one=q=>document.querySelector(q), hero=one('.hero'), button=one('.say-hi');
  if(!hero||!button)return;
  const neck=one('.neck-joint'),body=one('.body-joint'),feet=one('.grounding'),near=one('.ear.near'),far=one('.ear.far'),
    eyes=[one('.eye.left'),one('.eye.right')], irises=eyes.map(e=>e.firstElementChild);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),popup=one('dialog');
  const {min,max,sin,cos,exp,PI}=Math, clamp=(n,m=1)=>max(-m,min(n,m)), f=n=>n.toFixed(3);
  const bone=(x=0)=>({x,v:0});
  const tilt=bone(3.2),lean=bone(),rise=bone(),left=bone(),right=bone(),gazeX=bone(),gazeY=bone();
  function turn(b,target,k,damping,dt){
    const steps=Math.ceil(dt/.009)||1;
    for(let i=0;i<steps;i++){
      b.v+=((target-b.x)*k-b.v*damping)*dt/steps;
      b.x+=b.v*dt/steps;
    }
  }
  let onStage=true,id=0,last=0,clock=0,px=0,py=0,looking=-1,hello=-10,blinkAt=2.7,winkAt=6.7,swing=-1;
  let previousY=0,lastTap=-10;
  const active=()=>onStage&&!reduce.matches&&!document.hidden&&!popup.open;
  const aim=e=>{
    if(!active()||!e.isPrimary)return;
    const r=button.getBoundingClientRect();
    px=clamp((e.clientX-r.left-r.width*.5)/(r.width*.62));
    py=clamp((e.clientY-r.top-r.height*.355)/(r.height*.52));
    looking=clock+(e.pointerType==='touch'?1.5:2.1);
  };
  hero.addEventListener('pointermove',aim,{passive:true});
  hero.addEventListener('pointerdown',aim,{passive:true});
  hero.addEventListener('pointerleave',()=>{looking=min(looking,clock+.48)});
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&clock-hello>1.3)swing=clock});
  button.addEventListener('click',()=>{
    if(!active()||clock-lastTap<.28)return;
    lastTap=hello=clock;swing=clock+.12;
    rise.v=9.4;tilt.v=clamp(tilt.v+31,54);
    blinkAt=clock+2.55;
  });
  const bounce=i=>i<0||i>1?0:sin(PI*i);
  function step(now){
    id=0;if(!active())return;
    if(last&&now-last<1000/48-1){id=requestAnimationFrame(step);return}
    const dt=last?min(.042,(now-last)/1000):1/60;last=now;clock+=dt;
    const t=clock,greet=t-hello,s=t-swing,tap=bounce((greet-.03)/.74);
    const cosiness=.56*sin(t*1.71)+.25*sin(t*3.46-.61);
    const view=t<looking;
    const eyeX=view?px:.42*sin(.92*t-.4)*sin(.28*t+1);
    const eyeY=view?py:-.15*cos(1.17*t)-.1;
    const gesture=bounce(s/.78);
    const hop=greet>0&&greet<1.32?sin(15*greet)*exp(-greet*3.7)*3.1:0;
    turn(tilt,1.9+3.26*sin(t*.99+.7)+eyeX*3.8+gesture*3.4-8*tap,69,11.3,dt);
    turn(lean,1.7*eyeX+cosiness*.7-.93*tap,105,14,dt);
    turn(rise,-.94*cosiness+eyeY*1.1+hop-1.6*tap,136,14.4,dt);
    turn(gazeX,eyeX*5.2,178,22,dt);turn(gazeY,eyeY*5.1,178,22,dt);
    const inertia=clamp((rise.x-previousY)/dt,25)*.21-tilt.v*.11;
    previousY=rise.x;
    const flick=s>0&&s<1.3?sin(14*s)*exp(-s*2.35)*10:0;
    turn(left,inertia+flick+1.6*sin(2.4*t)+gesture*2.5,145,10,dt);
    turn(right,-inertia*.8-flick*.76-1.3*sin(2.7*t+.6)-gesture*2.4,113,9,dt);
    const dy=.47*rise.x+.18*cosiness;
    body.style.transform='translate3d('+f(.32*lean.x)+'%,'+f(dy)+'%,0) rotate('+f(.13*tilt.x-.32)+'deg)';
    feet.style.transform='scaleX('+f(1+dy*.018)+')';
    neck.style.transform='translate3d('+f(lean.x)+'%,'+f(rise.x)+'%,0) rotate('+f(tilt.x)+'deg)';
    near.style.transform='rotate('+f(clamp(left.x,7.4))+'deg)';
    far.style.transform='rotate('+f(clamp(right.x,7.4))+'deg)';
    const closure=(at,hold)=>max(0,min(1,(t-at)/.071,(at+hold+.19-t)/.119));
    const blink=max(closure(blinkAt,.056),closure(hello+.035,.59));
    const wink=closure(winkAt,.15);
    eyes.forEach((eye,i)=>{
      const c=max(blink,i===0?wink:0);
      eye.style.transform='translate3d('+f(.39*gazeX.x)+'%,'+f(.32*gazeY.x)+'%,0) scaleY('+f(1-c*.95)+')';
      eye.style.opacity=f(1-max(0,c-.33)*1.5);
      irises[i].style.transform='translate3d('+f(gazeX.x)+'%,'+f(gazeY.x)+'%,0)';
    });
    if(t>blinkAt+.29)blinkAt=t+3.3+Math.random()*2.9;
    if(t>winkAt+.39)winkAt=t+12+Math.random()*9;
    id=requestAnimationFrame(step);
  }
  function resume(){
    if(!active()){
      if(id)cancelAnimationFrame(id);id=0;last=0;
      if(reduce.matches)[body,feet,neck,near,far,...eyes,...irises].forEach(n=>{n.style.transform='';n.style.opacity=''});
    }else if(!id)id=requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{onStage=entry.isIntersecting;resume()},{rootMargin:'15px'}).observe(hero);
  }
  if('MutationObserver' in window)new MutationObserver(resume).observe(popup,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',resume);
  reduce.addEventListener?.('change',resume);
  resume();
})();
