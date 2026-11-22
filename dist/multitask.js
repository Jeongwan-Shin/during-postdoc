/* RadarLLM outputs from the same recorded mmFI Front Lunge snapshot as slide 8. */
(() => {
  const D=window.FRONT_LUNGE_DATA,{txt,layer,block,edge,escape}=window.MOTION_SVG;
  const O=D.model_outputs.find(o=>o.input_frame===221);
  const stages=['mmLIP + Projector + LLM','Captioning output','Action recognition output','Action QA output','Active-limb QA output','Four-task snapshot complete'];
  const taskDefs=[
    {field:'captionOutput',title:'Sentence generation',type:'Captioning',prompt:'Describe the action being performed.',reference:O.sentence.text,correct:O.sentence.correct},
    {field:'actionOutput',title:'Action recognition',type:'Classification',prompt:'Identify the action class.',reference:O.action_rec.text,correct:O.action_rec.correct},
    {field:'qaOutput',title:'QA · Action',type:'Action question',prompt:D.questions.qa,reference:O.qa.answer,correct:O.qa.correct},
    {field:'limbOutput',title:'QA · Active limb',type:'Body-part question',prompt:D.questions.limb,reference:O.limb.answer,correct:O.limb.correct}
  ];
  function radar(id){
    const f=D.frames.find(f=>f.frame===221),c=D.render.axes.center,az=D.render.view.azim*Math.PI/180,el=D.render.view.elev*Math.PI/180;
    const project=p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],dep=Math.cos(az)*x+Math.sin(az)*y;return [62+36*(-Math.sin(az)*x+Math.cos(az)*y),63-36*(Math.cos(el)*z-Math.sin(el)*dep)];};
    return `<g role="group" aria-label="Actual Front Lunge radar points from source frame 221"><path d="M14 101L108 107M20 104L34 91M34 91H110" fill="none" stroke="#d6e1e9"/><g clip-path="url(#${id}-radar-clip)">${f.points.map(p=>{const [x,y]=project(p),v=Math.min(1,Math.pow(Math.abs(p[3])/D.render.doppler.vmax,D.render.doppler.gamma)),fade=Math.round(255*(1-v)),color=p[3]<0?`rgb(${fade},${fade},255)`:`rgb(255,${fade},${fade})`;return `<circle cx="${x}" cy="${y}" r="2.2" fill="${color}" stroke="#8493a2" stroke-width=".3"/>`;}).join('')}</g>${txt(62,126,'Radar input',14,'text-anchor="middle" class="motion-muted"')}</g>`;
  }
  function pipeline(id){
    return `<svg class="motion-panel multitask-flow" viewBox="0 0 1200 140" role="group" aria-label="Radar input passes through mmLIP and a learned projector into an LLM; task prompts select four outputs" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}-radar-clip"><rect x="8" y="8" width="106" height="100"/></clipPath><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#97a8b7"/></marker></defs>
      ${radar(id)}${edge('M116 57H145',0,id)}${block(152,31,145,53,'mmLIP','#f5c4bf',false,0)}${edge('M300 57H329',0,id)}
      ${layer(0,[0,1,2,3,4].map((_,i)=>`<rect x="${337+i*15}" y="48" width="11" height="16" rx="2" fill="${['#e7bd4c','#4facc3','#6589bf','#d4dfe8','#9872b6'][i]}"/>`).join('')+txt(372,103,'Radar tokens',14,'text-anchor="middle" class="motion-muted"'),'Aligned radar tokens')}
      ${edge('M415 57H441',0,id)}${block(449,31,145,53,'Projector','#eee0f0',false,0)}${edge('M598 57H690',0,id)}${block(698,31,210,53,'Large Language Model','#fff3c8',false,0)}
      ${layer(0,`<rect x="1000" y="28" width="190" height="59" rx="5" fill="#f0f5fa" stroke="#b6c9da"/>${txt(1095,54,'Task-specific',17,'text-anchor="middle"')}${txt(1095,76,'prompt',17,'text-anchor="middle"')}`,'A different prompt is used for each task')}${edge('M995 57H915',0,id)}
      ${edge('M803 87V108H600V124',1,id)}${layer(0,txt(635,22,'mmLIP + LLM',16,'text-anchor="middle" fill="#2e608c"'))}
    </svg>`;
  }
  function card(s,t,i,editable){
    const original=(s[t.field]??t.reference)===t.reference;
    return `<article class="multitask-card scene-reveal" data-task-reveal="${i+1}"><div class="multitask-card-heading"><h2>${t.title}</h2><span class="multitask-status ${original&&t.correct?'matches':''}">${original?(t.correct?'Matches input GT':'Mismatch'):'Edited output'}</span></div><p class="multitask-prompt">${escape(t.prompt)}</p>${editable(t.field,s[t.field]??t.reference,'p','multitask-answer')}<span class="multitask-type">${t.type}</span></article>`;
  }
  function render(s,editable){
    const id='multitask-'+s.id.replace(/[^a-z0-9-]/gi,'');
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="multitask-flow-viewport alignment-viewport">${pipeline(id)}</div><div class="multitask-grid">${taskDefs.map((t,i)=>card(s,t,i,editable)).join('')}</div><p class="multitask-source-note">Same Front Lunge example · mmFI S04/9 · Train split · Source prediction: frame 221 (5.5 s) · Stored demo outputs</p><div class="multitask-summary scene-reveal" data-task-reveal="5"><span class="multitask-count">4 / 4 tasks match input GT</span>${editable('body',s.body,'p')}</div><div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><a class="scene-button lunge-source" href="${escape(s.sourceUrl)}" target="_blank" rel="noopener noreferrer">Demo source</a></div>`;
  }
  function update(el,step,editing){
    const n=editing?5:step;el.dataset.build=String(n);el.querySelectorAll('[data-reveal],[data-task-reveal]').forEach(g=>{const show=Number(g.dataset.reveal??g.dataset.taskReveal)<=n;g.classList.toggle('revealed',show);g.setAttribute('aria-hidden',String(!show));});
    el.querySelector('.scene-state').innerHTML=`<span>${step+1} / 6</span><span class="build-description"> · ${stages[step]}</span>`;const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=step===5?'Next slide':'Reveal next';
  }
  window.MULTITASK_SCENE={render,update,maxStep:5};
})();
