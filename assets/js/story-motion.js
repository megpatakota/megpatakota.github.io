(() => {
 const root=document.querySelector('.studio');if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const reports=root.querySelector('.report-tiles');
 if(reports)reports.innerHTML=['Finance · monthly report','Operations · duplicate extract','People · separate workbook','Finance · revised copy','Operations · local dashboard','People · manual refresh'].map(t=>'<i>'+t+'</i>').join('');
 const chapters=[...root.querySelectorAll('.journey-tabs [role=tab]')];
 chapters[0]?.click();
 const visible=new Set();
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)),{threshold:.18});
 const workTabs=[...root.querySelectorAll('.work-tabs [role=tab]')];
 const processSteps=[...root.querySelectorAll('[data-process]')];
 const jobs=[
 ['.process-story',2500,()=>{const i=processSteps.findIndex(b=>b.getAttribute('aria-pressed')==='true');processSteps[(i+1)%processSteps.length]?.click();}],
 ['.work-explorer',6000,()=>{const i=workTabs.findIndex(b=>b.getAttribute('aria-selected')==='true');workTabs[(i+1)%workTabs.length]?.click();}],
 ['.journey-stage',3500,()=>{const i=chapters.findIndex(b=>b.getAttribute('aria-selected')==='true');chapters[(i+1)%chapters.length]?.click();}],
 ['.extraction',4500,()=>root.querySelector('#extract-run')?.click()],
 ['.evidence-playground',4500,()=>root.querySelector('#research-run')?.click()],
 ['.intake',4500,()=>root.querySelector('#intake-run')?.click()],
 ['.work-panels',4500,()=>root.querySelector('.work-panel:not([hidden]) [data-play]')?.click()]
 ];
 jobs.forEach(([selector,interval,run])=>{const el=root.querySelector(selector);if(!el)return;observer.observe(el);let last=0;setInterval(()=>{if(document.hidden||reduced.matches||!visible.has(el)||el.contains(document.activeElement)||(selector==='.journey-stage'&&root.querySelector('.journey-tabs').matches(':hover')))return;const now=Date.now();if(now-last>=interval){last=now;run();}},250);});
 // Static, complete examples remain available to reduced-motion visitors.
 if(reduced.matches){root.querySelector('#extract-run')?.click();root.querySelector('#intake-run')?.click();root.querySelector('#research-run')?.click();}
})();
