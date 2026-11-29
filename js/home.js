/* HOME PAGE ONLY: the cutting mat, draggable objects (cubes, Ponder, Tukutuku, Evanescent, Sleepstate) and the hint.
   Shared things (theme, menu, nav) live in shared.js. */
(function(){
 document.querySelectorAll('#name .row').forEach(function(r){var t=r.textContent;r.textContent='';t.split('').forEach(function(c){var s=document.createElement('span');s.className='ch';s.textContent=c;r.appendChild(s)})});
 var nameEl=document.getElementById('name'),dotEl=document.getElementById('dot'),mc=document.getElementById('c'),mx=mc.getContext('2d'),cv=document.getElementById('cubes'),cx=cv.getContext('2d'),root=document.documentElement.style,PI=Math.PI;
 var W,H,dpr,S=50,OX=22,OY=15,matDk=-1;
 var SBA=window.SBA,cur=SBA.cur;
 function mix(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})}
 function rgb(a,al){return al===undefined?'rgb('+a.map(Math.round)+')':'rgba('+a.map(Math.round)+','+al+')'}
 var hintEl=document.getElementById('hint');
 function hideHint(){hintEl.classList.add('gone')}
 function measure(){}
 // ---- the cutting mat: real mat sizes, picked to fit the screen ----
 var LAY,MATS=[['A1',90,60],['A2',60,45],['A3',45,30],['A4',30,22],['A5',22,15],['A6',15,10]];
 function layout(){var mw=56,mt=90,mb=34,aw=W-2*mw,ah=H-mt-mb,u=Math.max(17,Math.min(26,Math.min(aw,ah)/26)),l=Math.max(8,Math.floor(aw/u)),s=Math.max(8,Math.floor(ah/u)),yc=(mt+H-mb)/2,lg=Math.max(l,s),sh=Math.min(l,s),best=MATS[0],bd=1e9;
  MATS.forEach(function(m){var d=Math.abs(Math.log(lg*sh/(m[1]*m[2])));if(d<bd){bd=d;best=m}});
  LAY={u:u,l:l,s:s,nm:best[0],lg:lg,sh:sh,IL:W/2-l*u/2,IR:W/2+l*u/2,IT:yc-s*u/2,IB:yc+s*u/2,xc:W/2,yc:yc}}
 function drawMat(dk){
  var g=mx,k,x,y,Y=LAY,u=Y.u,IL=Y.IL,IR=Y.IR,IT=Y.IT,IB=Y.IB,xc=Y.xc,yc=Y.yc;g.setTransform(dpr,0,0,dpr,0,0);
  var gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,rgb(mix([32,168,140],[40,82,190],dk)));gr.addColorStop(1,rgb(mix([18,138,116],[20,44,124],dk)));
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  // 1 cm grid, a little stronger every 5 cm
  g.lineWidth=1;
  for(k=0;k<=Y.l;k++){x=Math.round(IL+k*u)+.5;g.strokeStyle='rgba(255,255,255,'+(k%5===0?.22:.09)+')';g.beginPath();g.moveTo(x,IT);g.lineTo(x,IB);g.stroke()}
  for(k=0;k<=Y.s;k++){y=Math.round(IB-k*u)+.5;g.strokeStyle='rgba(255,255,255,'+(k%5===0?.22:.09)+')';g.beginPath();g.moveTo(IL,y);g.lineTo(IR,y);g.stroke()}
  // angle lines (true angles measured from the horizontal)
  g.save();g.beginPath();g.rect(IL,IT,IR-IL,IB-IT);g.clip();g.strokeStyle='rgba(255,255,255,.36)';g.lineWidth=1;
  function ray(x0,y0,deg,len){var a=deg*PI/180;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+Math.cos(a)*len,y0-Math.sin(a)*len);g.stroke()}
  var big=W+H,CA=[15,30,60,75];CA.forEach(function(a){ray(IL,IB,a,big)});
  g.beginPath();g.moveTo(IL,IT);g.lineTo(IR,IB);g.moveTo(IL,IB);g.lineTo(IR,IT);g.stroke();g.restore();
  g.strokeStyle='rgba(255,255,255,.45)';g.fillStyle='rgba(255,255,255,.6)';g.lineWidth=1;
  var fs=Math.max(7,Math.min(10,u*.42));g.font='500 '+fs+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';
  CA.forEach(function(a,i){var r=u*(3+i*1.5);g.beginPath();g.arc(IL,IB,r,-a*PI/180,0);g.stroke();var la=(a-6)*PI/180;g.fillText(a+'°',IL+Math.cos(la)*(r+14),IB-Math.sin(la)*(r+14))});
  // rulers: top = multiples of 2, left = cm, right = mm, bottom = 1 to the last number
  g.strokeStyle='rgba(255,255,255,.4)';g.fillStyle='rgba(255,255,255,.55)';g.lineWidth=1;
  g.beginPath();
  for(k=0;k<=Y.l;k++){x=Math.round(IL+k*u)+.5;var t1=k%2===0?10:5;g.moveTo(x,IT);g.lineTo(x,IT-t1);g.moveTo(x,IB);g.lineTo(x,IB+(k%5===0?10:5))}
  for(k=0;k<=Y.s;k++){y=Math.round(IB-k*u)+.5;g.moveTo(IL,y);g.lineTo(IL-(k%5===0?10:5),y)}
  for(k=0;k<=Y.s*10;k++){y=Math.round(IB-k*u/10)+.5;g.moveTo(IR,y);g.lineTo(IR+(k%10===0?10:k%5===0?6:3),y)}
  g.stroke();
  function pk(o,mn){for(var q=0;q<o.length;q++)if(o[q]*u>=mn)return o[q];return o[o.length-1]}
  var sT=pk([2,4,6,8,10,20],90),sC=pk([1,2,5,10],80),sB=pk([1,2,5,10],90),lastB=0;
  for(k=0;k<=Y.l;k+=sT)g.fillText(k,IL+k*u,IT-21);
  for(k=1;k<=Y.l;k++)if(k===1||k%sB===0){g.fillText(k,IL+k*u,IB+21);lastB=k}
  if(lastB!==Y.l&&(Y.l-lastB)*u>=50)g.fillText(Y.l,IL+Y.l*u,IB+21);
  for(k=0;k<=Y.s;k+=sC){g.fillText(k,IL-24,IB-k*u);g.fillText(k*10,IR+32,IB-k*u)}
  g.fillText('cm',IL-24,IT-21);g.fillText('mm',IR+32,IT-21);
  g.lineWidth=1.4;g.strokeStyle='rgba(255,255,255,.45)';g.strokeRect(Math.round(IL)+.5,Math.round(IT)+.5,Math.round(IR-IL),Math.round(IB-IT));
  // label box, top right, matching the mat's real size
  var bw=Math.max(104,u*6),bh=bw*.52,bx=IR-bw-u*.8,by=IT+u*.8,r=8;
  g.lineWidth=1.6;g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(bx+r,by);g.arcTo(bx+bw,by,bx+bw,by+bh,r);g.arcTo(bx+bw,by+bh,bx,by+bh,r);g.arcTo(bx,by+bh,bx,by,r);g.arcTo(bx,by,bx+bw,by,r);g.closePath();g.stroke();
  g.textAlign='left';g.fillStyle='rgba(255,255,255,.7)';g.font='600 '+(bh*.36)+'px Poppins,sans-serif';g.fillText('SBA',bx+bw*.1,by+bh*.3);
  g.font='500 '+Math.max(8,bh*.17)+'px Poppins,sans-serif';g.fillText(Y.nm+' Cutting Mat',bx+bw*.1,by+bh*.6);g.font='400 '+Math.max(8,bh*.15)+'px Poppins,sans-serif';g.fillText(Y.lg+' × '+Y.sh+' cm',bx+bw*.1,by+bh*.8);
  var vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,20,40,0)');vg.addColorStop(1,'rgba(0,20,40,.24)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
 // ---- draggable 3D cubes ----
 // EDIT THESE: the heading shown in white when you hover a cube (they repeat if you add more cubes)
 var CUBE_TITLES=['Future Projects'];
 // the keychain case: a pink flower-shaped case with a black screen, same physics as the cubes
 var CASE_TITLE='Ponder'; // EDIT: heading shown when you hover the case
 var CASE={w:269,h:308,hull:[[-124.5,3.0],[-120.5,-20.0],[-114.5,-42.0],[-111.5,-47.0],[-71.5,-104.0],[-19.5,-139.0],[-10.5,-143.0],[-2.5,-144.0],[7.5,-141.0],[62.5,-106.0],[70.5,-98.0],[112.5,-40.0],[118.5,-20.0],[122.5,-2.0],[123.5,18.0],[121.5,32.0],[116.5,49.0],[97.5,94.0],[87.5,108.0],[73.5,121.0],[60.5,129.0],[49.5,134.0],[36.5,138.0],[23.5,141.0],[12.5,143.0],[-18.5,142.0],[-35.5,138.0],[-48.5,134.0],[-63.5,127.0],[-71.5,122.0],[-89.5,105.0],[-96.5,95.0],[-116.5,50.0],[-122.5,30.0],[-124.5,15.0]],img:new Image(),tint:[],layers:[],ok:false,hok:false};
 CASE.img.onload=function(){var n=CASE.N=30,i;for(i=0;i<n;i++){if(i===n-1){CASE.layers.push(CASE.img);continue}
  var t=i/(n-1),f=.34+.66*Math.pow(t,2),c2=document.createElement('canvas');c2.width=CASE.w;c2.height=CASE.h;var g=c2.getContext('2d');
  g.drawImage(CASE.img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(22,6,10,'+(1-f)+')';g.fillRect(0,0,c2.width,c2.height);CASE.layers.push(c2)}CASE.ok=true};
 CASE.hole=new Image();CASE.hole.onload=function(){CASE.hok=true};CASE.hole.src='assets/ponder-hole.png';
 var OC=document.createElement('canvas');
 // >>> CHANGE THE IMAGE SHOWN INSIDE THE KEYCHAIN SCREEN (fades in when you hover Ponder) <<<
 // Put your image in the assets folder and change the file name / link on the next line.
 var PONDER_SCREEN_IMG='assets/ponder-screen.jpg';
 var SCREEN_IMG=new Image();SCREEN_IMG.onload=function(){SCREEN_IMG.ok=true};SCREEN_IMG.src=PONDER_SCREEN_IMG;
 CASE.scr=[-0.2,4.5,67.9]; // centre x, centre y, radius of the black circle (in texture pixels)
 CASE.img.src='assets/ponder-front.png';
 var cubes=[],drag=null,hov=null,initialPlacement=true,P={x:0,y:0},PAL=[[240,90,80],[70,130,230],[245,190,50],[90,180,120],[160,100,220],[240,130,180],[40,40,40]],KY=.7,KC=.86,KZ=.78,LX=.55,LY=.42;
  // the wooden weaving panel: light = wood, dark = black wood, with coloured yarn woven through square holes
 var PANEL_TITLE='Tukutuku'; // EDIT: heading shown when you hover the panel
 var PANEL={w:480,ok:false,top:[],layers:[[],[]],mask:null},OC2=document.createElement('canvas');
 (function(){var N=480,P=48,X0=72,YC=['#e266b8','#f58a1e','#4cc035','#f2e633'];
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  function holes(g,fn){for(var i=0;i<8;i++)for(var j=0;j<8;j++)fn(X0+i*P-12,X0+j*P-12,24,24,2);[34,446].forEach(function(a){[34,446].forEach(function(b){g.beginPath();g.arc(a,b,13,0,6.283);fn.circ=1;fn(null,null,a,b,13)})})}
  function cut(g,grow,stroke){for(var i=0;i<8;i++)for(var j=0;j<8;j++){rr(g,X0+i*P-12-grow,X0+j*P-12-grow,24+grow*2,24+grow*2,2+grow);stroke?g.stroke():g.fill()}
   [34,446].forEach(function(a){[34,446].forEach(function(b){g.beginPath();g.arc(a,b,13+grow,0,6.283);stroke?g.stroke():g.fill()})})}
  function wood(dark){var c=document.createElement('canvas');c.width=c.height=N;var g=c.getContext('2d'),i;
   rr(g,0,0,N,N,54);g.fillStyle=dark?'#1d1d20':'#a2663a';g.fill();g.save();g.clip();
   for(i=0;i<520;i++){var y=Math.random()*N,l=60+Math.random()*360,x=Math.random()*N-60,a=Math.random()*.065;
    g.strokeStyle=dark?'rgba(92,92,102,'+a*.8+')':(Math.random()<.55?'rgba(66,32,12,'+a*1.7+')':'rgba(226,168,108,'+a+')');g.lineWidth=.6+Math.random()*1.7;
    g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y+(Math.random()-.5)*6,x+l*.6,y+(Math.random()-.5)*6,x+l,y+(Math.random()-.5)*4);g.stroke()}
   var gr=g.createLinearGradient(0,0,N,N);gr.addColorStop(0,'rgba(255,255,255,'+(dark?.06:.03)+')');gr.addColorStop(1,'rgba(0,0,0,'+(dark?.28:.2)+')');g.fillStyle=gr;g.fillRect(0,0,N,N);g.restore();
   rr(g,1.5,1.5,N-3,N-3,52);g.strokeStyle=dark?'rgba(130,130,142,.4)':'rgba(255,228,190,.22)';g.lineWidth=3;g.stroke();
   g.globalCompositeOperation='destination-out';g.fillStyle='#000';cut(g,0,false);
   g.globalCompositeOperation='source-over';return c}
  function strand(g,x0,y0,x1,y1,col){g.lineCap='round';g.setLineDash([]);
   g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=10;g.beginPath();g.moveTo(x0+2,y0+3);g.lineTo(x1+2,y1+3);g.stroke();
   g.strokeStyle=col;g.lineWidth=8;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
  function stitches(g){function X(ci,cj,col){var ax=X0+ci*P,ay=X0+cj*P;strand(g,ax,ay,ax+P,ay+P,col);strand(g,ax+P,ay,ax,ay+P,col)}
   var k;for(k=0;k<6;k++){X(0,k,YC[0]);X(2,k,YC[1]);X(4,k,YC[2])}for(k=0;k<7;k++)X(k,6,YC[3]);for(k=0;k<6;k++)X(6,k,YC[3])}
  var m=document.createElement('canvas');m.width=m.height=N;var mg=m.getContext('2d');mg.fillStyle='#fff';cut(mg,1,false);PANEL.mask=m;
  [false,true].forEach(function(dark,d){var base=wood(dark),top=document.createElement('canvas');top.width=top.height=N;var tg=top.getContext('2d');tg.drawImage(base,0,0);stitches(tg);PANEL.top.push(top);
   for(var i=0;i<7;i++){var l=document.createElement('canvas');l.width=l.height=N;var lg=l.getContext('2d');lg.drawImage(base,0,0);lg.globalCompositeOperation='source-atop';lg.fillStyle='rgba(0,0,0,'+(1-(.5+.38*i/6))+')';lg.fillRect(0,0,N,N);PANEL.layers[d].push(l)}});
  PANEL.ok=true})();
 function objectScale(){return W<760?Math.max(.38,Math.min(.65,.45+(H-568)*.0011)):1}
 function newPanel(x,y){var sc=objectScale(),s=150*sc,h=s/2,r=s*.11,hp=[[-h+r,-h],[h-r,-h],[h,-h+r],[h,h-r],[h-r,h],[-h+r,h],[-h,h-r],[-h,-h+r]];
  return{kind:'panel',x:x,y:y,vx:0,vy:0,yaw:-.22,yv:0,lz:0,vz:0,s:s,th:11*sc,k:s/PANEL.w,hp:hp,rs:sc,pa:SBA.ti,title:PANEL_TITLE,ta:0,oa:1}}
 function drawPanel(c){if(!PANEL.ok)return;var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),w=PANEL.w*c.k,S=Math.ceil(w*1.55+c.th+20),px=Math.ceil(S*dpr),o=OC2.getContext('2d'),i,n=7;
  if(OC2.width!==px||OC2.height!==px){OC2.width=px;OC2.height=px}
  o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,px,px);o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';
  function put(img,t,al){o.globalAlpha=al;o.setTransform(dpr*cs,dpr*sn*KC,-dpr*sn,dpr*cs*KC,dpr*S/2,dpr*(S/2-c.th*t*KZ));o.drawImage(img,-w/2,-w/2,w,w);o.globalAlpha=1}
  var cvx=c.x-S/2,cvy=c.y-c.lz*KZ-S/2;
  // cast shadow (light from the top-left) with the holes left clear so the mat shows through
  var pts=[];c.hp.forEach(function(q){var ox=cs*q[0]-sn*q[1],oy=sn*q[0]+cs*q[1];[c.lz,c.lz+c.th].forEach(function(z){pts.push([c.x+ox+LX*z-cvx,c.y+oy*KC+LY*z-cvy])})});
  o.setTransform(dpr,0,0,dpr,0,0);o.save();o.shadowColor='rgba(0,28,24,.45)';o.shadowBlur=(5+c.lz*.5)*dpr;o.fillStyle='rgba(0,28,24,.34)';
  var hl=hull(pts);o.beginPath();hl.forEach(function(q,k){k?o.lineTo(q[0],q[1]):o.moveTo(q[0],q[1])});o.closePath();o.fill();o.restore();
  o.globalCompositeOperation='destination-out';put(PANEL.mask,0,1);o.globalCompositeOperation='source-over';
  for(i=0;i<n;i++){if(c.pa<.98)put(PANEL.layers[0][i],i/n,1-c.pa);if(c.pa>.02)put(PANEL.layers[1][i],i/n,c.pa)}
  o.globalCompositeOperation='destination-out';put(PANEL.mask,1,1);o.globalCompositeOperation='source-over';
  if(c.pa<.98)put(PANEL.top[0],1,1-c.pa);if(c.pa>.02)put(PANEL.top[1],1,c.pa);
  cx.drawImage(OC2,0,0,px,px,cvx,cvy,S,S)}

 // Evanescent: three connected, spherical eyes that look toward your pointer
 var EYES_TITLE='Evanescent'; // EDIT: heading shown when you hover the eyes
 var EYE_DEF=[{t:.35,so:[.02,-.1],eb:[-.3,.06]},{t:.15,so:[0,-.25],eb:[0,.3]},{t:-.25,so:[-.05,-.05],eb:[.3,.12]}];
 function newEyes(x,y){var sc=objectScale(),R=44*sc,hp=[],cen=[],k;
  [-.96,1.13,3.23].forEach(function(a){var ccx=Math.cos(a)*1.07*R,ccy=Math.sin(a)*1.07*R;cen.push([ccx,ccy]);for(k=0;k<14;k++){var t=k/14*6.283;hp.push([ccx+Math.cos(t)*R,ccy+Math.sin(t)*R])}});
  return{kind:'eyes',x:x,y:y,vx:0,vy:0,yaw:.3,yv:0,lz:0,vz:0,s:150*sc,th:2*R,R:R,cen:cen,hp:hp,rs:sc,pa:SBA.ti,pup:[[0,0],[0,0],[0,0]],title:EYES_TITLE,ta:0,oa:1}}
 // light mode = inverted (black lids, white inside, white dots); dark mode = white lids, black inside, black dots
 var EP={body:[[[96,96,104],[255,255,255]],[[42,42,48],[241,241,239]],[[16,16,19],[205,206,209]],[[4,4,6],[140,141,149]]],
  sockT:[[236,236,240],[0,0,0]],sockB:[[255,255,255],[23,23,27]],rim:[[40,40,46],[235,235,240]],
  ball:[[[78,78,86],[255,255,255]],[[22,22,26],[242,242,240]],[[0,0,0],[191,192,196]]],dot:[[250,250,250],[10,10,12]]};
 function ec(pair,t){return rgb(mix(pair[0],pair[1],t))}
 var GR=[];
 function grain(i){if(!GR[i]){var n=document.createElement('canvas');n.width=n.height=128;var g=n.getContext('2d'),id=g.createImageData(128,128),j;for(j=0;j<id.data.length;j+=4){var v=Math.random()<.5?0:255;id.data[j]=id.data[j+1]=id.data[j+2]=v;id.data[j+3]=Math.random()*255}g.putImageData(id,0,0);GR[i]=cx.createPattern(n,'repeat')}return GR[i]}
 function drawEyes(c){var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),R=c.R,t=c.pa,list=[],i;
  for(i=0;i<3;i++){var q=c.cen[i],ox=cs*q[0]-sn*q[1],oy=sn*q[0]+cs*q[1];list.push({i:i,x:c.x+ox,y:c.y+oy*KC-(c.lz+R)*KZ,d:oy})}
  list.sort(function(a,b){return a.d-b.d});
  list.forEach(function(e){var ed=EYE_DEF[e.i],ang=ed.t+c.yaw,x=e.x,y=e.y,ca=Math.cos(ang),sa=Math.sin(ang);
   var g=cx.createRadialGradient(x-.38*R,y-.42*R,.08*R,x,y,R);[0,.5,.82,1].forEach(function(p,k){g.addColorStop(p,ec(EP.body[k],t))});
   cx.fillStyle=g;cx.beginPath();cx.arc(x,y,R,0,6.283);cx.fill();
   cx.save();cx.beginPath();cx.arc(x,y,R,0,6.283);cx.clip();
   cx.translate(x,y);cx.rotate(ang);cx.translate(ed.so[0]*R,ed.so[1]*R);
   var sg=cx.createLinearGradient(0,-.5*R,0,.5*R);sg.addColorStop(0,ec(EP.sockT,t));sg.addColorStop(1,ec(EP.sockB,t));
   cx.fillStyle=sg;cx.beginPath();cx.ellipse(0,0,.84*R,.52*R,0,0,6.283);cx.fill();
   cx.save();cx.clip();
   var bx=ed.eb[0]*R,by=ed.eb[1]*R,er=.36*R,ex=x+R*(ca*(ed.so[0]+ed.eb[0])-sa*(ed.so[1]+ed.eb[1])),ey=y+R*(sa*(ed.so[0]+ed.eb[0])+ca*(ed.so[1]+ed.eb[1]));
   var eg=cx.createRadialGradient(bx-.3*er,by-.35*er,.05*er,bx,by,er);[0,.6,1].forEach(function(p,k){eg.addColorStop(p,ec(EP.ball[k],t))});
   cx.fillStyle=eg;cx.beginPath();cx.arc(bx,by,er,0,6.283);cx.fill();
   var lg=cx.createLinearGradient(0,by-er,0,by+.2*er);lg.addColorStop(0,'rgba(0,0,0,'+(.35*t)+')');lg.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=lg;cx.beginPath();cx.arc(bx,by,er,0,6.283);cx.fill();
   // the dot only follows you when the pointer is really close or hovering/dragging
   var tx=-.1*R,ty=-.12*R,dx=P.x-ex,dy=P.y-ey,dd=Math.hypot(dx,dy)+.01;
   if(hov===c||drag===c||dd<2.4*R){var mm=.2*R*Math.min(1,dd/170);tx=(ca*dx+sa*dy)/dd*mm;ty=(-sa*dx+ca*dy)/dd*mm}
   var pp=c.pup[e.i];pp[0]+=(tx-pp[0])*.2;pp[1]+=(ty-pp[1])*.2;
   cx.fillStyle=ec(EP.dot,t);cx.beginPath();cx.arc(bx+pp[0],by+pp[1],.085*R,0,6.283);cx.fill();
   cx.restore();
   cx.strokeStyle='rgba('+(t>.5?'235,235,240':'40,40,46')+',.45)';cx.lineWidth=1.2;cx.beginPath();cx.ellipse(0,0,.84*R,.52*R,0,0,6.283);cx.stroke();
   cx.restore();
   [[0,1,.11]].forEach(function(gr){cx.save();cx.beginPath();cx.arc(x,y,R,0,6.283);cx.globalAlpha=gr[2];var gp=grain(gr[0]);try{gp.setTransform(new DOMMatrix().translate(x,y).rotate(c.yaw*57.3).scale(gr[1]/dpr))}catch(err){}cx.fillStyle=gp;cx.fill();cx.restore()});
   var hg=cx.createRadialGradient(x-.42*R,y-.46*R,0,x-.42*R,y-.46*R,.72*R);hg.addColorStop(0,'rgba(255,255,255,.34)');hg.addColorStop(.4,'rgba(255,255,255,.14)');hg.addColorStop(1,'rgba(255,255,255,0)');
   cx.save();cx.beginPath();cx.arc(x,y,R,0,6.283);cx.clip();cx.fillStyle=hg;cx.fillRect(x-R,y-R,2*R,2*R);cx.restore()})}
 // Sleepstate: a head cut-out. Light mode = line-art head, dark mode = head with glowing rings
 var HEAD_TITLE='Sleepstate'; // EDIT: heading shown when you hover the head
 var HEAD={w:393,h:440,hull:[[-196.5,188.0],[-109.5,-126.0],[-98.5,-150.0],[-87.5,-166.0],[-66.5,-188.0],[-52.5,-198.0],[-37.5,-206.0],[-14.5,-215.0],[2.5,-219.0],[41.5,-220.0],[68.5,-215.0],[87.5,-210.0],[98.5,-206.0],[117.5,-197.0],[125.5,-192.0],[136.5,-183.0],[149.5,-169.0],[159.5,-155.0],[189.5,-74.0],[192.5,-64.0],[194.5,-55.0],[195.5,-40.0],[193.5,-29.0],[177.5,46.0],[169.5,69.0],[131.5,158.0],[81.5,215.0],[77.5,218.0],[66.5,219.0],[-140.5,212.0],[-186.5,210.0],[-193.5,204.0],[-196.5,197.0]],img:[new Image(),new Image()],top:[],layers:[[],[]],n:8,ok:false,loaded:0},OC3=document.createElement('canvas');
 var HEAD_SIDE=[[[118,120,110],[178,179,168]],[[5,5,4],[34,31,24]]];
 [0,1].forEach(function(d){var im=HEAD.img[d];im.onload=function(){HEAD.top[d]=im;
  for(var i=0;i<HEAD.n;i++){var c2=document.createElement('canvas');c2.width=HEAD.w;c2.height=HEAD.h;var g=c2.getContext('2d');g.drawImage(im,0,0,HEAD.w,HEAD.h);g.globalCompositeOperation='source-in';
   g.fillStyle=rgb(mix(HEAD_SIDE[d][0],HEAD_SIDE[d][1],i/(HEAD.n-1)));g.fillRect(0,0,HEAD.w,HEAD.h);HEAD.layers[d].push(c2)}
  if(++HEAD.loaded===2)HEAD.ok=true};im.src=d?'assets/sleepstate-dark.png':'assets/sleepstate-light.png'});
 function newHead(x,y){var sc=objectScale(),hh=175*sc,k=hh/HEAD.h;
  return{kind:'head',x:x,y:y,vx:0,vy:0,yaw:.2,yv:0,lz:0,vz:0,s:150*sc,th:18*sc,k:k,hp:HEAD.hull.map(function(q){return[q[0]*k,q[1]*k]}),rs:sc,pa:SBA.ti,title:HEAD_TITLE,ta:0,oa:1}}
 function drawHead(c){if(!HEAD.ok)return;var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),w=HEAD.w*c.k,h=HEAD.h*c.k,S=Math.ceil(Math.max(w,h)*1.45+c.th+16),px=Math.ceil(S*dpr),o=OC3.getContext('2d'),i,n=HEAD.n;
  if(OC3.width!==px||OC3.height!==px){OC3.width=px;OC3.height=px}
  o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,px,px);o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';
  function put(img,t,al){o.globalAlpha=al;o.setTransform(dpr*cs,dpr*sn*KC,-dpr*sn,dpr*cs*KC,dpr*S/2,dpr*(S/2-c.th*t*KZ));o.drawImage(img,-w/2,-h/2,w,h);o.globalAlpha=1}
  for(i=0;i<n;i++){if(c.pa<.98)put(HEAD.layers[0][i],i/n,1-c.pa);if(c.pa>.02)put(HEAD.layers[1][i],i/n,c.pa)}
  if(c.pa<.98)put(HEAD.top[0],1,1-c.pa);if(c.pa>.02)put(HEAD.top[1],1,c.pa);
  o.globalCompositeOperation='source-atop';o.setTransform(dpr,0,0,dpr,0,0);var lg=o.createLinearGradient(S*.15,S*.1,S*.85,S*.9);lg.addColorStop(0,'rgba(255,255,255,.1)');lg.addColorStop(.5,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.22)');o.fillStyle=lg;o.fillRect(0,0,S,S);o.globalCompositeOperation='source-over';
  cx.drawImage(OC3,0,0,px,px,c.x-S/2,c.y-c.lz*KZ-S/2,S,S)}
 function newCube(x,y,lz){var n=cubes.length,sc=objectScale(),sz=sc*(54+Math.random()*30);return{x:x,y:y,vx:0,vy:0,yaw:Math.random()*1.57,yv:0,lz:lz||0,vz:0,s:sz,th:sz,rs:sc,col:PAL[Math.floor(Math.random()*PAL.length)],title:CUBE_TITLES[n%CUBE_TITLES.length],ta:0,oa:1}}
 function newCase(x,y){var sc=objectScale(),kk=185*sc/CASE.h;return{kind:'case',hp:CASE.hull.map(function(q){return[q[0]*kk,q[1]*kk]}),x:x,y:y,vx:0,vy:0,yaw:.18,yv:0,lz:0,vz:0,s:185*sc,th:36*sc,k:185*sc/CASE.h,rs:sc,title:CASE_TITLE,ta:0,sa:0,oa:1}}
 function caseVerts(c){var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),B=[],Tp=[];
  c.hp.forEach(function(q){var hx=q[0],hy=q[1],ox=cs*hx-sn*hy,oy=sn*hx+cs*hy;B.push([c.x+ox,c.y+oy*KC-c.lz*KZ,ox,oy]);Tp.push([c.x+ox,c.y+oy*KC-(c.lz+c.th)*KZ,ox,oy])});return{B:B,T:Tp}}
 function verts(c){if(c.kind)return caseVerts(c);var h=c.s/2,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),B=[],Tp=[],D=[[-h,-h],[h,-h],[h,h],[-h,h]],i;
  for(i=0;i<4;i++){var ox=cs*D[i][0]-sn*D[i][1],oy=sn*D[i][0]+cs*D[i][1];B.push([c.x+ox,c.y+oy*KY-c.lz*KZ,ox,oy]);Tp.push([c.x+ox,c.y+oy*KY-(c.lz+c.s)*KZ,ox,oy])}return{B:B,T:Tp}}
 function hull(p){p=p.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});function cr(o,a,b){return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
  var lo=[],up=[],i;for(i=0;i<p.length;i++){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i])}
  for(i=p.length-1;i>=0;i--){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i])}
  lo.pop();up.pop();return lo.concat(up)}
 function hit(c,x,y){var v=verts(c),hl=hull(v.B.concat(v.T).map(function(q){return[q[0],q[1]]})),i,s=0;
  for(i=0;i<hl.length;i++){var a=hl[i],b=hl[(i+1)%hl.length],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr<0)s++}return s===0||s===hl.length}
 function poly(pts){cx.beginPath();pts.forEach(function(q,i){i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});cx.closePath()}
