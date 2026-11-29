/* SHARED ON EVERY PAGE: light/dark theme, slide-in menu, page transitions. */
(function(){
 var T=[{bg:[223,223,223],ink:[85,85,85],acc:[85,102,230]},{bg:[18,20,30],ink:[208,211,230],acc:[139,155,255]}];
 function mix(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})}
 function rgb(a){return 'rgb('+a.map(Math.round)+')'}
 // theme is remembered between pages
 function load(){try{var v=localStorage.getItem('sba-theme');if(v!==null)return +v}catch(e){}
  if(window.__sbaTheme!==undefined)return window.__sbaTheme;var m=/sba-theme=(\d)/.exec(window.name||'');return m?+m[1]:0}
 function save(v){window.__sbaTheme=v;try{localStorage.setItem('sba-theme',v)}catch(e){}window.name='sba-theme='+v}
 var start=load(),SBA=window.SBA={ti:start,cur:JSON.parse(JSON.stringify(T[start])),T:T,mix:mix,rgb:rgb,
  go:function(href){if(window.__sbaPreview)window.__sbaPreview(href);else location.href=href}};
 var root=document.documentElement.style,body=document.body;
 body.classList.toggle('dark',!!SBA.ti);
 function paint(){var c=SBA.cur;root.setProperty('--bg',rgb(c.bg));root.setProperty('--ink',rgb(c.ink));root.setProperty('--line',rgb(mix(c.bg,c.ink,.35)));root.setProperty('--blue',rgb(c.acc))}
 function tick(){['bg','ink','acc'].forEach(function(n){SBA.cur[n]=mix(SBA.cur[n],T[SBA.ti][n],.12)});paint();requestAnimationFrame(tick)}
 paint();requestAnimationFrame(tick);
 var eye=document.getElementById('eye'),nav=document.querySelector('nav');
 eye.addEventListener('pointerdown',function(e){e.stopPropagation();SBA.ti=1-SBA.ti;body.classList.toggle('dark',!!SBA.ti);save(SBA.ti)});
 // phones: on pages with an end row, the eye sits beside the Lets chat button
 var endRow=document.querySelector('.work-end'),mq=window.matchMedia('(max-width:760px)');
 function placeEye(){if(!endRow)return;if(mq.matches){endRow.insertBefore(eye,endRow.firstChild);eye.classList.add('in-end')}else{eye.classList.remove('in-end');nav.insertBefore(eye,nav.querySelector('.left').nextSibling)}}
 placeEye();(mq.addEventListener?mq.addEventListener('change',placeEye):mq.addListener(placeEye));
 // slide-in menu (shown when the nav gets tight)
 var menuEl=document.getElementById('menu');
 function setMenu(o){menuEl.classList.toggle('open',o);body.classList.toggle('menu-open',o);menuEl.setAttribute('aria-hidden',o?'false':'true')}
 document.getElementById('burger').addEventListener('click',function(){setMenu(true)});
 document.getElementById('mclose').addEventListener('click',function(){setMenu(false)});
 addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
 addEventListener('resize',function(){if(innerWidth>900)setMenu(false)});
 // gentle fade between pages
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-nav]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  var href=a.getAttribute('href'),target=new URL(href,location.href);
  if(a.classList.contains('on')&&target.pathname===location.pathname&&target.search===location.search)return;
  e.preventDefault();body.classList.add('leaving');setTimeout(function(){SBA.go(href)},260)});
})();
