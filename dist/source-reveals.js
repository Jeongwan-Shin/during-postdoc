/* Shared click-to-reveal behavior for source-faithful PowerPoint diagrams. */
(() => {
  const layer=(step,html)=>`<g class="source-reveal" data-source-step="${step}">${html}</g>`;
  const tools=()=>`<div class="alignment-tools source-reveal-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
  function update(el,step,editing,steps,slideClass){
    el.classList.add(slideClass);const last=steps.length-1,n=editing?last:Math.max(0,Math.min(last,step));el.dataset.sourceBuild=String(n);
    el.querySelectorAll('[data-source-step]').forEach(node=>{const shown=Number(node.dataset.sourceStep)<=n;node.classList.toggle('revealed',shown);node.setAttribute('aria-hidden',String(!shown));});
    el.querySelector('.scene-state').textContent=`${step+1} / ${steps.length} · ${steps[step]}`;
    const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';
  }
  window.SOURCE_REVEALS={layer,tools,update};
})();
