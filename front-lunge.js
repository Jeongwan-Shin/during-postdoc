/* Source: mmlip-project demo.js and mmfi/05_Front_Lunge.json.
   Replays recorded input and precomputed predictions; no inference is run in-browser. */
(() => {
  const D=window.FRONT_LUNGE_DATA,{txt,layer,block,escape}=window.MOTION_SVG;
  const states=new WeakMap();
  const outputAt=index=>D.model_outputs.filter(o=>o.show_from_frame<=D.frames[index].frame).at(-1);
  const stages=['Front Lunge radar input','Radar encoder','Radar CLS representation','CLIP text representation','Radar–text cosine similarity','Top-5 retrieval results'];
  function flow(id){
    const arrow=(d,step,both=false)=>layer(step,`<path class="lunge-flow-line" d="${d}" marker-end="url(#${id}-arrow)" ${both?`marker-start="url(#${id}-arrow)"`:''}/>`);
    const cls=(x,color,name,step)=>layer(step,`<rect x="${x}" y="60" width="65" height="55" rx="6" fill="${color}" stroke="#70899d"/>${txt(x+32.5,94,'CLS',20,'text-anchor="middle"')}${txt(x+32.5,139,name,15,'text-anchor="middle" class="motion-muted"')}`,name+' CLS token');
    return `<svg class="motion-panel lunge-flow" viewBox="0 0 1000 160" role="group" aria-label="Radar input to mmLIP to radar CLS, compared with text CLS from the CLIP Text Encoder" xmlns="http://www.w3.org/2000/svg"><defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#7b91a3"/></marker></defs>
      ${arrow('M0 87H24',1)}${block(30,60,145,55,'mmLIP','#f5c4bf',false,1)}${arrow('M178 87H228',2)}${cls(235,'#d4e4f3','Radar',2)}
      ${arrow('M307 87H425',4,true)}${layer(4,txt(366,58,'Cosine similarity',14,'text-anchor="middle" class="motion-muted"')+txt(366,117,'0.2864',19,'text-anchor="middle" class="demo-cosine"'))}
      ${cls(432,'#fff2c4','Text',3)}${arrow('M550 87H504',3)}${block(555,60,165,55,'CLIP Text|Encoder','#fff5d6',false,3)}${arrow('M775 87H726',3)}
      ${layer(3,`<rect x="780" y="25" width="215" height="24" rx="5" fill="#e8f3e8"/>${txt(887,42,'Same action as input GT',14,'text-anchor="middle" fill="#347550"')}<rect x="780" y="55" width="215" height="92" rx="5" fill="#fbfdf9" stroke="#c8d9c6"/>${['A Front lunge is being','done by stepping out','with the left leg.'].map((t,i)=>txt(887,80+i*22,t,16,'text-anchor="middle"')).join('')}`,'Highest-ranked description with the same action as input ground truth')}
    </svg>`;
  }
  function rows(o){return o.retrieval_top5.map((v,i)=>`<div class="lunge-result ${v.gt_match?'gt-match':''}"><span class="lunge-rank">${i+1}</span><span class="lunge-description">${escape(v.text)}</span><span class="lunge-score">${v.score.toFixed(4)}</span><span class="lunge-match">${v.gt_match?'Same action':'Other action'}</span><div class="lunge-score-track"><span style="width:${Math.max(0,v.score)*100}%"></span></div></div>`).join('');}
  function render(s,editable){
    const o=outputAt(59),id='lunge-'+s.id.replace(/[^a-z0-9-]/gi,'');
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="lunge-layout"><figure class="lunge-input" data-demo-interactive><div class="lunge-visual"><img class="lunge-capture" src="assets/front-lunge-capture.png" alt="User-captured Front Lunge input at 5.9 seconds: Doppler radar points and ground-truth skeleton, left leg active"><canvas class="lunge-canvas" aria-label="Recorded mmFI Front Lunge radar and ground-truth skeleton replay" hidden></canvas></div><figcaption>Front Lunge · Left leg</figcaption><div class="lunge-replay"><button class="scene-button" data-radar-play>Replay radar</button></div><input class="lunge-timeline" type="range" min="0" max="99" value="59" aria-label="Radar replay frame"><span class="lunge-frame-label">5.9 s · Frame 60 / 100</span></figure><div class="lunge-output">${flow(id)}<section class="lunge-results scene-reveal" data-demo-reveal="5"><div class="lunge-results-heading"><h2>Radar–Text Cosine Similarity · Top 5</h2><span class="lunge-match-count">5 / 5 same action</span></div><div class="lunge-result-rows">${rows(o)}</div><p class="lunge-result-note">Stored demo predictions · Cosine scores, not probabilities.</p></section></div></div><p class="lunge-provenance">mmFI · S04/9 · Train example · <span class="lunge-prediction-time">Displayed at 5.9 s; latest prediction at 5.5 s (source frame 221).</span></p><div class="alignment-takeaway scene-reveal" data-demo-reveal="5">${editable('body',s.body,'p')}</div><div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><a class="scene-button lunge-source" href="${escape(s.sourceUrl)}" target="_blank" rel="noopener noreferrer">Demo source</a></div>`;
  }
  function init(el){
    const state={root:el.querySelector('.lunge-input'),data:D,index:59,az:D.render.view.azim,el:D.render.view.elev,playing:false,last:0,capture:false,output:null};states.set(el,state);
    const canvas=el.querySelector('.lunge-canvas'),image=el.querySelector('.lunge-capture');
    function refresh(){
      const o=outputAt(state.index);if(state.output!==o){state.output=o;el.querySelector('.lunge-result-rows').innerHTML=rows(o);el.querySelector('.demo-cosine').textContent=o.retrieval_top5[0].score.toFixed(4);el.querySelector('.lunge-match-count').textContent=`${o.retrieval_top5.filter(r=>r.gt_match).length} / 5 same action`;}
      const time=(state.index/10).toFixed(1),pred=((o.input_frame-D.frames[0].frame)/10).toFixed(1);el.querySelector('.lunge-frame-label').textContent=`${time} s · Frame ${state.index+1} / 100`;el.querySelector('.lunge-timeline').value=state.index;el.querySelector('.lunge-prediction-time').textContent=`Displayed at ${time} s; latest prediction at ${pred} s (source frame ${o.input_frame}).`;
      image.hidden=!state.capture;canvas.hidden=state.capture;el.querySelector('[data-radar-play]').textContent=state.playing?'Pause radar':'Replay radar';if(!state.capture)draw(el,state);
    }
    function tick(t){if(!el.isConnected||!el.classList.contains('active')||document.hidden){state.playing=false;state.last=0;el.querySelector('[data-radar-play]').textContent='Replay radar';return;}if(!state.playing)return;if(!state.last)state.last=t;const n=Math.floor((t-state.last)/100);if(n){state.index=(state.index+n)%100;state.last+=n*100;refresh();}requestAnimationFrame(tick);}
    el.querySelector('[data-radar-play]').onclick=e=>{e.stopPropagation();state.capture=false;state.playing=!state.playing;state.last=0;refresh();if(state.playing)requestAnimationFrame(tick);};
    state.start=()=>{if(state.playing||!el.isConnected||!el.classList.contains('active')||document.body.classList.contains('editing'))return;state.capture=false;state.playing=true;state.last=0;refresh();requestAnimationFrame(tick);};
    el.querySelector('.lunge-timeline').oninput=e=>{state.playing=false;state.capture=false;state.index=Number(e.target.value);refresh();};el.querySelector('.lunge-timeline').onchange=()=>setTimeout(state.start,800);
    let drag;canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,az:state.az,el:state.el};canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(drag){state.az=drag.az+(e.clientX-drag.x)*.5;state.el=Math.max(-70,Math.min(70,drag.el+(e.clientY-drag.y)*.4));draw(el,state);}};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
    refresh();return state;
  }
  function draw(host,state){
 const canvas=host.querySelector('.lunge-canvas'),ctx=canvas.getContext('2d');
 if(!state.data)return;
 const {width:w,height:h}=canvas.getBoundingClientRect();if(!w||!h)return;
 const dpr=window.devicePixelRatio||1;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
 const d=state.data, frame=d.frames[state.index],center=d.render.axes.center,half=d.render.axes.half;
 const az=state.az*Math.PI/180,el=state.el*Math.PI/180,scale=Math.min(w*.31,h*.32)/half;
 function project(p){const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];const depth=Math.cos(az)*x+Math.sin(az)*y;return [w*.46+scale*(-Math.sin(az)*x+Math.cos(az)*y),h*.51-scale*(Math.cos(el)*z-Math.sin(el)*depth),Math.cos(el)*depth+Math.sin(el)*z];}
 function line(a,b,color,width=1){a=project(a);b=project(b);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function label(p,text,dx=0,dy=0){const q=project(p);ctx.fillStyle='#687586';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(text,q[0]+dx,q[1]+dy);}
 const lo=center.map(v=>v-half),hi=center.map(v=>v+half);
 // Floor and rear grids retain the dataset's world-coordinate axes in meters.
 for(let i=0;i<=4;i++){const t=i/4,x=lo[0]+2*half*t,y=lo[1]+2*half*t,z=lo[2]+2*half*t;
 line([x,lo[1],lo[2]],[x,hi[1],lo[2]],'#d8dde5');line([lo[0],y,lo[2]],[hi[0],y,lo[2]],'#d8dde5');
 line([x,hi[1],lo[2]],[x,hi[1],hi[2]],'#e1e5eb');line([lo[0],hi[1],z],[hi[0],hi[1],z],'#e1e5eb');
 label([x,lo[1],lo[2]],x.toFixed(1),0,17);label([hi[0],y,lo[2]],y.toFixed(1),14,8);label([hi[0],hi[1],z],z.toFixed(1),15,0);
 }
 line(lo,[hi[0],lo[1],lo[2]],'#8995a6');line([hi[0],lo[1],lo[2]],[hi[0],hi[1],lo[2]],'#8995a6');line([hi[0],hi[1],lo[2]],hi,'#8995a6');
 label([center[0],lo[1],lo[2]],'x (m)',0,35);label([hi[0],center[1],lo[2]],'y (m)',32,20);label([hi[0],hi[1],center[2]],'z (m)',34,-12);
 const primitives=[];
 for(const p of frame.points){const pos=project(p),dop=d.render.doppler;const t=Math.min(1,Math.pow(Math.abs(p[3])/dop.vmax,dop.gamma));const fade=Math.round(255*(1-t));primitives.push({depth:pos[2],paint(){ctx.beginPath();ctx.arc(pos[0],pos[1],2.5,0,Math.PI*2);ctx.fillStyle=p[3]<0?`rgb(${fade},${fade},255)`:`rgb(255,${fade},${fade})`;ctx.fill();ctx.strokeStyle='#8994a644';ctx.lineWidth=.5;ctx.stroke();}});}
 d.render.bones.forEach(([a,b],i)=>{if(!frame.joints[a]||!frame.joints[b])return;primitives.push({depth:(project(frame.joints[a])[2]+project(frame.joints[b])[2])/2,paint(){line(frame.joints[a],frame.joints[b],d.render.colors[d.render.bone_side[i]],3);}});});
 for(const p of frame.joints){const pos=project(p);primitives.push({depth:pos[2]+.001,paint(){ctx.beginPath();ctx.arc(pos[0],pos[1],2.7,0,Math.PI*2);ctx.fillStyle='#17212e';ctx.fill();}});}
 primitives.sort((a,b)=>a.depth-b.depth).forEach(p=>p.paint());
 const bx=w-44,by=h*.32,bh=h*.33,gradient=ctx.createLinearGradient(0,by,0,by+bh);gradient.addColorStop(0,'#ff0000');gradient.addColorStop(.5,'#ffffff');gradient.addColorStop(1,'#0000ff');ctx.fillStyle=gradient;ctx.fillRect(bx,by,10,bh);ctx.strokeStyle='#9aa4b3';ctx.lineWidth=.7;ctx.strokeRect(bx,by,10,bh);ctx.fillStyle='#526071';ctx.font='9px system-ui';ctx.textAlign='right';ctx.fillText(`+${d.render.doppler.vmax.toFixed(2)}`,bx-4,by+4);ctx.fillText('0',bx-4,by+bh/2+3);ctx.fillText(`−${d.render.doppler.vmax.toFixed(2)}`,bx-4,by+bh);ctx.save();ctx.translate(w-13,by+bh/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText('Doppler',0,0);ctx.restore();
}
  function update(el,step,editing){
    const n=editing?5:step;el.dataset.build=String(n);el.classList.toggle('lunge-intro',!editing&&step===0);let state=states.get(el);if(!state||state.root!==el.querySelector('.lunge-input')){if(state)state.playing=false;state=init(el);}if(editing)state.playing=false;if(!state.capture)draw(el,state);
    el.querySelectorAll('[data-reveal],[data-demo-reveal]').forEach(g=>{const show=Number(g.dataset.reveal??g.dataset.demoReveal)<=n;g.classList.toggle('revealed',show);g.setAttribute('aria-hidden',String(!show));});
    el.querySelector('.scene-state').innerHTML=`<span>${step+1} / 6</span><span class="build-description"> · ${stages[step]}</span>`;const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=step===5?'Next slide':'Reveal next';
    if(editing)state.playing=false;else setTimeout(state.start,60);
  }
  const resume=()=>setTimeout(()=>{const el=document.querySelector('.slide.active');const st=el&&states.get(el);if(st&&st.start)st.start();},120);
  window.addEventListener('hashchange',resume);document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  window.LUNGE_DRAW=draw;
  window.LUNGE_SCENE={render,update,maxStep:5};
})();
