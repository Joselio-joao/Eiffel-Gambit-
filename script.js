(() => {
 "use strict";
 const $=(selector,root=document)=>root.querySelector(selector);
 const menuButton=$(".menu-toggle"),navigation=$("#site-nav"),backdrop=$(".nav-backdrop");
 const privacyPanel=$(".privacy-panel"),privacyClose=$(".privacy-close");
 let focusBeforeMenu=null,focusBeforePrivacy=null;
 const focusableWithin=container=>[...container.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>!el.hidden);
 function openMenu(){
  if(!navigation||navigation.classList.contains("open"))return;
  focusBeforeMenu=document.activeElement;navigation.inert=false;navigation.setAttribute("aria-hidden","false");
  navigation.classList.add("open");document.body.classList.add("nav-open");
  menuButton?.setAttribute("aria-expanded","true");menuButton?.setAttribute("aria-label","Fechar navegação lateral");
  if(backdrop)backdrop.hidden=false;$(".nav-close")?.focus();
 }
 function closeMenu(restoreFocus=false){
  if(!navigation||!navigation.classList.contains("open"))return;
  navigation.classList.remove("open");navigation.inert=true;navigation.setAttribute("aria-hidden","true");
  document.body.classList.remove("nav-open");menuButton?.setAttribute("aria-expanded","false");
  menuButton?.setAttribute("aria-label","Abrir navegação lateral");if(backdrop)backdrop.hidden=true;
  if(restoreFocus)(focusBeforeMenu||menuButton)?.focus();
 }
 menuButton?.addEventListener("click",()=>navigation?.classList.contains("open")?closeMenu(true):openMenu());
 $(".nav-close")?.addEventListener("click",()=>closeMenu(true));
 backdrop?.addEventListener("click",()=>closeMenu(true));
 navigation?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>closeMenu()));
 function closePrivacy(restoreFocus=true){
  if(!privacyPanel||privacyPanel.hidden)return;privacyPanel.hidden=true;
  if(restoreFocus)(focusBeforePrivacy||$("#privacy-link"))?.focus();
 }
 $("#privacy-link")?.addEventListener("click",event=>{
  event.preventDefault();focusBeforePrivacy=document.activeElement;
  if(privacyPanel){privacyPanel.hidden=false;privacyClose?.focus();}closeMenu();
 });
 privacyClose?.addEventListener("click",()=>closePrivacy());
 document.addEventListener("keydown",event=>{
  if(event.key==="Escape"){if(privacyPanel&&!privacyPanel.hidden)closePrivacy();else closeMenu(true);}
  if(event.key!=="Tab")return;
  const container=privacyPanel&&!privacyPanel.hidden?privacyPanel:(navigation?.classList.contains("open")?navigation:null);
  if(!container)return;const items=focusableWithin(container);if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 const consentKey="eiffels-gambit-notice-v1",notice=$("#cookie-notice");
 try{if(localStorage.getItem(consentKey)!=="dismissed"&&notice)notice.hidden=false;}catch(_){}
 $("#cookie-dismiss")?.addEventListener("click",()=>{if(notice)notice.hidden=true;try{localStorage.setItem(consentKey,"dismissed");}catch(_){}});
;