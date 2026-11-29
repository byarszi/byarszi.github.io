/* A single language switch for all bilingual subpages. No storage, tracking or requests. */
(function(){
 const hu=document.getElementById('hu'),en=document.getElementById('en');
 if(!document.body.hasAttribute('data-bilingual')||!hu||!en)return;
 const switches=Array.from(document.querySelectorAll('[data-language]'));
 function setLanguage(lang){
   const isEn=lang==='en';hu.hidden=isEn;en.hidden=!isEn;
   document.documentElement.lang=isEn?'en':'hu';
   switches.forEach(a=>{if(a.dataset.language===lang)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
   document.querySelectorAll('.app-nav a').forEach(a=>{const url=new URL(a.getAttribute('href'),location.href);if(url.origin===location.origin&&/^(?:swiftcalc|swiftcalling|swiftpix|chrips|radiomester|tuzoltonaptar)(?:-privacy|-support)?\.html$|^privacy\.html$/.test(url.pathname.split('/').pop())){if(isEn)url.searchParams.set('lang','en');else url.searchParams.delete('lang');a.href=url.pathname+url.search+url.hash;}});
 }
 function current(){const hash=location.hash.slice(1);return hash==='en'||hash==='hu'?hash:new URLSearchParams(location.search).get('lang')==='en'?'en':'hu';}
 function choose(lang){setLanguage(lang);const u=new URL(location.href);u.hash=lang;if(lang==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.pushState(null,'',u);document.querySelector('.document-top').scrollIntoView({block:'start'});}
 switches.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();choose(a.dataset.language);}));
 document.querySelectorAll('main a[href="#hu"],main a[href="#en"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();choose(a.getAttribute('href').slice(1));}));
 window.addEventListener('hashchange',()=>setLanguage(current()));window.addEventListener('popstate',()=>setLanguage(current()));
 setLanguage(current());
})();
