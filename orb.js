(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(pointer: fine)');
  const intro=$('#intro'),replay=$('#replay');
  let done,exit;
  function hideIntro(){
    clearTimeout(done);clearTimeout(exit);
    if(intro.open)intro.close();
    intro.classList.remove('leaving');
  }
  function openIntro(){
    if(intro.open||!intro.showModal)return;
    intro.showModal();
    // An explicit replay still works as a static title when reduced motion is on.
    exit=setTimeout(()=>intro.classList.add('leaving'),2680);
    done=setTimeout(hideIntro,3050);
  }
  $('.skip-intro').onclick=hideIntro;
  intro.oncancel=hideIntro;replay.onclick=openIntro;
  if(!reduced.matches&&(!location.hash||location.hash==='#home')){
    let seen=false;
    try{seen=!!sessionStorage.getItem('zeeshan-intro-v2');sessionStorage.setItem('zeeshan-intro-v2','1')}catch{}
    if(!seen)openIntro();
  }
  const sky=$('#sky'),hero=$('.hero'),art=$('.hero-art'),light=$('#hero-orb'),traveller=$('#traveller'),pointer=$('#pointer');
  const star=sky.getContext('2d'),ctx=light.getContext('2d'),flight=traveller.getContext('2d');
  if(!ctx||!star||!flight)return;
  const tau=Math.PI*2, {sin,cos}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  let width,height,x0,y0,diameter,dpr,orbSize;
  let px=0,py=0,mx=0,my=0;
  const sparks=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random(),Math.random()*tau]);
  function fit(canvas,size){
    canvas.width=canvas.height=Math.ceil(size*dpr);
    canvas.style.width=canvas.style.height=size+'px';
  }
  function resize(){
    width=document.documentElement.clientWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,1.65);
    // Recover the original artwork's ball centre after the CSS cover crop.
    const a=art.getBoundingClientRect(),scale=Math.max(a.width/1536,a.height/1024);
    const style=getComputedStyle(art);
    x0=art.offsetLeft+(a.width-1536*scale)*parseFloat(style.backgroundPositionX)/100+1063*scale;
    y0=art.offsetTop+(a.height-1024*scale)*parseFloat(style.backgroundPositionY)/100+638*scale;
    diameter=202*scale;orbSize=diameter*3.02;
    fit(light,orbSize);fit(traveller,orbSize);
    light.style.left=x0+'px';light.style.top=y0+'px';
    sky.width=Math.ceil(width*dpr);sky.height=Math.ceil(height*dpr);star.setTransform(dpr,0,0,dpr,0,0);
  }
  addEventListener('resize',resize);resize();
  if(window.ResizeObserver)new ResizeObserver(resize).observe(art);
  function dust(t){
    star.clearRect(0,0,width,height);
    const onLight=document.documentElement.dataset.theme==='light'&&scrollY>hero.offsetHeight*.48;
    for(let i=0;i<(width<650?48:95);i++){
      const [u,v,k,p]=sparks[i];
      const x=u*width+(mx*26+sin(t*.24+p)*7)*k;
      const y=((v*height-t*(1+k*3)+my*16*k-(scrollY*k*.13))%height+height)%height;
      star.fillStyle=onLight?'#6431b0':i%4?'#dcbdff':'#87d8ff';
      star.globalAlpha=(.22+.19*sin(p+t*(.4+k)))*(.5+k*.8);
      star.beginPath();star.arc(x,y,.42+k*.95,0,tau);star.fill();
    }
    for(let j=0;j<2;j++){
      const phase=((t+4.9*j)%(7.4+j*1.1))/1.25;
      if(phase>1)continue;
      const x=width*(.9-j*.39)-phase*width*.36,y=height*(.03+j*.3)+phase*160;
      const streak=star.createLinearGradient(x,y,x+95,y-42);
      streak.addColorStop(0,'#f6dcff');streak.addColorStop(.12,'#ce8aff');streak.addColorStop(1,'#915dff00');
      star.globalAlpha=sin(Math.PI*phase)*.82;star.strokeStyle=streak;star.lineWidth=1.1;
      star.beginPath();star.moveTo(x,y);star.lineTo(x+95,y-42);star.stroke();
    }
    star.globalAlpha=1;
  }
  // Project points on the plasma shell and a pair of inclined orbital planes.
  // Perspective and depth change the size, brightness and occlusion of each arc.
  function sphere(c,t,detached){
    const w=c.canvas.width,r=w/6.04;
    c.setTransform(r,0,0,r,w/2,w/2);c.clearRect(-3.1,-3.1,6.2,6.2);
    const az=t*.74+mx*.5,pitch=.36+sin(t*.57)*.24+my*.35;
    const ca=cos(az),sa=sin(az),cp=cos(pitch),sp=sin(pitch);
    const rot=-.33+sin(t*.38)*.19,cr=cos(rot),sr=sin(rot);
    function project(x,y,z){
      const a=x*ca-z*sa,b=x*sa+z*ca,up=y*cp-b*sp,depth=y*sp+b*cp;
      const q=5.8/(6-depth);
      return [(a*cr-up*sr)*q,(a*sr+up*cr)*q,depth,q];
    }
    function bloom(x,y,size,colors){
      const g=c.createRadialGradient(x,y,0,x,y,size);
      for(const [p,color] of colors)g.addColorStop(p,color);
      c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2);
    }
    bloom(0,0,2.4,[[0,'#f09cff99'],[.38,'#af4cff64'],[.6,'#842fff26'],[1,'#7829fe00']]);
    function ring(front,tilt,rx,color){
      const phase=t*1.3+tilt*4;
      c.strokeStyle=color;c.lineWidth=.014;c.beginPath();
      for(let i=0;i<=80;i++){
        const a=Math.PI*(i/80+(front?0:1));
        const x=rx*cos(a),z=rx*sin(a),y=z*(tilt+sin(t*.48)*.08);
        const scale=6/(6-z);
        const u=(x*cr-y*sr)*scale,v=(y*cr+x*sr)*scale;
        if(!i)c.moveTo(u,v);else c.lineTo(u,v);
      }
      c.stroke();
      if((sin(phase)>0)===front){
        const z=rx*sin(phase),x=rx*cos(phase),y=z*(tilt+sin(t*.48)*.08),s=6/(6-z);
        bloom(s*(x*cr-y*sr),s*(y*cr+x*sr),.135*s,[[0,'#fff'],[.3,'#eecaffcc'],[1,'#c84fff00']]);
      }
    }
    ring(false,.16,1.63,'#e9adff77');ring(false,-.14,1.42,'#c8beff69');
    c.save();c.beginPath();c.arc(0,0,1,0,tau);c.clip();
    if(detached){
      const g=c.createRadialGradient(-.34,-.5,.06,0,0,1.12);
      g.addColorStop(0,'#d2a2ff');g.addColorStop(.34,'#733dd3');g.addColorStop(.7,'#2a0a65');g.addColorStop(.84,'#641eb9');g.addColorStop(1,'#f1b3ff');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);
    }
    c.globalCompositeOperation='lighter';
    for(let j=0;j<7;j++){
      c.strokeStyle=j%2?'#b693ff':'#ffadfa';c.lineWidth=.012;
      const phi=j*1.9;
      for(let k=0;k<58;k++){
        const arc=i=>{
          const a=i*tau/58+phi,lat=.55*sin(phi+t*.5)+.26*sin(a*3+phi+t*.68)+.1*cos(5*a-t*.7);
          return project(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat));
        };
        const p=arc(k),q=arc(k+1);
        if(p[2]<-.15)continue;
        c.globalAlpha=(.07+.21*p[2])*(.62+.38*sin(phi+k/7-t*2));c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
      }
    }
    c.fillStyle='#fee9ff';
    for(const [a,b,l,p] of sparks){
      const y=2*b-1,d=Math.sqrt(1-y*y),theta=a*tau+t*.12*l;
      const [u,v,z,s]=project(d*cos(theta),y,d*sin(theta));
      if(z<0)continue;
      c.globalAlpha=(.4+.6*z)*(.65+.32*sin(p+t*2));
      c.beginPath();c.arc(u,v,s*(.006+l*.014),0,tau);c.fill();
    }
    c.globalAlpha=1;
    bloom(.13*sin(t),.1*cos(t),.62+.07*sin(t*2.3),[[0,'#fff6ff'],[.16,'#fac2ff9e'],[.47,'#b748f755'],[1,'#b748f700']]);
    bloom(0,0,1.02,[[0,'#d779ff00'],[.86,'#d779ff00'],[.97,'#b28dff70'],[1,'#ffe3ffc9']]);
    c.restore();ring(true,.16,1.63,'#eeb6ff99');ring(true,-.14,1.42,'#d9ccff6e');
  }
  let frame=0,last=0;
  function paint(ms){
    frame=requestAnimationFrame(paint);
    if(intro.open||ms-last<(width<700?38:30))return;
    last=ms;const t=ms*.001;
    mx+=(px-mx)*.1;my+=(py-my)*.1;dust(t);
    const h=hero.getBoundingClientRect();
    const launch=smooth(scrollY/Math.min(310,h.height*.47));
    if(h.bottom>0&&launch<1)sphere(ctx,t,false);
    light.style.opacity=String(1-launch);
    if(!launch){traveller.style.opacity=0;return}
    const progress=clamp((scrollY-235)/Math.max(1,document.documentElement.scrollHeight-height-235));
    // The orb leaves the hands, crosses the page and drifts along the margins.
    const side=(1+cos(progress*Math.PI*4))/2;
    const sideBlend=smooth((side-.28)/.44);
    const x=x0*(1-launch)+launch*(width*(.036+.928*sideBlend)+sin(t*.8)*8+mx*13);
    const y=(h.top+y0)*(1-launch)+launch*(height*(.39+.2*sin(progress*tau*2+.2)+.04*sin(t*.75))+my*22);
    const near=Math.abs(sideBlend*2-1);
    const size=1-launch+launch*((width<700?.21:.34)+.10*near+.03*sin(t));
    const alpha=(.14+.78*near)*(width<700?.63:.93);
    traveller.style.opacity=String(launch*(launch*alpha+1-launch));
    traveller.style.transform='translate3d('+(x-orbSize/2)+'px,'+(y-orbSize/2)+'px,0) scale('+size+')';
    sphere(flight,t,true);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(reduced.matches||document.hidden){
      light.style.opacity=traveller.style.opacity=pointer.style.opacity=0;
      if(reduced.matches)hideIntro();
      return;
    }
    frame=requestAnimationFrame(paint);
  }
  reduced.addEventListener('change',start);document.addEventListener('visibilitychange',start);start();
  document.addEventListener('pointermove',e=>{
    if(reduced.matches||!fine.matches||e.pointerType!=='mouse')return;
    px=e.clientX/width-.5;py=e.clientY/height-.5;
    pointer.style.transform='translate3d('+(e.clientX-9)+'px,'+(e.clientY-9)+'px,0)';
    pointer.style.opacity=e.target.closest('input,textarea,dialog')?'0':'1';
  },{passive:true});
  document.addEventListener('pointerleave',()=>{pointer.style.opacity=0;px=py=0});
  document.querySelectorAll('.magnet').forEach(el=>{
    el.onpointermove=e=>{
      if(!fine.matches||reduced.matches)return;
      const b=el.getBoundingClientRect();
      el.style.transform='translate('+((e.clientX-b.left-b.width/2)*.09)+'px,'+((e.clientY-b.top-b.height/2)*.17)+'px)';
    };
    el.onpointerleave=()=>el.style.transform='';
  });
})();