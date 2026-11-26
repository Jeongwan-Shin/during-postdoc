/* Same captured radar input; instruction selection switches stored Front Lunge responses. */
(() => {
  const D=window.FRONT_LUNGE_DATA,{txt,layer,block,edge,escape}=window.MOTION_SVG;
  const O=D.model_outputs.find(o=>o.input_frame===221);
  const tasks=[
    {instruction:'captionInstruction',output:'captionOutput',name:'Captioning',prompt:'Describe the action being performed in one sentence.',reference:O.sentence.text,correct:O.sentence.correct},
    {instruction:'actionInstruction',output:'actionOutput',name:'Action Recognition',prompt:'Identify the action class. Respond with: The action being performed is <action name>.',reference:O.action_rec.text,correct:O.action_rec.correct},
    {instruction:'qaInstruction',output:'qaOutput',name:'Action QA',prompt:'Which action is represented by this point cloud? Answer with only the action name.',reference:O.qa.answer,correct:O.qa.correct},
    {instruction:'limbInstruction',output:'limbOutput',name:'Active-limb QA',prompt:'Which single body part is primarily moving in this action? Answer with only the body part name.',reference:O.limb.answer,correct:O.limb.correct}
  ];
  function pipeline(id){
    return `<svg class="motion-panel multitask-flow" viewBox="0 0 1000 110" role="group" aria-label="Fixed radar input to mmLIP, projector, and LLM, conditioned on the selected text instruction" xmlns="http://www.w3.org/2000/svg"><defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#97a8b7"/></marker></defs>
      ${edge('M0 56H28',0,id)}${block(36,32,150,47,'mmLIP','#f5c4bf',false,0)}${edge('M190 56H226',0,id)}
      ${layer(0,[0,1,2,3,4].map((_,i)=>`<rect x="${233+i*15}" y="48" width="11" height="16" rx="2" fill="${['#e7bd4c','#4facc3','#6589bf','#d4dfe8','#9872b6'][i]}"/>`).join('')+txt(268,96,'Radar tokens',14,'text-anchor="middle" class="motion-muted"'),'Fixed radar representation')}
      ${edge('M310 56H344',0,id)}${block(352,32,155,47,'Projector','#eee0f0',false,0)}${edge('M511 56H640',0,id)}${block(649,32,245,47,'Large Language Model','#fff3c8',false,0)}
      ${edge('M772 0V26',0,id)}${edge('M772 82V108',0,id)}
    </svg>`;
  }
  function panel(s,t,i,id,editable){
    const instruction=s[t.instruction]??t.prompt,answer=s[t.output]??t.reference,original=instruction===t.prompt&&answer===t.reference;
    return `<section id="${id}-panel-${i}" class="instruction-task-panel" role="tabpanel" aria-labelledby="${id}-tab-${i}" data-task-panel="${i}" ${i?'hidden':''}><div class="instruction-box"><div class="instruction-box-heading"><span>Text instruction</span><span class="instruction-task-name">${t.name}</span></div>${editable(t.instruction,instruction,'p','instruction-copy')}</div><div class="multitask-flow-viewport alignment-viewport">${pipeline(id+'-'+i)}</div><section class="instruction-response" aria-live="polite"><div class="instruction-box-heading"><span>Generated response</span><span class="instruction-match ${original&&t.correct?'matches':''}">${original?(t.correct?'Matches input GT':'Mismatch'):'Edited example'}</span></div>${editable(t.output,answer,'p','instruction-answer')}</section></section>`;
  }
  function render(s,editable){
    const id='instruction-'+s.id.replace(/[^a-z0-9-]/gi,'');
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="instruction-layout"><figure class="lunge-input instruction-capture" data-demo-interactive><div class="lunge-visual"><canvas class="lunge-canvas" aria-label="Recorded mmFI Front Lunge radar and ground-truth skeleton replay"></canvas></div><figcaption>Front Lunge · Left leg</figcaption><span class="instruction-capture-tag">Captured view · 5.9 s</span><span class="instruction-fixed-label">Same radar input</span><input class="lunge-timeline" type="range" min="0" max="99" value="0" aria-label="Radar replay frame"><span class="lunge-frame-label">0.0 s · Frame 1 / 100</span></figure><div class="instruction-workspace"><div class="instruction-selector" role="tablist" aria-label="Text instruction task">${tasks.map((t,i)=>`<button id="${id}-tab-${i}" class="instruction-tab" role="tab" aria-selected="${i===0}" aria-controls="${id}-panel-${i}" tabindex="${i?'-1':'0'}" data-instruction-task="${i}">${t.name}</button>`).join('')}</div><div class="instruction-task-panels">${tasks.map((t,i)=>panel(s,t,i,id,editable)).join('')}</div><p class="instruction-example-note">Instruction examples select recorded demo responses.</p></div></div><p class="multitask-source-note">Same Front Lunge example · mmFI S04/9 · Train split · Source prediction: frame 221 (5.5 s)</p><div class="instruction-takeaway">${editable('body',s.body,'p')}</div><div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Next instruction</button><a class="scene-button lunge-source" href="${escape(s.sourceUrl)}" target="_blank" rel="noopener noreferrer">Demo source</a></div>`;
  }
  const replays=new WeakMap();
  function label(el,st){const t=el.querySelector('.lunge-timeline'),l=el.querySelector('.lunge-frame-label');if(t&&document.activeElement!==t)t.value=st.index;if(l)l.textContent=`${(st.index/10).toFixed(1)} s · Frame ${st.index+1} / ${D.frames.length}`;}
  function replay(el){
    let st=replays.get(el);
    if(!st){st={data:D,index:0,az:D.render.view.azim,el:D.render.view.elev,last:0,running:false};replays.set(el,st);}
    const timeline=el.querySelector('.lunge-timeline');
    if(timeline&&!timeline.dataset.ready){timeline.dataset.ready='1';
      timeline.oninput=e=>{st.paused=true;st.index=Number(e.target.value);label(el,st);if(window.LUNGE_DRAW)window.LUNGE_DRAW(el,st);};
      timeline.onchange=()=>setTimeout(()=>{st.paused=false;},800);
      ['pointerdown','click'].forEach(t=>timeline.addEventListener(t,e=>e.stopPropagation()));}
    const canvas=el.querySelector('.lunge-canvas');
    if(canvas&&!canvas.dataset.dragReady){canvas.dataset.dragReady='1';let drag=null;
      canvas.onpointerdown=e=>{e.stopPropagation();drag={x:e.clientX,y:e.clientY,az:st.az,el:st.el};canvas.setPointerCapture(e.pointerId);};
      canvas.onpointermove=e=>{if(!drag)return;st.az=drag.az+(e.clientX-drag.x)*.5;st.el=Math.max(-70,Math.min(70,drag.el+(e.clientY-drag.y)*.4));if(window.LUNGE_DRAW)window.LUNGE_DRAW(el,st);};
      canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
      canvas.onclick=e=>e.stopPropagation();}
    if(st.running)return;
    const tick=t=>{
      if(!el.isConnected||!el.classList.contains('active')||document.hidden){st.running=false;st.last=0;return;}
      if(!st.last)st.last=t;const n=Math.floor((t-st.last)/100);
      if(st.paused){st.last=0;requestAnimationFrame(tick);return;}
      if(n){st.index=(st.index+n)%D.frames.length;st.last+=n*100;}
      label(el,st);
      if(window.LUNGE_DRAW)window.LUNGE_DRAW(el,st);
      requestAnimationFrame(tick);
    };
    st.running=true;requestAnimationFrame(tick);
  }
  const resumeReplay=()=>setTimeout(()=>{const el=document.querySelector('.slide.active.mmlip-multitask');if(el)replay(el);},120);
  window.addEventListener('hashchange',resumeReplay);document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeReplay();});
  function update(el,step,editing){
    setTimeout(()=>replay(el),60);
    const index=Math.max(0,Math.min(tasks.length-1,step));el.dataset.build=String(index);
    el.querySelectorAll('[data-task-panel]').forEach(panel=>{panel.hidden=Number(panel.dataset.taskPanel)!==index;});
    el.querySelectorAll('[data-instruction-task]').forEach(button=>{const selected=Number(button.dataset.instructionTask)===index;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;});
    el.querySelectorAll('[data-reveal]').forEach(g=>{g.classList.add('revealed');g.setAttribute('aria-hidden','false');});
    const selector=el.querySelector('.instruction-selector');
    const select=i=>el.dispatchEvent(new CustomEvent('postdoc:scene-step',{bubbles:true,detail:{step:i}}));
    selector.onclick=e=>{const button=e.target.closest('[data-instruction-task]');if(button){e.stopPropagation();select(Number(button.dataset.instructionTask));}};
    selector.onkeydown=e=>{let next;if(e.key==='ArrowRight')next=(index+1)%4;else if(e.key==='ArrowLeft')next=(index+3)%4;else if(e.key==='Home')next=0;else if(e.key==='End')next=3;else return;e.preventDefault();e.stopPropagation();select(next);selector.querySelector(`[data-instruction-task="${next}"]`).focus();};
    el.querySelector('.scene-state').innerHTML=`<span>${index+1} / 4</span><span class="build-description"> · ${tasks[index].name}</span>`;const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=index===3?'Next slide':'Next instruction';
  }
  window.MULTITASK_SCENE={render,update,maxStep:3};
})();
