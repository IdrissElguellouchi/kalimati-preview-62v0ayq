const APP_URL = 'https://elguellouchi.github.io/Kalimati/essai/';
const dialog = document.querySelector('#app-dialog');
const frame = document.querySelector('#app-frame');
let trigger;
document.querySelectorAll('.try').forEach(button => button.addEventListener('click', () => {
 trigger = button; dialog.showModal(); document.body.classList.add('modal-open');
 if(!frame.getAttribute('src')) frame.src = APP_URL;
 document.querySelector('#close-dialog').focus();
}));
function closeDialog() { dialog.close(); }
document.querySelector('#close-dialog').addEventListener('click',closeDialog);
dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); if('speechSynthesis' in window) window.speechSynthesis.cancel(); trigger?.focus(); });
dialog.addEventListener('click',e => { if(e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(); } });
frame.addEventListener('load', () => { document.querySelector('.frame-loading').hidden = true; });

const toggle=document.querySelector('.nav-toggle');
const menu=document.querySelector('#primary');
function setMenu(open){
  toggle.setAttribute('aria-expanded',String(open));
  menu.classList.toggle('open',open);
}
toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){setMenu(false);toggle.focus()}
});
function setNavLanguage(lang){
  menu.querySelectorAll('a').forEach(link=>{
    link.dataset.fr ??= link.textContent;
    link.textContent=link.dataset[lang];
  });
  toggle.ariaLabel=lang==='ar'?'القائمة':'Menu';
  for(const a of document.querySelectorAll('.brand,#primary a:first-child')){
    a.href=a.pathname+(lang==='ar'?'?lang=ar':'');
  }
}
function restoreLanguage(){
  if(new URLSearchParams(location.search).get('lang')==='ar')document.querySelector('.language').click();
}

// Only move artwork. Layout, scroll distances and clickable text stay in place.
const depthMotion=matchMedia('(prefers-reduced-motion: no-preference)');
const opening=document.querySelector('.premiere');
const layers=[...document.querySelectorAll('.suivi,.privacy,.feature')];
const panels=[...document.querySelectorAll('.lesson,.stop')];
const stage=document.querySelector('.companion,.theatre');
let depthFrame;
function paintDepth(){
  depthFrame=0;
  if(!depthMotion.matches)return;
  const height=innerHeight;
  const compact=innerWidth<=850;
  const phase=el=>{
    const box=el.getBoundingClientRect();
    return (height-box.top*2-box.height)/(height+box.height);
  };
  const distances=layers.map(phase);
  const offset=panels.reduce((total,panel)=>{
    const progress=phase(panel);
    return Math.abs(progress)<1 ? total+Math.sin(progress*Math.PI)*(1-Math.abs(progress)) : total;
  },0);
  const shift=(el,key,px)=>el.style.setProperty('--'+key+'-depth',px.toFixed(2)+'px');
  if(opening)shift(opening,'film',Math.min(scrollY,height)*(compact ? .17 : .32));
  const travel=offset*Math.min(height,950)*(compact ? .035 : .11);
  if(stage){
    shift(stage,'light',-travel*1.8);
    shift(stage,'lina',travel*.64);
    shift(stage,'sky',-travel*.75);
    shift(stage,'sun',-travel*1.55);
    shift(stage,'phone',travel*.28);
  }
  layers.forEach((el,i)=>shift(el,'prop',Math.max(-1,Math.min(1,distances[i]))*Math.min(100,height*.12)));
}
function requestDepth(){
  if(depthMotion.matches && !depthFrame)depthFrame=requestAnimationFrame(paintDepth);
}
window.addEventListener('scroll',requestDepth,{passive:true});
window.addEventListener('resize',requestDepth);
window.addEventListener('load',requestDepth);
depthMotion.addEventListener('change',requestDepth);
requestDepth();

