/* RaPhy-AD qualitative results (page 27): the eight videos from the project page
   (https://raphy-ad.github.io/), in the same layout: selected-scene info, cinema player, scene picker.
   Each click / arrow step selects the next scene. */
(() => {
 'use strict';
 const root='assets/raphy-videos/';
 const V=[
  ['Night · Parked cars on a narrow street','Nighttime driving along a narrow residential street lined with parked cars. The video shows radar observations, physical reasoning, and the predicted trajectory together.'],
  ['Snow · Intersection','Approaching an intersection on a snow-covered road. Explore the surrounding scene, radar measurements, and the model’s physical rationale as the vehicle approaches the junction.'],
  ['Night · High-speed driving','Higher-speed driving at night with limited visibility. Follow the radar observations and the predicted path alongside the model’s physical reasoning.'],
  ['Snow · Vehicle merging in','A vehicle enters the driving scene on a snowy road. Observe how the interaction appears in the radar measurements, physical rationale, and trajectory prediction.'],
  ['Jaywalking pedestrian','A pedestrian crosses outside a designated crossing. Follow the pedestrian interaction alongside radar observations and the model’s driving rationale.'],
  ['Rain · Entering an intersection','Entering an intersection in rainy conditions. The video brings the camera view, radar measurements, and physical reasoning together as the vehicle approaches the junction.'],
  ['Snowfall · Avoiding stopped vehicles','Driving past stopped vehicles during snowfall. Watch the nearby vehicles and the predicted path alongside radar observations and the model’s physical rationale.'],
  ['Detecting a stopped vehicle','Identifying a stopped vehicle ahead. Inspect the object’s reported range and relative motion alongside the physical rationale and predicted trajectory.']
 ];
 const pad=n=>String(n).padStart(2,'0');
 function render(s,edit){
  return `<div class="alignment-heading qv-heading">${edit('title',s.title,'h1','alignment-title')}<span class="qv-count">08 QUALITATIVE VIDEOS</span></div>
  <div class="qv-wrap" data-demo-interactive>
   <div class="qv-info" aria-live="polite"><span data-qv-number>SCENE 01 / 08</span><h3 data-qv-title>${V[0][0]}</h3><p data-qv-desc>${V[0][1]}</p></div>
   <div class="qv-cinema"><video data-qv-player muted loop playsinline preload="metadata" poster="${root}scene-01.jpg" src="${root}scene-01.mp4" aria-label="RaPhy-AD qualitative video 1 of 8"></video>
    <div class="qv-bar"><div><span class="qv-dot"></span><span data-qv-now>${V[0][0]}</span><span class="qv-frac" data-qv-frac>01 / 08</span></div><button type="button" data-qv-full>Full screen ⛶</button></div></div>
   <div class="qv-picker" role="group" aria-label="Choose a qualitative video">${V.map(([t],i)=>`<button type="button" class="qv-choice${i?'':' active'}" data-qv="${i}" aria-pressed="${!i}"><span class="qv-thumb"><img src="${root}scene-${pad(i+1)}.jpg" alt="" loading="lazy"><span class="qv-play" aria-hidden="true">▶</span><span class="qv-index">${pad(i+1)}</span></span><span class="qv-label">${t}</span></button>`).join('')}</div>
  </div>`;
 }
 function select(el,i,editing){
  const n=pad(i+1),p=el.querySelector('[data-qv-player]');if(!p)return;
  if(p.dataset.idx!==String(i)){p.pause();p.poster=`${root}scene-${n}.jpg`;p.src=`${root}scene-${n}.mp4`;p.dataset.idx=String(i);p.setAttribute('aria-label',`RaPhy-AD qualitative video ${i+1} of 8: ${V[i][0]}`);p.load();}
  el.querySelector('[data-qv-number]').textContent=`SCENE ${n} / 08`;el.querySelector('[data-qv-title]').textContent=V[i][0];el.querySelector('[data-qv-desc]').textContent=V[i][1];
  el.querySelector('[data-qv-now]').textContent=V[i][0];el.querySelector('[data-qv-frac]').textContent=`${n} / 08`;
  el.querySelectorAll('[data-qv]').forEach(b=>{const on=Number(b.dataset.qv)===i;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  if(!editing&&el.classList.contains('active')){const r=p.play();if(r)r.catch(()=>{});}
 }
 function update(el,step,editing){el.classList.add('qv-slide');select(el,Math.max(0,Math.min(7,step)),editing);}
 document.addEventListener('click',e=>{const b=e.target.closest('.qv-slide [data-qv]');if(b){const el=b.closest('.slide');el.dispatchEvent(new CustomEvent('postdoc:scene-step',{bubbles:true,detail:{step:Number(b.dataset.qv)}}));return;}
  const f=e.target.closest('.qv-slide [data-qv-full]');if(f){const v=f.closest('.qv-cinema').querySelector('video');(v.requestFullscreen||v.webkitRequestFullscreen||(()=>{})).call(v);}});
 // Pause the video when the slide is left.
 window.addEventListener('hashchange',()=>document.querySelectorAll('.qv-slide:not(.active) [data-qv-player]').forEach(v=>v.pause()));
 window.RAPHY_SCENES.qualitative={render,maxStep:7,update};
})();
