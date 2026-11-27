/* Click-to-explain popovers for cue words inside slide diagrams.
   Mark an SVG/HTML element with data-cue="<key>" and add an entry to CUES. */
(function(){
  const blue='#3f73d8',slate='#8d9aab',ink='#182a3b';
  function projectorArt(){
    const red='#c0392b',green='#4f8a4a',pink='#f5c4bf',pinkS='#d98f86',lav='#eee0f0',lavS='#9475ad',llm='#fff5d4',llmS='#c9a43a';
    const bx=(x,y,w,h,f,st,label,sub='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${f}" stroke="${st}" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+(sub?-2:6)}" text-anchor="middle" font-size="16" font-weight="650" fill="${ink}">${label}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+16}" text-anchor="middle" font-size="12" fill="#5d7488">${sub}</text>`:''}`;
    const ar=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7d8b9b" stroke-width="2" marker-end="url(#pj-a)"/>`;
    const L=['A','B','C'];
    // Without a projector: each mmLIP is aligned to that LLM's own text tokenizer / embeddings, then feeds that LLM.
    const left=L.map((k,i)=>{const x=14+i*116;return `<g class="cp-pop" style="--d:${.1+i*.15}s">${bx(x,36,104,52,'#eaf2fb','#418cb6','Tokenizer '+k,'LLM '+k+' text')}<path d="M${x+52} 92V116" stroke="#418cb6" stroke-width="2.2" stroke-dasharray="5 4" marker-start="url(#pj-b)" marker-end="url(#pj-b)"/><text x="${x+58}" y="108" font-size="11.5" font-weight="650" fill="#418cb6">align</text>${bx(x,120,104,52,pink,pinkS,'mmLIP-'+k,'pretrained 🔥')}${ar(x+52,174,x+52,196)}${bx(x,200,104,52,llm,llmS,'LLM '+k)}</g>`;}).join('');
    const right=`<g class="cp-pop" style="--d:.6s">${bx(410,118,120,52,pink,pinkS,'mmLIP','pretrained once')}</g>`+L.map((k,i)=>{const y=40+i*78;return `<g class="cp-pop" style="--d:${.75+i*.15}s">${ar(532,144,566,y+26)}${bx(570,y+8,62,36,lav,lavS,'Proj')}${ar(634,y+26,652,y+26)}${bx(656,y,60,52,llm,llmS,'LLM '+k)}</g>`;}).join('');
    return `<svg class="cp-art" viewBox="0 0 730 305" role="img" aria-label="Without a projector, mmLIP must be re-pretrained against each LLM text tokenizer; with projectors, one mmLIP serves every LLM" xmlns="http://www.w3.org/2000/svg">
      <defs><marker id="pj-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#7d8b9b"/></marker><marker id="pj-b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#418cb6"/></marker></defs>
      <text x="178" y="22" text-anchor="middle" font-size="18" font-weight="750" fill="${red}">Without projector</text>
      <text x="565" y="22" text-anchor="middle" font-size="18" font-weight="750" fill="${green}">With projector</text>
      ${left}<line x1="370" y1="10" x2="370" y2="300" stroke="#d3dbe4" stroke-width="2" stroke-dasharray="6 6"/>${right}
      <text x="178" y="290" text-anchor="middle" font-size="15" font-weight="600" fill="${red}">one full pretraining per LLM</text>
      <text x="565" y="290" text-anchor="middle" font-size="15" font-weight="600" fill="${green}">one mmLIP + a small projector per LLM</text>
    </svg>`;
  }
  function geometryBiasArt(){
    const lidar=[];const L=60,T=40,R=260,B=250,step=16;
    for(let x=L;x<=R;x+=step)lidar.push([x,T],[x,B]);
    for(let y=T+step;y<B;y+=step)lidar.push([L,y],[R,y]);
    const ld=lidar.map(([x,y],i)=>`<circle class="cp-pop" style="--d:${(i*0.012).toFixed(3)}s" cx="${x}" cy="${y}" r="4.6" fill="${slate}"/>`).join('');
    const radar=[[392,40],[404,48],[416,42],[555,92],[508,184],[470,218],[620,246],[630,238],[640,228]];
    const rd=radar.map(([x,y],i)=>`<circle class="cp-pop" style="--d:${(.35+i*.06).toFixed(2)}s" cx="${x}" cy="${y}" r="8" fill="${blue}"/>`).join('');
    return `<svg class="cp-art" viewBox="0 0 700 330" role="img" aria-label="The same box seen as LiDAR surface points versus sparse radar reflection points" xmlns="http://www.w3.org/2000/svg">
      <rect x="${L}" y="${T}" width="${R-L}" height="${B-T}" fill="none" stroke="${slate}" stroke-width="2" stroke-dasharray="6 6" opacity=".55"/>
      ${ld}
      <line x1="330" y1="20" x2="330" y2="270" stroke="#c3ced9" stroke-width="2" stroke-dasharray="7 7"/>
      <rect x="392" y="40" width="250" height="210" fill="none" stroke="${slate}" stroke-width="2" stroke-dasharray="8 7"/>
      ${rd}
      <text x="160" y="296" text-anchor="middle" font-size="24" font-weight="650" fill="${ink}">LiDAR Points</text>
      <text x="160" y="324" text-anchor="middle" font-size="18" fill="${slate}">Surface geometry</text>
      <text x="517" y="296" text-anchor="middle" font-size="24" font-weight="650" fill="${ink}">Radar Points</text>
      <text x="517" y="324" text-anchor="middle" font-size="18" fill="${blue}">Reflection distribution</text>
    </svg>`;
  }
  function figure(cx,arm,color,dir,label,delay){
    // Stick figure; arm = color of the moving (left) arm joints; dir = -1 up, 1 down.
    const g='#9aa6b2';
    const ay=dir<0?42:262,by=dir<0?118:182;
    return `<g>
      <circle cx="${cx}" cy="70" r="30" fill="none" stroke="${g}" stroke-width="6"/><circle cx="${cx}" cy="70" r="8" fill="${g}"/>
      <path d="M${cx} 100V255M${cx} 255L${cx-55} 345M${cx} 255L${cx+55} 345M${cx} 160L${cx+50} 165L${cx+85} 170" stroke="${g}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M${cx} 160L${cx-50} 165L${cx-85} 170" stroke="${g}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="${cx}" cy="160" r="8" fill="${g}"/><circle cx="${cx}" cy="215" r="8" fill="${g}"/><circle cx="${cx+50}" cy="165" r="8" fill="${g}"/><circle cx="${cx+85}" cy="170" r="8" fill="${g}"/><circle cx="${cx-55}" cy="345" r="8" fill="${g}"/><circle cx="${cx+55}" cy="345" r="8" fill="${g}"/>
      <circle class="cp-pop" style="--d:${delay}s" cx="${cx-50}" cy="165" r="9" fill="${arm}"/><circle class="cp-pop" style="--d:${delay+.08}s" cx="${cx-85}" cy="170" r="9" fill="${arm}"/>
      <g class="cp-arrow ${dir<0?'cp-up':'cp-down'}" style="--d:${delay+.25}s"><path d="M${cx-110} ${ay+dir*0}V${by}" stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M${cx-128} ${dir<0?ay+20:ay-20}L${cx-110} ${ay}L${cx-92} ${dir<0?ay+20:ay-20}" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>
      <text x="${cx}" y="400" text-anchor="middle" font-size="28" font-weight="650" fill="${ink}">${label}</text>
    </g>`;
  }
  function dopplerArt(){
    return `<svg class="cp-art" viewBox="0 0 720 420" role="img" aria-label="Two identical poses: one raising the arm and one lowering it" xmlns="http://www.w3.org/2000/svg">
      ${figure(200,blue,blue,-1,'Raising arm',.15)}${figure(520,'#c9574f','#c9574f',1,'Lowering arm',.45)}
    </svg>`;
  }
  function reflectionArt(){
    const o='#de8a2a';
    return `<svg class="cp-art" viewBox="0 0 720 340" role="img" aria-label="A radar receives a strong return from one reflector and a weak return from another" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="120" width="100" height="120" rx="12" fill="#eef3f8" stroke="#7d8b9b" stroke-width="2.5"/>
      <text x="80" y="187" text-anchor="middle" font-size="24" font-weight="600" fill="${ink}">Radar</text>
      <path class="cp-draw" style="--d:.1s" d="M134 158L520 62M134 188L520 260" stroke="#9aa6b2" stroke-width="2.5" stroke-dasharray="9 8" fill="none"/>
      <rect x="525" y="20" width="32" height="130" rx="4" fill="#9aa6b2"/>
      <rect x="525" y="210" width="32" height="130" rx="4" fill="#bca27c"/>
      <g class="cp-ray" style="--d:.55s"><path d="M520 80L150 172" stroke="${o}" stroke-width="13" fill="none"/><path d="M168 152L140 175L176 186Z" fill="${o}"/></g>
      <g class="cp-ray" style="--d:.95s"><path d="M520 280L150 205" stroke="${o}" stroke-width="3.5" fill="none"/><path d="M164 196L142 204L163 214" stroke="${o}" stroke-width="3.5" fill="none"/></g>
      <text x="580" y="78" font-size="28" font-weight="600" fill="${ink}">Strong</text><text x="580" y="112" font-size="28" font-weight="600" fill="${o}">Return</text>
      <text x="580" y="268" font-size="28" font-weight="600" fill="${ink}">Weak</text><text x="580" y="302" font-size="28" font-weight="600" fill="${o}">Return</text>
    </svg>`;
  }
  function sparseArt(){
    const green='#3f9b4f',red='#c9574f',lite='#b5c0cc',dark='#6f7b88';
    // Skeleton joints within a 240-wide panel.
    const J={hand:[34,40],elbow:[64,92],neck:[112,124],rhand:[186,152],hip:[104,214],lfoot:[58,326],rfoot:[164,326],head:[104,62]};
    const bones=[['hand','elbow'],['elbow','neck'],['neck','rhand'],['neck','hip'],['hip','lfoot'],['hip','rfoot']];
    const clutter=[[14,18],[132,10],[200,58],[214,114],[22,128],[196,198],[12,206],[40,262],[214,260],[150,292],[22,300],[208,318],[150,180],[56,170]];
    const P=(ox,[x,y])=>[ox+x,y];
    const line=(ox,a,b,attrs)=>{const [x1,y1]=P(ox,J[a]),[x2,y2]=P(ox,J[b]);return `<path d="M${x1} ${y1}L${x2} ${y2}" ${attrs}/>`;};
    function base(ox,style){
      const cl=clutter.map(c=>{const [x,y]=P(ox,c);return `<circle cx="${x}" cy="${y}" r="4" fill="${dark}" fill-opacity=".55"/>`;}).join('');
      const head=`<circle cx="${ox+J.head[0]}" cy="${J.head[1]}" r="22" fill="none" stroke="${lite}" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${ox+J.head[0]}" cy="${J.head[1]}" r="8" fill="${lite}"/>`;
      const sk=bones.map(([a,b])=>line(ox,a,b,style)).join('');
      const joints=['neck','rhand','hip','lfoot','rfoot'].map(k=>{const [x,y]=P(ox,J[k]);return `<circle cx="${x}" cy="${y}" r="8" fill="${lite}"/>`;}).join('')+
        ['hand','elbow'].map((k,i)=>{const [x,y]=P(ox,J[k]);return `<circle class="cp-pop" style="--d:${.1+i*.08}s" cx="${x}" cy="${y}" r="8.5" fill="${blue}"/>`;}).join('');
      return cl+head+sk+joints;
    }
    const p1=base(0,`stroke="#dfe4ea" stroke-width="7" stroke-linecap="round"`);
    const wrong=[[['elbow'],[18,148]],[['neck'],[124,186]],[['hip'],[40,212]],[['rhand'],[212,248]],[['elbow'],[86,96]]].map(([[a],c],i)=>{const [x1,y1]=P(320,J[a]),[x2,y2]=P(320,c);return `<g class="cp-ray" style="--d:${.4+i*.12}s"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${red}" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${x2}" cy="${y2}" r="11" fill="none" stroke="${red}" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="${x2}" cy="${y2}" r="5" fill="${red}"/></g>`;}).join('');
    const p2=base(320,`stroke="#c6ced8" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 7"`)+wrong+`<text class="cp-ray" style="--d:1s" x="${320+140}" y="214" font-size="40" font-weight="800" fill="${red}">?</text>`;
    const good=bones.map(([a,b],i)=>line(520,a,b,`class="cp-trace" style="--d:${.4+i*.14}s" stroke="${green}" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"`)).join('');
    const p3=base(520,`stroke="#e4e8ed" stroke-width="7" stroke-linecap="round"`)+good;
    const lab=(x,a,b,c)=>`<text x="${x}" y="372" text-anchor="middle" font-size="26" font-weight="700" fill="${ink}">${a}</text><text x="${x}" y="400" text-anchor="middle" font-size="17" fill="${c}">${b}</text>`;
    return `<svg class="cp-art cp-tall" viewBox="-20 0 600 440" role="img" aria-label="Sparse radar points, and a vision encoder linking clutter by mistake" xmlns="http://www.w3.org/2000/svg">
      ${p1}<line x1="270" y1="20" x2="270" y2="330" stroke="#d3dbe4" stroke-width="2" stroke-dasharray="6 6"/>${p2}
      ${lab(120,'Sparse Radar','Partial reflections + clutter',slate)}${lab(440,'Vision Encoder','Ambiguous relationships',red)}
      <g transform="translate(160 430)"><circle cx="0" cy="-6" r="7" fill="${blue}"/><text x="14" y="0" font-size="16" fill="${ink}">Informative points</text><circle cx="190" cy="-6" r="7" fill="${dark}" fill-opacity=".7"/><text x="204" y="0" font-size="16" fill="${ink}">Clutter</text></g>
    </svg>`;
  }
  function stopgradArt(){
    const red='#c9574f',ink='#182a3b',bx=(x,y,w,t,f,st)=>`<rect x="${x}" y="${y}" width="${w}" height="56" rx="10" fill="${f}" stroke="${st}" stroke-width="2"/><text x="${x+w/2}" y="${y+35}" text-anchor="middle" font-size="20" font-weight="600" fill="${ink}">${t}</text>`;
    return `<svg class="cp-art" viewBox="0 0 720 260" role="img" aria-label="Contrastive loss updates the radar encoder; the gradient path back through the confidence is cut" xmlns="http://www.w3.org/2000/svg">
      <defs><marker id="sg-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#7d8b9b"/></marker><marker id="sg-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${red}"/></marker></defs>
      ${bx(20,40,180,'Radar Encoder','#f5c4bf','#d98f86')}${bx(270,40,170,'Radar embedding','#eaf2fb','#418cb6')}${bx(510,40,190,'Confidence cᵢ','#fff5d4','#c9a43a')}
      <path class="cp-draw" style="--d:.1s" d="M200 68H262" stroke="#7d8b9b" stroke-width="2.5" marker-end="url(#sg-a)"/><path class="cp-draw" style="--d:.2s" d="M440 68H502" stroke="#7d8b9b" stroke-width="2.5" marker-end="url(#sg-a)"/>
      <text x="360" y="22" text-anchor="middle" font-size="15" fill="#536477">forward</text>
      <g class="cp-ray" style="--d:.5s"><path d="M110 222V112" stroke="#3f9b4f" stroke-width="3" marker-end="url(#sg-a)"/><text x="20" y="240" font-size="16" fill="#2e6b37">↑ update via contrastive loss</text></g>
      <g class="cp-ray" style="--d:.8s"><path d="M605 100V150Q605 170 585 170H220" stroke="${red}" stroke-width="2.5" stroke-dasharray="8 6" fill="none" marker-end="url(#sg-r)"/><circle cx="400" cy="170" r="16" fill="#fff" stroke="${red}" stroke-width="2.5"/><path d="M391 161L409 179M409 161L391 179" stroke="${red}" stroke-width="3"/><text x="400" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="${red}">stopgrad: no gradient through confidence</text></g>
    </svg>`;
  }
  const CUES={
    'stopgrad':{
      title:'Why stopgrad on the confidence?',
      html:()=>{const red='#c9574f',gr='#3f9b4f',ink='#182a3b',B=(x,y,w,h,t,sub,cls)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="${cls}"/><text x="${x+w/2}" y="${y+(sub?30:h/2+7)}" text-anchor="middle" font-size="20" font-weight="600" fill="${ink}">${t}</text>${sub?`<text x="${x+w/2}" y="${y+58}" text-anchor="middle" font-size="22" font-weight="700" class="${cls}-v">${sub}</text>`:''}`;
        const svg=`<svg class="cp-art sg-flow" viewBox="0 0 640 330" role="img" aria-label="With stop-gradient, the weighted loss updates the encoder through the contrastive loss but not through the confidence" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="sgg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${gr}"/></marker></defs>
          <path d="M320 64V92M175 92H465M175 92V112M465 92V112M175 188V214H465V188M320 214V236" stroke="#9aa6b2" stroke-width="2" fill="none"/>
          ${B(210,14,220,50,'Radar Encoder','','sg-n')}${B(70,112,210,76,'Contrastive Loss','2.0 → 0.1','sg-g')}${B(360,112,210,76,'Confidence','0.9','sg-n')}${B(210,236,220,50,'Weighted Loss','','sg-n')}
          <path class="cp-ray" style="--d:.4s" d="M210 261H30V39H200" stroke="${gr}" stroke-width="3" stroke-dasharray="9 7" fill="none" marker-end="url(#sgg)"/>
          <g class="cp-ray" style="--d:.8s"><path d="M430 261H612V180" stroke="${red}" stroke-width="3" stroke-dasharray="9 7" fill="none"/><circle cx="612" cy="170" r="15" fill="${red}"/><path d="M605 163L619 177M619 163L605 177" stroke="#fff" stroke-width="3"/></g>
          <text x="150" y="318" text-anchor="middle" font-size="20" font-weight="600" fill="${gr}">Update ✓</text><text x="500" y="318" text-anchor="middle" font-size="20" font-weight="600" fill="${red}">Stop gradient ✕</text></svg>`;
        return `<p class="cp-lead">Suppose two radar points share the same contrastive loss but differ in confidence.</p>
        <div class="sg-cols"><div><table class="sg-tab"><tr><th></th><th>Point A</th><th>Point B</th></tr><tr><td>Confidence</td><td>0.9</td><td>0.2</td></tr><tr><td>Contrastive loss</td><td>2.0</td><td>2.0</td></tr><tr><td>Weighted loss</td><td>1.8</td><td>0.4</td></tr></table>
        <h4>Without stop gradient</h4><p>To lower Point A’s loss, the model has two options:</p><ul><li><b class="ok">Contrastive loss 2.0 → 0.1</b> (actually learns)</li><li><b class="bad">Confidence 0.9 → 0.01</b> (avoids learning)</li></ul><p>Both reduce the final loss; only the first is what we want.</p></div>
        <div><h4>With stop gradient</h4>${svg}<p>In the backward pass the confidence 0.9 is treated as a constant, so the model can only reduce the contrastive loss. It is recomputed in the next forward pass after the encoder is updated.</p></div></div>
        <p class="cp-take sg-final">Confidence decides how hard each point is learned. It is not a value to be learned directly.</p>`;}
    },
    'why-projector':{
      title:'Why do we need a projector?',
      lead:'If mmLIP were pretrained against the text embedding space of the target LLM itself, its radar tokens could enter that LLM directly, without a projector.',
      art:projectorArt,
      note:'Each LLM has its own tokenizer, embedding size and embedding space.',
      takeaway:['But re-pretraining mmLIP with a new text encoder for every LLM is inefficient.','A small trainable projector maps the same pretrained mmLIP features into any LLM, so the radar encoder is pretrained once and reused.']
    },
    'weighted-loss':{
      title:'Weighted loss: each point’s loss ℓᵢ scaled by its weight wᵢ',
      html(){
        const rows=[['P1 (Target)','2.0','0.9','1.8','t'],['P2 (Target)','2.0','0.8','1.6','t'],['P3 (Clutter)','2.0','0.1','0.2','c'],['P4 (Clutter)','2.0','0.2','0.4','c']];
        const table=`<table class="sg-tab wl-tab"><tr><th>Radar point</th><th>Loss ℓ<sub>i</sub></th><th>Weight w<sub>i</sub></th><th>w<sub>i</sub>ℓ<sub>i</sub></th></tr>${rows.map(([p,l,w,wl,k])=>`<tr class="wl-${k}"><td>${p}</td><td>${l}</td><td>${w}</td><td><b>${wl}</b></td></tr>`).join('')}</table>`;
        const B=(x,y,w,h,f,st,a,b,bc)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${f}" stroke="${st}" stroke-width="2"/><text x="${x+w/2}" y="${y+(b?h/2-3:h/2+6)}" text-anchor="middle" font-size="17" font-weight="650" fill="#182a3b">${a}</text>${b?`<text x="${x+w/2}" y="${y+h/2+17}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${bc}">${b}</text>`:''}`;
        const g='#4f8a4a',rd='#c0392b',bl='#418cb6',or='#c97a1a';
        const svg=`<svg class="cp-art wl-flow" viewBox="0 0 620 420" role="img" aria-label="The weighted loss updates the encoder weights through the contrastive loss; the point weight is treated as a constant" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="wl-k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#7d8b9b"/></marker><marker id="wl-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${g}"/></marker></defs>
          ${B(210,8,200,42,'#f7f9fb','#9fb1c0','Radar point cloud')}<path d="M310 52V70" stroke="#7d8b9b" stroke-width="2" marker-end="url(#wl-k)"/>
          ${B(170,74,280,62,'#eaf2fb',bl,'Radar encoder','Model weight W (trainable)',bl)}<path d="M310 138V156" stroke="#7d8b9b" stroke-width="2" marker-end="url(#wl-k)"/>
          ${B(210,160,200,42,'#f7f9fb','#9fb1c0','Radar point tokens')}
          <path d="M310 204V222M150 222H470M150 222V240M470 222V240" fill="none" stroke="#9fb1c0" stroke-width="2"/>
          ${B(40,240,220,62,'#e7f0e1',g,'Contrastive loss ℓᵢ','training error',g)}${B(360,240,220,62,'#fdf0e1',or,'Point weight wᵢ','computed importance (constant)',or)}
          <path d="M150 304V322H470V304M310 322V340" fill="none" stroke="#9fb1c0" stroke-width="2"/>
          ${B(220,340,180,46,'#f7f9fb','#9fb1c0','Weighted PCL')}
          <path class="cp-trace" style="--d:.4s" d="M218 363H16V105H164" fill="none" stroke="${g}" stroke-width="2.6" stroke-dasharray="8 6" marker-end="url(#wl-g)"/>
          <path class="cp-ray" style="--d:.8s" d="M402 363H600V312" fill="none" stroke="${rd}" stroke-width="2.6" stroke-dasharray="8 6"/>
          <g class="cp-ray" style="--d:.9s"><path d="M592 296L608 312M608 296L592 312" stroke="${rd}" stroke-width="3" stroke-linecap="round"/></g>
          <text x="310" y="410" text-anchor="middle" font-size="15" font-weight="650" fill="${g}">Update model weight W</text>
        </svg>`;
        return `<p class="cp-lead">Every point has the same contrastive loss here, but its weight decides how much that loss counts.</p>
        <div class="sg-cols wl-cols"><div>${table}<p>Target points keep most of their loss (1.8, 1.6), so the encoder learns from them. Clutter points contribute little (0.2, 0.4).</p></div><div>${svg}</div></div>
        <p class="cp-take sg-final">The gradient flows to the encoder weights W through ℓ<sub>i</sub>; the weight w<sub>i</sub> is treated as a constant and is not updated.</p>`;}
    },
    'polar-sincos':{
      title:'Why add sin θ and cos θ when x and y are already there?',
      html(){
        return `<p class="cp-lead">They add no new information, but they hand the encoder the direction separately from the distance: a physically meaningful feature, i.e. a physical inductive bias.</p>
        <div class="sg-cols pf-cols"><div>
          <table class="sg-tab pf-tab"><tr><th>Feature</th><th>What it represents</th></tr><tr><td><i>x</i>, <i>y</i></td><td>Absolute position</td></tr><tr><td><i>r</i></td><td>Distance from the sensor</td></tr><tr><td>sin θ, cos θ</td><td>Direction, independent of distance</td></tr></table>
          <h4>Example: two points in the same 30° direction</h4>
          <table class="sg-tab pf-tab"><tr><th>Feature</th><th>Point A</th><th>Point B</th></tr><tr><td>Range</td><td>10 m</td><td>20 m</td></tr><tr><td><i>x</i></td><td>8.66</td><td>17.32</td></tr><tr><td><i>y</i></td><td>5.0</td><td>10.0</td></tr><tr class="pf-same"><td>sin θ</td><td>0.5</td><td>0.5</td></tr><tr class="pf-same"><td>cos θ</td><td>0.866</td><td>0.866</td></tr></table>
          <p>Position and distance differ, but the direction features are identical.</p>
        </div><div class="pf-calc">
          <h4>Try it: enter a point</h4>
          <div class="pf-inputs"><label><i>x</i> <input type="number" step="0.5" value="8.66" data-pf="x"></label><label><i>y</i> <input type="number" step="0.5" value="5" data-pf="y"></label></div>
          <svg class="pf-svg" viewBox="-130 -130 260 150" aria-label="Point position, range and angle"><path d="M-120 0H120M0 0V-125" stroke="#c9d3dd" stroke-width="1.5"/><path d="M0 0L-88 -88M0 0L88 -88" stroke="#e3e9ef" stroke-width="1" stroke-dasharray="4 4"/><path data-pf="arc" fill="none" stroke="#de8a2a" stroke-width="2.2"/><line data-pf="ray" x1="0" y1="0" stroke="#418cb6" stroke-width="2.4"/><circle data-pf="pt" r="6" fill="#418cb6"/><text data-pf="th" font-size="12" font-weight="700" fill="#c97a1a"></text><rect x="-7" y="-4" width="14" height="8" rx="2" fill="#546b7a"/><text x="0" y="16" text-anchor="middle" font-size="10" fill="#6d8497">radar</text></svg>
          <div class="pf-out"><div><span>r</span><b data-pf="r">10.00</b></div><div><span>θ</span><b data-pf="deg">30.0°</b></div><div class="pf-o"><span>sin θ = y / r</span><b data-pf="sin">0.500</b></div><div class="pf-o"><span>cos θ = x / r</span><b data-pf="cos">0.866</b></div></div>
          <p class="pf-hint">Double x and y: r doubles, sin θ and cos θ stay the same.</p>
        </div></div>`;}
    },
    'sparse-structural-reasoning':{
      title:'Sparse Structural Reasoning from noisy radar points',
      lead:'From a single sparse radar observation, the encoder should learn how meaningful reflection points relate to each other while suppressing irrelevant clutter.',
      art:sparseArt,
      note:'Structural reasoning from sparse and noisy radar observations.',
      takeaway:['Sparse Structural Reasoning: infer body structure that is not directly observed from the relationships among other reflection points.','Clutter Discrimination: separate meaningful reflection points from unrelated surrounding reflections.']
    },
    'doppler-information':{
      title:'Doppler Information: motion that position alone cannot show',
      lead:'A generic 3D point cloud encoder that focuses on spatial position (x, y, z) may not fully use the Doppler-based motion information that radar provides.',
      art:dopplerArt,
      note:'The same spatial pose can come with different motion.',
      takeaway:['Raising and lowering the arm look identical in (x, y, z), but their Doppler velocities have opposite signs.','Position-only encoders discard exactly the motion cue radar is best at.']
    },
    'reflection-intensity':{
      title:'Reflection Intensity: how strongly the wave comes back',
      lead:'Objects at the same position can return very different signal strengths depending on their material and reflection angle.',
      art:reflectionArt,
      note:'Geometric position alone cannot fully represent electromagnetic reflection characteristics.',
      takeaway:['Reflection intensity carries material and surface information that geometry does not.','Encoders built for geometry tend to treat it as a minor extra channel.']
    },
    'geometry-bias':{
      title:'Geometry Bias: a bias toward geometric structure',
      lead:'LiDAR point clouds mainly describe the geometric structure of object surfaces, while radar point clouds are formed by how electromagnetic waves are reflected.',
      art:geometryBiasArt,
      note:'The same object can produce different point distributions depending on how each sensor observes it.',
      takeaway:['Geometric patterns learned from LiDAR are not guaranteed to hold for radar reflection points.','An object’s real shape and its radar reflection distribution do not necessarily match.']
    }
  };
  let open=null;
  function close(){if(!open)return;const o=open;open=null;o.classList.remove('cp-shown');setTimeout(()=>o.remove(),250);}
  function show(key,slide){
    const c=CUES[key];if(!c||!slide)return;close();
    const o=document.createElement('div');o.className='cp-overlay';o.setAttribute('role','dialog');o.setAttribute('aria-label',c.title);
    o.innerHTML=c.html?`<div class="cp-card cp-wide"><button class="cp-close" aria-label="Close">×</button><h2>${c.title}</h2>${c.html()}</div>`:`<div class="cp-card"><button class="cp-close" aria-label="Close">×</button><h2>${c.title}</h2><p class="cp-lead">${c.lead}</p><div class="cp-figure">${c.art()}<p class="cp-note">${c.note}</p></div>${c.takeaway.map(t=>`<p class="cp-take">${t}</p>`).join('')}</div>`;
    slide.appendChild(o);open=o;requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add('cp-shown')));
  }
  document.addEventListener('click',e=>{
    if(open&&e.target.closest('.cp-overlay')){e.stopPropagation();if(e.target.closest('input,label'))return;e.preventDefault();if(e.target.closest('.cp-close')||!e.target.closest('.cp-card'))close();return;}
    const cue=e.target.closest('[data-cue]');
    if(!cue||document.body.classList.contains('editing'))return;
    e.stopPropagation();e.preventDefault();show(cue.dataset.cue,cue.closest('.slide'));
  },true);
  document.addEventListener('keydown',e=>{if(!open)return;if(e.target.closest&&e.target.closest('.cp-overlay input')){e.stopPropagation();if(e.key==='Escape')close();return;}e.stopPropagation();e.preventDefault();close();},true);
  // Polar feature calculator (sin θ / cos θ popover)
  function pfUpdate(root){const x=parseFloat(root.querySelector('[data-pf=x]').value)||0,y=parseFloat(root.querySelector('[data-pf=y]').value)||0,r=Math.hypot(x,y),th=Math.atan2(y,x),q=(k)=>root.querySelector(`[data-pf=${k}]`);q('r').textContent=r.toFixed(2);q('deg').textContent=r?(th*180/Math.PI).toFixed(1)+'°':'—';q('sin').textContent=r?(y/r).toFixed(3):'—';q('cos').textContent=r?(x/r).toFixed(3):'—';const m=Math.max(Math.abs(x),Math.abs(y),25),k=110/m,px=x*k;const P=q('pt'),L=q('ray');P.setAttribute('cx',px.toFixed(1));P.setAttribute('cy',(-y*k).toFixed(1));L.setAttribute('x2',px.toFixed(1));L.setAttribute('y2',(-y*k).toFixed(1));const ar=28;q('arc').setAttribute('d',r?`M${ar} 0A${ar} ${ar} 0 ${Math.abs(th)>Math.PI?1:0} ${th>0?0:1} ${(ar*Math.cos(th)).toFixed(1)} ${(-ar*Math.sin(th)).toFixed(1)}`:'');const T=q('th');T.setAttribute('x',(42*Math.cos(th/2)).toFixed(1));T.setAttribute('y',(-42*Math.sin(th/2)+4).toFixed(1));T.textContent=r?'θ':'';}
  document.addEventListener('input',e=>{const c=e.target.closest&&e.target.closest('.pf-calc');if(c)pfUpdate(c);});
  new MutationObserver(()=>{const c=document.querySelector('.cp-overlay .pf-calc:not([data-init])');if(c){c.dataset.init='1';pfUpdate(c);}}).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',close);
  window.POSTDOC_CUES=CUES;
})();
