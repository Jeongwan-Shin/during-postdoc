/* mmLIP qualitative page: Fig. 3 from the project page (https://mmlip-project.github.io/).
   Token-wise spatial similarity maps show which radar regions each text token attends to. */
(() => {
 'use strict';
 function render(s,edit){
  return `<div class="vla-heading">${edit('title',s.title,'h1','alignment-title')}${s.subtitle?edit('subtitle',s.subtitle,'p','alignment-subtitle'):''}</div>
   <figure class="ma-figure"><img src="assets/mmlip-project/fig03.png" alt="Point cloud colored by Doppler, the left/right and upper/lower layout of the spatial similarity map, and token-wise similarity maps for vision-based, projector-based and mmLIP encoders on three captions"><figcaption>Each map shows radar–token similarity split by body side (Left / Right) and height (z axis). <b class="ma-ok">Green</b>: correct body part · <b class="ma-bad">Red</b>: misplaced attention</figcaption></figure>
   <div class="alignment-tools vla-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 function update(el,step,editing){el.classList.add('vla-slide','ma-slide');const st=el.querySelector('.scene-state');if(st)st.textContent='1 / 1 · Token attention maps';const n=el.querySelector('[data-scene-next]');if(n){n.disabled=editing;n.textContent='Next slide';}}
 window.VLA_SCENES['mmlip-attention']={render,maxStep:0,update};
})();
