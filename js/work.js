/* NOT IN USE: work.html no longer loads this file, because project rows now open on click only. */
/* WORK PAGE ONLY: opens/closes project rows (one at a time).
   Desktop (mouse): hover opens, moving off closes.
   Phone/touch: first tap shows the overview, second tap opens it fully. */
(function(){
 var rows=[].slice.call(document.querySelectorAll('.proj'));
 var hov=window.matchMedia('(hover:hover) and (pointer:fine)');
 function set(r,o){r.classList.toggle('open',o);r.querySelector('.p-toggle').setAttribute('aria-expanded',o?'true':'false')}
 function prev(r,o){r.classList.toggle('peek',o)}
 rows.forEach(function(r){
  var h=r.querySelector('.p-toggle');
  r.addEventListener('mouseenter',function(){if(hov.matches){rows.forEach(function(x){if(x!==r)set(x,false)});set(r,true)}});
  r.addEventListener('mouseleave',function(){if(hov.matches)set(r,false)});
  h.addEventListener('click',function(){
   if(hov.matches){set(r,!r.classList.contains('open'));return}
   if(r.classList.contains('open')){set(r,false);prev(r,false);return}
   if(r.classList.contains('peek')){rows.forEach(function(x){set(x,false);prev(x,false)});set(r,true);prev(r,true);
     setTimeout(function(){window.scrollTo({top:Math.max(0,r.getBoundingClientRect().top+window.pageYOffset-68),behavior:'smooth'})},180);return}
   rows.forEach(function(x){set(x,false);prev(x,false)});prev(r,true);
  });
 });
})();
