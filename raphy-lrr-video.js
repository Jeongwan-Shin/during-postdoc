/* RaPhy-AD intro video: front cameras, LiDAR + long-range radar (Doppler) and LiDAR only, side by side. */
(() => {
 'use strict';
 const R='assets/raphy-demo/';
 function render(s,edit){
  return `<div class="vla-heading">${edit('title',s.title,'h1','alignment-title')}${s.subtitle?edit('subtitle',s.subtitle,'p','alignment-subtitle'):''}</div>
   <figure class="lv-figure" data-demo-interactive><video src="${R}lrr-vs-lidar.mp4?r=1" poster="${R}lrr-vs-lidar.png" muted loop playsinline controls preload="metadata" aria-label="Driving scene: front cameras, LiDAR plus long-range radar colored by Doppler, and LiDAR only"></video>
    <figcaption><span><b>Left</b> front wide 120° / tele 30° cameras</span><span><b class="lv-radar">Middle</b> LiDAR + long-range radar, colored by Doppler</span><span><b>Right</b> LiDAR only, colored by height</span></figcaption></figure>
   <div class="alignment-tools vla-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 function update(el,step,editing){
  el.classList.add('vla-slide','lv-slide');const v=el.querySelector('video');
  if(v){if(!editing&&el.classList.contains('active')){const p=v.play();if(p)p.catch(()=>{});}else v.pause();}
  const st=el.querySelector('.scene-state');if(st)st.textContent='1 / 1 · Camera, LiDAR + radar and LiDAR only';
  const n=el.querySelector('[data-scene-next]');if(n){n.disabled=editing;n.textContent='Next slide';}
 }
 window.addEventListener('hashchange',()=>document.querySelectorAll('.lv-slide:not(.active) video').forEach(v=>v.pause()));
 window.VLA_SCENES['raphy-lrr-video']={render,maxStep:0,update};
})();
