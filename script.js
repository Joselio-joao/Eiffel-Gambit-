(()=>{
'use strict';
const root=document.documentElement;
const $=(selector,parent=document)=>parent.querySelector(selector);
const menu=$('.menu-button'),drawer=$('.mobile-nav'),shade=$('.mobile-shade'),privacy=$('#privacy');
let privacyTrigger=null;
const cookieKey='eg-cookie-v3';
root.dataset.theme='dark';
function openMenu(){
 if(!drawer||!shade)return;
 drawer.classList.add('open');drawer.removeAttribute('inert');shade.hidden=false;
 document.body.style.overflow='hidden';menu?.setAttribute('aria-expanded','true');menu?.setAttribute('aria-label','Fechar menu');
 $('.menu-close')?.focus();
}
function closeMenu(){
 if(!drawer||!shade)return;
 const wasOpen=drawer.classList.contains('open');drawer.classList.remove('open');drawer.setAttribute('inert','');shade.hidden=true;
 document.body.style.overflow='';menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Abrir menu');
 if(wasOpen)menu?.focus();
}
menu?.addEventListener('click',()=>menu.getAttribute('aria-expanded')==='true'?closeMenu():openMenu());
$('.menu-close')?.addEventListener('click',closeMenu);shade?.addEventListener('click',closeMenu);
drawer?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
function openPrivacy(event){event?.preventDefault();if(!privacy)return;privacyTrigger=event?.currentTarget||document.activeElement;privacy.hidden=false;document.body.style.overflow='hidden';privacy.querySelector('button')?.focus()}
function closePrivacy(){if(!privacy)return;privacy.hidden=true;document.body.style.overflow='';privacyTrigger?.focus()}
$('[data-privacy]')?.addEventListener('click',openPrivacy);$('[data-privacy-close]')?.addEventListener('click',closePrivacy);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){closeMenu();if(privacy&&!privacy.hidden)closePrivacy()}
 if(event.key==='Tab'&&drawer?.classList.contains('open')){
  const items=[...drawer.querySelectorAll('a,button')].filter(item=>!item.disabled),first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
 }
 if(event.key==='Tab'&&privacy&&!privacy.hidden){
  const items=[...privacy.querySelectorAll('a,button')].filter(item=>!item.disabled),first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
 }
});
document.querySelectorAll('[data-year]').forEach(node=>node.textContent=new Date().getFullYear());
const cookie=$('#cookie-bar');
try{if(localStorage.getItem(cookieKey)!=='seen'&&cookie)cookie.hidden=false}catch(_){}
$('[data-cookie-close]')?.addEventListener('click',()=>{if(cookie)cookie.hidden=true;try{localStorage.setItem(cookieKey,'seen')}catch(_){}});
const makeText=(tag,value,className)=>{const node=document.createElement(tag);node.textContent=String(value??'');if(className)node.className=className;return node};
function initActivityGalleries(){
 document.querySelectorAll('.activity-gallery').forEach(gallery=>{
  const track=gallery.querySelector('[data-gallery-track]');
  const prev=gallery.querySelector('[data-gallery-prev]');
  const next=gallery.querySelector('[data-gallery-next]');
  if(!track||!prev||!next)return;
  const step=()=>{const card=track.querySelector('figure');return card?card.getBoundingClientRect().width+14:160};
  prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'}));
  next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'}));
  const update=()=>{
   const end=track.scrollWidth-track.clientWidth-4;
   prev.disabled=track.scrollLeft<=4;
   next.disabled=track.scrollLeft>=end;
  };
  track.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
 });
}
async function loadNotices(){
 const target=$('#notice-list');if(!target)return;
 try{const response=await fetch('data/clube.json',{cache:'no-cache'});if(!response.ok)throw new Error('Conteúdo indisponível');
 const data=await response.json(),published=Array.isArray(data.notices)?data.notices.filter(item=>item&&item.status==='published'):[];
 if(!published.length)return;
 const fragment=document.createDocumentFragment();
 published.forEach(item=>{const article=makeText('article','','notice-entry');article.append(makeText('p',item.category||'COMUNICADO','kicker'),makeText('h2',item.title),makeText('p',item.description));fragment.append(article)});
 target.replaceChildren(fragment);
 }catch(_){target.setAttribute('data-content-state','unavailable')}
}
initActivityGalleries();
loadNotices();
})();