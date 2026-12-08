(() => {
 const base=new URL('../images/tech/',document.currentScript.src);
 const brands=[[/AWS CDK/i,"aws-cdk"],[/Fargate/i,"fargate"],[/\bECS\b/i,"ecs"],[/\bECR\b/i,"ecr"],[/\bS3\b/i,"s3"],[/\bSQS\b/i,"sqs"],[/Bedrock/i,"bedrock"],[/Lambda/i,"lambda"],[/DynamoDB/i,"dynamodb"],[/CloudWatch/i,"cloudwatch"],[/Route 53/i,"route53"],[/Python/i,'python'],[/React/i,'react'],[/TypeScript/i,'typescript'],[/FastAPI/i,'fastapi'],[/Next\.js/i,'nextjs'],[/PostgreSQL/i,'postgresql'],[/Docker/i,'docker'],[/Streamlit/i,'streamlit'],[/Pandas/i,'pandas'],[/NumPy/i,'numpy'],[/TensorFlow/i,'tensorflow'],[/PyTorch/i,'pytorch'],[/GitHub Actions/i,'githubactions'],[/GitHub/i,'github'],[/Power BI/i,'powerbi'],[/Azure Synapse/i,'synapse'],[/Azure Data Factory/i,'azuredatafactory'],[/SQL Server/i,'microsoftsqlserver'],[/Azure/i,'azure'],[/Microsoft Entra|Excel|Power Apps|Power Automate/i,'microsoft'],[/GoogleSQL|Google Cloud/i,'googlecloud'],[/AWS|Amazon Bedrock|\bECS\b|\bECR\b|\bLambda\b|DynamoDB|CloudWatch|Route 53/i,'amazonwebservices']];
 document.querySelectorAll('.project-tags>span,.skills>li,.chapter-tools,.tech-tag,.tech-badge').forEach(el=>{
  const text=el.textContent.trim();if(!text)return;
  const parts=text.split(/\s+[\/·]\s+/);const fragment=document.createDocumentFragment();let found=false;
  parts.forEach(part=>{const match=brands.find(([pattern])=>pattern.test(part));const label=document.createElement('span');label.className='tech-brand';if(match){found=true;const img=document.createElement('img');img.src=new URL(match[1]+'.svg',base).href;img.alt='';img.width=28;img.height=28;img.loading='lazy';label.append(img);label.classList.add('tech-brand-icon');label.title=part;label.setAttribute('role','img');label.setAttribute('aria-label',part);}else{label.append(document.createTextNode(part));}fragment.append(label);});
  if(found){el.replaceChildren(fragment);el.classList.add('tech-brand-group');}
 });
 // Deduplicate across the whole stack, not just each individual label.
 document.querySelectorAll('.project-tags,.skills,.chapter-tools,.tech-stack').forEach(group=>{
  const seen=new Map();
  group.querySelectorAll('.tech-brand-icon').forEach(icon=>{
   const key=icon.querySelector('img').getAttribute('src');
   if(!seen.has(key)){seen.set(key,icon);return;}
   const first=seen.get(key),names=new Set([...first.title.split(' · '),...icon.title.split(' · ')]);
   first.title=[...names].join(' · ');first.setAttribute('aria-label',first.title);
   const wrapper=icon.parentElement;icon.remove();
   if(wrapper!==group&&!wrapper.textContent.trim()&&!wrapper.querySelector('img'))wrapper.remove();
  });
 });
 const tooltip=document.createElement('div');tooltip.className='tech-tooltip';tooltip.id='tech-brand-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;document.body.append(tooltip);
 let active=null;
 function hide(){if(active)active.removeAttribute('aria-describedby');active=null;tooltip.hidden=true;}
 function show(el){hide();active=el;tooltip.textContent=el.dataset.techName;tooltip.hidden=false;el.setAttribute('aria-describedby',tooltip.id);const box=el.getBoundingClientRect(),tip=tooltip.getBoundingClientRect();tooltip.style.left=Math.max(8,Math.min(innerWidth-tip.width-8,box.left+box.width/2-tip.width/2))+'px';tooltip.style.top=(box.bottom+tip.height+16<innerHeight?box.bottom+8:box.top-tip.height-8)+'px';}
 document.querySelectorAll('.tech-brand-icon').forEach(el=>{el.dataset.techName=el.title;el.removeAttribute('title');el.tabIndex=0;el.addEventListener('pointerenter',()=>show(el));el.addEventListener('pointerleave',hide);el.addEventListener('focus',()=>show(el));el.addEventListener('blur',hide);el.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});});
 window.addEventListener('scroll',hide,{passive:true});window.addEventListener('resize',hide);
})();
