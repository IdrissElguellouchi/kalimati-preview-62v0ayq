const langButton=document.querySelector('.language');
const lock=document.querySelector('.hold');
const preview=document.querySelector('#progress-preview');
let arabic=false, timer, unlocked=false;
const translations={skip:'الانتقال إلى المحتوى',try:'جرّب كلماتي',dialogTitle:'حان وقت اكتشاف كلماتي.',dialogSub:'التطبيق هنا مباشرة.',loading:'جارٍ تحميل كلماتي…',frameHelp:'لم يظهر التطبيق؟',openApp:'افتحه في علامة تبويب جديدة'};
document.querySelectorAll('[data-i18n]').forEach(el=>el.dataset.ar=translations[el.dataset.i18n]);
const copy=[...document.querySelectorAll('[data-ar]')];
copy.forEach(el=>el.dataset.fr=el.textContent);
document.querySelectorAll('img[data-alt]').forEach(img=>img.dataset.fr=img.alt);
langButton.onclick=()=>{
  arabic=!arabic;
  const lang=arabic?'ar':'fr';
  document.documentElement.lang=lang;
  document.documentElement.dir=arabic?'rtl':'ltr';
  copy.forEach(el=>el.textContent=el.dataset[lang]);
  document.querySelectorAll('img[data-alt]').forEach(img=>img.alt=arabic?img.dataset.alt:img.dataset.fr);
  langButton.textContent=arabic?'Français':'العربية';
  langButton.lang=arabic?'fr':'ar';
  langButton.ariaLabel=arabic?'التبديل إلى الفرنسية':'Passer en arabe';
  document.querySelector('.brand').ariaLabel=arabic?'كلماتي، الصفحة الرئيسية':'Kalimati, accueil';
  document.querySelector('#close-dialog').ariaLabel=arabic?'إغلاق التطبيق':'Fermer l’application';
  frame.title=arabic?'تطبيق كلماتي':'Application Kalimati';
  document.title=arabic?'كيف يعمل كلماتي؟':'Comment ça marche ? | Kalimati';
  setNavLanguage(lang);
  updateLock();
  syncTour();
};
const scenes=[...document.querySelectorAll('.stop')];
const links=[...document.querySelectorAll('.stops a')];
const lina=document.querySelector('.set .pose');
let current=-1;
function selectScreen(parent,index){
  document.querySelectorAll(parent+' .device img').forEach((img,i)=>{
    img.classList.toggle('selected',i===index);
    img.setAttribute('aria-hidden',String(i!==index));
  });
}
function syncTour(){
  const threshold=parseFloat(getComputedStyle(scenes[0]).scrollMarginTop)+innerHeight*.18;
  let index=scenes.findLastIndex(s=>s.getBoundingClientRect().top<=threshold);
  index=Math.max(0,index);
  if(current===index)return;
  current=index;
  selectScreen('.set',index);
  lina.className='pose p'+scenes[index].dataset.pose;
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)lina.animate([{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],{duration:420});
  links.forEach((link,i)=>i===index?link.setAttribute('aria-current','step'):link.removeAttribute('aria-current'));
  const rail=links[index].parentElement;
  const point=links[index].getBoundingClientRect();
  rail.scrollBy({left:point.left+point.width/2-innerWidth/2,behavior:'instant'});
}
window.addEventListener('scroll',syncTour,{passive:true});
window.addEventListener('resize',syncTour);
syncTour();
const sides=[...document.querySelectorAll('.switches button')];
sides.forEach((button,i)=>button.onclick=()=>{
  sides.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  selectScreen('.profile',i);
});
selectScreen('.profile',0);
function updateLock(){
  lock.ariaExpanded=String(unlocked);
  lock.querySelector('span').textContent=unlocked?(arabic?'إغلاق':'Refermer'):(arabic?'اضغطوا لثلاث ثوانٍ':'Maintenir 3 secondes');
  preview.querySelector('.device').hidden=!unlocked;
  preview.querySelector('.pose').hidden=unlocked;
}
function cancelHold(){
  clearTimeout(timer);
  timer=null;
  lock.classList.remove('holding');
}
function startHold(){
  if(timer)return;
  if(unlocked){unlocked=false;updateLock();return}
  lock.classList.add('holding');
  timer=setTimeout(()=>{cancelHold();unlocked=true;updateLock()},3000);
}
lock.onpointerdown=e=>{
  if(e.button!==0)return;
  lock.setPointerCapture(e.pointerId);startHold();
};
lock.oncontextmenu=e=>e.preventDefault();
lock.onkeydown=e=>{
  if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold()}
};
for(const event of ['pointerup','pointercancel','keyup','blur','lostpointercapture'])lock.addEventListener(event,cancelHold);
window.addEventListener('blur',cancelHold);
restoreLanguage();
