/* Shared bilingual navigation. URL-only language preference; no storage or tracking. */
(function(){
 if(!document.body.hasAttribute('data-bilingual'))return;
 const hu=document.getElementById('hu'),en=document.getElementById('en');
 const switches=Array.from(document.querySelectorAll('[data-language]'));
 const title=document.querySelector('title'),originalTitle=document.title;
 const allowed=/^(?:(?:swiftcalc|swiftcalling|swiftpix|chrips|radiomester|tuzoltonaptar)(?:-privacy|-support)?|index|adatvedelem|privacy|support)\.html$/;
 function current(){
  const h=location.hash.slice(1);
  if(h==='hu'||h==='web-adatvedelem')return 'hu';
  if(h==='en'||h==='website-privacy')return 'en';
  return new URLSearchParams(location.search).get('lang')==='en'?'en':'hu';
 }
 function setLanguage(lang){
  const isEn=lang==='en';
  document.documentElement.lang=lang;
  if(hu&&en){hu.hidden=isEn;en.hidden=!isEn;}
  document.querySelectorAll('[data-lang-only]').forEach(el=>{el.hidden=el.dataset.langOnly!==lang;});
  switches.forEach(a=>{if(a.dataset.language===lang)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  if(title?.dataset.titleEn)document.title=isEn?title.dataset.titleEn:originalTitle;
  else {const app=document.querySelector('.document-app'),heading=document.querySelector('h1 .'+lang+'-label');if(app&&heading)document.title=app.textContent+' | '+heading.textContent+' – by Árszi';}
  document.querySelectorAll('a[href]:not([data-language])').forEach(a=>{
   const raw=a.getAttribute('href');
   if(!raw||raw.startsWith('#'))return;
   const url=new URL(raw,location.href);
   if(url.origin!==location.origin||!allowed.test(url.pathname.split('/').pop()))return;
   if(isEn)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
   a.href=url.pathname+url.search+url.hash;
  });
 }
 function choose(lang){
  const u=new URL(location.href);
  if(lang==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');
  if(hu&&en)u.hash=lang;
  else if(['hu','en','web-adatvedelem','website-privacy'].includes(u.hash.slice(1)))u.hash='';
  history.pushState(null,'',u);setLanguage(lang);
 }
 switches.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();choose(a.dataset.language);}));
 if(hu&&en)document.querySelectorAll('main a[href="#hu"],main a[href="#en"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();choose(a.getAttribute('href').slice(1));}));
 window.addEventListener('hashchange',()=>setLanguage(current()));
 window.addEventListener('popstate',()=>setLanguage(current()));
 setLanguage(current());
})();
