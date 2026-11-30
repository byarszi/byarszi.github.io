/* Static language URLs; preserve legacy query and fragment links. */
(function(){
 if(!document.body.hasAttribute('data-bilingual'))return;
 const u=new URL(location.href);
 const hash=u.hash.slice(1);
 const english=hash==='en'||hash==='website-privacy'||(hash!=='hu'&&hash!=='web-adatvedelem'&&u.searchParams.get('lang')==='en');
 if(english){
  u.pathname='/en/'+(u.pathname==='/'||u.pathname==='/index.html'?'':u.pathname.replace(/^\//,''));
  u.searchParams.delete('lang');
  if(hash==='en')u.hash='';
  location.replace(u.href);return;
 }
 const hu=document.getElementById('hu'),en=document.getElementById('en');
 if(hu&&en){hu.hidden=false;en.hidden=true;}
 document.querySelectorAll('[data-lang-only]').forEach(el=>{el.hidden=el.dataset.langOnly!=='hu';});
 document.querySelectorAll('[data-language]').forEach(a=>{
  const l=a.dataset.language;
  const p=location.pathname==='/'||location.pathname==='/index.html'?'':location.pathname.replace(/^\//,'');
  a.href=(l==='en'?'/en/':'/')+p;
  if(l==='hu')a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
 });
 document.querySelectorAll('main a[href="#en"]').forEach(a=>{a.href='/en/'+(location.pathname==='/'||location.pathname==='/index.html'?'':location.pathname.replace(/^\//,''));});
})();
