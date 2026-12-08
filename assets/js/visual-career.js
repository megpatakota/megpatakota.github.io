(() => {
const root=document.querySelector('.visual-career');if(!root)return;
const tabs=[...root.querySelectorAll('[role=tab]')], track=root.querySelector('.career-logo-window'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,visible=false,last=Date.now(),keyboard=false;
root.addEventListener('pointerdown',()=>keyboard=false);
root.addEventListener('keydown',()=>keyboard=true);
function select(i,focus=false){current=i;last=Date.now();tabs.forEach((tab,n)=>{tab.setAttribute('aria-selected',String(n===i));tab.tabIndex=n===i?0:-1;document.getElementById(tab.getAttribute('aria-controls')).hidden=n!==i;});if(focus)tabs[i].focus({preventScroll:true});position();}
function position(){
const rail=root.querySelector('.career-rails'),box=track.getBoundingClientRect();
const points=tabs.map(t=>{const b=t.getBoundingClientRect();return {x:b.left-box.left+b.width/2,y:b.bottom-box.top+16}});
rail.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
const right=Math.min(box.width-5,points[2].x+box.width/8),y1=points[0].y,y2=points[3].y;
const route=`M ${points[0].x} ${y1} H ${points[2].x} C ${right} ${y1},${right} ${y2},${points[3].x} ${y2} H ${points[5].x}`;
rail.innerHTML=`<path class="rail-sleepers" d="${route}"/><path d="${route}" transform="translate(0,-4)"/><path d="${route}" transform="translate(0,4)"/>`;
const b=tabs[current].getBoundingClientRect(),v=track.getBoundingClientRect(),r=root.getBoundingClientRect(),train=root.querySelector('.career-train');train.style.offsetPath=`path('${route}')`;const path=rail.querySelector('path'),length=path.getTotalLength();let nearest=0,best=Infinity;for(let n=0;n<=300;n++){const point=path.getPointAtLength(length*n/300),distance=Math.hypot(point.x-points[current].x,point.y-points[current].y);if(distance<best){best=distance;nearest=n/3}}train.style.offsetDistance=nearest+'%' ;const width=Math.min(innerWidth<=760?290:340,r.width);root.style.setProperty('--popup-left',Math.max(0,Math.min(r.width-width,b.left-r.left+b.width/2-width/2))+'px');root.style.setProperty('--popup-top',(b.bottom-r.top+34)+'px');}
new ResizeObserver(position).observe(track);
document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))root.classList.remove('show-career-detail')});
root.addEventListener('keydown',e=>{if(e.key==='Escape')root.classList.remove('show-career-detail')});

tabs.forEach((t,i)=>{t.addEventListener('click',()=>{select(i);root.classList.add('show-career-detail')});t.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){select(i);root.classList.add('show-career-detail')}});t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();select(n,true)}})});
root.addEventListener('pointerleave',()=>root.classList.remove('show-career-detail'));
root.addEventListener('focusin',()=>root.classList.add('show-career-detail'));
root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))root.classList.remove('show-career-detail')});
new IntersectionObserver(e=>visible=e[0].isIntersecting,{threshold:.25}).observe(root);
setInterval(()=>{if(visible&&!document.hidden&&!reduced.matches&&!(matchMedia('(hover: hover)').matches&&root.matches(':hover'))&&!(keyboard&&root.contains(document.activeElement))&&Date.now()-last>=3500){root.classList.remove('show-career-detail');select((current+1)%tabs.length)}},500);
})();
