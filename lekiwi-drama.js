/* Robotics page 37: "LeKiwi: Our Growth Drama". Step 0 plays the agent run (portrait),
   step 1 replaces it with the reasoning run (landscape). Both are 5x-speed recordings, re-encoded to 720p. */
(() => {
 'use strict';
 const R='assets/lekiwi-drama/';
 const steps=['LeKiwi agent run (5×)','LeKiwi reasoning run (5× recording, played at 3×)'];
 function render(s,edit){
  return `<div class="alignment-heading vla-heading">${edit('title',s.title,'h1','alignment-title')}</div>
   <div class="ld-stage" data-demo-interactive>
    <figure class="ld-clip ld-agent" data-ld="0"><video src="${R}lekiwi-agent.mp4?r=1" muted loop playsinline controls preload="metadata" aria-label="LeKiwi agent run at 5x speed"></video></figure>
    <figure class="ld-clip ld-reason" data-ld="1"><video data-rate="3" src="${R}lekiwi-reasoning.mp4?r=1" muted loop playsinline controls preload="metadata" aria-label="LeKiwi reasoning run at 5x speed"></video></figure>
   </div>
   <div class="alignment-tools vla-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 function update(el,step,editing){
  const last=steps.length-1,n=editing?0:Math.max(0,Math.min(last,step));
  el.classList.add('vla-slide','ld-slide');el.dataset.ld=String(n);
  el.querySelectorAll('[data-ld]').forEach(f=>{const on=Number(f.dataset.ld)===n,v=f.querySelector('video');f.classList.toggle('on',on);if(!v)return;const rate=f.dataset.ld==='1'?3:1;v.defaultPlaybackRate=rate;v.playbackRate=rate;if(on&&!editing&&el.classList.contains('active')){const p=v.play();if(p)p.catch(()=>{});}else v.pause();});
  const st=el.querySelector('.scene-state');if(st)st.textContent=`${step+1} / ${steps.length} · ${steps[n]}`;
  const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';}
 }
 // Keep the 3x rate even after the user seeks or the source reloads.
 document.addEventListener('loadedmetadata',e=>{const v=e.target;if(v.matches&&v.matches('.ld-slide video[data-rate]')){v.defaultPlaybackRate=v.playbackRate=Number(v.dataset.rate);}},true);
 window.addEventListener('hashchange',()=>document.querySelectorAll('.ld-slide:not(.active) video').forEach(v=>v.pause()));
 window.VLA_SCENES['lekiwi-drama']={render,maxStep:steps.length-1,update};
})();
