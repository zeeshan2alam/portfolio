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
  const sky=$('#sky'),hero=$('.hero'),pointer=$('#pointer');
  const star=sky.getContext('2d');
  if(!star)return;
  const tau=Math.PI*2, {sin}=Math;
  let width,height,px=0,py=0,mx=0,my=0;
  const sparks=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random(),Math.random()*tau]);
  function resize(){
    width=document.documentElement.clientWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.65);
    sky.width=Math.ceil(width*dpr);sky.height=Math.ceil(height*dpr);
    star.setTransform(dpr,0,0,dpr,0,0);
  }
  addEventListener('resize',resize);resize();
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
  let frame=0,last=0;
  function paint(ms){
    frame=requestAnimationFrame(paint);
    if(intro.open||ms-last<(width<700?38:30))return;
    last=ms;
    mx+=(px-mx)*.1;my+=(py-my)*.1;dust(ms*.001);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(reduced.matches||document.hidden){
      pointer.style.opacity=0;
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