(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const demos = [];
  function buttonFrom(node, label, action) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'demo-touch';
    button.innerHTML = node.innerHTML; button.setAttribute('aria-label', label);
    node.replaceWith(button); button.addEventListener('click', action); return button;
  }
  const evidence = document.querySelector('.evidence-system');
  if (evidence) {
    evidence.querySelector('.gathering-art').removeAttribute('aria-hidden');
    let chosen = 0, last = 0;
    const passages = [...evidence.querySelectorAll('.passage-stack i')];
    const draft = evidence.querySelector('.draft-page p');
    const buttons = passages.map((node, i) => buttonFrom(node, `Follow source ${i + 1} into the draft`, () => {last = Date.now(); show(i)}));
    function show(i) { chosen=i;buttons.forEach((b,n)=>b.classList.toggle('is-traced',n===i));draft.textContent=`Draft passage linked to Source 0${i+1}. Review the citation.`;evidence.dataset.traced=String(i); }
    demos.push({root:evidence, run:()=>{if(Date.now()-last>7000)show((chosen+1)%2)}});show(0);
  }
  const documents = document.querySelector('.document-board');
  if (documents) {
    let chosen=0,last=0;
    const rows=[...documents.querySelectorAll('.extraction-result dl>div')];
    const fields=[...documents.querySelectorAll('.extraction-source p')].map((node,i)=>buttonFrom(node,`Match ${node.textContent} to the extracted field`,()=>{last=Date.now();show(i)}));
    function show(i){chosen=i;fields.forEach((b,n)=>b.classList.toggle('is-traced',n===i));rows.forEach((r,n)=>r.classList.toggle('is-traced',n===i));}
    demos.push({root:documents,run:()=>{if(Date.now()-last>7000)show((chosen+1)%3)}});show(0);
  }
  const analytics=document.querySelector('.analytics-board');
  if(analytics){
    let merged=false,last=0;
    const labels=[...analytics.querySelectorAll('.analytics-inputs span')];
    labels.forEach(node=>buttonFrom(node,`Combine ${node.textContent} reporting into the shared model`,()=>{last=Date.now();show(!merged)}));
    const label=analytics.querySelector('.models-stack strong');
    function show(value){merged=value;analytics.classList.toggle('is-combined',value);label.innerHTML=value?'One shared<br>reporting model':'Shared<br>certified models';}
    demos.push({root:analytics,run:()=>{if(Date.now()-last>7000)show(!merged)}});
  }
  setInterval(()=>{if(reduced.matches||document.hidden)return;demos.forEach(d=>{const r=d.root.getBoundingClientRect();if(r.width&&r.top<innerHeight&&r.bottom>0&&!d.root.contains(document.activeElement))d.run()})},3200);
})();
