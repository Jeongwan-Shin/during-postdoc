/* mmLIP: how we address existing limitations.
   Three problem → solution rows. Step 0 shows only the title; each later step
   reveals one problem, then its solution with a small vector figure. */
(function(){
  const C={blue:'#3f73d8',green:'#3f9b4f',red:'#c9574f',gray:'#9aa6b2',ink:'#182a3b',light:'#eef1f5',accent:'#418cb6',orange:'#de8a2a'};
  const t=(x,y,s,size,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${s}</text>`;

  function encoderArt(){
    const keys=[['x','#f3f5f8','#8d9aab'],['y','#f3f5f8','#8d9aab'],['z','#f3f5f8','#8d9aab'],['d','#e6eefc',C.blue],['s','#fdf0e1',C.orange]];
    const boxes=keys.map(([k,f,s],i)=>`<g class="ms-pop" style="--d:${.1+i*.08}s"><rect x="${48+i*44}" y="6" width="36" height="34" rx="6" fill="${f}" stroke="${s}" stroke-width="2"/>${t(66+i*44,30,k,19,'text-anchor="middle" font-weight="600"')}${k==='d'||k==='s'?t(66+i*44,55,k==='d'?'Doppler':'Intensity',10,`text-anchor="middle" font-weight="600" fill="${s}"`):''}</g>`).join('');
    return `<svg class="ms-art" viewBox="0 0 300 120" role="img" aria-label="x, y, z, Doppler and intensity fed directly into a radar-specific encoder" xmlns="http://www.w3.org/2000/svg">
      ${boxes}
      <g class="ms-fade" style="--d:.55s"><path d="M150 46V64" stroke="#7d8b9b" stroke-width="2"/><path d="M144 58L150 66L156 58" fill="none" stroke="#7d8b9b" stroke-width="2"/></g>
      <g class="ms-fade" style="--d:.7s"><rect x="40" y="72" width="220" height="38" rx="9" fill="#eaf2fb" stroke="${C.accent}" stroke-width="2"/>${t(150,97,'Radar-specific Encoder',17,'text-anchor="middle" font-weight="600"')}</g>
    </svg>`;
  }
  function relationArt(){
    const clutter=[[24,20],[262,22],[290,52],[52,74],[250,96],[18,112],[282,116],[196,12]];
    const P={a:[104,12],b:[124,52],c:[156,66],d:[200,80],e:[152,96],f:[120,124],h:[172,28]};
    // Points the radar missed; the encoder infers them from the observed structure.
    const Q={g:[188,126]};
    const links=[['a','b'],['b','c'],['c','d'],['c','e'],['e','f']];
    const inferred=[['e','g']];
    const at=k=>P[k]||Q[k];
    const cl=clutter.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#6f7b88" fill-opacity=".45"/>`).join('');
    const ln=links.map(([a,b],i)=>`<path class="ms-fade" style="--d:${.45+i*.12}s" d="M${at(a)[0]} ${at(a)[1]}L${at(b)[0]} ${at(b)[1]}" stroke="${C.green}" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>`).join('');
    const pts=Object.values(P).map(([x,y],i)=>`<circle class="ms-pop" style="--d:${.08+i*.05}s" cx="${x}" cy="${y}" r="7" fill="${C.blue}"/>`).join('');
    const inf=inferred.map(([a,b],i)=>`<g class="ms-fade" style="--d:${1.15+i*.25}s"><path d="M${at(a)[0]} ${at(a)[1]}L${at(b)[0]} ${at(b)[1]}" stroke="${C.blue}" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round" opacity=".8"/><circle class="ms-ring" cx="${at(b)[0]}" cy="${at(b)[1]}" r="8" fill="#fff" stroke="${C.blue}" stroke-width="2" stroke-dasharray="3 3"/></g>`).join('');
    const tag=`<g class="ms-fade" style="--d:1.5s">${t(214,130,'inferred',13,'fill="'+C.blue+'" font-weight="600"')}<path d="M211 127L199 127" stroke="${C.blue}" stroke-width="1.4"/></g>`;
    const clutterTag=`<g class="ms-fade" style="--d:1.9s">${t(12,58,'clutter',13,'font-weight="600" fill="#6f7b88"')}<path d="M34 62L46 70" stroke="#6f7b88" stroke-width="1.6"/><path d="M40 71L47 71L45 64" fill="none" stroke="#6f7b88" stroke-width="1.6"/></g>`;
    const hint=`<g class="ms-fade" style="--d:1.3s"><path d="M244.6 98.6L198 121" stroke="${C.blue}" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/><path d="M205 122.2L197 121.6L201.6 115" fill="none" stroke="${C.blue}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `<svg class="ms-art" viewBox="0 0 300 140" role="img" aria-label="Observed radar points linked by learned relationships, missing points inferred as dashed circles, and clutter left unlinked" xmlns="http://www.w3.org/2000/svg">${cl}${ln}${pts}${inf}${hint}${tag}${clutterTag}</svg>`;
  }
  function matrixArt(){
    const n=5,x0=110,y0=44,s=19;
    const top=[...Array(n)].map((_,i)=>`<rect x="${x0+i*s+1.5}" y="22" width="16" height="14" rx="2.5" fill="${C.blue}" fill-opacity=".85"/>`).join('');
    const left=[...Array(n)].map((_,i)=>`<rect x="84" y="${y0+i*s+2}" width="16" height="15" rx="2.5" fill="#78ad73"/>`).join('');
    let cells='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){const d=r===c;cells+=`<rect class="${d?'ms-pop':''}" style="--d:${d?.35+r*.1:0}s" x="${x0+c*s+1.5}" y="${y0+r*s+1.5}" width="${s-3}" height="${s-3}" rx="2" fill="${d?C.red:C.light}" ${d?'':`fill-opacity="${.6+((r*7+c*3)%5)*.1}"`}/>`;}
    return `<svg class="ms-art" viewBox="0 0 300 160" role="img" aria-label="Contrastive alignment matrix between radar point tokens and text tokens" xmlns="http://www.w3.org/2000/svg">
      ${t(x0+n*s/2,8,'Radar Point Tokens',13,'text-anchor="middle" font-weight="600" dominant-baseline="middle"')}
      ${top}${left}${cells}
      ${t(74,y0+n*s/2,'Text Tokens',13,`text-anchor="middle" font-weight="600" transform="rotate(-90 74 ${y0+n*s/2})"`)}
      ${t(x0+n*s/2,y0+n*s+17,'Contrastive Alignment',14,'text-anchor="middle" font-weight="600"')}
    </svg>`;
  }

  const rows=[
    {p:'Limited Radar-specific Encoding',x:['Doppler Information','Reflection Intensity','Geometry-centric Bias'],s:'Radar-specific Point Encoder',field:'context',art:encoderArt},
    {p:'Limited Structural Reasoning',x:['Sparse Structural Reasoning','Irrelevant Clutter'],s:'Confidence-aware Relational Learning',field:'gap',art:relationArt},
    {p:'Indirect Radar–Language Alignment',x:['LLM-dependent Training','No Radar–Text Contrastive Learning'],s:'Direct Token-level Alignment',field:'idea',art:matrixArt}
  ];
  const stages=['Title only','Problem 01','Solution 01','Problem 02','Solution 02','Problem 03','Solution 03'];

  function render(s,edit){
    return `<div class="alignment-heading">${edit('title',s.title,'h1','alignment-title')}${edit('subtitle',s.subtitle,'p','alignment-subtitle')}</div>
      <div class="ms-rows">${rows.map((r,i)=>`<div class="ms-row">
        <div class="ms-problem" data-ms-step="${i*2+1}"><p class="ms-tag ms-tag-problem">Problem 0${i+1}</p><h2>${r.p}</h2><ul>${r.x.map(x=>`<li>${x}</li>`).join('')}</ul></div>
        <div class="ms-arrow" data-ms-step="${i*2+2}" aria-hidden="true">→</div>
        <div class="ms-solution" data-ms-step="${i*2+2}"><p class="ms-tag ms-tag-solution">Solution 0${i+1}</p><h2>${r.s}</h2>${edit(r.field,s[r.field],'p','ms-desc')}</div>
        <div class="ms-figure" data-ms-step="${i*2+2}">${r.art()}</div>
      </div>`).join('')}</div>
      <div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
  }
  function update(el,step,editing){
    const n=editing?6:step;el.classList.add('ms-slide');
    el.querySelectorAll('[data-ms-step]').forEach(g=>{const show=Number(g.dataset.msStep)<=n;g.classList.toggle('revealed',show);g.setAttribute('aria-hidden',String(!show));});
    const state=el.querySelector('.scene-state');if(state)state.textContent=`${step+1} / ${stages.length} · ${stages[step]}`;
    const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===stages.length-1?'Next slide':'Reveal next';}
  }
  window.VLA_SCENES['mmlip-overcome']={render,update,maxStep:stages.length-1};
})();
