(() => {
 const root=document.querySelector('.studio');if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const products={
 survey:['Consultant app building & hosting','From survey to report.','I implemented the reporting backend, run storage and tests for a survey-to-Word workflow.','Supported consultant build · verified September production build','Survey responses','Word report','Regression test checks a recommendation and opens the generated report.'],
 web:['Application engineering','Find the signal on the web.','I reworked batch extraction for publication dates, keywords and text patterns, keeping the original workbook data alongside results.','Verified September production build','Pages + workbook','Enriched results','Dates, keywords and text patterns travel back with the source rows.'],
 data:['Authentication & reliability','Keep extraction moving.','I changed authentication and model fallback paths, and added a synthetic text-extraction release check.','Verified September production build','Document text','Checked extraction','A known text example checks extraction before release.'],
 cbam:['Consultant-built · infrastructure by our team','Their expertise. Our infrastructure.','For CBAM Cost Analysis, consultants built the calculation app. I contributed the production hosting, sign-in sidebar and release checks around it.','Consultant team owns the calculation methodology · production record: 16 November 2026','Consultant app','Hosted tool','My contribution: integration and release. The methodology stayed with its owners.']};
 const buttons=[...root.querySelectorAll('[data-product]')];
 buttons.forEach(button=>button.addEventListener('click',()=>{buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const d=products[button.dataset.product],panel=root.querySelector('.product-detail');['.contribution-label','h4','.product-description','.product-boundary'].forEach((sel,i)=>panel.querySelector(sel).textContent=d[i]);panel.querySelectorAll('.product-visual strong').forEach((el,i)=>el.textContent=d[i+4]);panel.querySelector('.product-visual p').textContent=d[6];panel.querySelector('.product-visual').setAttribute('aria-label',d[4]+' to '+d[5]);}));
 const visible=new Set();const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)),{threshold:.2});
 [['.consultant-apps',buttons,6500]].forEach(([selector,list,interval])=>{const el=root.querySelector(selector);if(!el)return;observer.observe(el);setInterval(()=>{if(reduced.matches||document.hidden||!visible.has(el)||el.contains(document.activeElement)||el.matches(':hover'))return;const i=list.findIndex(b=>b.getAttribute('aria-pressed')==='true');list[(i+1)%list.length].click();},interval);});
 const engine=root.querySelector('.evidence-system');
 if(engine){
  const captions=['Processing documents and retaining source locations.','Gathering relevant passages with their source references.','Bringing in report structures and section-writing guidance.','Evidence and guidance meet in a draft for editing and review.'];
  let phase=0;observer.observe(engine);
  function render(){engine.dataset.evidenceStage=String(phase);engine.querySelector('.evidence-animation-caption').textContent=captions[phase];}
  function motionChanged(){phase=reduced.matches?3:0;render();}motionChanged();reduced.addEventListener('change',motionChanged);
  setInterval(()=>{if(reduced.matches||document.hidden||!visible.has(engine))return;phase=(phase+1)%4;render();},2600);
 }
 const prototype=root.querySelector('.prototype-animation'),curriculum=root.querySelector('.curriculum-animation');
 const prompts=['Where can I find compute resources?','Where is our organisational knowledge?'];
 const feedback=['Build the technical foundations students need.','Connect analysis to real business problems.','Prepare graduates for current employer expectations.'];
 [prototype,curriculum].forEach(el=>{if(el)observer.observe(el);});
 let route=0,lens=0;
 setInterval(()=>{if(reduced.matches||document.hidden)return;if(prototype&&visible.has(prototype)){route=1-route;prototype.dataset.route=route;prototype.querySelector('.prototype-prompt').textContent=prompts[route];}if(curriculum&&visible.has(curriculum)){lens=(lens+1)%3;curriculum.dataset.lens=lens;curriculum.querySelector('.curriculum-feedback').textContent=feedback[lens];}},2000);
})();
