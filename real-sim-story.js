/* Click-through Real → Sim → Real narrative. Sources are illustrative examples. */
(() => {
'use strict';
const A='assets/real-sim-story/';
const photos=[['Human demonstrations','Motion capture and human demonstrations'],['Teleoperation at scale','People teleoperating robots in a data-collection facility'],['Robot data collection','Operators collecting manipulation demonstrations'],['Controlled road tests','An instrumented car approaching a pedestrian test dummy'],['On-road driving','Real-world autonomous-driving sensor collection at night']];
const groups=[{label:'Robotics',photos:[0,1,2]},{label:'Autonomous driving',photos:[3,4]}];
const steps=[
 ['Robotics data collection','Robotics data is collected through demonstrations and teleoperation.'],
 ['Autonomous-driving data collection','Road tests and on-road recordings provide data—but rare, dangerous events remain hard to capture.'],
 ['Move into simulation','Recreate environments in simulation for robotics and autonomous driving.'],
 ['Scale the experience','Run repeatable scenarios in parallel to generate more experience.'],
 ['Change the weather','World models can generate rain and other conditions without waiting for them.'],
 ['Change the environment','Create snow-covered environments and seasonal variations.'],
 ['Explore the long tail','Generate rare objects and edge cases, such as an elephant on the road.'],
 ['Bridge the visual gap','Simulation can look different from reality. Bring generated vision closer to real-world appearance.'],
 ['Sim2Real appearance','Use structured scene guidance to generate photorealistic synthetic observations.'],
 ['Learn from the generated data','Expand the training data, train the model, and validate it in the real world.']
];
const pic=(src,alt)=>`<img data-rsc-src="${src}" alt="${alt}" decoding="async">`;
const view=(body,cls)=>`<div class="rsc-view ${cls}">${body}</div>`;
function render(s,e){return `<div class="nv-heading rsc-heading">${e('title',s.title,'h1','alignment-title')}<nav class="rsc-route" aria-label="Data-generation narrative"><span data-rsc-route="0">Real-world collection</span><b>→</b><span data-rsc-route="1">Simulation</span><b>→</b><span data-rsc-route="2">Long-tail scenarios</span><b>→</b><span data-rsc-route="3">Sim2Real</span></nav></div>
<div class="rsc-stage" data-rsc-phase="capture">
 <section class="rsc-real" aria-label="Real-world data collection"><h2>REAL <small class="rsc-category">Robotics</small></h2><div class="rsc-photo-stack">${groups.map((g,i)=>`<div class="rsc-photo rsc-photo-group rsc-photo-group-${g.photos.length}" data-rsc-photo="${i}" role="group" aria-label="${g.label} data collection">${g.photos.map(j=>`<figure>${pic(A+`real-capture-${j+1}.jpg`,photos[j][1])}<figcaption>${photos[j][0]}</figcaption></figure>`).join('')}</div>`).join('')}</div><div class="rsc-thumbnails">${photos.map(([label,alt],i)=>pic(A+`real-capture-${i+1}.jpg`,alt)).join('')}</div><p class="rsc-real-note">People · robots · road tests<br><strong>Time and safety constrain coverage</strong></p></section>
 <svg class="rsc-bridge" viewBox="0 0 100 90" aria-hidden="true"><text x="50" y="16" text-anchor="middle">Real2Sim</text><path d="M4 40H93M78 26L94 40L78 54"/><path class="rsc-pulse" d="M5 40H92"/></svg><svg class="rsc-return" viewBox="0 0 100 90" aria-hidden="true"><text x="50" y="17" text-anchor="middle">Validate</text><path d="M94 42H7M22 29L6 42L22 55"/><text x="50" y="77" text-anchor="middle">in REAL</text></svg>
 <section class="rsc-sim" aria-label="Simulated and generated examples">
 ${view(`<h2>SIM</h2><div class="rsc-sim-pair"><figure>${pic('assets/nvidia/robot-simulation-atlas.gif','Parallel robot training in NVIDIA Isaac Lab')}<figcaption>Robot simulation · Isaac Lab</figcaption></figure><figure>${pic(A+'carla-driving.gif','Autonomous-driving demonstration in CARLA simulation')}<figcaption>Driving simulation · CARLA</figcaption></figure></div><div class="rsc-scale"><span class="rsc-rollout">Rollout</span><span class="rsc-rollout">Rollout</span><span class="rsc-rollout">Rollout</span><span class="rsc-rollout">…</span><strong>More experience · more coverage</strong></div>`,'rsc-simulation')}
 ${view(`<h2>WORLD MODEL <small>Waymo · generated simulation</small></h2><div class="rsc-world-media">${['rain','snow','elephant'].map((name,i)=>`<figure data-rsc-world="${i}">${pic(A+`waymo-${name}.gif`,'Waymo World Model generated '+({rain:'rainy driving conditions',snow:'snow on the Golden Gate Bridge',elephant:'elephant on the road'}[name]))}</figure>`).join('')}</div><div class="rsc-world-tags"><span data-rsc-tag="0">Weather</span><span data-rsc-tag="1">Snow / seasonal variation</span><span data-rsc-tag="2">Rare objects · elephant</span></div>`,'rsc-world')}
 ${view(`<h2>Sim2Real <small>Cosmos Transfer · appearance generation</small></h2><div class="rsc-transfer"><figure>${pic('assets/nvidia/transfer-depth.gif','Structured depth control for Cosmos Transfer')}<figcaption>Scene guidance</figcaption></figure><span class="rsc-transfer-arrow">→</span><figure class="rsc-output"><div class="rsc-output-image">${pic('assets/nvidia/transfer-result.gif','Photorealistic synthetic output generated by Cosmos Transfer')}</div><div class="rsc-gap-label">Visual domain gap</div><figcaption>Photorealistic synthetic data</figcaption></figure></div><div class="rsc-training"><span>Synthetic data</span><b>→</b><span>Model training</span><b>→</b><span>Real-world validation</span></div>`,'rsc-sim2real')}
 </section>
</div>
<p class="rsc-message" aria-live="polite"></p><div class="rsc-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button" data-scene-next>Next image</button></div><div class="rsc-sources"><span>User-supplied photos · illustrative examples, not one end-to-end experiment</span><a data-rsc-source href="https://github.com/rohithr87/CILRS-Autonomous-Driving-CARLA" target="_blank" rel="noopener noreferrer">CARLA demo</a><a data-rsc-source href="https://waymo.com/blog/2026/02/the-waymo-world-model-a-new-frontier-for-autonomous-driving-simulation/" target="_blank" rel="noopener noreferrer">Waymo World Model</a><a data-rsc-source href="https://research.nvidia.com/labs/cosmos-lab/cosmos-transfer2.5/" target="_blank" rel="noopener noreferrer">Cosmos Transfer</a></div>`;}
function loadImages(el){el.querySelectorAll('img[data-rsc-src]').forEach(i=>{if(!i.getAttribute('src'))i.src=i.dataset.rscSrc;});}
function show(el,on){el.classList.toggle('rsc-shown',on);el.setAttribute('aria-hidden',String(!on));if(on)loadImages(el);}
function update(el,n,editing){
 el.classList.add('nvidia-section-slide','real-sim-story-slide');el.dataset.nvScene='nv-overview';
 // Keep the later visual phases intact after combining five photos into two groups.
 const step=editing?12:n===0?0:n===1?4:n+3,stage=el.querySelector('.rsc-stage');
 stage.classList.toggle('rsc-compact',step>=5);stage.classList.toggle('rsc-scaled',step>=6);stage.classList.toggle('rsc-transferred',step>=11);stage.classList.toggle('rsc-trained',step>=12);
 el.querySelector('.rsc-scale').setAttribute('aria-hidden',String(step<6));el.querySelector('.rsc-training').setAttribute('aria-hidden',String(step<12));el.querySelector('.rsc-output-image').setAttribute('aria-hidden',String(step<11));el.querySelector('.rsc-gap-label').setAttribute('aria-hidden',String(step>=11));
 stage.dataset.rscPhase=step<5?'capture':step<7?'simulation':step<10?'world':'transfer';
 el.querySelectorAll('[data-rsc-photo]').forEach((p,i)=>show(p,i===(step===0?0:1)));
 el.querySelector('.rsc-category').textContent=step===0?'Robotics':'Autonomous driving';
 if(step>=5)loadImages(stage.querySelector('.rsc-thumbnails'));
 show(el.querySelector('.rsc-simulation'),step>=5&&step<7);show(el.querySelector('.rsc-world'),step>=7&&step<10);show(el.querySelector('.rsc-sim2real'),step>=10);
 el.querySelectorAll('[data-rsc-world]').forEach((p,i)=>show(p,i===step-7));
 el.querySelectorAll('[data-rsc-tag]').forEach((p,i)=>p.classList.toggle('rsc-current',i===step-7));
 const route=step<5?0:step<7?1:step<10?2:3;
 el.querySelectorAll('[data-rsc-route]').forEach((p,i)=>{p.classList.toggle('rsc-current',i===route);p.classList.toggle('rsc-seen',i<route);});
 el.querySelector('.rsc-message').textContent=steps[editing?steps.length-1:n][1];el.querySelector('.scene-state').textContent=`${n+1} / ${steps.length} · ${steps[n][0]}`;
 const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=n===0?'Autonomous driving':n===1?'Move to simulation':n===steps.length-1?'Next slide':'Reveal next';
 el.querySelectorAll('[data-rsc-source]').forEach((a,i)=>{a.hidden=!(i===0&&step>=5&&step<7||i===1&&step>=7&&step<10||i===2&&step>=10);});
}
window.VLA_SCENES['nv-overview']={render,maxStep:steps.length-1,update};
})();
