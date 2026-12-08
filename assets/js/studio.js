(() => {
    const studio = document.querySelector('.studio');
    if (!studio) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pause = studio.querySelector('.motion-switch');
    function setPaused(paused) {
        studio.classList.toggle('paused', paused);
        pause.setAttribute('aria-pressed', String(paused));
        pause.textContent = paused ? 'Resume motion' : 'Pause motion';
    }
    setPaused(motion.matches);
    motion.addEventListener('change', () => setPaused(motion.matches));
    pause.addEventListener('click', () => setPaused(!studio.classList.contains('paused')));

    const apps = {
        documents: ['Document Intelligence', 'Configure the fields, process documents and export reviewable results.', ['Upload', 'Extract', 'Review']],
        requirements: ['Requirements Agent', 'Turn a business problem into a specification and an explicit review request.', ['Discuss', 'Assess', 'Confirm']],
        contracts: ['Contract Reviewer', 'Support review of contractual permissions and restrictions around AI use.', ['Document', 'Assess', 'Review']],
        hosting: ['App hosting', 'Bring an application through registration, validation and a controlled release.', ['Register', 'Validate', 'Release']]
    };
    studio.querySelectorAll('[data-app]').forEach(button => {
        button.addEventListener('click', () => {
            studio.querySelectorAll('[data-app]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            const [title, copy, steps] = apps[button.dataset.app];
            studio.querySelector('.preview-label').textContent = title;
            studio.querySelector('.preview-copy').textContent = copy;
            studio.querySelectorAll('.mini-pipeline span').forEach((item, index) => item.textContent = steps[index]);
        });
    });

    const delay = ms => new Promise(resolve => setTimeout(resolve, motion.matches || studio.classList.contains('paused') ? 0 : ms));
    const research = studio.querySelector('#research-run');
    research.addEventListener('click', async () => {
        research.disabled = true;
        const steps = [...studio.querySelectorAll('.research-steps span')];
        const messages = ['Searching relevant archive documents…', 'Following connections between entities and sources…', 'Evidence linked to its sources. Ready for a researcher to review.'];
        steps.forEach(step => step.classList.remove('active'));
        for (let i = 0; i < steps.length; i++) {
            steps[i].classList.add('active');
            studio.querySelector('#research-status').textContent = messages[i];
            await delay(850);
        }
        research.disabled = false;
        research.firstChild.textContent = 'Follow another trail ';
    });

    const extract = studio.querySelector('#extract-run');
    extract.addEventListener('click', async () => {
        extract.disabled = true;
        const fields = [...studio.querySelectorAll('[data-value]')];
        fields.forEach(field => { field.textContent = '—'; field.classList.remove('filled'); });
        for (const field of fields) {
            await delay(450);
            field.textContent = field.dataset.value;
            field.classList.add('filled');
        }
        studio.querySelector('#extract-status').textContent = 'Three sample fields extracted. Ready for review.';
        extract.disabled = false;
        extract.firstChild.textContent = 'Run the sample again ';
    });

    const intake = studio.querySelector('#intake-run');
    intake.addEventListener('click', () => {
        const expanded = intake.getAttribute('aria-expanded') !== 'true';
        intake.setAttribute('aria-expanded', String(expanded));
        studio.querySelector('.intake').classList.toggle('shaped', expanded);
        studio.querySelector('.intake-result').hidden = !expanded;
        intake.firstChild.textContent = expanded ? 'Reset the request ' : 'Shape the request ';
    });

})();
