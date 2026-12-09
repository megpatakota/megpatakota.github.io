(() => {
const root=document.querySelector('.visual-career');if(!root)return;
const tabs=[...root.querySelectorAll('[role=tab]')], track=root.querySelector('.career-logo-window'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,visible=false,last=Date.now(),keyboard=false,arrivalTimer;
root.addEventListener('pointerdown',()=>keyboard=false);
root.addEventListener('keydown',()=>keyboard=true);
function select(i,focus=false){
const train=root.querySelector('.career-train');
clearTimeout(arrivalTimer);root.classList.remove('train-arrived');
arrivalTimer=setTimeout(()=>root.classList.add('train-arrived'),reduced.matches||i<current?0:1450);
if(i<current){train.style.transition='none';train.style.opacity='0';requestAnimationFrame(()=>requestAnimationFrame(()=>{train.style.transition='';train.style.opacity='1'}));}
train.classList.toggle('faces-left',i>=3);
current=i;last=Date.now();tabs.forEach((tab,n)=>{tab.setAttribute('aria-selected',String(n===i));tab.tabIndex=n===i?0:-1;document.getElementById(tab.getAttribute('aria-controls')).hidden=n!==i;});if(focus)tabs[i].focus({preventScroll:true});position();}
function position(){
const rail=root.querySelector('.career-rails'),box=track.getBoundingClientRect();
const railOffset = parseFloat(getComputedStyle(track).getPropertyValue('--career-rail-offset')) || 62;
const points = tabs.map(tab => {
  const station = tab.getBoundingClientRect();
  return {
    x: station.left - box.left + station.width / 2,
    y: station.top - box.top + railOffset,
  };
});
rail.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
// Keep the turnaround in the gutter outside the station grid.
const right = Math.min(box.width - 8, points[2].x + 145);
const topY = points[0].y;
const bottomY = points[3].y;
const radius = Math.min(24, (bottomY - topY) / 2);
const cornerStart = right - radius;
const route = [
  `M ${points[0].x} ${topY} H ${cornerStart}`,
  `Q ${right} ${topY} ${right} ${topY + radius}`,
  `V ${bottomY - radius}`,
  `Q ${right} ${bottomY} ${cornerStart} ${bottomY}`,
  `H ${points[5].x}`,
].join(' ');
rail.innerHTML=`<path class="rail-sleepers" d="${route}"/><path d="${route}" transform="translate(0,-4)"/><path d="${route}" transform="translate(0,4)"/>`;
const b=tabs[current].getBoundingClientRect(),v=track.getBoundingClientRect(),r=root.getBoundingClientRect(),train=root.querySelector('.career-train');train.style.offsetPath=`path('${route}')`;const path=rail.querySelector('path'),length=path.getTotalLength();let nearest=0,best=Infinity;for(let n=0;n<=300;n++){const point=path.getPointAtLength(length*n/300),distance=Math.hypot(point.x-points[current].x,point.y-points[current].y);if(distance<best){best=distance;nearest=n/3}}train.style.offsetDistance=nearest+'%' ;const width=Math.min(innerWidth<=760?290:340,r.width);root.style.setProperty('--popup-left',Math.max(0,Math.min(r.width-width,b.left-r.left+b.width/2-width/2))+'px');root.style.setProperty('--popup-top',(b.bottom-r.top+34)+'px');root.dataset.careerRow=current<3?'1':'2';const captionWidth=Math.min(r.width,380);root.style.setProperty('--caption-width',captionWidth+'px');root.style.setProperty('--caption-left',Math.max(0,Math.min(r.width-captionWidth,b.left-r.left+b.width/2-captionWidth/2))+'px');root.style.setProperty('--caption-top',(b.bottom-r.top+2)+'px');}
new ResizeObserver(position).observe(track);
root.classList.add('train-arrived');
document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))root.classList.remove('show-career-detail')});
root.addEventListener('keydown',e=>{if(e.key==='Escape')root.classList.remove('show-career-detail')});

tabs.forEach((t,i)=>{t.addEventListener('click',()=>{select(i);root.classList.add('show-career-detail')});t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();select(n,true)}})});
root.addEventListener('pointerleave',()=>root.classList.remove('show-career-detail'));
root.addEventListener('focusin',()=>root.classList.add('show-career-detail'));
root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))root.classList.remove('show-career-detail')});
new IntersectionObserver(e=>visible=e[0].isIntersecting,{threshold:.25}).observe(root);
setInterval(()=>{if(visible&&!document.hidden&&!reduced.matches&&!(keyboard&&root.contains(document.activeElement))&&Date.now()-last>=2800){root.classList.remove('show-career-detail');select((current+1)%tabs.length)}},500);
})();
