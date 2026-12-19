(()=>{
'use strict';
const root=document.documentElement;
const $=(selector,parent=document)=>parent.querySelector(selector);
const menu=$('.menu-button');
const drawer=$('.mobile-nav');
const shade=$('.mobile-shade');
const privacy=$('#privacy');
let privacyTrigger=null;
const themeKey='eg-theme-v2';
const cookieKey='eg-cookie-v2';

function setTheme(theme){
 root.dataset.theme=theme;
 const button=$('.theme-button');
 if(button) button.setAttribute('aria-label',theme==='dark'?'Activar tema claro':'Activar tema escuro');
 try{localStorage.setItem(themeKey,theme)}catch(_){}
}
try{setTheme(localStorage.getItem(themeKey)==='dark'?'dark':'light')}catch(_){setTheme('light')}
$('.theme-button')?.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));

function openMenu(){
 if(!drawer||!shade)return;
 drawer.classList.add('open');
 drawer.removeAttribute('inert');
 shade.hidden=false;
 document.body.style.overflow='hidden';
 menu?.setAttribute('aria-expanded','true');
 $('.menu-close')?.focus();
}
function closeMenu(){
 if(!drawer||!shade)return;
 const wasOpen=drawer.classList.contains('open');
 drawer.classList.remove('open');
 drawer.setAttribute('inert','');
 shade.hidden=true;
 document.body.style.overflow='';
 menu?.setAttribute('aria-expanded','false');
 if(wasOpen)menu?.focus();
}
menu?.addEventListener('click',openMenu);
$('.menu-close')?.addEventListener('click',closeMenu);
shade?.addEventListener('click',closeMenu);
drawer?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));

function openPrivacy(event){
 event?.preventDefault();
 if(!privacy)return;
 privacyTrigger=event?.currentTarget||document.activeElement;
 privacy.hidden=false;
 document.body.style.overflow='hidden';
 privacy.querySelector('button')?.focus();
}
function closePrivacy(){
 if(!privacy)return;
 privacy.hidden=true;
 document.body.style.overflow='';
 privacyTrigger?.focus();
}
$('[data-privacy]')?.addEventListener('click',openPrivacy);
$('[data-privacy-close]')?.addEventListener('click',closePrivacy);

document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  closeMenu();
  if(privacy&&!privacy.hidden)closePrivacy();
 }
 if(event.key==='Tab'&&drawer?.classList.contains('open')){
  const items=[...drawer.querySelectorAll('a,button')].filter(item=>!item.disabled);
  const first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
 }
 if(event.key==='Tab'&&privacy&&!privacy.hidden){
  const items=[...privacy.querySelectorAll('a,button')].filter(item=>!item.disabled);
  const first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
 }
});

document.querySelectorAll('[data-year]').forEach(node=>node.textContent=new Date().getFullYear());
const cookie=$('#cookie-bar');
try{if(localStorage.getItem(cookieKey)!=='seen'&&cookie)cookie.hidden=false}catch(_){}
$('[data-cookie-close]')?.addEventListener('click',()=>{
 if(cookie)cookie.hidden=true;
 try{localStorage.setItem(cookieKey,'seen')}catch(_){}
});

const makeText=(tag,value,className)=>{
 const node=document.createElement(tag);
 node.textContent=String(value??'');
 if(className)node.className=className;
 return node;
};
async function loadNotices(){
 const target=$('#notice-list');
 if(!target)return;
 try{
  const response=await fetch('data/clube.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Conteúdo indisponível');
  const data=await response.json();
  const published=Array.isArray(data.notices)?data.notices.filter(item=>item&&item.status==='published'):[];
  if(!published.length)return;
  const fragment=document.createDocumentFragment();
  published.forEach(item=>{
   const article=makeText('article','','notice-entry');
   article.append(
    makeText('p',item.category||'COMUNICADO','kicker'),
    makeText('h2',item.title),
    makeText('p',item.description)
   );
   fragment.append(article);
  });
  target.replaceChildren(fragment);
 }catch(_){target.setAttribute('data-content-state','unavailable')}
}
loadNotices();
})();