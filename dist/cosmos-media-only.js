/* Media-only Cosmos slides: no build steps or numbered explanations. */
(() => {
'use strict';
const blank='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const image=(src,alt)=>`<img src="${blank}" data-cosmos-gif="${src}" alt="${alt}" decoding="async">`;
function render(s,e){const transfer=s.sceneKey==='nv-transfer';return `<div class="cm-heading">${e('title',s.title,'h1','alignment-title')}</div><div class="cm-stage ${transfer?'cm-comparison':'cm-excerpt'}" data-demo-interactive>${transfer?`${image('assets/nvidia/transfer-depth.gif','Cosmos Transfer structured depth control animation')}<span class="cm-arrow" aria-hidden="true">→</span>${image('assets/nvidia/transfer-result.gif','Cosmos Transfer generated photorealistic appearance animation')}`:image('assets/nvidia/sim-to-real-69-86.gif','NVIDIA: Bridging the Sim-to-Real Gap for Accelerated Robot Training, requested 1:09–1:26 excerpt')}</div><div class="cm-credit"><span>${transfer?'Visuals: NVIDIA Cosmos Transfer':'NVIDIA · 1:09–1:26 · Looping GIF'}</span><a href="${transfer?'https://research.nvidia.com/labs/cosmos-lab/cosmos-transfer2.5/':'https://www.youtube.com/watch?v=tudMMCq04SA&amp;t=69s'}" target="_blank" rel="noopener noreferrer">${transfer?'Original demo':'Original video'}</a></div>`;}
function sync(el){const active=el.classList.contains('active')&&!document.hidden;el.querySelectorAll('[data-cosmos-gif]').forEach(img=>{const src=active?img.dataset.cosmosGif:blank;if(img.getAttribute('src')!==src)img.setAttribute('src',src);});}
function update(el,n,editing){el.classList.add('nvidia-section-slide','cosmos-media-slide');el.dataset.nvScene=el.querySelector('.cm-comparison')?'nv-transfer':'nv-sim2real-demo';sync(el);}
for(const key of ['nv-transfer','nv-sim2real-demo'])window.VLA_SCENES[key]={render,maxStep:0,update};
window.addEventListener('hashchange',()=>setTimeout(()=>document.querySelectorAll('.cosmos-media-slide').forEach(sync),0));document.addEventListener('visibilitychange',()=>document.querySelectorAll('.cosmos-media-slide').forEach(sync));
})();
