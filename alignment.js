/* Progressive state and opacity transitions adapted from ScopeFields.vue / StageMorph.vue,
   orthogonal edge routing adapted from DataFlow.vue in:
   https://github.com/almightychang/pytorch-day-korea-2026
   Scientific structure: mmLIP Figure 1(a,b), https://mmlip-project.github.io/fig01.png.
   Rebuilt as an accessible, dependency-free presentation scene. */
(() => {
  const stages=['Radar and language inputs','Vision encoder pathway','Vision pathway connected to the LLM','Vision-space limitations','LiDAR encoder pathway','Projector pathway connected to the LLM','Comparison complete'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function arrow(x1,y1,x2,y2,step,vertical=false){
    const turnX=(x1+x2)/2;
    const d=vertical?`M ${x1} ${y1} V ${y2}`:(y1===y2?`M ${x1} ${y1} H ${x2}`:`M ${x1} ${y1} H ${turnX} V ${y2} H ${x2}`);
    return `<path class="scene-reveal flow-edge" data-reveal="${step}" d="${d}" marker-end="url(#alignment-arrow)"/>`;
  }
  const node=(name,state,x,y,w,h,step,extra='')=>`<div class="model-node ${state} scene-reveal ${extra}" data-reveal="${step}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><strong>${name}</strong>${state?`<small>${state==='trainable'?'Trainable':'Frozen'}</small>`:''}</div>`;
  function render(s,editable){
    let edges='';
    // Same path construction as the reference DataFlow component: horizontal runs with an optional orthogonal turn.
    [[142,180,253,180,1],[350,180,390,180,1],[545,180,615,180,2],[142,180,192,480,4],[350,480,390,480,5],[545,480,615,480,5],[545,298,690,234,2],[545,598,690,534,5],[800,180,846,180,2],[800,480,846,480,5]].forEach(a=>edges+=arrow(...a));
    edges+='<path class="scene-reveal flow-edge text-edge" data-reveal="2" d="M 142 602 H 178 V 298 H 390" marker-end="url(#alignment-arrow)"/><path class="scene-reveal flow-edge text-edge" data-reveal="5" d="M 142 602 H 390" marker-end="url(#alignment-arrow)"/>';
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div>
      <div class="alignment-viewport"><div class="alignment-canvas" role="group" aria-label="Progressive comparison of vision-based and projector-based radar alignment">
        <svg class="flow-connections" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="alignment-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#46566b"/></marker></defs>${edges}</svg>
        <div class="input-cluster"><div class="radar-crop"><img src="assets/mmlip-figure1.png" alt="Radar point cloud with Doppler values and clutter, from Figure 1"></div><strong>Radar point cloud</strong><small>Range, motion, reflections</small></div>
        <div class="prompt-input"><span>Text prompt</span><p>Describe the action<br>in the point cloud.</p></div>
        <h2 class="pathway-title vision-title scene-reveal" data-reveal="1">Vision-based Alignment</h2>
        ${node('MLP','trainable',25.3,19,9.7,13.5,1)}
        ${node('Vision<br>Encoder','frozen',39,19,15.5,13.5,1)}
        ${node('LLM','frozen',61.5,17,18.5,17,2)}
        ${node('Text Encoder','frozen',39,37,15.5,11,2,'text-model')}
        
        <div class="language-output vision-output scene-reveal" data-reveal="2"><span>Caption / QA</span></div>
        <div class="constraint vision-constraint scene-reveal" data-reveal="3"><strong>Vision space</strong><p>Radar cues at risk: Doppler, intensity, sparse structure</p></div>
        <h2 class="pathway-title projector-title scene-reveal" data-reveal="4">Projector-based Alignment</h2>
        ${node('LiDAR<br>Encoder','frozen',19.2,62,15.8,13.5,4)}
        ${node('Projector','trainable',39,62,15.5,13.5,5)}
        ${node('LLM','frozen',61.5,60,18.5,17,5)}
        ${node('Text Encoder','frozen',39,80,15.5,11,5,'text-model')}
        
        <div class="language-output projector-output scene-reveal" data-reveal="5"><span>Caption / QA</span></div>
        <div class="constraint projector-constraint scene-reveal" data-reveal="6"><strong>Projector space</strong><p>Motion, geometry bias, reflection</p></div>
        <div class="llm-training vision-training scene-reveal" data-reveal="3">LLM-dependent training</div>
        <div class="llm-training projector-training scene-reveal" data-reveal="6">LLM-dependent training</div>
        <div class="lane-separator scene-reveal" data-reveal="4"></div>
      </div>
      <div class="alignment-takeaway scene-reveal" data-reveal="6">${editable('body',s.body,'p')}</div>
      <div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><button class="scene-button original-figure" data-original-figure>Original Figure 1</button></div>`;
  }
  function update(el,step,editing){
    el.dataset.build=String(step);
    el.querySelectorAll('[data-reveal]').forEach(n=>{const visible=editing||Number(n.dataset.reveal)<=step;n.classList.toggle('revealed',visible);n.setAttribute('aria-hidden',String(!visible));});
    const count=el.querySelector('.scene-state');if(count){count.innerHTML=`<span>${step+1} / ${stages.length}</span><span class="build-description"> · ${stages[step]}</span>`;count.setAttribute('aria-label',`${step+1} of ${stages.length}: ${stages[step]}`);}
    const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===stages.length-1?'Next slide':'Reveal next';}
  }
  window.ALIGNMENT_SCENE={render,update,maxStep:stages.length-1};
})();
