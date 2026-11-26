/* Page 32: how the multi-sensor VLM understands the scene as a graph and updates it.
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
  const e=(x1,y1,x2,y2,c,solid)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="1.4" ${solid?'':'stroke-dasharray="3 2"'}/>`;
  const cube=(dashed)=>`<circle cx="286" cy="42" r="6" fill="#fff" stroke="${C.purple}" stroke-width="1.6" ${dashed?'stroke-dasharray="2 2"':''}/>`;
  const v=[
   ['empty',`<g stroke="${C.purple}" stroke-width="1.3" stroke-dasharray="3 3" fill="none"><circle cx="254" cy="54" r="7"/><circle cx="286" cy="47" r="7"/><circle cx="318" cy="57" r="7"/></g>`],
   ['0',e(286,48,258,62,C.red)+e(286,48,286,62,C.blue)+e(286,48,314,62,C.green)+cube(true)+n(258,66,C.red)+n(286,66,C.blue)+n(314,66,C.green)],
   ['1',e(286,48,286,62,C.blue)+e(286,48,314,62,C.green)+cube(true)+n(258,66,C.red,.3)+n(286,66,C.blue)+n(314,66,C.green)],
   ['2',e(286,48,314,62,C.green)+cube(true)+n(258,66,C.red,.3)+n(286,66,C.blue,.3)+n(314,66,C.green)],
   ['3',e(286,48,314,62,C.green,true)+e(286,48,262,62,C.green,true)+cube(false)+`<rect x="248" y="61" width="26" height="10" rx="3" fill="${C.greenL}" stroke="${C.green}"/>`+n(314,66,C.green)]];
  return v.map(([k,h])=>`<g data-prev-mini="${k}" ${k==='empty'?'':'style="display:none"'}>${h}</g>`).join('');
 }
 const planText=['Move Cup 1 aside','Move Cup 2 aside','Move Cup 3 aside','Report the cube','Done'];
 function flow(id){
  return `<svg class="gr-flow-svg" viewBox="0 0 380 566" role="img" aria-label="Vision-only loop: the video encoder and the previous graph (empty at first) feed the VLM, which outputs an updated physical belief graph and next action; the VLA executes it, the new observation updates the video, and the output graph becomes the previous graph until the task is done" xmlns="http://www.w3.org/2000/svg">${marks(id)}
   <g data-gr="sensors">${box(70,6,130,34,C.blueL,C.blue)}${tc(135,28,'Video · t = 0',15.5,C.ink,'font-weight="600" data-video-label')}${arr('M135 40V54',id)}${box(70,56,130,34,'#fff',C.blue)}${tc(135,78,'Video Encoder',14.5)}${arr('M135 90V116',id)}</g>
   <g data-gr="empty">${box(216,14,140,76,'#fff',C.purple,8,1.4)}${prevMini()}${tc(286,30,'Previous Graph',14,C.ink,'font-weight="700"')}${tc(286,86,'∅ (empty)',13.5,'#5b4370','font-weight="700" data-prev-label')}${arr('M284 90V116',id,C.purple)}</g>
   <g data-gr="vlm">${box(18,118,324,96,C.purpleL,C.purple,10,1.8)}${tc(180,140,'Vision-only VLM',18,C.ink,'font-weight="700"')}${box(28,150,150,54,'#fff',C.purple,7,1.2)}${tc(103,173,'Visual Reasoning',14,C.ink,'font-weight="600"')}${tc(103,190,'RGB frames only',13,C.muted)}${box(184,150,150,54,'#fff',C.purple,7,1.2)}${tc(259,173,'Graph Update',14,C.ink,'font-weight="600"')}${tc(259,190,'Generate & prune',13,C.muted)}</g>
   ${arr('M180 214V228',id)}
   <rect x="22" y="228" width="316" height="104" rx="10" fill="none" stroke="${C.blue}" stroke-width="1.2" stroke-dasharray="4 4"/>${tc(48,224,'',1)}
   <g data-gr="belief">${box(30,234,300,54,C.blueL,C.blue,9,1.8)}${tc(105,256,'Belief Graph',15,C.ink,'font-weight="700"')}<path d="M220 252L255 266L290 252M238 274L255 266L272 274" stroke="${C.gray}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>${[[220,252,C.red],[238,274,C.blue],[255,266,C.purple],[272,274,C.green],[290,252,C.gray]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${c}"/>`).join('')}${tc(105,276,'output 1',11.5,C.muted)}</g>
   <g data-gr="plan">${box(30,294,300,32,C.orangeL,C.orange,8,1.6)}<text x="44" y="315" font-size="13.5" fill="${C.muted}">output 2 · Action Plan:</text><text x="316" y="315" font-size="14.5" fill="#9a5a12" font-weight="700" text-anchor="end" data-plan-label>Move Cup 1 aside</text></g>
   ${arr('M180 332V346',id)}
   <g data-gr="ctrl">${box(18,348,324,96,'#f3f5f8',C.gray,10,1.8)}${tc(180,390,'VLA / Controller',18,C.ink,'font-weight="700"')}${tc(180,414,'Executes the action plan',14,C.muted)}</g>
   ${arr('M180 444V460',id)}
   <g data-gr="obs">${box(90,462,180,44,C.greenL,C.green,9,1.6)}${tc(180,482,'New Observation',15.5,C.ink,'font-weight="700"')}${tc(180,498,'new video frames',13,C.muted)}</g>
   <path class="gr-loop gr-loop-prev" d="M330 261H372V52H360" fill="none" stroke="${C.purple}" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#${id}-p)"/>${tc(364,170,'becomes previous graph',12.5,'#5b4370','font-weight="600" transform="rotate(-90 364 170)"')}
   <path class="gr-loop gr-loop-video" d="M90 484H6V23H66" fill="none" stroke="${C.green}" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#${id}-g)"/>${tc(16,260,'updates the video',12.5,C.greenD,'font-weight="600" transform="rotate(-90 16 260)"')}
   ${arr('M180 506V524',id)}
   <g data-gr="done"><rect x="125" y="526" width="110" height="34" rx="17" fill="${C.greenL}" stroke="${C.greenD}" stroke-width="1.8"/>${tc(180,548,'✓ Done',17,C.greenD,'font-weight="700"')}</g>
  </svg>`;
 }

 /* ---------- Right top: tabletop scene ---------- */
 function scene(id){
  const cup=(cx,c,dark,label,k)=>`<g class="gr-cup" data-cup="${k}"><g class="gr-cup-move"><ellipse cx="${cx}" cy="170" rx="44" ry="8" fill="#1d2733" opacity=".18"/><path d="M${cx-40} 168L${cx-28} 92Q${cx} 84 ${cx+28} 92L${cx+40} 168Q${cx} 178 ${cx-40} 168Z" fill="${c}"/><ellipse cx="${cx}" cy="92" rx="28" ry="7" fill="${dark}"/><path d="M${cx-30} 120Q${cx-26} 150 ${cx-33} 162" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none"/></g>${tc(cx,206,label,15,dark,'font-weight="700"')}</g>`;
  const cube=`<g class="gr-cube"><path d="M0 -14L14 -7L0 0L-14 -7Z" fill="#eef2f7" stroke="#9aa6b2"/><path d="M-14 -7L0 0V16L-14 9Z" fill="#c9d3de" stroke="#9aa6b2"/><path d="M14 -7L0 0V16L14 9Z" fill="#aeb9c6" stroke="#9aa6b2"/></g>`;
  const grip=`<g class="gr-grip"><rect x="-5" y="-150" width="10" height="122" fill="#7d8b9b"/><rect x="-22" y="-32" width="44" height="10" rx="3" fill="#5f6f80"/><path d="M-20 -24V-6M20 -24V-6" stroke="#5f6f80" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<svg class="gr-scene-svg" viewBox="0 0 760 230" role="img" aria-label="Vision-only tabletop scene: the cube is hidden under one of three cups; the robot moves each cup aside to the black zone and finds the cube under C3" xmlns="http://www.w3.org/2000/svg">
   ${box(4,4,752,222,'#f6f8fa','#c9d6e2',10,1.4)}<text x="20" y="30" font-size="15" fill="${C.blue}" font-weight="700">Video · RGB</text>
   <path d="M40 120H720L744 206H16Z" fill="#cfd6de"/>
   <g class="gr-zone"><path d="M540 158H708L716 196H532Z" fill="#141a21" stroke="#5f6f80"/>${tc(624,218,'Black Zone',13.5,C.ink,'font-weight="600"')}</g>
   <g class="gr-cube-wrap" transform="translate(410 168)">${cube}</g>
   ${cup(130,'#e48f8a','#c0605a','C1',1)}${cup(270,'#7fb0e3','#3f7fc0','C2',2)}${cup(410,'#8ccaa0','#4f9a68','C3',3)}
   ${[1,2,3].map(k=>`<g class="gr-grip-wrap" data-grip="${k}">${grip}</g>`).join('')}
   <g class="gr-probs">${[[130,'0.33'],[270,'0.33'],[410,'0.33']].map(([x,p],i)=>`<g data-prob="${i+1}">${box(x-24,52,48,22,'#fff',C.line,11,1)}${tc(x,68,p,13,C.ink,'font-weight="700"')}</g>`).join('')}</g>
   <g class="gr-note gr-note-miss1">${box(80,130,100,24,'#fbe1de',C.red,12,1.2)}${tc(130,147,'✗ no cube',13,'#9c3b33','font-weight="700"')}</g>
   <g class="gr-note gr-note-miss2">${box(220,130,100,24,'#fbe1de',C.red,12,1.2)}${tc(270,147,'✗ no cube',13,'#9c3b33','font-weight="700"')}</g>
   <g class="gr-note gr-note-hit">${box(330,112,160,24,C.greenL,C.green,12,1.2)}${tc(410,129,'✓ cube was under C3',13,C.greenD,'font-weight="700"')}</g>
   <g class="gr-note gr-note-done">${box(540,40,160,26,C.greenL,C.greenD,13,1.4)}${tc(620,58,'✓ Cube located',14,C.greenD,'font-weight="700"')}</g>
  </svg>`;
 }

 /* ---------- Right bottom-left: belief graph per stage ---------- */
 const G=[
  ['G₀','Initial Belief Graph','Move Cup 1 aside'],['G₁','Pruned: not under C1','Move Cup 2 aside'],['G₂','Pruned: not under C2','Move Cup 3 aside'],
  ['G₃','Cube was under C3','Report the cube'],['G₄','Final Graph','Cube located · 3 inspections']];
 function graphCard(i){
  const [g,title,act]=G[i],node=(x,y,l,c,dashed)=>`<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${c}" stroke-width="2" ${dashed?'stroke-dasharray="4 3"':''}/>${tc(x,y+4,l,11,c,'font-weight="700"')}`;
  const rnode=(x,y,l)=>`${box(x-40,y-14,80,28,C.greenL,C.green,7,1.4)}${tc(x,y+5,l,12.5,C.greenD,'font-weight="700"')}`;
  const dash=(x1,y1,x2,y2,c,p)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/>${p?tc((x1+x2)/2+(x2<x1?-16:x2>x1?16:14),(y1+y2)/2,p,11,c,'font-weight="700"'):''}`;
  const gone=(x,l,c)=>`<g opacity=".3">${node(x,150,l,c)}</g>${tc(x,184,'✗',16,C.red,'font-weight="700"')}`;
  const cx=150,cy=72;let body='',cube=node(cx,cy,'Cube',C.purple);
  if(i===0){cube=node(cx,cy,'?',C.purple,true)+tc(cx+48,cy-6,'location',10.5,C.muted)+tc(cx+48,cy+7,'unknown',10.5,C.muted);body=dash(cx,cy+17,70,140,C.red,'.33')+dash(cx,cy+17,150,140,C.blue,'.33')+dash(cx,cy+17,230,140,C.green,'.33')+node(70,150,'C1',C.red)+node(150,150,'C2',C.blue)+node(230,150,'C3',C.green);}
  if(i===1){cube=node(cx,cy,'?',C.purple,true);body=gone(70,'C1',C.red)+dash(cx,cy+17,150,140,C.blue,'.50')+dash(cx,cy+17,230,140,C.green,'.50')+node(150,150,'C2',C.blue)+node(230,150,'C3',C.green);}
  if(i===2){cube=node(cx,cy,'?',C.purple,true);body=gone(70,'C1',C.red)+gone(150,'C2',C.blue)+dash(cx,cy+17,230,140,C.green,'1.0')+node(230,150,'C3',C.green);}
  if(i>=3)body=`<path d="M${cx} ${cy+17}L222 136" stroke="${C.green}" stroke-width="3"/>${tc(214,100,'was under',11,C.greenD,'font-weight="700"')}${node(230,150,'C3',C.green)}<path d="M${cx-6} ${cy+17}L90 136" stroke="${C.green}" stroke-width="3"/>${tc(92,104,'on',11,C.greenD,'font-weight="700"')}${rnode(80,150,'Table')}`;
  const done=i===4;
  return `<g class="gr-card" data-card="${i}">${box(4,4,292,252,'#fff',done?C.greenD:'#c9d6e2',10,done?2:1.4)}<text x="14" y="31" font-size="15" fill="${C.muted}">${g}</text><text x="40" y="31" font-size="18" fill="${C.ink}" font-weight="700">${title}</text>${body}${cube}${box(30,196,240,44,done?C.greenL:C.orangeL,done?C.greenD:C.orange,9,1.6)}${tc(150,224,act,done?14:15,done?C.greenD:'#9a5a12','font-weight="700"')}</g>`;
 }
 const graphSvg=()=>`<svg class="gr-graph-svg" viewBox="0 0 300 260" role="img" aria-label="Belief graph at the current stage" xmlns="http://www.w3.org/2000/svg"><rect class="gr-card-frame" x="4" y="4" width="292" height="252" rx="10" fill="#fff" stroke="#c9d6e2" stroke-width="1.4"/>${G.map((_,i)=>graphCard(i)).join('')}</svg>`;

 /* ---------- Right bottom-right: JSON per stage ---------- */
 const J=[
  ['Stage 1 — Initial Graph','The cube is not visible, so every cup is equally likely.',`{
  "goal": ["locate", "cube_1"],
  "observation": {"video": "cube_not_visible"},
  "belief_edges": [
    ["cube_1", "possibly_under", "cup_1", 0.33],
    ["cube_1", "possibly_under", "cup_2", 0.33],
    ["cube_1", "possibly_under", "cup_3", 0.33]
  ],
  "next_action": {"type": "move_aside", "target": "cup_1"}
}`],
  ['Stage 2 — Move Cup 1 Aside','Cup 1 goes to the black zone: no cube underneath.',`{
  "action_done": {"type": "move_aside", "object": "cup_1",
                  "target": "black_zone"},
  "observation": {"under": "cup_1", "cube_detected": false},
  "graph_edit": {
    "remove_edges": [["cube_1", "possibly_under", "cup_1"]],
    "update_beliefs": {"cup_2": 0.50, "cup_3": 0.50}
  },
  "next_action": {"type": "move_aside", "target": "cup_2"}
}`],
  ['Stage 3 — Move Cup 2 Aside','Cup 2 goes to the black zone: no cube underneath.',`{
  "action_done": {"type": "move_aside", "object": "cup_2",
                  "target": "black_zone"},
  "observation": {"under": "cup_2", "cube_detected": false},
  "graph_edit": {
    "remove_edges": [["cube_1", "possibly_under", "cup_2"]],
    "update_beliefs": {"cup_3": 1.00}
  },
  "next_action": {"type": "move_aside", "target": "cup_3"}
}`],
  ['Stage 4 — Move Cup 3 Aside','The cube was under Cup 3.',`{
  "action_done": {"type": "move_aside", "object": "cup_3",
                  "target": "black_zone"},
  "observation": {"under": "cup_3", "cube_detected": true},
  "graph_edit": {
    "remove_edges": [["cube_1", "possibly_under", "cup_3"]],
    "add_edges": [["cube_1", "was_under", "cup_3"],
                  ["cube_1", "on", "table"]]
  },
  "next_action": {"type": "report", "target": "cube_1"}
}`],
  ['Stage 5 — Final Graph','Vision alone needed three inspections to find the cube.',`{
  "final_graph": {
    "nodes": ["cube_1", "cup_3", "table"],
    "edges": [["cube_1", "was_under", "cup_3"],
              ["cube_1", "on", "table"]]
  },
  "inspections_needed": 3,
  "status": "cube_located"
}`]];
 const hl=src=>src.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/("[^"]*")(\s*:)/g,'<span class="gr-k">$1</span>$2').replace(/(:\s*|\[\s*|,\s*)("[^"]*")/g,'$1<span class="gr-s">$2</span>').replace(/\b(true|false|\d+\.\d+|\d+(?=\s*,|\s*$))\b/gm,'<span class="gr-n">$1</span>');
 const jsonPanels=()=>J.map(([t,sub,src],i)=>`<section class="gr-json-panel" data-json="${i}"><h3>${t}</h3>${sub?`<p>${sub}</p>`:''}<pre>${hl(src)}</pre></section>`).join('');

 const steps=['Title only','System flow','Stage 1 · Cube location unknown','Stage 2 · Move Cup 1 aside','Stage 3 · Move Cup 2 aside','Stage 4 · Cube was under Cup 3','Stage 5 · Final graph'];
 const active=[[],[],['sensors','empty','vlm','belief','plan'],['plan','ctrl','obs','vlm'],['plan','ctrl','obs','vlm'],['ctrl','obs','vlm','belief','plan'],['done']];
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
 const seqFor=n=>n===2?[[0,['sensors','empty']],[0.8,['sensors','empty','vlm']],[1.6,['vlm','belief','plan'],{plan:0}],[2.4,['belief','empty'],{prev:0}],[3.0,['plan','ctrl']]]:n>=3&&n<=5?loopSeq(n-2):[[0,active[n]]];
 const sub=k=>String(k).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
 function update(el,step,editing){
  const last=steps.length-1,n=editing?last:Math.max(0,Math.min(last,step)),st=n-2;
  el.classList.add('graph-reasoning-slide');el.dataset.grStep=String(n);
  (el._grTimers||[]).forEach(clearTimeout);el._grTimers=[];
  const vid=el.querySelector('[data-video-label]'),prev=el.querySelector('[data-prev-label]');
  const setOn=keys=>el.querySelectorAll('[data-gr]').forEach(g=>g.classList.toggle('on',keys.includes(g.dataset.gr)));
  const flash=key=>{const g=el.querySelector(`[data-gr="${key}"]`);if(!g)return;g.classList.remove('gr-flash');void g.getBoundingClientRect();g.classList.add('gr-flash');};
  // labels at the start of this stage
  const t0=Math.max(0,n-3);if(vid)vid.textContent=`Video · t = ${n>=3?Math.min(t0,3):0}`;const showPrev=k=>{el.querySelectorAll('[data-prev-mini]').forEach(g=>g.style.display=g.dataset.prevMini===String(k)?'':'none');if(prev)prev.textContent=k==='empty'?'∅ (empty)':`G${sub(k)}`;};showPrev(n<=2?'empty':Math.min(n-3,3));const plan=el.querySelector('[data-plan-label]');const setPlan=k=>{if(plan)plan.textContent=planText[Math.max(0,Math.min(4,k))];};setPlan(n<=2?0:n-3);
  const seq=editing?[[0,active[n]]]:seqFor(n);
  const card=el.querySelector('[data-card].on'),json=el.querySelector('[data-json].on');
  const flowPath=(cls,t)=>{el._grTimers.push(setTimeout(()=>el.querySelector(cls)?.classList.add('flowing'),Math.max(0,t-600)));el._grTimers.push(setTimeout(()=>el.querySelector(cls)?.classList.remove('flowing'),t+900));};el.querySelectorAll('.gr-loop').forEach(p=>p.classList.remove('flowing'));seq.forEach(([t,,lab])=>{if(lab&&lab.video!=null)flowPath('.gr-loop-video',t*1000);if(lab&&lab.prev!=null)flowPath('.gr-loop-prev',t*1000);});seq.forEach(([t,keys,lab])=>{el._grTimers.push(setTimeout(()=>{setOn(keys);if(lab&&lab.video!=null&&vid){vid.textContent=`Video · t = ${lab.video}`;flash('sensors');}if(lab&&lab.prev!=null){showPrev(lab.prev);flash('empty');}if(lab&&lab.plan!=null){setPlan(lab.plan);flash('plan');}},t*1000));});
  el.querySelectorAll('[data-card]').forEach(g=>g.classList.toggle('on',Number(g.dataset.card)===st));
  el.querySelectorAll('[data-json]').forEach(g=>g.classList.toggle('on',Number(g.dataset.json)===st));
  const outAt=n===2?1.6:n>=3&&n<=5?3.6:0;el.style.setProperty('--gr-out-delay',outAt+'s');
  const probs=st===1?['','0.50','0.50']:st===2?['','','1.00']:['0.33','0.33','0.33'];el.querySelectorAll('[data-prob]').forEach(g=>{const k=Number(g.dataset.prob)-1;g.querySelector('text').textContent=probs[k];g.classList.toggle('gone',!probs[k]);});const s2=el.querySelector('.scene-state');if(s2)s2.textContent=`${step+1} / ${steps.length} · ${steps[n]}`;
  const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';}
 }
 window.VLA_SCENES['scene-to-action']={render,maxStep:steps.length-1,update};
})();
