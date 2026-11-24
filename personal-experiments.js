/* Three original experiment videos in the standard slide body. */
(() => {
'use strict';
const clips=[1,2,3].map(n=>({video:`assets/experiments/driving-${n}.mp4`,poster:`assets/experiments/driving-${n}.jpg`}));
function render(){return `<div class="experiment-only-stage" data-demo-interactive>${clips.map((clip,i)=>`<video class="experiment-only-video" data-experiment-src="${clip.video}" muted loop playsinline preload="none" poster="${clip.poster}" aria-label="Personal driving experiment ${i+1} of 3"></video>`).join('')}</div>`;}
function sync(el){const active=el.classList.contains('active')&&!document.hidden&&!document.body.classList.contains('editing');el.querySelectorAll('[data-experiment-src]').forEach(v=>{if(!active){v.pause();return;}if(!v.getAttribute('src')){v.src=v.dataset.experimentSrc;v.load();}v.muted=true;v.play().catch(()=>{});});}
function update(el){el.classList.add('experiment-video-slide');sync(el);}
window.VLA_SCENES['nv-personal-experiments']={render,maxStep:0,update};
window.addEventListener('hashchange',()=>setTimeout(()=>document.querySelectorAll('.experiment-video-slide').forEach(sync),0));document.addEventListener('visibilitychange',()=>document.querySelectorAll('.experiment-video-slide').forEach(sync));
})();
