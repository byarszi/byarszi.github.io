(function(){
 const dialog=document.querySelector('.screenshot-dialog');
 if(!dialog||typeof dialog.showModal!=='function')return;
 const image=dialog.querySelector('img'),caption=dialog.querySelector('.screenshot-dialog-caption');
 let links=[],index=0,opener=null;
 function show(i){if(!links.length)return;index=(i+links.length)%links.length;const a=links[index];image.src=a.href;image.alt=a.dataset.caption;caption.textContent=a.dataset.caption+' · '+(index+1)+' / '+links.length;}
 document.querySelectorAll('.screenshot-link').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();opener=a;links=Array.from(a.closest('.screenshot-grid').querySelectorAll('.screenshot-link'));show(links.indexOf(a));dialog.showModal();
 }));
 dialog.querySelector('[data-gallery-close]').addEventListener('click',()=>dialog.close());
 dialog.querySelector('[data-gallery-prev]').addEventListener('click',()=>show(index-1));
 dialog.querySelector('[data-gallery-next]').addEventListener('click',()=>show(index+1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{image.removeAttribute('src');if(opener)opener.focus();});
})();