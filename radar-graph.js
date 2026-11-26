/* Page 33: same graph loop as page 32, with radar added. Radar intensity reveals the hidden cube at once.
   Left: system flow (base map, active blocks highlighted).
   Right: tabletop scene (cups move), current belief graph, and the VLM's JSON output per stage. */
(() => {
 'use strict';
 const C={ink:'#182a3b',muted:'#6e7e8d',line:'#97a8b7',blue:'#418cb6',blueL:'#eaf2fb',green:'#78ad73',greenD:'#3f6b3a',greenL:'#e7f0e1',
  orange:'#de8a2a',orangeL:'#fdf0e1',purple:'#8a7cc4',purpleL:'#efecf9',gray:'#9aa6b2',grayL:'#f3f5f8',red:'#d9726b'};
 const box=(x,y,w,h,f,s,rx=8,sw=1.6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const tc=(x,y,v,sz,c=C.ink,ex='')=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="middle" ${ex}>${v}</text>`;
 const arr=(d,id,c=C.line,ex='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" marker-end="url(#${id}-${c===C.line?'a':c===C.purple?'p':'g'})" ${ex}/>`;
 const marks=id=>`<defs>${[['a',C.line],['p',C.purple],['g',C.green]].map(([k,c])=>`<marker id="${id}-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker>`).join('')}</defs>`;

 /* ---------- Left: system flow ---------- */
 // Mini graph drawn inside the Previous Graph box (∅, G0, G1, G2, G3).
 function prevMini(){
  const n=(x,y,c,o=1)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="${c}" stroke-width="1.6" opacity="${o}"/>`;
  const e=(x1,y1,x2,y2,c,solid,w=1.4)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${solid?'':'stroke-dasharray="3 2"'}/>`;
  const cube=(dashed)=>`<circle cx="293" cy="42" r="6" fill="#fff" stroke="${C.purple}" stroke-width="1.6" ${dashed?'stroke-dasharray="2 2"':''}/>`;
  const v=[
   ['empty',`<g stroke="${C.purple}" stroke-width="1.3" stroke-dasharray="3 3" fill="none"><circle cx="261" cy="54" r="7"/><circle cx="293" cy="47" r="7"/><circle cx="325" cy="57" r="7"/></g>`],
   ['0',e(293,48,265,62,C.red,false,1)+e(293,48,293,62,C.blue,false,1)+e(293,48,321,62,C.orange,true,2.6)+cube(true)+n(265,66,C.red)+n(293,66,C.blue)+n(321,66,C.green)],
   ['1',e(293,48,321,62,C.green,true)+e(293,48,269,62,C.green,true)+cube(false)+`<rect x="255" y="61" width="26" height="10" rx="3" fill="${C.greenL}" stroke="${C.green}"/>`+n(321,66,C.green)]];
  return v.map(([k,h])=>`<g data-prev-mini="${k}" ${k==='empty'?'':'style="display:none"'}>${h}</g>`).join('');
 }
 const planText=['Move Cup 3 aside','Report the cube','Done'];
 function flow(id){
  return `<svg class="gr-flow-svg" viewBox="0 0 380 566" role="img" aria-label="Vision + radar loop: the video encoder and the previous graph (empty at first) feed the VLM, which outputs an updated physical belief graph and next action; the VLA executes it, the new observation updates the video, and the output graph becomes the previous graph until the task is done" xmlns="http://www.w3.org/2000/svg">${marks(id)}
   <g data-gr="sensors">${box(22,6,96,34,C.blueL,C.blue)}${tc(70,28,'Video · t = 0',13.5,C.ink,'font-weight="600" data-video-label')}${arr('M70 40V54',id)}${box(22,56,96,34,'#fff',C.blue)}${tc(70,78,'Video Encoder',12.5)}${box(124,6,96,34,C.orangeL,C.orange)}${tc(172,28,'Radar · t = 0',13.5,C.ink,'font-weight="600" data-radar-label')}${arr('M172 40V54',id)}${box(124,56,96,34,'#fff',C.orange)}${tc(172,78,'Radar Encoder',12.5)}${arr('M70 90V116',id)}${arr('M172 90V116',id)}</g>
   <g data-gr="empty">${box(228,14,130,76,'#fff',C.purple,8,1.4)}${prevMini()}${tc(293,30,'Previous Graph',13.5,C.ink,'font-weight="700"')}${tc(293,86,'∅ (empty)',13.5,'#5b4370','font-weight="700" data-prev-label')}${arr('M293 90V116',id,C.purple)}</g>
   <g data-gr="vlm">${box(18,118,324,96,C.purpleL,C.purple,10,1.8)}${tc(180,140,'Vision + Radar VLM',18,C.ink,'font-weight="700"')}${box(28,150,150,54,'#fff',C.purple,7,1.2)}${tc(103,173,'Radar–Visual Fusion',14,C.ink,'font-weight="600"')}${tc(103,190,'RGB + radar intensity',13,C.muted)}${box(184,150,150,54,'#fff',C.purple,7,1.2)}${tc(259,173,'Graph Update',14,C.ink,'font-weight="600"')}${tc(259,190,'Generate & prune',13,C.muted)}</g>
   ${arr('M180 214V228',id)}
   <rect x="22" y="228" width="316" height="104" rx="10" fill="none" stroke="${C.blue}" stroke-width="1.2" stroke-dasharray="4 4"/>${tc(48,224,'',1)}
   <g data-gr="belief">${box(30,234,300,54,C.blueL,C.blue,9,1.8)}${tc(105,256,'Belief Graph',15,C.ink,'font-weight="700"')}<path d="M220 252L255 266L290 252M238 274L255 266L272 274" stroke="${C.gray}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>${[[220,252,C.red],[238,274,C.blue],[255,266,C.purple],[272,274,C.green],[290,252,C.gray]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${c}"/>`).join('')}${tc(105,276,'output 1',11.5,C.muted)}</g>
   <g data-gr="plan">${box(30,294,300,32,C.orangeL,C.orange,8,1.6)}<text x="44" y="315" font-size="13.5" fill="${C.muted}">output 2 · Action Plan:</text><text x="316" y="315" font-size="14.5" fill="#9a5a12" font-weight="700" text-anchor="end" data-plan-label>Move Cup 3 aside</text></g>
   ${arr('M180 332V346',id)}
   <g data-gr="ctrl">${box(18,348,324,96,'#f3f5f8',C.gray,10,1.8)}${tc(180,390,'VLA / Controller',18,C.ink,'font-weight="700"')}${tc(180,414,'Executes the action plan',14,C.muted)}</g>
   ${arr('M180 444V460',id)}
   <g data-gr="obs">${box(90,462,180,44,C.greenL,C.green,9,1.6)}${tc(180,482,'New Observation',15.5,C.ink,'font-weight="700"')}${tc(180,498,'new video + radar frames',13,C.muted)}</g>
   <path class="gr-loop gr-loop-prev" d="M330 261H372V52H362" fill="none" stroke="${C.purple}" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#${id}-p)"/>${tc(364,170,'becomes previous graph',12.5,'#5b4370','font-weight="600" transform="rotate(-90 364 170)"')}
   <path class="gr-loop gr-loop-video" d="M90 484H8V23H18" fill="none" stroke="${C.green}" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#${id}-g)"/>${tc(16,260,'updates video + radar',12.5,C.greenD,'font-weight="600" transform="rotate(-90 16 260)"')}
   ${arr('M180 506V524',id)}
   <g data-gr="done"><rect x="125" y="526" width="110" height="34" rx="17" fill="${C.greenL}" stroke="${C.greenD}" stroke-width="1.8"/>${tc(180,548,'✓ Done',17,C.greenD,'font-weight="700"')}</g>
  </svg>`;
 }

 /* ---------- Right top: tabletop scene ---------- */
 function scene(id){
  const cup=(cx,c,dark,label,k)=>`<g class="gr-cup" data-cup="${k}"><g class="gr-cup-move"><ellipse cx="${cx}" cy="170" rx="44" ry="8" fill="#1d2733" opacity=".18"/><path d="M${cx-40} 168L${cx-28} 92Q${cx} 84 ${cx+28} 92L${cx+40} 168Q${cx} 178 ${cx-40} 168Z" fill="${c}"/><ellipse cx="${cx}" cy="92" rx="28" ry="7" fill="${dark}"/><path d="M${cx-30} 120Q${cx-26} 150 ${cx-33} 162" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none"/></g>${tc(cx,206,label,15,dark,'font-weight="700"')}</g>`;
  const cube=`<g class="gr-cube"><path d="M0 -14L14 -7L0 0L-14 -7Z" fill="#eef2f7" stroke="#9aa6b2"/><path d="M-14 -7L0 0V16L-14 9Z" fill="#c9d3de" stroke="#9aa6b2"/><path d="M14 -7L0 0V16L14 9Z" fill="#aeb9c6" stroke="#9aa6b2"/></g>`;
  const grip=`<g class="gr-grip"><rect x="-5" y="-150" width="10" height="122" fill="#7d8b9b"/><rect x="-22" y="-32" width="44" height="10" rx="3" fill="#5f6f80"/><path d="M-20 -24V-6M20 -24V-6" stroke="#5f6f80" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<svg class="gr-scene-svg" viewBox="0 0 760 230" role="img" aria-label="Vision and radar tabletop scene: the radar return is strong only at C3, so the robot moves C3 aside first and finds the cube at once" xmlns="http://www.w3.org/2000/svg">
   ${box(4,4,752,222,'#f6f8fa','#c9d6e2',10,1.4)}<text x="600" y="30" font-size="15" fill="${C.blue}" font-weight="700">Video · RGB + Radar</text>
   <path d="M40 120H720L744 206H16Z" fill="#cfd6de"/>
   <g class="gr-zone"><path d="M540 158H708L716 196H532Z" fill="#141a21" stroke="#5f6f80"/>${tc(624,218,'Black Zone',13.5,C.ink,'font-weight="600"')}</g>
   <g class="gr-cube-wrap" transform="translate(410 168)">${cube}</g>
   ${cup(130,'#e48f8a','#c0605a','C1',1)}${cup(270,'#7fb0e3','#3f7fc0','C2',2)}${cup(410,'#8ccaa0','#4f9a68','C3',3)}
   <g class="gr-grip-wrap" data-grip="3">${grip}</g>
   <g class="gr-radar-src">${box(14,46,64,34,C.orangeL,C.orange,7,1.4)}${tc(46,68,'Radar',13,'#9a5a12','font-weight="700"')}${[[130,.12],[270,.10],[410,.86]].map(([x,v])=>`<path class="gr-beam" d="M78 63Q${(78+x)/2} ${v>.5?40:70} ${x} ${v>.5?108:118}" stroke="${C.orange}" stroke-width="${v>.5?3:1.4}" stroke-dasharray="4 4" fill="none" opacity="${v>.5?1:.55}"/>`).join('')}<circle class="gr-ripple" cx="410" cy="150" r="30" fill="none" stroke="${C.orange}" stroke-width="2.4"/><circle class="gr-ripple gr-ripple2" cx="410" cy="150" r="30" fill="none" stroke="${C.orange}" stroke-width="2.4"/></g>
   <g class="gr-probs">${[[130,'p 0.05','r 0.12',false],[270,'p 0.05','r 0.10',false],[410,'p 0.90','r 0.86',true]].map(([x,p,r,hot],i)=>`<g data-prob="${i+1}">${box(x-42,14,84,40,'#fff',hot?C.orange:C.line,10,hot?2:1)}${tc(x,31,p,13,C.ink,'font-weight="700"')}${tc(x,48,r,13,hot?'#c06a1c':C.muted,'font-weight="700"')}</g>`).join('')}</g>
   <g class="gr-note gr-note-hit">${box(330,112,160,24,C.greenL,C.green,12,1.2)}${tc(410,129,'✓ cube under C3',13,C.greenD,'font-weight="700"')}</g>
   <g class="gr-note gr-note-done">${box(540,40,170,26,C.greenL,C.greenD,13,1.4)}${tc(625,58,'✓ Found in 1 try',14,C.greenD,'font-weight="700"')}</g>
  </svg>`;
 }

 /* ---------- Right bottom-left: belief graph per stage ---------- */
 const G=[['G₀','Initial Belief Graph','Move Cup 3 aside'],['G₁','Cube was under C3','Report the cube'],['G₂','Final Graph','Cube located · 1 inspection']];
 function graphCard(i){
  const [g,title,act]=G[i],node=(x,y,l,c,dashed)=>`<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${c}" stroke-width="2" ${dashed?'stroke-dasharray="4 3"':''}/>${tc(x,y+4,l,11,c,'font-weight="700"')}`;
  const rnode=(x,y,l)=>`${box(x-40,y-14,80,28,C.greenL,C.green,7,1.4)}${tc(x,y+5,l,12.5,C.greenD,'font-weight="700"')}`;
  const cx=150,cy=72;let body='',cube=node(cx,cy,'Cube',C.purple);
  if(i===0){cube=node(cx,cy,'?',C.purple,true);
   const ed=(x,c,hot)=>`<path d="M${cx} ${cy+17}L${x} 133" stroke="${hot?C.orange:c}" stroke-width="${hot?3.4:1.6}" stroke-dasharray="${hot?'7 3':'4 4'}" opacity="${hot?1:.7}"/>`;
   const lab=(x,y,p,r,hot)=>`${tc(x,y,p,11.5,C.ink,'font-weight="700"')}${tc(x,y+14,r,11.5,hot?'#c06a1c':C.muted,'font-weight="700"')}`;
   body=ed(70,C.red)+ed(150,C.blue)+ed(230,C.green,true)+lab(84,104,'p .05','r .12')+lab(168,118,'p .05','r .10')+lab(222,100,'p .90','r .86',true)+node(70,150,'C1',C.red)+node(150,150,'C2',C.blue)+node(230,150,'C3',C.green);}
  if(i>=1)body=`<path d="M${cx} ${cy+17}L222 136" stroke="${C.green}" stroke-width="3"/>${tc(214,100,'was under',11,C.greenD,'font-weight="700"')}${node(230,150,'C3',C.green)}<path d="M${cx-6} ${cy+17}L90 136" stroke="${C.green}" stroke-width="3"/>${tc(92,104,'on',11,C.greenD,'font-weight="700"')}${rnode(80,150,'Table')}`;
  const done=i===2;
  return `<g class="gr-card" data-card="${i}">${box(4,4,292,252,'#fff',done?C.greenD:'#c9d6e2',10,done?2:1.4)}<text x="14" y="31" font-size="15" fill="${C.muted}">${g}</text><text x="40" y="31" font-size="18" fill="${C.ink}" font-weight="700">${title}</text>${body}${cube}${box(30,196,240,44,done?C.greenL:C.orangeL,done?C.greenD:C.orange,9,1.6)}${tc(150,224,act,done?14:15,done?C.greenD:'#9a5a12','font-weight="700"')}</g>`;
 }
 const graphSvg=()=>`<svg class="gr-graph-svg" viewBox="0 0 300 260" role="img" aria-label="Belief graph at the current stage" xmlns="http://www.w3.org/2000/svg"><rect class="gr-card-frame" x="4" y="4" width="292" height="252" rx="10" fill="#fff" stroke="#c9d6e2" stroke-width="1.4"/>${G.map((_,i)=>graphCard(i)).join('')}</svg>`;

 /* ---------- Right bottom-right: JSON per stage ---------- */
 const J=[
  ['Stage 1 — Initial Graph with Radar','The cube is not visible, but the radar return is strong only at Cup 3.',`{
  "goal": ["locate", "cube_1"],
  "video": "cube_not_visible",
  "radar": {"cup_1": 0.12, "cup_2": 0.10, "cup_3": 0.86},
  "belief_edges": [
    ["cube_1", "under?", "cup_1", {"p": 0.05, "r": 0.12}],
    ["cube_1", "under?", "cup_2", {"p": 0.05, "r": 0.10}],
    ["cube_1", "under?", "cup_3", {"p": 0.90, "r": 0.86}]
  ],
  "next_action": {"type": "move_aside", "target": "cup_3"}
}`],
  ['Stage 2 — Move Cup 3 Aside','The cube is under Cup 3, as the radar indicated.',`{
  "action_done": ["move_aside", "cup_3", "black_zone"],
  "video": "cube_visible",  "radar": "peak_at_cube",
  "graph_edit": {
    "remove_edges": [["cube_1", "under?", "cup_*"]],
    "add_edges": [["cube_1", "was_under", "cup_3"],
                  ["cube_1", "on", "table"]]
  },
  "next_action": {"type": "report", "target": "cube_1"}
}`],
  ['Stage 3 — Final Graph','With radar, one inspection was enough (vision only: three).',`{
  "final_graph": {
    "nodes": ["cube_1", "cup_3", "table"],
    "edges": [["cube_1", "was_under", "cup_3"],
              ["cube_1", "on", "table"]]
  },
  "inspections_needed": 1,
  "status": "cube_located"
}`]];
 const hl=src=>src.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/("[^"]*")(\s*:)/g,'<span class="gr-k">$1</span>$2').replace(/(:\s*|\[\s*|,\s*)("[^"]*")/g,'$1<span class="gr-s">$2</span>').replace(/\b(true|false|\d+\.\d+|\d+(?=\s*,|\s*$))\b/gm,'<span class="gr-n">$1</span>');
 // Stage 1: the cup_3 radar strength gets a red box on its own click.
 const mark=(h,i)=>i?h:h.replace(/(<span class="gr-k">"r"<\/span>: <span class="gr-n">0\.86<\/span>)/,'<span class="gr-hl">$1</span>');
 const jsonPanels=()=>J.map(([t,sub,src],i)=>`<section class="gr-json-panel" data-json="${i}"><h3>${t}</h3>${sub?`<p>${sub}</p>`:''}<pre>${mark(hl(src),i)}</pre></section>`).join('');

 const steps=['Title only','System flow','Stage 1 · Radar points to Cup 3','Stage 1 · Strong radar return at Cup 3','Stage 2 · Move Cup 3 aside','Stage 3 · Final graph'];
 // click index → scene stage (index 3 keeps stage 1 and adds the red box)
 const stageOf=i=>i<=2?i:i===3?2:i-1;
 const active=[[],[],['sensors','empty','vlm','belief','plan'],['ctrl','obs','vlm','belief','plan'],['done']];
 function render(s,edit){
  const id='gr-'+s.id.replace(/[^a-z0-9-]/gi,'');
  return `<div class="alignment-heading vla-heading gr-heading">${edit('title',s.title,'h1','alignment-title')}</div>
   <div class="gr-layout" data-demo-interactive><div class="gr-left">${flow(id)}</div>
    <div class="gr-right"><div class="gr-scene">${scene(id)}</div><div class="gr-bottom"><div class="gr-graph">${graphSvg()}</div><div class="gr-json">${jsonPanels()}</div></div></div></div>
   <div class="alignment-tools vla-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 // Within each stage the loop lights up in order: VLA acts → new observation → video updated →
 // VLM (video + previous graph) → output graph → output becomes the previous graph → VLA ready again.
 const loopSeq=k=>[[0,['plan','ctrl']],[1.8,['obs']],[2.4,['sensors'],{video:k}],[3.0,['sensors','empty','vlm']],[3.6,['vlm','belief','plan'],{plan:k}],[4.2,['belief','empty'],{prev:k}],[4.8,['plan','ctrl']]];
 const seqFor=n=>n===2?[[0,['sensors','empty']],[0.8,['sensors','empty','vlm']],[1.6,['vlm','belief','plan'],{plan:0}],[2.4,['belief','empty'],{prev:0}],[3.0,['plan','ctrl']]]:n===3?loopSeq(1):[[0,active[n]]];
 const sub=k=>String(k).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
 function update(el,step,editing){
  const last=steps.length-1,i=editing?last:Math.max(0,Math.min(last,step)),n=stageOf(i),hlOn=i===3,st=n-2;
  el.classList.add('graph-reasoning-slide','gr-radar');el.dataset.grr=String(n);el.classList.toggle('gr-hl-on',hlOn);delete el.dataset.grStep;
  (el._grTimers||[]).forEach(clearTimeout);el._grTimers=[];
  const vid=el.querySelector('[data-video-label]'),rad=el.querySelector('[data-radar-label]'),prev=el.querySelector('[data-prev-label]');
  const setOn=keys=>el.querySelectorAll('[data-gr]').forEach(g=>g.classList.toggle('on',keys.includes(g.dataset.gr)));
  const flash=key=>{const g=el.querySelector(`[data-gr="${key}"]`);if(!g)return;g.classList.remove('gr-flash');void g.getBoundingClientRect();g.classList.add('gr-flash');};
  // labels at the start of this stage
  const t0=n>=4?1:0;if(vid)vid.textContent=`Video · t = ${t0}`;if(rad)rad.textContent=`Radar · t = ${t0}`;const showPrev=k=>{el.querySelectorAll('[data-prev-mini]').forEach(g=>g.style.display=g.dataset.prevMini===String(k)?'':'none');if(prev)prev.textContent=k==='empty'?'∅ (empty)':`G${sub(k)}`;};showPrev(hlOn?0:n<=2?'empty':n===3?0:1);const plan=el.querySelector('[data-plan-label]');const setPlan=k=>{if(plan)plan.textContent=planText[Math.max(0,Math.min(2,k))];};setPlan(n<=3?0:1);
  const seq=editing?[[0,active[n]]]:hlOn?[[0,['plan','ctrl']]]:seqFor(n);
  const card=el.querySelector('[data-card].on'),json=el.querySelector('[data-json].on');
  const flowPath=(cls,t)=>{el._grTimers.push(setTimeout(()=>el.querySelector(cls)?.classList.add('flowing'),Math.max(0,t-600)));el._grTimers.push(setTimeout(()=>el.querySelector(cls)?.classList.remove('flowing'),t+900));};el.querySelectorAll('.gr-loop').forEach(p=>p.classList.remove('flowing'));seq.forEach(([t,,lab])=>{if(lab&&lab.video!=null)flowPath('.gr-loop-video',t*1000);if(lab&&lab.prev!=null)flowPath('.gr-loop-prev',t*1000);});seq.forEach(([t,keys,lab])=>{el._grTimers.push(setTimeout(()=>{setOn(keys);if(lab&&lab.video!=null&&vid){vid.textContent=`Video · t = ${lab.video}`;if(rad)rad.textContent=`Radar · t = ${lab.video}`;flash('sensors');}if(lab&&lab.prev!=null){showPrev(lab.prev);flash('empty');}if(lab&&lab.plan!=null){setPlan(lab.plan);flash('plan');}},t*1000));});
  el.querySelectorAll('[data-card]').forEach(g=>g.classList.toggle('on',Number(g.dataset.card)===st));
  el.querySelectorAll('[data-json]').forEach(g=>g.classList.toggle('on',Number(g.dataset.json)===st));
  const outAt=hlOn?0:n===2?1.6:n===3?3.6:0;el.style.setProperty('--gr-out-delay',outAt+'s');
  const s2=el.querySelector('.scene-state');if(s2)s2.textContent=`${step+1} / ${steps.length} · ${steps[i]}`;
  const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';}
 }
 window.VLA_SCENES['scene-radar-graph']={render,maxStep:steps.length-1,update};
})();
