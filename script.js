(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const paths = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/>',
  code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  download:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.25.8-.56v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.72.08-.7.08-.7 1.16.09 1.78 1.2 1.78 1.2 1 1.8 2.7 1.3 3.4 1a2.45 2.45 0 0 1 .74-1.55c-2.57-.3-5.27-1.3-5.27-5.75 0-1.27.45-2.3 1.2-3.13-.12-.3-.52-1.5.11-3.09 0 0 .98-.31 3.2 1.2a11 11 0 0 1 5.8 0c2.23-1.51 3.19-1.2 3.19-1.2.64 1.6.24 2.8.12 3.09a4.52 4.52 0 0 1 1.19 3.13c0 4.47-2.7 5.44-5.28 5.73.42.36.79 1.06.79 2.15v3.12c0 .32.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
  linkedin:'<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7m0-10v-.1M11 17v-7m0 3a3 3 0 0 1 6 0v4" stroke-width="2.3"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5L2 9zm4 3v6q6 4 12 0v-6m4-3v7"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="M8 14 6 22l6-3 6 3-2-8"/>',
  plane:'<path d="m3 11 7 2 8-9q4-3 3 2l-7 9 2 7-3-1-3-4-4 3-2-2 3-4-5-1z"/>',
  cloud:'<path d="M6 18a4.5 4.5 0 0 1-.8-9A7 7 0 0 1 19 10a4 4 0 1 1-1 8z"/>',
  replay:'<path d="M3 5v6h6M3.5 10a8.6 8.6 0 1 1 2 8"/>',
  skip:'<path d="M5 5v14l11-7zM19 5v14"/>',
  spark:'<path fill="currentColor" stroke="none" d="M10 2c1.4 7 2.5 8.3 9.3 10C12.5 13.6 11.4 15 10 22 8.6 15 7.4 13.6.8 12 7.4 10.3 8.6 9 10 2ZM19 0c.5 3 1.3 4 4.5 4.5C20.3 5.1 19.5 6 19 9c-.6-3-1.3-3.9-4.4-4.5C17.7 4 18.4 3 19 0Zm0 15c.5 3 1.3 3.9 4.5 4.5-3.2.6-4 1.5-4.5 4.5-.6-3-1.3-3.9-4.4-4.5 3.1-.6 3.8-1.5 4.4-4.5Z"/>',
  send:'<path d="m21 3-6 18-4-8-8-4zM11 13 21 3"/>'
};
function icon(key){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('#year').textContent = new Date().getFullYear();
const theme = $('#theme'), root=document.documentElement;
function setTheme(value) {
  root.dataset.theme=value;
  const light=value==='light';
  theme.innerHTML='<span data-icon>'+icon(light?'moon':'sun')+'</span>';
  theme.setAttribute('aria-label',light?'Use dark theme':'Use light theme');
  $('meta[name=theme-color]').content=light?'#f7f5fc':'#090811';
}
setTheme(root.dataset.theme);
theme.onclick=()=>{
  setTheme(root.dataset.theme==='light'?'dark':'light');
  try{localStorage.setItem('za-theme',root.dataset.theme)}catch{}
};
const menu=$('.menu'), nav=$('nav');
function menuState(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.firstElementChild.innerHTML=icon(open?'close':'menu');
}
menu.onclick=()=>menuState(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
  if (!e.composedPath().includes(menu) && nav.classList.contains('open')) menuState(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){menuState(false);menu.focus()}
});
const progress=$('.reading-progress'), links=[...nav.querySelectorAll('a')];
let updating=false;
function onScroll(){
  if(updating)return;
  updating=true;
  requestAnimationFrame(()=>{
    updating=false;
    const height=root.scrollHeight-root.clientHeight;
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,height)))+')';
    let active=links.filter(link=>$(link.hash).getBoundingClientRect().top < innerHeight*.35+40).pop()||links[0];
    if($('#contact').getBoundingClientRect().top<innerHeight*.52||scrollY>=height-2) active=null;
    links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  });
}
onScroll();addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
if('IntersectionObserver' in window && !motion.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('pending');observer.unobserve(e.target)}
  }),{rootMargin:'0px 0px 45px 0px'});
  document.querySelectorAll('.about,.section-heading,.timeline article,.skill-stage,#contact').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal','pending');observer.observe(el)}
  });
}
const roles=['Software Engineer','Python Developer','Backend Developer','Computer Vision Developer'];
let r=0,erasing=true,roleTimer;
function type(){
  if(motion.matches||document.hidden)return;
  const role=$('#role');
  const count=role.textContent.length+(erasing?-1:1);
  role.textContent=roles[r].slice(0,count);
  let delay=erasing?35:65;
  if(!count){erasing=false;r=(r+1)%roles.length;delay=180}
  if(count===roles[r].length){erasing=true;delay=2300}
  roleTimer=setTimeout(type,delay);
}
function animateRole(){
  clearTimeout(roleTimer);
  if(motion.matches){r=0;erasing=true;$('#role').textContent=roles[0]}
  else if(!document.hidden)roleTimer=setTimeout(type,$('#intro').open?4900:2200);
}
animateRole();motion.addEventListener('change',animateRole);document.addEventListener('visibilitychange',animateRole);
const skills=[
  ['Python','#7acbff','I use Python to build REST APIs, model bank accounts and work with student records.','<path fill="#60b6fc" d="M12 1C6 1 6 3 6 6v1h7v1H5C.5 8 .5 16 4 17h2v-2c0-2 1.6-4 4-4h5c2 0 3-1 3-3V5c0-3-1.5-4-6-4"/><path fill="#ffd75c" d="M12 23c6 0 6-2 6-5v-1h-7v-1h8c4.5 0 4.5-8 1-9h-1v2c0 2-1.6 3-4 3h-5c-2 0-3 1-3 3v4c0 3 1 4 5 4"/><g fill="#162144"><circle cx="9.5" cy="4" r="1"/><circle cx="14.5" cy="20" r="1"/></g>'],
  ['FastAPI','#47ebcf','FreshCart uses FastAPI for its catalog, customer authentication, pricing and stock updates.','<circle cx="12" cy="12" r="11"/><path fill="#11172d" d="M15 3 4 14h7l-2 7 11-12h-7z"/>'],
  ['JavaScript','#f8da55','I built the FreshCart shopping experience in JavaScript, including search, the cart and checkout.','<rect x="2" y="2" width="20" height="20" rx="2"/><text font-size="11" font-weight="bold" fill="#2b1e30" x="6" y="19">JS</text>'],
  ['SQL','#ab96ff','I work with MySQL, SQLite and SQL Server. The Student Records app stores and retrieves student details using SQLite.','<g stroke="currentColor" stroke-width="1.7" fill="none"><ellipse cx="12" cy="5" rx="9" ry="3.7"/><path d="M3 5v14c0 5 18 5 18 0V5M3 12c0 5 18 5 18 0"/></g>'],
  ['OpenCV','#ef99ff','I use OpenCV with MediaPipe for real-time video processing. These tools are part of my computer vision work.','<g stroke-width="3.6" fill="none"><path stroke="#ff627b" d="M10 10a4.1 4.1 0 1 1 4 0"/><path stroke="#61efb0" d="M7 13a4.1 4.1 0 1 0 3.5 3"/><path stroke="#748aff" d="M14.5 15a4.1 4.1 0 1 0 3.5-2"/></g>'],
  ['HTML','#ff966c','FreshCart uses HTML for product listings, cart controls, search and checkout.','<path d="M2 2h20l-2 18-8 3-8-3z"/><path fill="none" stroke="#221539" stroke-width="2" d="M17 6H7l.6 5h8.7l-.5 5-3.8 1.3-3.5-1.1-.3-2"/>'],
  ['Git','#ff786b','I use Git for version control and GitHub for sharing code and publishing my portfolio.','<path d="M1 12 12 1l11 11-11 11z"/><g stroke="#301326" stroke-width="1.7"><path d="m8 5 10 10m-6-6v9"/><circle cx="12" cy="9" r="1.1"/><circle cx="12" cy="17" r="1.1"/><circle cx="17" cy="14" r="1.1"/></g>'],
  ['CSS','#79acff','I use CSS for responsive storefront layouts and the portfolio’s themes and animations.','<path d="M2 2h20l-2 18-8 3-8-3z"/><path fill="none" stroke="#171232" stroke-width="2" d="M7 6h10l-1.3 10-3.7 1-3.5-1-.3-2M8 11h8"/>']
];
const galaxy=$('#galaxy'), list=$('#skill-list'), detail=$('#skill-detail');
function pick(name){
  const [skill,,description]=skills.find(s=>s[0]===name);
  [...galaxy.querySelectorAll('button'),...list.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skill===skill)));
  const has=window.projectSkills?.includes(skill);
  detail.innerHTML='<h3>'+skill+'</h3><p>'+description+'</p>';
  if(skill==='OpenCV'){
    const demo=document.createElement('button');
    demo.type='button';demo.className='inline-link';demo.textContent='Try the edge detection demo';
    demo.onclick=showVision;
    detail.append(demo);
    return;
  }
  const matches=window.projectsUsing?.(skill)||[];
  if(matches.length){
    const label=document.createElement('small');
    label.className='matches';label.textContent=matches.join(' · ');detail.append(label);
  }
  const link=document.createElement('a');
  link.className='inline-link';link.href=has?'#projects':'#contact';
  link.textContent=has?'View '+skill+' projects':'Discuss a computer vision project';
  if(has) link.onclick=()=>window.filterProjects(skill);
  detail.append(link);
}
skills.forEach(([name,color,,svg])=>{
  const a=document.createElement('button'),b=document.createElement('button');
  a.className='planet';a.setAttribute('aria-label',name);a.style.setProperty('--ink',color);
  a.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+svg+'</svg>';
  b.textContent=name;
  for(const btn of [a,b]){btn.type='button';btn.dataset.skill=name;btn.onclick=()=>pick(name)}
  galaxy.append(a);list.append(b);
});
pick('Python');
let angle=0,old=0;
const planets=[...galaxy.querySelectorAll('button')];
function orbit(time){
  if(!motion.matches&&!document.hidden&&!galaxy.matches(':hover,:focus-within')) angle+=Math.min(100,time-old)*.00012;
  old=time;
  const w=galaxy.clientWidth,h=galaxy.clientHeight;
  planets.forEach((btn,i)=>{
    const a=angle+i*Math.PI/4-.52,depth=Math.sin(a);
    const x=.4*w*Math.cos(a),y=.355*h*Math.sin(a)-x*.18;
    btn.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+(depth*46)+'px) scale('+(1+depth*.085)+')';
    btn.style.zIndex=String(4+Math.round(depth*3));
  });
}
orbit(0);addEventListener('resize',()=>orbit(performance.now()));
setInterval(()=>{if(motion.matches||document.hidden)return;const rect=galaxy.getBoundingClientRect();if(rect.top<innerHeight&&rect.bottom>0)orbit(performance.now())},40);
const cert=$('#credential'), body=$('#credential-body');
async function showVision(){
  body.innerHTML='<div class="eyebrow">Computer vision</div><h2 id="credential-title">Finding edges</h2><p>Move the threshold to isolate the strongest edges in the portal scene.</p><canvas id="edge-view" width="560" height="320" aria-label="Portal scene with detected edges"></canvas><label class="edge-level">Threshold <input type="range" min="0" max="240" value="40"><output>40</output></label><details><summary>Equivalent Python and OpenCV code</summary><p>The browser demo runs a JavaScript Sobel filter. These are the corresponding OpenCV operations on a grayscale frame.</p><pre>dx = cv2.Sobel(gray, cv2.CV_32F, 1, 0)\ndy = cv2.Sobel(gray, cv2.CV_32F, 0, 1)\nedges = cv2.magnitude(dx, dy) > threshold</pre></details>';
  cert.showModal();
  const img=$('.about-art img'), canvas=$('#edge-view');
  const input=body.querySelector('input'),out=body.querySelector('output');
  try{
    img.loading='eager';await img.decode();
    if(!canvas.isConnected)return;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
    ctx.drawImage(img,0,0,w,h);
    const src=ctx.getImageData(0,0,w,h).data,frame=ctx.createImageData(w,h);
    const y=new Float32Array(w*h),mag=new Float32Array(w*h);
    for(let i=0;i<y.length;i++)y[i]=.299*src[i*4]+.587*src[i*4+1]+.114*src[i*4+2];
    for(let row=1;row<h-1;row++)for(let col=1;col<w-1;col++){
      const i=row*w+col;
      const dx=y[i-w+1]+2*y[i+1]+y[i+w+1]-y[i-w-1]-2*y[i-1]-y[i+w-1];
      const dy=y[i+w-1]+2*y[i+w]+y[i+w+1]-y[i-w-1]-2*y[i-w]-y[i-w+1];
      mag[i]=Math.hypot(dx,dy);
    }
    function draw(){
      const threshold=Number(input.value);out.textContent=threshold;
      for(let i=0;i<y.length;i++){
        const k=i*4,edge=mag[i]>threshold;
        frame.data[k]=edge?218:src[k]*.38;
        frame.data[k+1]=edge?171:src[k+1]*.38;
        frame.data[k+2]=edge?255:src[k+2]*.38;
        frame.data[k+3]=255;
      }
      ctx.putImageData(frame,0,0);
    }
    input.oninput=draw;draw();
  }catch{if(canvas.isConnected)canvas.replaceWith('Could not read the portal image. See the OpenCV code below.')}
}
const credentials={
  aws:['AWS Solutions Architecture Job Simulation','AWS · Forage · February 4, 2025','I designed a simple, scalable hosting architecture as part of the simulation.'],
  sky:['Skyscanner Software Engineering','Forage · January 2025','I completed the Skyscanner Software Engineering Job Simulation on Forage.'],
  pcap:['PCAP · Programming Essentials in Python','Python foundations','I completed Programming Essentials in Python. I use Python classes, exception handling and file operations in my banking project.']
};
document.querySelectorAll('[data-cert]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.cert,[title,org,desc]=credentials[id];
  body.innerHTML='<div class="eyebrow">'+(id==='aws'?'Certificate preview':'Program details')+'</div><h2 id="credential-title">'+title+'</h2><p>'+org+'</p><p>'+desc+'</p>';
  if(id==='aws'){
    if(innerWidth>660)body.innerHTML+='<iframe title="AWS certificate preview" src="assets/aws-preview.pdf#toolbar=0&view=Fit"></iframe>';
    body.innerHTML+='<a class="inline-link" href="assets/aws-preview.pdf" target="_blank" rel="noopener">Open certificate PDF</a><p>Private enrollment and user codes are omitted from this preview.</p>';
  }else body.innerHTML+='<a class="inline-link" href="assets/zeeshan-alam-resume.pdf" target="_blank" rel="noopener">View résumé</a>';
  cert.showModal();
});
cert.querySelector('.close').onclick=()=>cert.close();
cert.addEventListener('close',()=>body.replaceChildren());
cert.addEventListener('click',e=>{if(e.target===cert){const r=cert.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cert.close()}});
const form=$('#message-form'), status=$('#delivery'), send=form.querySelector('button');
const id=form.elements.namedItem('id');
form.addEventListener('input',e=>{id.value='';e.target.setCustomValidity('');status.replaceChildren()});
form.onsubmit=async event=>{
  event.preventDefault();
  if(send.disabled)return;
  for(const field of ['name','message']){
    const el=form.elements.namedItem(field);
    if(el.value.trim().length<(field==='name'?1:10)){
      el.setCustomValidity(field==='name'?'Enter your name.':'Enter at least ten characters.');el.reportValidity();return;
    }
  }
  if(!id.value)id.value=crypto.randomUUID();
  const data=new URLSearchParams(new FormData(form));
  send.disabled=true;status.textContent='Sending your message…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
    const res=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',signal:controller.signal});
    const answer=await res.json();
    if(res.status===201&&answer.ok){if(id.value===data.get('id'))form.reset();status.textContent='Thanks! Your message reached my private inbox.'}
    else if(res.status===429)status.textContent='Please wait a few minutes before trying again.';
    else if(res.status===400)status.textContent='Check your email and message, then try again.';
    else throw Error('Delivery not confirmed');
  }catch{
    status.textContent='Delivery unconfirmed. Retry here or ';
    const link=document.createElement('a');link.href=new URL(form.action).origin+'/';link.textContent='open the contact form';link.target='_blank';link.rel='noopener';status.append(link,'.');
  }finally{clearTimeout(timer);send.disabled=false}
};
})();
