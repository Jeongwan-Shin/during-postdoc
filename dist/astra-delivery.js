/* Robotics page 36: ASTRA in the loop, one scenario run twice.
   Roles: ASTRA only decides (which memory to read, which command to send). The Main Server talks to LeKiwi,
   reads/writes memory and hands the results to ASTRA. LeKiwi senses and acts.
   Trial 1 follows the 13-step message sequence; trial 2 reuses memory and goes straight to E4 412. */
(() => {
 'use strict';
 // Each step: [label, message lines, active edges, active tools, robot state, map state]
 const S=[
  ['Title only',[],[],[],'lab','fog'],
  ['User gives the command',['① User → Main Server','“Fetch the package','from E4 412.”'],['user'],[],'lab','fog'],
  ['Main Server requests sensor data',['② Main → LeKiwi','request sensor data'],['m2l'],[],'lab','fog'],
  ['LeKiwi sends its observations',['③ LeKiwi → Main','camera · radar ·','odometry · state'],['l2m'],[],'lab','fog'],
  ['Main Server forwards the context to ASTRA',['④ Main → ASTRA','task + sensor context'],['m2a'],[],'lab','fog'],
  ['ASTRA asks for a memory search',['⑤ ASTRA → Main','search memory:','Map'],['a2m'],[],'lab','fog'],
  ['Main Server: nothing in Map Memory',['⑥ Main → ASTRA','Map memory is empty'],['m2mem','mem2m','m2a'],[],'lab','fog'],
  ['ASTRA: move LeKiwi and collect the map',['⑦ ASTRA → Main','move LeKiwi and','collect the map'],['a2m'],[],'lab','fog'],
  ['Main Server and LeKiwi explore the rooms',['⑧ Main ⇄ LeKiwi','explore rooms,','build the map'],['m2l','l2m'],['nav','vlm'],'explore','clearing'],
  ['LeKiwi finds the box',['⑨ LeKiwi → Main','box found in E4 412'],['l2m'],['vlm'],'room','clear'],
  ['Main Server reports the box to ASTRA',['⑩ Main → ASTRA','box found · location'],['m2a'],[],'room','clear'],
  ['ASTRA asks for grasp and return memory',['⑪ ASTRA → Main','search memory for','grasp + return'],['a2m'],[],'room','clear'],
  ['Main Server returns Instruction + Action memory',['⑫ Main → ASTRA','Instruction + Action','memory results'],['m2mem','mem2m','m2a'],[],'room','clear'],
  ['ASTRA sends the tool calls through Main Server',['⑬ ASTRA → Main','→ LeKiwi: grasp(box),','navigate(user)'],['a2m','m2l'],['vla','nav'],'return','clear'],
  ['Request 2: Main Server finds the map in memory',['Request 2 · Main','→ ASTRA: Map +','Episode memory','(E4 412 known)'],['user','m2mem','mem2m','m2a'],[],'lab2','clear'],
  ['ASTRA → Main → LeKiwi: go straight there',['ASTRA → Main','→ LeKiwi: go direct,','grasp(box), return'],['a2m','m2l'],['nav','vla'],'direct','clear']
 ];
 // Agent Action log (what LeKiwi actually did) and the step at which each line appears.
 const actions=[[1,'request','fetch package from E4 412 → user'],[8,'explore','E4 410 ✗ → E4 411 ✗ → E4 412 ✓'],[9,'perceive','box found · right shelf'],[13,'deliver','grasp ✓ · navigate(user) ✓'],[14,'request','same request again'],[15,'direct','navigate(E4 412) → grasp → deliver ✓']];
 // Memory rows [map, action, episode, instruction] after each step.
 const memAt=n=>[
  n<8?'—':n<9?'Lab, E4 410, E4 411, E4 412 · doors':'rooms + box @ E4 412 shelf',
  n<13?'grasp(box) · top-down, SO-101':n<15?'grasp(box) ✓ · navigate(user) ✓':'reused: grasp ✓ · direct route ✓',
  n<13?'—':n<15?'#1 explored 3 rooms · delivered':'#2 direct route · delivered',
  n<1?'hand items to user @ Lab':'+ fetch box from E4 412 → user'
 ];
 const reads={6:[0],12:[1,3],14:[0,2]};
 const memNames=['Map','Action','Episode','Instruction'];
 const t=(x,y,v,size,fill,w=500,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-weight="${w}" fill="${fill}">${v}</text>`;
 const box=(key,x,y,w,h,fill,stroke,inner,r=10)=>`<g class="ad-node" data-ad-node="${key}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>${inner}</g>`;
 const edge=(id,key,d,color)=>`<path class="ad-edge" data-ad-edge="${key}" d="${d}" fill="none" stroke="${color}" stroke-width="2.6" marker-end="url(#${id}-${key})"/>`;
 const marker=(id,key,color)=>`<marker id="${id}-${key}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker>`;
 const E={user:['M105 56V80','#d98f86'],m2l:['M80 206V244','#418cb6'],l2m:['M140 244V206','#84669e'],m2a:['M193 118H236','#418cb6'],a2m:['M238 168H195','#9475ad'],m2mem:['M18 150H8V470H18','#418cb6'],mem2m:['M210 392V196H195','#8aa1b4']};
 function pipeline(id){
  const mbox=(key,x,y,title,l1,l2)=>box(key,x,y,164,56,'#f3f7fa','#8aa1b4',t(x+82,y+20,title,'13.5','#2f5574',750)+t(x+82,y+36,l1,'11','#6d8497')+t(x+82,y+50,l2,'11','#6d8497'),8);
  const chip=(key,x,label,fill,stroke,c)=>`<g class="ad-chip" data-ad-tool="${key}"><rect x="${x}" y="318" width="52" height="30" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>${label.map((l,i)=>t(x+26,331+i*11,l,'9.6',c,700)).join('')}</g>`;
  return `<svg class="ad-flow" viewBox="0 0 380 556" role="img" aria-label="Message flow between the user, Main Server, ASTRA, LeKiwi and memory" xmlns="http://www.w3.org/2000/svg">
   <defs>${Object.entries(E).map(([k,[,c]])=>marker(id,k,c)).join('')}</defs>
   ${box('user',20,4,340,50,'#fbe1de','#d98f86',t(34,24,'User','14','#b5584d',700,'start')+t(34,43,'“Go to E4 412, find the package and bring it to me.”','12','#5a3a36',500,'start'))}
   ${box('main',20,84,173,120,'#eaf2fb','#418cb6',t(106,108,'Main Server','17','#19518b',750)+t(106,130,'fuses LeKiwi sensors','11.5','#4c6f8c')+t(106,146,'infers the current task','11.5','#4c6f8c')+t(106,166,'moves LeKiwi','11.5','#19518b',650)+t(106,182,'reads / writes memory','11.5','#19518b',650))}
   ${box('astra',238,84,122,120,'#f1ecf8','#9475ad',t(299,108,'ASTRA','17','#6d4f88',750)+t(299,130,'decides only:','11.5','#7d6690')+t(299,148,'which memory','11.5','#6d4f88',650)+t(299,164,'to search','11.5','#6d4f88',650)+t(299,182,'which command','11.5','#6d4f88',650)+t(299,196,'to send','11.5','#6d4f88',650))}
   ${t(215,112,'context','9','#418cb6',650)}${t(215,162,'command','9','#9475ad',650)}
   ${box('lekiwi',20,246,173,110,'#f5f0fa','#84669e',t(106,270,'LeKiwi','16','#5f4479',750)+t(106,288,'senses · acts','11.5','#76608c')+t(106,306,'skills','10','#8f7aa3',600))}
   ${chip('nav',26,['Navigate'],'#e7f0e1','#78ad73','#3f7a3a')}${chip('vlm',80,['Perceive','VLM'],'#eee0f0','#9475ad','#6d4f88')}${chip('vla',134,['Grasp','VLA'],'#fff3cf','#d9a521','#8a6510')}
   <g class="ad-now"><rect x="226" y="246" width="134" height="110" rx="10" fill="#fff" stroke="#c8d6e2" stroke-width="1.6" stroke-dasharray="4 3"/>${t(293,266,'NOW','10.5','#8aa1b4',750)}<text data-ad-msg x="293" y="290" text-anchor="middle" font-size="11.5" fill="#2f5574"></text></g>
   ${Object.entries(E).map(([k,[d,c]])=>edge(id,k,d,c)).join('')}
   <text x="4" y="318" font-size="10.5" fill="#6d8497" transform="rotate(-90 4 318)" text-anchor="middle">query memory</text>
   <text x="218" y="378" font-size="10" fill="#6d8497" text-anchor="start">results</text>
   <rect x="20" y="392" width="340" height="160" rx="10" fill="#fff" stroke="#8aa1b4" stroke-width="2" stroke-dasharray="6 4"/>
   ${t(190,410,'Memory','14','#2f5574',750)}
   ${mbox('m-map',28,418,'Map Memory','rooms · doors','object locations')}
   ${mbox('m-action',188,418,'Action Memory','skill calls','and their outcomes')}
   ${mbox('m-episode',28,482,'Episode Memory','whole task runs','route · result')}
   ${mbox('m-instr',188,482,'Instruction Memory','user requests','and preferences')}
  </svg>`;
 }
 function scene(){
  const room=(k,x,y,w,h,label,door,known)=>`<g data-ad-room="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#c3d2de" stroke-width="2"/><path d="M${door} ${y+h}h40" stroke="#fff" stroke-width="4"/>${t(x+w/2,y+22,label,'15','#2f5574',700)}${known?'':`<g class="ad-fog"><rect x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="5" fill="#dfe6ec"/>${t(x+w/2,y+h/2+10,'?','30','#a4b4c2',700)}</g>`}</g>`;
  const miss=(x,y,k)=>`<g class="ad-miss ad-miss-${k}">${t(x,y,'no package','12','#9a6b66',650)}<path d="M${x-7} ${y-30}l14 14m0 -14l-14 14" stroke="#d98f86" stroke-width="2.6" stroke-linecap="round"/></g>`;
  return `<svg class="ad-scene-svg" viewBox="0 0 700 262" role="img" aria-label="Floor plan with the Lab, the corridor and rooms E4 410, E4 411 and E4 412" xmlns="http://www.w3.org/2000/svg">
   <rect x="0" y="0" width="700" height="262" rx="10" fill="#f7fafc"/>
   <rect x="20" y="162" width="660" height="88" rx="6" fill="#eef3f7"/>${t(350,240,'Corridor','13','#93a6b6')}
   ${room('lab',20,14,180,136,'Lab',95,true)}${room('410',220,14,110,136,'E4 410',255)}${room('411',345,14,110,136,'E4 411',380)}${room('412',470,14,210,136,'E4 412',520)}
   ${miss(275,128,'a')}${miss(400,128,'b')}
   <g><circle cx="58" cy="78" r="11" fill="#fbe1de" stroke="#d98f86" stroke-width="2"/><path d="M58 90V112M46 98L58 94L70 98M58 112L50 128M58 112L66 128" stroke="#d98f86" stroke-width="4.5" stroke-linecap="round" fill="none"/>${t(58,62,'User','12','#b5584d',700)}</g>
   <rect x="602" y="44" width="68" height="14" rx="3" fill="#d9e3eb"/>
   <g class="ad-pkg-shelf"><rect x="620" y="58" width="32" height="24" rx="3" fill="#e7b867" stroke="#b9883a" stroke-width="1.6"/><path d="M636 58V82" stroke="#fff4d6" stroke-width="3"/></g>
   <g class="ad-found"><rect x="612" y="50" width="48" height="40" rx="5" fill="none" stroke="#e0301e" stroke-width="2.6"/>${t(636,106,'box found','12','#c0392b',700)}</g>
   <path class="ad-route ad-route-explore" d="M128 100V200H275V92V200H400V92V200H540V100" fill="none" stroke="#d98f86" stroke-width="3" stroke-dasharray="6 6" stroke-linejoin="round"/>
   <path class="ad-route ad-route-direct" d="M128 100V196H540V100" fill="none" stroke="#78ad73" stroke-width="3.4" stroke-dasharray="8 6" stroke-linejoin="round"/>
   <g class="ad-robot"><g class="ad-scan">${[0,1].map(i=>`<path d="M30 -14A34 34 0 0 1 30 14" transform="scale(${1.2+i*.9})" fill="none" stroke="#d98f86" stroke-width="${2.4-i*.6}" stroke-linecap="round" style="animation-delay:${i*.35}s"/>`).join('')}</g>
    <circle r="17" fill="#fff" stroke="#84669e" stroke-width="2.6"/><path d="M0 -3L10 -12L19 -6" fill="none" stroke="#5f4479" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><text y="-25" text-anchor="middle" font-size="12" font-weight="750" fill="#5f4479" stroke="#f7fafc" stroke-width="3" paint-order="stroke">LeKiwi</text><circle cx="-7" cy="5" r="3" fill="#294d6b"/>
    <g class="ad-pkg-carried"><rect x="-11" y="-2" width="22" height="16" rx="2.5" fill="#e7b867" stroke="#b9883a" stroke-width="1.4"/><path d="M0 -2V14" stroke="#fff4d6" stroke-width="2.4"/></g>
   </g>
   <text x="684" y="252" text-anchor="end" font-size="13" font-weight="700" fill="#6d8497" data-ad-trial></text>
  </svg>`;
 }
 function panels(){
  return `<div class="ad-bottom"><div class="ad-panel ad-actions"><div class="ad-head"><b>Agent Action</b><span>what LeKiwi actually did</span></div>
   <ol>${actions.map(([at,tag,txt])=>`<li data-ad-act="${at}"><span class="ad-tag ad-tag-${tag}">${tag}</span><code>${txt}</code></li>`).join('')}</ol></div>
   <div class="ad-panel ad-memory"><div class="ad-head"><b>Memory</b><span><i class="ad-w"></i>write <i class="ad-r"></i>read</span></div>
   <dl>${memNames.map((k,i)=>`<div data-ad-mem="${i}"><dt>${k}</dt><dd><code></code></dd></div>`).join('')}</dl></div></div>`;
 }
 function render(s,edit){
  const id='ad-'+s.id.replace(/[^a-z0-9-]/gi,'');
  return `<div class="alignment-heading vla-heading ad-heading">${edit('title',s.title,'h1','alignment-title')}</div>
   <div class="ad-layout" data-demo-interactive><div class="ad-left">${pipeline(id)}</div>
    <div class="ad-right"><div class="ad-scene">${scene()}</div>${panels()}</div></div>
   <div class="alignment-tools vla-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 const nodesFor=edges=>{const m={user:['user','main'],m2l:['main','lekiwi'],l2m:['lekiwi','main'],m2a:['main','astra'],a2m:['astra','main'],m2mem:['main','mem'],mem2m:['mem','main']};return [...new Set(edges.flatMap(e=>m[e]))];};
 function update(el,step,editing){
  const last=S.length-1,n=editing?last:Math.max(0,Math.min(last,step)),[label,msg,edges,tools,robot,map]=S[n];
  el.classList.add('vla-slide','ad-slide');Object.assign(el.dataset,{ad:String(n),adRobot:robot,adMap:map,adPhase:n>=14?'2':'1'});
  el.classList.toggle('ad-scan-on',n===9);el.classList.toggle('ad-found-on',n>=9&&n<=12);
  const on=nodesFor(edges);
  el.querySelectorAll('[data-ad-node]').forEach(g=>{const k=g.dataset.adNode;g.classList.toggle('on',on.includes(k)||(k.startsWith('m-')&&(reads[n]||[]).map(i=>['m-map','m-action','m-episode','m-instr'][i]).includes(k)));});
  el.querySelectorAll('[data-ad-edge]').forEach(p=>p.classList.toggle('on',edges.includes(p.dataset.adEdge)));
  el.querySelectorAll('[data-ad-tool]').forEach(g=>g.classList.toggle('on',tools.includes(g.dataset.adTool)));
  const m=el.querySelector('[data-ad-msg]');if(m)m.innerHTML=msg.map((l,i)=>`<tspan x="293" dy="${i?16:0}" ${i?'':'font-weight="750" fill="#19518b"'}>${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</tspan>`).join('');
  const tr=el.querySelector('[data-ad-trial]');if(tr)tr.textContent=n===0?'':n<14?'Trial 1 · no map memory':'Trial 2 · with memory';
  el.querySelectorAll('[data-ad-act]').forEach(li=>{const k=Number(li.dataset.adAct);li.classList.toggle('on',k<=n);li.classList.toggle('new',k===n);});
  const now=memAt(n),prev=n>0?memAt(n-1):now;
  el.querySelectorAll('[data-ad-mem]').forEach(row=>{const i=Number(row.dataset.adMem);row.querySelector('code').textContent=now[i];row.classList.toggle('empty',now[i]==='—');row.classList.toggle('write',n>0&&now[i]!==prev[i]);row.classList.toggle('read',(reads[n]||[]).includes(i));});
  const st=el.querySelector('.scene-state');if(st)st.textContent=`${step+1} / ${S.length} · ${label}`;
  const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';}
 }
 window.VLA_SCENES['astra-delivery']={render,maxStep:S.length-1,update};
})();
