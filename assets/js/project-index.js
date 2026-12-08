(() => {
  const root = document.querySelector('.work-timeline');
  if (!root) return;
  const browser = root.querySelector('.work-browser');
  const list = root.querySelector('#work-timeline-list');
  const toggle = root.querySelector('.timeline-toggle');
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const mobile = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let phase = 0;
  let visible = false;
  let lastSelection = Date.now();
  function expanded(open) {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Collapse work timeline' : 'Expand work timeline');
    browser.classList.toggle('is-collapsed', !open);
  }
  expanded(true);
  mobile.addEventListener('change', () => expanded(true));
  toggle.addEventListener('click', () => expanded(list.hidden));
  list.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();event.stopPropagation();expanded(false);toggle.focus({preventScroll:true});
    }
  });
  function select(i, {focus = false, updateHash = false, closeMobile = false} = {}) {
    current = i;
    const group=tabs[i].closest('[data-category-group]').dataset.categoryGroup;
    root.querySelectorAll('[data-category-group]').forEach(el=>el.hidden=el.dataset.categoryGroup!==group);
    root.querySelectorAll('[data-category]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.category===group)));
    phase = reduced.matches ? 2 : 0;
    lastSelection = Date.now();
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));tab.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    if (focus) tabs[i].focus({preventScroll:true});
    if (updateHash) history.replaceState(null, '', '#' + panels[i].id);
    if (false) {
      expanded(false);
      panels[i].focus({preventScroll:true});
    }
    render();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, {updateHash:true, closeMobile:true}));
    tab.addEventListener('keydown', event => {
      let next;
      if (['ArrowDown','ArrowRight'].includes(event.key)) next = (i+1)%tabs.length;
      if (['ArrowUp','ArrowLeft'].includes(event.key)) next = (i+tabs.length-1)%tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length-1;
      if (next === undefined) return;
      event.preventDefault();select(next, {focus:true,updateHash:true});
      tabs[next].scrollIntoView({block:'nearest',inline:'nearest'});
    });
  });
  function fromHash() {
    const i = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (i >= 0) select(i);
  }
  root.querySelectorAll('[data-open-project]').forEach(button => button.addEventListener('click', () => {
    const i = panels.findIndex(panel => panel.id === button.dataset.openProject);
    if (i >= 0) {select(i,{updateHash:true});panels[i].focus({preventScroll:true});}
  }));
  root.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{
    const first=root.querySelector('[data-category-group="'+button.dataset.category+'"] [role=tab]');
    select(tabs.indexOf(first),{updateHash:true});
  }));
  const captions = {
    'platform-board':['Register an application','Connect shared services','Check the release'],
    'archive-board':['Search the archive','Follow the relevant passages','Keep citations with the answer'],
    'request-board':['Understand the workflow','Shape the specification','Confirm it before review'],
    'document-board':['Read the source','Extract the fields','Ready for review']
  };
  function render() {
    const visual = panels[current].querySelector('.portfolio-visual');
    if (!visual) return;
    visual.dataset.flow = String(phase);
    Object.entries(captions).forEach(([className, messages]) => {
      if (!visual.classList.contains(className)) return;
      const caption = visual.querySelector('.visual-caption, .release-lane p');
      if (caption) caption.textContent = messages[phase];
    });
    if (visual.classList.contains('prototype-board')) visual.querySelector('.question-bubble').textContent = phase === 1 ? 'Where is our organisational knowledge?' : 'Where can I find compute resources?';
  }
  new IntersectionObserver(entries => {visible = entries[0].isIntersecting;}, {threshold:.15}).observe(browser);
  setInterval(() => {if (!visible || document.hidden || reduced.matches) return;phase=(phase+1)%3;render();},2800);
  setInterval(() => {
    if (!visible || document.hidden || reduced.matches || browser.matches(':hover') || browser.contains(document.activeElement) || Date.now() - lastSelection < 8000) return;
    select((current + 1) % tabs.length);
    if (!list.hidden) {
      const rect=tabs[current].getBoundingClientRect(), view=list.getBoundingClientRect();
      if(rect.right>view.right||rect.left<view.left) list.scrollBy({left:rect.left-view.left-20,behavior:'smooth'});
    }
  }, 1000);
  reduced.addEventListener('change', () => {phase=reduced.matches?2:0;render();});
  window.addEventListener('hashchange', fromHash);
  select(0);fromHash();
})();
