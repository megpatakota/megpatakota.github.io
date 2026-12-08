(() => {
    const studio=document.querySelector('.studio');
    if(!studio)return;
    function tabs(selector,onChange=()=>{}){
        const group=studio.querySelector(selector);if(!group)return;const buttons=[...group.querySelectorAll('[role=tab]')];
        let current=buttons.findIndex(b=>b.getAttribute('aria-selected')==='true');
        function select(i,focus=false){
            current=Math.max(0,Math.min(buttons.length-1,i));
            buttons.forEach((b,n)=>{const active=n===current;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!active;});
            if(focus)buttons[current].focus();onChange(current,buttons.length);
        }
        buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));if(selector==='.journey-tabs')b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(i);});b.addEventListener('keydown',e=>{let next=i;if(['ArrowRight','ArrowDown'].includes(e.key))next=(i+1)%buttons.length;else if(['ArrowLeft','ArrowUp'].includes(e.key))next=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();select(next,true);});});
        select(current);return {step:delta=>select(current+delta)};
    }
    const prev=studio.querySelector('#journey-prev'),next=studio.querySelector('#journey-next');
    const journey=tabs('.journey-tabs',(i,total)=>{prev.disabled=i===0;next.disabled=i===total-1;});
    prev?.addEventListener('click',()=>journey?.step(-1));next?.addEventListener('click',()=>journey?.step(1));tabs('.work-tabs');
    if(studio.querySelector('.platform-story')) {
    const platform=studio.querySelector('.platform-story');
    const platformMotion=matchMedia('(prefers-reduced-motion: reduce)');
    const platformCopy=[['Start with the build.','Register the application, its source and where it belongs.'],['The foundations are shared.','Connect sign-in, governed model access, hosting and release controls.'],['Ready for people to use.','Teams discover applications in one place. Builders keep their own release cycles.']];
    let platformPhase=0,platformVisible=false;
    function showPlatform(phase){platform.dataset.phase=phase;platform.querySelectorAll('.platform-stages li').forEach((el,i)=>el.classList.toggle('active',i===phase));platform.querySelector('h4').textContent=platformCopy[phase][0];platform.querySelector('.platform-caption p').textContent=platformCopy[phase][1];}
    new IntersectionObserver(entries=>{platformVisible=entries[0].isIntersecting;},{threshold:.2}).observe(platform);
    showPlatform(platformMotion.matches?2:0);
    platformMotion.addEventListener('change',()=>{platformPhase=platformMotion.matches?2:0;showPlatform(platformPhase);});
    setInterval(()=>{if(document.hidden||!platformVisible||platformMotion.matches)return;platformPhase=(platformPhase+1)%3;showPlatform(platformPhase);},2800);
    }
    const quotes=studio.querySelector('.testimonial-grid');
    if(quotes){const viewport=document.createElement('div');viewport.className='testimonial-window';quotes.before(viewport);viewport.append(quotes);[...quotes.children].forEach(item=>{const clone=item.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');quotes.append(clone);});}
    const process={listen:'Start with the people doing the work. Find the problem worth solving.',build:'Make the idea concrete: an application, a data pipeline or a shared platform.',ship:'Connect identity, infrastructure and release controls. Get the tool into use.',learn:'Watch what happens in practice. Bring feedback and error traces into the next iteration.'};
    studio.querySelectorAll('[data-process]').forEach(button=>button.addEventListener('click',()=>{studio.querySelectorAll('[data-process]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));studio.querySelector('#process-note').textContent=process[button.dataset.process];}));
    const evidence={question:'Start with a research question. Search for relevant archival material.',letter:'Search fossil fuel, chemical, drug and food industry archives for relevant passages.',record:'Explore connections between people, organisations and documents through the knowledge graph.',note:'Follow citations to the original document pages and inspect the evidence in the viewer.'};
    studio.querySelectorAll('[data-source]').forEach(button=>button.addEventListener('click',()=>{
        studio.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        studio.querySelector('#research-status').textContent=evidence[button.dataset.source];
        studio.querySelector('.evidence-map').dataset.stage='3';
    }));
    studio.querySelectorAll('[data-topic]').forEach(button=>button.addEventListener('click',()=>{studio.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));studio.querySelector('.studio-cta').href='mailto:megpatakota@icloud.com?subject='+encodeURIComponent(button.dataset.topic)+'&body='+encodeURIComponent('Hi Meg,\n\nI’d like to talk about '+button.dataset.topic.toLowerCase()+'.\n\nThe context:\n\nWhat I’m trying to solve:\n');}));
})();
