/* Figure 1(c), redrawn as independent SVG objects. No raster fragments. */
(() => {
  const {C,doppler,txt,frost,flame,layer,block,edge,tokenRow,escape}=window.MOTION_SVG;
  const stages=['Stage 1 · Radar points and text prompt','Stage 1 · Train mmLIP with a frozen text encoder','Stage 1 · Radar and text feature tokens','Stage 1 · Token-level contrastive loss','Stage 1 · Target–word correspondence','Stage 1 complete','Stage 2 · Radar observations','Stage 2 · Freeze the pre-trained mmLIP encoder','Stage 2 · Train the projector','Stage 2 · Connect radar and text to the frozen LLM','Stage 2 · Projector space to LLM space','Stage 2 complete','Two-stage training complete'];
  const pts=(xs,y,cols=doppler)=>xs.map((x,i)=>cols[i%cols.length]===doppler[5]?`<rect x="${x-7}" y="${y-7}" width="14" height="14" rx="2" fill="${cols[i%cols.length]}" stroke="#9aaaba"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="${cols[i%cols.length]}"/>`).join('');
  const prompt=(x,y)=>`<g role="group" aria-label="Text prompt"><rect x="${x-26}" y="${y-22}" width="52" height="30" rx="7" fill="#fff5d4"/>${txt(x,y,'Hₜ',22,'text-anchor="middle" class="motion-math"')}${txt(x,y+28,'Text prompt',13,'text-anchor="middle" class="text-prompt-caption"')}</g>`;
  const legend=()=>`<g class="motion-legend">${flame(175,419)}${txt(189,424,'Trainable',12)}${frost(287,419)}${txt(301,424,'Frozen',12)}</g>`;
  const defs=id=>`<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.line}"/></marker><marker id="${id}-semantic" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#cc6f64"/></marker></defs>`;
  function ground(x,y,w=170){let d='';for(let i=0;i<=4;i++){const t=i/4;d+=`<path d="M${x+w*t} ${y+15*t}l-32 29M${x-32*t} ${y+29*t}l${w} 15"/>`;}return `<g class="motion-ground">${d}<path class="motion-axis" d="M${x} ${y}l${w+8} 16M${x} ${y}l-37 33M${x} ${y}V${y-112}"/></g>`;}
  function tokenMath(x,cy,modality,batch,index=''){
    return `<text class="token-math" x="${x}" y="${cy+5}" font-size="16" text-anchor="middle" aria-label="z ${modality}${index?' '+index:''}, batch ${batch}">z<tspan baseline-shift="sub" font-size="9">${modality}${index?','+index:''}</tspan><tspan baseline-shift="super" font-size="10">(${batch})</tspan></text>`;
  }
  function semanticArrow(x1,y1,r1,x2,y2,r2,id){
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
    return `<path class="semantic-edge" pathLength="1" d="M${x1+ux*(r1+5)} ${y1+uy*(r1+5)}L${x2-ux*(r2+5)} ${y2-uy*(r2+5)}" marker-start="url(#${id}-semantic)" marker-end="url(#${id}-semantic)"/>`;
  }
  function semantic(id){
    const words=[[388,224,'raise'],[535,231,'hand'],[387,310,'right'],[550,314,'None']];
    return layer(4,`<g class="ours-semantic" role="group" aria-label="Target-to-word alignment and clutter">${ground(422,337,134)}${words.map(([x,y,t],i)=>`${semanticArrow(i<3?455:494,i<3?282:339,i<3?14:8,x,y+13,12,id)}<circle cx="${x}" cy="${y+13}" r="12" fill="${i<3?'#fff5c7':'white'}" stroke="#677684"/>${txt(x,y-7,t,16,'text-anchor="middle"')}`).join('')}<circle cx="455" cy="282" r="14" fill="#f5c51e"/>${txt(455,365,'Target',13,'text-anchor="middle" class="motion-muted"')}<rect x="488" y="332" width="13" height="13" rx="2" fill="#f1f4f6" stroke="#9cabb5"/><rect x="532" y="341" width="13" height="13" rx="2" fill="#f1f4f6" stroke="#9cabb5"/>${txt(528,385,'Clutter',13,'text-anchor="middle" class="motion-muted"')}</g>`,'Point–word correspondence');
  }
  function stage1(id){
    const xs=[157,181,205,229,253,277,301,325];
    const radarColors=[...doppler.slice(0,5),doppler[5],doppler[5],doppler[3]];
    const radarTokens=[160,216,272,328].map((x,i)=>`<g class="ours-traveler labeled-feature-token" data-pretrain-token="${i}" style="--delay:${i*70}ms"><rect x="${x-21}" y="42" width="42" height="32" rx="4" fill="${i%2?'#eee38b':'#95c9b8'}"/>${tokenMath(x,58,'r',i<2?'1':'B',i%2?'N':'1')}</g>`).join('');
    let matrix='';for(let r=0;r<4;r++)for(let c=0;c<8;c++)matrix+=`<rect class="contrastive-cell ${Math.floor(c/2)===r?'matched-cell':''}" style="--cell-delay:${(r+c)*40}ms" x="${136+c*28}" y="${222+r*32}" width="28" height="32" fill="${Math.floor(c/2)===r?'#c56d68':'#fafcfd'}" stroke="#899ba8" stroke-width=".8"/>`;
    return `<svg class="motion-panel ours-panel" data-ours-panel="pretrain" viewBox="0 0 590 430" role="group" aria-label="Stage 1: mmLIP pre-training with token-level contrastive alignment" xmlns="http://www.w3.org/2000/svg">${defs(id)}${txt(295,25,'Stage 1: Pre-Training',23,'text-anchor="middle" class="motion-panel-title"')}
      <g class="radar-source-targets" aria-label="Original radar input points retained">${pts(xs,48,radarColors)}${txt(116,54,'pᵢ',22,'text-anchor="middle" class="motion-math"')}</g>
      ${edge('M241 58V75',1,id)}${block(137,78,210,44,'mmLIP','#f5c4bf',true,1)}${edge('M241 123V159',2,id)}
      ${prompt(46,167)}${edge('M46 199V210',1,id)}
      ${layer(1,`<rect class="motion-block-fill" x="20" y="212" width="52" height="142" rx="4" fill="${C.cream}"/><rect class="motion-block-border" pathLength="1" x="20" y="212" width="52" height="142" rx="4"/>${txt(46,280,'Text Encoder',18,'text-anchor="middle" transform="rotate(-90 46 280)"')}${frost(59,341)}`,'Text encoder (frozen)')}
      ${edge('M73 283H81',2,id)}
      ${layer(2,radarTokens,'Point-level radar embeddings')}
      ${layer(2,[0,1,2,3].map(i=>`<g class="labeled-feature-token"><rect x="84" y="${222+i*32}" width="42" height="32" rx="4" fill="#fff5d4" stroke="#b8b08e"/>${tokenMath(105,238+i*32,'t',i===3?'B':i+1)}</g>`).join(''),'Text feature tokens')}
      ${layer(3,matrix+txt(248,375,'Contrastive loss: ℒₜₒₖₑₙ',18,'text-anchor="middle"')+txt(248,397,'Token-level radar–text alignment',14,'text-anchor="middle" class="motion-muted"'),'Token-level contrastive similarity matrix')}
      ${semantic(id)}${legend()}
    </svg>`;
  }
  function blob(cx,cy,rx,ry,col,label,labelY,step){return layer(step,`<g class="ours-space">${[1,.78,.55].map((s,i)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx*s}" ry="${ry*s}" fill="${col}" fill-opacity="${.12+i*.07}" stroke="${col}" stroke-opacity=".35"/>`).join('')}${txt(cx,labelY,label,17,'text-anchor="middle"')}</g>`,label);}
  function stage2(id){
    const xs=[45,73,101,129,157];
    const radarColors=[doppler[0],doppler[1],doppler[5],doppler[5],doppler[3]];
    const travelers=xs.map((x,i)=>`<g class="ours-traveler" data-llm-token="${i}" style="--delay:${i*70}ms"><rect x="${x-7}" y="376" width="14" height="14" rx="7" fill="${radarColors[i]}"/><rect class="ours-projected-color" x="${x-7}" y="376" width="14" height="14" rx="3" fill="#b18aba"/></g>`).join('');
    return `<svg class="motion-panel ours-panel" data-ours-panel="llm" viewBox="0 0 590 430" role="group" aria-label="Stage 2: frozen mmLIP and a trainable projector connect radar to an LLM" xmlns="http://www.w3.org/2000/svg">${defs(id)}${txt(295,25,'Stage 2: LLM-Centric Training',23,'text-anchor="middle" class="motion-panel-title"')}
      ${layer(0,`<g class="radar-source-targets" aria-label="Original radar input points retained">${pts(xs,383,radarColors)}${txt(104,411,'𝒫',23,'text-anchor="middle" class="motion-math"')}</g>`,'Radar input')}
      ${edge('M104 374V347',1,id)}${block(20,302,172,44,'mmLIP','#f5c4bf',false,1)}${edge('M104 301V266',2,id)}${block(20,219,172,46,'Projector',C.projectorLight,true,2)}${edge('M104 218V146',3,id)}
      ${block(14,94,316,49,'Large Language Model',C.cream,false,3)}${edge('M274 93V77',3,id)}
      ${layer(3,`<rect x="216" y="48" width="112" height="28" rx="6" fill="#dceff7"/>${txt(272,67,'Generated text',14,'text-anchor="middle"')}`,'Generated text')}
      ${block(231,219,100,46,'Text|Encoder','#fff5d6',false,2)}${layer(0,prompt(281,316),'Text prompt')}${edge('M281 293V268',2,id)}${edge('M281 218V146',3,id)}${tokenRow([245,263,281,299,317],173,['#fff1bd'],3)}
      ${tokenRow(xs,283,radarColors,3)}${layer(1,travelers,'Radar feature tokens moving through the model')}
      ${layer(4,ground(393,361,153)+`<g class="radar-source-targets" aria-label="Target retained in radar measurements"><circle cx="404" cy="346" r="9" fill="#f4c71d"/></g><g class="radar-clutter"><rect x="424" y="378" width="13" height="13" rx="2"/><rect x="497" y="369" width="13" height="13" rx="2"/></g>${txt(461,414,'Target & clutter',13,'text-anchor="middle" class="motion-muted"')}`,'Radar measurements and clutter')}
      ${layer(4,`<g class="ours-source-semantics" role="group" aria-label="Radar-space words: raise, hand, right, None">${[[371,296,'raise'],[452,321,'hand'],[365,382,'right'],[552,356,'None']].map(([x,y,word],i)=>`${semanticArrow(i<3?404:503,i<3?346:375,i<3?9:8,x,y,9,id)}<circle cx="${x}" cy="${y}" r="9" fill="${i<3?'#fff5c7':'white'}" stroke="#89959e"/>${txt(x,y-14,word,15,'text-anchor="middle"')}`).join('')}</g>`,'Radar-space word correspondence')}
      ${blob(508,239,68,58,C.projector,'Projector space',184,4)}${blob(428,116,65,53,'#cf865e','LLM space',49,4)}
      ${edge('M404 346L485 263',4,id,'mapping-flow')}${edge('M480 253L441 151',4,id,'mapping-flow')}
      ${layer(4,`<g class="ours-mapped-point" data-ours-map style="--map-x:81px;--map-y:-83px"><circle cx="404" cy="346" r="15" fill="#fff7d7" stroke="#96749c"/><circle cx="404" cy="346" r="9" fill="#f4c71d"/></g><circle class="ours-llm-point" cx="441" cy="151" r="10" fill="#b9e2ed" stroke="#587b8d"/>`,'Radar target mapped to projector space and LLM space')}
      ${legend()}
    </svg>`;
  }
  function render(s,editable){
    const id=`ours-${s.id.replace(/[^a-z0-9-]/gi,'')}`;
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="alignment-viewport motion-viewport"><div class="alignment-canvas motion-comparison ours-comparison" role="group" aria-label="mmLIP two-stage vector training diagram">${stage1(id+'-s1')}${stage2(id+'-s2')}</div></div><div class="alignment-takeaway scene-reveal" data-reveal="12">${editable('body',s.body,'p')}</div><div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><button class="scene-button original-figure" data-original-figure>Original Figure 1</button></div>`;
  }
  function update(el,step,editing){
    const n=editing?12:step;el.dataset.build=String(n);
    el.querySelectorAll('[data-ours-panel]').forEach(panel=>{
      const first=panel.dataset.oursPanel==='pretrain',visible=first||n>=6,local=Math.min(5,Math.max(0,first?n:n-6));
      panel.dataset.localBuild=String(local);panel.classList.toggle('panel-pending',!visible);panel.setAttribute('aria-hidden',String(!visible));
      panel.querySelectorAll('[data-reveal]').forEach(g=>{const show=visible&&Number(g.dataset.reveal)<=local;g.classList.toggle('revealed',show);g.setAttribute('aria-hidden',String(!show));});
      panel.querySelectorAll('[data-pretrain-token]').forEach(g=>{g.style.transform=`translateY(${local>=2?123:0}px)`;g.classList.toggle('is-token',local>=2);});
      panel.querySelectorAll('[data-llm-token]').forEach(g=>{g.style.transform=`translateY(${[0,-23,-100,-210,-210,-210][local]}px)`;g.classList.toggle('is-token',local>=1);g.classList.toggle('is-projected',local>=3);});
      panel.querySelectorAll('[data-ours-map]').forEach(g=>{g.style.transform=local>=4?'translate(81px,-83px)':'translate(0,0)';});
      if(visible&&!first&&innerWidth<=700&&n===6&&!editing)panel.scrollIntoView({behavior:'smooth',block:'nearest',inline:'end'});
      if(first&&n===0&&!editing)el.querySelector('.alignment-viewport').scrollLeft=0;
    });
    const takeaway=el.querySelector('.alignment-takeaway');takeaway.classList.toggle('revealed',n>=12);takeaway.setAttribute('aria-hidden',String(n<12));
    const state=el.querySelector('.scene-state');state.innerHTML=`<span>${step+1} / ${stages.length}</span><span class="build-description"> · ${escape(stages[step])}</span>`;state.setAttribute('aria-label',`${step+1} of ${stages.length}: ${stages[step]}`);
    const next=el.querySelector('[data-scene-next]');next.disabled=editing;next.textContent=step===12?'Next slide':'Reveal next';
  }
  window.MMLIP_SCENE={render,update,maxStep:12};
})();
