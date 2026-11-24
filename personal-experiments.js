/* User-provided experiment videos, one per reveal, with no visible slide text. */
(() => {
'use strict';
const clips=[1,2,3].map(n=>({video:`assets/experiments/driving-${n}.mp4`,poster:`assets/experiments/driving-${n}.jpg`}));
function render(){return `<div class="experiment-only-stage"><video class="experiment-only-video" muted loop playsinline preload="none" poster="${clips[0].poster}" aria-label="Personal driving experiment 1 of 3"></video><span class="experiment-only-status" aria-live="polite"></span></div>`;}
function sync(el){const v=el.querySelector('.experiment-only-video');if(!v)return;const active=el.classList.contains('active')&&!document.hidden&&!document.body.classList.contains('editing');if(!active){v.pause();return;}const n=Number(el.dataset.experimentStep||0),clip=clips[n];if(v.getAttribute('src')!==clip.video){v.pause();v.poster=clip.poster;v.src=clip.video;v.load();}v.muted=true;v.play().catch(()=>{});}
function update(el,n){el.classList.add('experiment-video-slide');el.dataset.experimentStep=String(n);el.querySelector('video').setAttribute('aria-label',`Personal driving experiment ${n+1} of 3`);el.querySelector('.experiment-only-status').textContent=`Experiment ${n+1} of 3`;sync(el);}
window.VLA_SCENES['nv-personal-experiments']={render,maxStep:2,update};
window.addEventListener('hashchange',()=>setTimeout(()=>document.querySelectorAll('.experiment-video-slide').forEach(sync),0));document.addEventListener('visibilitychange',()=>document.querySelectorAll('.experiment-video-slide').forEach(sync));
})();
