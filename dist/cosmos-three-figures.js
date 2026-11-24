/* Original NVIDIA Cosmos 3 GIFs, in the user's requested Figure 9 -> 7 -> 2 order. */
(() => {
'use strict';
const source='https://developer.nvidia.com/ko-kr/blog/develop-physical-ai-reasoning-world-and-action-models-with-nvidia-cosmos-3/';
const blank='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const frames=[
 {file:'cosmos3-warehouse.gif',name:'Warehouse Operations Scenes',kind:'Dataset examples',figure:9},
 {file:'cosmos3-human.gif',name:'Digital Human Scenes',kind:'Dataset examples',figure:7},
 {file:'cosmos3-safety.gif',name:'Warehouse safety',kind:'Cosmos 3 generated video',figure:2}
];
function render(s,e){return `<div class="cf-heading">${e('title',s.title,'h1','alignment-title')}</div><div class="cf-stage" data-demo-interactive>${frames.map((f,i)=>`<figure class="cf-figure" data-cf-index="${i}" aria-hidden="true"><img src="${blank}" data-cf-src="assets/nvidia/${f.file}" alt="NVIDIA original Figure ${f.figure}: ${f.name}, ${f.kind}" decoding="async"><figcaption><strong>${f.name}</strong><span>${f.kind}</span></figcaption></figure>`).join('')}</div><div class="cf-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button" data-scene-next>Next: Digital Human Scenes</button></div><div class="cf-source"><span>Original NVIDIA GIFs · Figures 9 → 7 → 2</span><a href="${source}" target="_blank" rel="noopener noreferrer">NVIDIA Cosmos 3 technical blog</a></div>`;}
function sync(el){const active=el.classList.contains('active')&&!document.hidden;const step=Number(el.dataset.cfStep||0);el.querySelectorAll('[data-cf-index]').forEach(g=>{const shown=Number(g.dataset.cfIndex)===step;g.classList.toggle('cf-current',shown);g.setAttribute('aria-hidden',String(!shown));const img=g.querySelector('img'),src=active&&shown?img.dataset.cfSrc:blank;if(img.getAttribute('src')!==src)img.setAttribute('src',src);});}
function update(el,n,editing){el.classList.add('nvidia-section-slide','cosmos-three-figures-slide');el.dataset.nvScene='nv-dreams';el.dataset.cfStep=String(n);sync(el);el.querySelector('.scene-state').textContent=frames[n].name;const b=el.querySelector('[data-scene-next]');b.disabled=editing;b.textContent=n===2?'Next slide':`Next: ${frames[n+1].name}`;}
window.VLA_SCENES['nv-dreams']={render,maxStep:2,update};window.addEventListener('hashchange',()=>setTimeout(()=>document.querySelectorAll('.cosmos-three-figures-slide').forEach(sync),0));document.addEventListener('visibilitychange',()=>document.querySelectorAll('.cosmos-three-figures-slide').forEach(sync));
})();