function shadow(c){if(c.kind==='panel')return;
  if(c.kind==='eyes'){var ccs=Math.cos(c.yaw),csn=Math.sin(c.yaw),R=c.R,lift=c.lz,a=.36-Math.min(.14,lift/200);
   cx.save();cx.shadowColor='rgba(0,28,24,'+(a+.2)+')';cx.shadowBlur=(5+lift*.5)*dpr;cx.fillStyle='rgba(0,28,24,'+a+')';cx.beginPath();
   c.cen.forEach(function(q){var ox=ccs*q[0]-csn*q[1],oy=csn*q[0]+ccs*q[1],z=lift+R*.9,sx=c.x+ox+LX*z,sy=c.y+oy*KC+LY*z,rr=R*(1+lift*.003);cx.moveTo(sx+rr,sy);cx.ellipse(sx,sy,rr,rr*KC,0,0,6.283)});
   cx.fill();cx.restore();return}
 var v=verts(c),pts=[],i;
  if(c.kind==='case'){CASE.hull.forEach(function(q){var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),hx=q[0]*c.k,hy=q[1]*c.k,ox=cs*hx-sn*hy,oy=sn*hx+cs*hy;[0,.5,1].forEach(function(t){var sc=rimScale(t),z=(c.lz+c.th*t)*1.5;pts.push([c.x+ox*sc+LX*z,c.y+oy*KC*sc+LY*z])})})}else
  for(i=0;i<v.B.length;i++){var ox=v.B[i][2],oy=v.B[i][3];[c.lz,c.lz+c.th].forEach(function(z){pts.push([c.x+ox+LX*z,c.y+oy*(c.kind?KC:KY)+LY*z])})}
  var a=.36-Math.min(.14,c.lz/220);cx.save();cx.shadowColor='rgba(0,28,24,'+(a+.2)+')';cx.shadowBlur=(5+c.lz*.55)*dpr;cx.fillStyle='rgba(0,28,24,'+a+')';poly(hull(pts));cx.fill();cx.restore()}
 function sh(col,k){return col.map(function(v){return Math.max(0,Math.min(255,v*k))})}
 function drawCube(c){var v=verts(c),i;
  for(i=0;i<4;i++){var j=(i+1)%4,mxx=(v.B[i][2]+v.B[j][2])/2,myy=(v.B[i][3]+v.B[j][3])/2,l=Math.hypot(mxx,myy),nx=mxx/l,ny=myy/l;
   if(ny>0){cx.fillStyle=rgb(sh(c.col,.62+.3*(-nx*.8-ny*.2)));poly([v.B[i],v.B[j],v.T[j],v.T[i]]);cx.fill();cx.strokeStyle='rgba(0,0,0,.16)';cx.lineWidth=1;cx.stroke()}}
  cx.fillStyle=rgb(mix(c.col,[255,255,255],.2));poly(v.T);cx.fill();cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=1.2;cx.stroke()}
 function rimScale(t){var u=2*t-1;return 1-(u>0?.1:.36)*(1-Math.pow(1-u*u,.5))}
 function drawCase(c){if(!CASE.ok||!CASE.hok)return;var cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),n=CASE.layers.length,w=CASE.w*c.k,h=CASE.h*c.k,S=Math.ceil(Math.max(w,h)*1.3+c.th+16),i,o=OC.getContext('2d');
  var px=Math.ceil(S*dpr);if(OC.width!==px||OC.height!==px){OC.width=px;OC.height=px}
  o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,px,px);o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';
  function put(img,t){var sc=rimScale(t),z=c.th*t;o.setTransform(dpr*cs,dpr*sn*KC,-dpr*sn,dpr*cs*KC,dpr*S/2,dpr*(S/2-z*KZ));o.drawImage(img,-w*sc/2,-h*sc/2,w*sc,h*sc)}
  for(i=0;i<n;i++)put(CASE.layers[i],i/(n-1));
  // hover: the image gradually appears inside the black circle, slightly grainy like a screen
  if(c.sa>.01&&SCREEN_IMG.ok){var f=c.k*rimScale(1);o.setTransform(dpr*cs,dpr*sn*KC,-dpr*sn,dpr*cs*KC,dpr*S/2,dpr*(S/2-c.th*KZ));
   var scx=CASE.scr[0]*f,scy=CASE.scr[1]*f,sr=CASE.scr[2]*f*1.07;o.save();o.beginPath();o.arc(scx,scy,sr,0,6.283);o.clip();o.globalAlpha=c.sa;
   var iw=SCREEN_IMG.naturalWidth,ih=SCREEN_IMG.naturalHeight,ss=Math.max(2*sr/iw,2*sr/ih);o.drawImage(SCREEN_IMG,scx-iw*ss/2,scy-ih*ss/2,iw*ss,ih*ss);
   o.fillStyle='rgba(8,8,12,.05)';o.fillRect(scx-sr,scy-sr,2*sr,2*sr);
   var vg=o.createRadialGradient(scx,scy,sr*.55,scx,scy,sr);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.4)');o.fillStyle=vg;o.fillRect(scx-sr,scy-sr,2*sr,2*sr);
   var gp=grain(0);try{gp.setTransform(new DOMMatrix().rotate(c.yaw*57.3).scale(1/dpr))}catch(err){}o.globalAlpha=c.sa*.12;o.fillStyle=gp;o.fillRect(scx-sr,scy-sr,2*sr,2*sr);o.restore()}
  o.globalCompositeOperation='source-atop';o.setTransform(dpr,0,0,dpr,0,0);var lg=o.createLinearGradient(S*.15,S*.1,S*.85,S*.9);lg.addColorStop(0,'rgba(255,240,235,.12)');lg.addColorStop(.5,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(20,6,12,.24)');o.fillStyle=lg;o.fillRect(0,0,S,S);
  o.globalCompositeOperation='destination-out';put(CASE.hole,1);o.globalCompositeOperation='source-over';
  cx.drawImage(OC,0,0,px,px,c.x-S/2,c.y-c.lz*KZ-S/2,S,S)}
 function resizeObject(c,scale){var ratio=scale/(c.rs||scale);
  if(ratio===1){c.rs=scale;return}
  ['s','th','k','R','lz','vz'].forEach(function(key){if(c[key]!==undefined)c[key]*=ratio});
  ['hp','cen'].forEach(function(key){if(c[key])c[key]=c[key].map(function(point){return point.map(function(value){return value*ratio})})});
  c.rs=scale}
 function spawn(x,y,lz){cubes.push(newCube(x,y,lz));if(cubes.length>12){var di=cubes.findIndex(function(q){return !q.kind});cubes.splice(di,1)}}
 function size(){var prevW=W,prevH=H;dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;layout();
  root.setProperty('--s',(LAY.u*2)+'px');root.setProperty('--fs',(LAY.u*2*.7)+'px');[mc,cv].forEach(function(c){c.width=W*dpr;c.height=H*dpr});matDk=-1;measureText();
  if(!cubes.length){cubes.push(newCase(W*.84,H*.34));cubes.push(newPanel(W*.5,H*.8));cubes.push(newEyes(W*.27,H*.3));cubes.push(newHead(W*.78,H*.62));[[.14,.72,0]].forEach(function(p){spawn(W*p[0],H*p[1],0);cubes[cubes.length-1].col=PAL[Math.floor(Math.random()*PAL.length)]})}
  else{var scale=objectScale();cubes.forEach(function(c){resizeObject(c,scale);if(prevW&&prevH){c.x*=W/prevW;c.y*=H/prevH}})}
  if(initialPlacement)cubes.forEach(avoidText)}
 addEventListener('resize',size);addEventListener('load',size);if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',size);(document.fonts&&document.fonts.ready||Promise.resolve()).then(size);size();
 var glyphs,textObstacles=[];
 function measureText(){glyphs=[];var tagEl=document.getElementById('tag'),cs=getComputedStyle(nameEl),nf=cs.fontWeight+' '+cs.fontSize+' Poppins,sans-serif';
  nameEl.querySelectorAll('.ch').forEach(function(el){var r=el.getBoundingClientRect();glyphs.push({c:el.textContent,x:r.left+r.width/2,y:r.top+r.height/2,f:nf,a:'center'})});
  var tn=tagEl.firstChild,ts=getComputedStyle(tagEl),tf=ts.fontWeight+' '+ts.fontSize+' Poppins,sans-serif',rg=document.createRange(),tx=tn.textContent,i;
  for(i=0;i<tx.length;i++){if(tx[i]===' ')continue;rg.setStart(tn,i);rg.setEnd(tn,i+1);var r2=rg.getBoundingClientRect();glyphs.push({c:tx[i],x:r2.left,y:r2.top+r2.height/2,f:tf,a:'left'})}
  textObstacles=Array.from(document.querySelectorAll('.name .row,.hero-label,#dot,#tag,#hint')).map(function(el){var r=el.getBoundingClientRect(),p=20;return{left:r.left-p,right:r.right+p,top:r.top-p,bottom:r.bottom+p}})}
 function avoidText(c){
  if(c===drag)return;
  var r=c.s*.78,minX=c.s*.62+10,maxX=W-c.s*.62-10,minY=56+c.s*.6+10,maxY=H-c.s*.62*.6-10;
  if(minX>maxX||minY>maxY)return;
  function overlaps(x,y){return textObstacles.some(function(b){return x+r>b.left&&x-r<b.right&&y+r>b.top&&y-r<b.bottom})}
  if(!overlaps(c.x,c.y))return;
  var best=null,bestScore=Infinity,step=24,others=cubes.filter(function(o){return o!==c}),xs=[],ys=[];
  for(var px=minX;px<=maxX;px+=step)xs.push(px);
  for(var py=minY;py<=maxY;py+=step)ys.push(py);
  xs.push(maxX,Math.max(minX,Math.min(maxX,c.x)));
  ys.push(maxY,Math.max(minY,Math.min(maxY,c.y)));
  textObstacles.forEach(function(b){xs.push(Math.max(minX,Math.min(maxX,b.left-r-1)),Math.max(minX,Math.min(maxX,b.right+r+1)));ys.push(Math.max(minY,Math.min(maxY,b.top-r-1)),Math.max(minY,Math.min(maxY,b.bottom+r+1)))});
  for(var xi=0;xi<xs.length;xi++)for(var yi=0;yi<ys.length;yi++){var x=xs[xi],y=ys[yi];
   if(overlaps(x,y))continue;
   var dx=x-c.x,dy=y-c.y,score=dx*dx+dy*dy;
   others.forEach(function(o){var min=(c.s+o.s)*.46,d=Math.hypot(x-o.x,y-o.y);if(d<min)score+=(min-d)*(min-d)*18});
   if(score<bestScore){bestScore=score;best={x:x,y:y}}
  }
  if(best){c.x=best.x;c.y=best.y;c.vx=0;c.vy=0}
 }
 function front(x,y){var o=cubes.slice().sort(function(a,b){return b.y-a.y});for(var i=0;i<o.length;i++)if(hit(o[i],x,y))return o[i];return null}
 function projectHref(c){return c.kind==='case'?'ponder.html':c.kind==='panel'?'tukutuku.html':c.kind==='eyes'?'evanescent.html':c.kind==='head'?'sleepstate.html':null}
 var downPoint=null;
 function openProject(href,x,y){var ripple=document.createElement('div'),farX=Math.max(x,W-x),farY=Math.max(y,H-y);
  ripple.className='project-ripple';ripple.setAttribute('aria-hidden','true');
  ripple.style.setProperty('--ripple-x',x+'px');ripple.style.setProperty('--ripple-y',y+'px');
  ripple.style.setProperty('--ripple-radius',Math.hypot(farX,farY)+'px');
  ripple.addEventListener('animationend',function(){SBA.go(href)},{once:true});
  document.body.classList.add('project-opening');document.body.appendChild(ripple)}
 addEventListener('pointerdown',function(e){if(document.body.classList.contains('menu-open')||document.body.classList.contains('project-opening'))return;P.x=e.clientX;P.y=e.clientY;if(e.clientY<56||(e.target.closest&&e.target.closest('button,a')))return;
  var c=front(P.x,P.y);if(c){initialPlacement=false;hideHint();drag=c;hov=c;downPoint={x:P.x,y:P.y};c.gx=P.x-c.x;c.gy=P.y-c.y;c.vz=0;document.body.style.cursor='grabbing'}});
 addEventListener('pointermove',function(e){if(document.body.classList.contains('menu-open')||document.body.classList.contains('project-opening'))return;P.x=e.clientX;P.y=e.clientY;if(!drag){var c=e.clientY>56?front(P.x,P.y):null;hov=c;document.body.style.cursor=c?(projectHref(c)?'pointer':'grab'):''}});
 document.documentElement.addEventListener('mouseleave',function(){hov=null});
 function up(e){var c=drag,click=!!(c&&downPoint&&e&&e.type!=='pointercancel'&&Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)<8),href=click?projectHref(c):null,origin=downPoint;
  if(drag)document.body.style.cursor='';drag=null;downPoint=null;if(e&&e.pointerType==='touch')hov=null;if(href&&origin)openProject(href,origin.x,origin.y)}
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 // tapping the dot drops another cube onto the mat
 dotEl.addEventListener('pointerdown',function(e){e.stopPropagation();initialPlacement=false;hideHint();spawn(W*(.15+Math.random()*.7),H*(.55+Math.random()*.35),170);
  dotEl.classList.add('go');setTimeout(function(){dotEl.classList.remove('go')},300)});
 function frame(){
  var dk=Math.max(0,Math.min(1,1-(cur.bg[0]-18)/205));if(Math.abs(dk-matDk)>.01){drawMat(dk);matDk=dk}
  cubes.forEach(function(c){
   if(c===drag){var nx=c.x+(P.x-c.gx-c.x)*.4,ny=c.y+(P.y-c.gy-c.y)*.4;c.vx=nx-c.x;c.vy=ny-c.y;c.x=nx;c.y=ny;c.lz+=(26-c.lz)*.25;c.yv+=c.vx*.0025;c.yv*=.9;if(c.x<c.s*.62+70||c.x>W-c.s*.62-70||c.y<56+c.s*.6+70||c.y>H-c.s*.4-70)c.yv=0}
   else{c.x+=c.vx;c.y+=c.vy;c.vx*=.92;c.vy*=.92;c.yv*=.94;if(c.lz>0||c.vz){c.vz-=1.3;c.lz+=c.vz;if(c.lz<=0){c.lz=0;c.vz=Math.abs(c.vz)>4?-c.vz*.38:0}}}
   c.yaw+=c.yv;var r=c.s*.62,t0=56+c.s*.6;
   if(c.x<r+10){c.x=r+10;c.vx=Math.abs(c.vx)*.5}if(c.x>W-r-10){c.x=W-r-10;c.vx=-Math.abs(c.vx)*.5}
   if(c.y<t0+10){c.y=t0+10;c.vy=Math.abs(c.vy)*.5}if(c.y>H-r*.6-10){c.y=H-r*.6-10;c.vy=-Math.abs(c.vy)*.5}});
  for(var i=0;i<cubes.length;i++)for(var j=i+1;j<cubes.length;j++){var a=cubes[i],b=cubes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),mn=(a.s+b.s)*.46;
   if(d<mn&&d>.01&&Math.abs(a.lz-b.lz)<Math.min(a.s,b.s)*.8){var p=(mn-d),ux=dx/d,uy=dy/d;
    if(a===drag){b.x+=ux*p;b.y+=uy*p;b.vx+=ux*p*.3;b.vy+=uy*p*.3}else if(b===drag){a.x-=ux*p;a.y-=uy*p;a.vx-=ux*p*.3;a.vy-=uy*p*.3}
    else{a.x-=ux*p/2;a.y-=uy*p/2;b.x+=ux*p/2;b.y+=uy*p/2;a.vx-=ux*p*.1;a.vy-=uy*p*.1;b.vx+=ux*p*.1;b.vy+=uy*p*.1}}}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  var act=drag||hov;cubes.forEach(function(c){if(c.kind==='panel'||c.kind==='eyes'||c.kind==='head')c.pa+=(SBA.ti-c.pa)*.14;c.oa+=(1-c.oa)*.2;cx.globalAlpha=c.oa;shadow(c)});cx.globalAlpha=1;
  cubes.slice().sort(function(a,b){return(a===drag)-(b===drag)||(a.y-b.y)}).forEach(function(c){cx.globalAlpha=c.oa;(c.kind==='case'?drawCase(c):c.kind==='panel'?drawPanel(c):c.kind==='eyes'?drawEyes(c):c.kind==='head'?drawHead(c):drawCube(c));cx.globalAlpha=1});
  cubes.forEach(function(c){c.ta+=((c===hov||c===drag?1:0)-c.ta)*.18;if(c.kind==='case')c.sa+=((c===hov||c===drag?1:0)-c.sa)*.05;
   if(c.ta>.02){var v=verts(c),ty=Math.min.apply(null,v.T.map(function(q){return q[1]}));cx.font='400 '+(W<760?13:16)+'px Poppins,sans-serif';
    var tw=cx.measureText(c.title).width,tx=Math.max(tw/2+10,Math.min(W-tw/2-10,c.x));cx.textAlign='center';cx.textBaseline='bottom';cx.fillStyle='rgba(255,255,255,'+c.ta+')';
    cx.fillText(c.title,tx,Math.max(84,ty-12)-(1-c.ta)*8)}});
  cx.save();cx.globalCompositeOperation='difference';cx.fillStyle='#fff';cx.textBaseline='middle';
  glyphs.forEach(function(g){cx.font=g.f;cx.textAlign=g.a;cx.fillText(g.c,g.x,g.y)});cx.restore();
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
})();

