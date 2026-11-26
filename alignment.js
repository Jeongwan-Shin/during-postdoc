/* Vector motion explainer for mmLIP Figure 1(a,b).
   All displayed points, tokens, models, spaces, and annotations are SVG objects.
   The original image is used only by the separate reference dialog.
   Step-driven progression is adapted from the referenced PyTorch Day deck. */
(() => {
  const stages=['Title only','Vision · Radar observations','Vision · MLP input encoder','Vision · Vision and text encoders','Vision · Language-model connection','Vision · Mapping into vision space','Vision-based alignment complete','Projector · Radar observations','Projector · Tokenizer','Projector · Projector and text encoder','Projector · Language-model connection','Projector · Mapping into projector space','Projector-based alignment complete','Comparison complete'];
  const C={ink:'#182a3b',muted:'#6e7e8d',line:'#97a8b7',vision:'#78ad73',visionLight:'#e7f0e1',projector:'#a867ac',projectorLight:'#eee0f0',cream:'#fff3c8',coral:'#df796b',blue:'#418cb6'};
  const doppler=['#f0c830','#eebd27','#63bfcb','#396cc3','#8a69c5','#d9e2e8'];
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const txt=(x,y,t,size=18,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${t}</text>`;
  function frost(x,y){return `<g class="frozen-mark" transform="translate(${x} ${y})" aria-label="Frozen"><path d="M-6 0H6M-3-5.2L3 5.2M-3 5.2L3-5.2"/></g>`;}
  function flame(x,y){return `<g transform="translate(${x} ${y})" aria-label="Trainable"><path d="M0 8C-8 3-5-2-2-5C-2-1 2-1 1-9C10 0 8 6 0 8Z" fill="${C.coral}"/><path d="M0 6C-3 3 0 0 1-2C4 2 4 5 0 6Z" fill="#fff0c6"/></g>`;}
  function layer(step,body,label=''){return `<g class="motion-layer" data-reveal="${step}"${label?` role="group" aria-label="${escape(label)}"`:''}>${body}</g>`;}
  function block(x,y,w,h,label,fill,trainable,step){
    const lines=label.split('|');
    const labels=lines.map((line,i)=>txt(x+w/2,y+h/2+(i-(lines.length-1)/2)*19+6,line,lines.length>1?17:18,'text-anchor="middle"')).join('');
    return layer(step,`<rect class="motion-block-fill" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}"/><rect class="motion-block-border" pathLength="1" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${labels}${trainable?flame(x+w-12,y+h-12):frost(x+w-12,y+h-12)}`,`${label.replace('|',' ')} (${trainable?'trainable':'frozen'})`);
  }
  function edge(d,step,id,kind=''){return layer(step,`<path class="motion-flow ${kind}" pathLength="1" d="${d}" marker-end="url(#${id}-arrow)"/>`);}
  function tokenRow(xs,y,colors,step){return layer(step,xs.map((x,i)=>`<rect class="static-token" x="${x-7}" y="${y-7}" width="14" height="14" rx="3" fill="${colors[i%colors.length]}"/>`).join(''),'Feature tokens');}
  function grid(){
    let out='';
    for(let i=0;i<=4;i++){const t=i/4;out+=`<path d="M${65+155*t} ${330+20*t}l-45 35M${65-45*t} ${330+35*t}l155 20"/>`;}
    return `<g class="motion-ground">${out}<path class="motion-axis" d="M65 330L225 351M65 330L17 367M65 330V257"/>${txt(229,355,'x',12)}${txt(9,377,'y',12)}${txt(61,249,'z',12)}</g>`;
  }
  function space(type){
    const col=type==='vision'?C.vision:C.projector;
    const d='M37 227C22 196 51 156 97 147C145 132 206 152 213 187C229 228 198 260 154 271C111 284 51 266 37 227Z';
    const blobs=[1,.77,.54].map((sc,i)=>`<path class="space-contour contour-${i}" d="${d}" transform="translate(126 208) scale(${sc}) translate(-126 -208)" fill="${col}" fill-opacity="${.1+i*.06}" stroke="${col}" stroke-opacity="${.3+i*.15}"/>`).join('');
    return layer(4,`<g class="embedding-blob">${blobs}</g>${txt(126,143,type==='vision'?'Vision space':'Projector space',17,'text-anchor="middle" class="space-name"')}`,'Embedding-space contours');
  }
  function panel(type,id){
    const vision=type==='vision',accent=vision?C.vision:C.projector;
    const title=vision?'Vision-based Alignment':'Projector-based Alignment';
    const label=vision?'Vision Encoder':'Projector';
    const base=[[88,331],[140,343],[185,331]],dest=[[89,216],[136,195],[167,231]];
    const pointPaths=base.map(([x,y],i)=>edge(`M${x} ${y}L${dest[i][0]} ${dest[i][1]}`,4,id,'mapping-flow')).join('');
    const points=base.map(([x,y],i)=>`<g class="space-point" data-space-point="${i}" data-dx="${dest[i][0]-x}" data-dy="${dest[i][1]-y}" style="--delay:${i*90}ms;--map-x:${dest[i][0]-x}px;--map-y:${dest[i][1]-y}px"><circle cx="${x}" cy="${y}" r="7" fill="${doppler[i]}"/><circle class="embedding-point" cx="${x}" cy="${y}" r="7" fill="${accent}"/></g>`).join('');
    const travelers=doppler.map((col,i)=>`<g class="motion-traveler" data-traveler="${i}" style="--delay:${i*55}ms"><rect x="${302+i*23}" y="374" width="14" height="14" fill="${col}"/>${vision?'':`<rect class="tokenized-color" x="${302+i*23}" y="374" width="14" height="14" fill="#b3bcc6"/>`}<rect class="feature-color" x="${302+i*23}" y="374" width="14" height="14" fill="${accent}"/></g>`).join('');
    const cues=vision?['Doppler Information','Reflection Intensity','Sparse Structural Reasoning']:['Doppler Information','Geometry bias','Reflection Intensity'];
    const cueKeys={'Geometry bias':'geometry-bias','Doppler Information':'doppler-information','Reflection Intensity':'reflection-intensity','Sparse Structural Reasoning':'sparse-structural-reasoning'};
    const cueText=cues.map((t,i)=>`<g transform="translate(26 ${78+i*21})"${cueKeys[t]?` data-cue="${cueKeys[t]}" class="cue-link" role="button" tabindex="0" aria-label="Explain ${t}"`:''}><path d="M0-7L8 1M8-7L0 1" class="cue-cross"/>${txt(16,0,t,15)}</g>`).join('');
    return `<svg class="motion-panel" data-panel="${type}" viewBox="0 0 590 430" role="group" aria-label="${title}, animated radar-to-language mapping" xmlns="http://www.w3.org/2000/svg">
      <defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.line}"/></marker><marker id="${id}-training-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#dbb85f"/></marker></defs>
      ${txt(295,27,title+(vision?' [1,2]':' [3,4]'),23,'text-anchor="middle" class="motion-panel-title"')}
      ${grid()}${space(type)}${pointPaths}
      <g class="radar-clutter"><rect x="44" y="339" width="12" height="12" rx="2"/><rect x="169" y="355" width="12" height="12" rx="2"/></g>
      <g class="radar-source-targets" role="group" aria-label="Original target points retained in radar measurements">${base.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7" fill="${doppler[i]}"/>`).join('')}</g>
      ${points}
      <g class="radar-object-key" aria-label="Colored circles are targets; gray squares are clutter"><circle cx="42" cy="389" r="5" fill="#eebd27"/>${txt(53,394,'Target',13)}<rect x="123" y="384" width="10" height="10" rx="2" fill="#edf1f5" stroke="#9dabb7"/>${txt(140,394,'Clutter',13)}</g>${txt(145,416,'Radar measurements',14,'text-anchor="middle" class="motion-muted"')}
      ${edge('M370 374V344',1,id)}${edge('M370 295V268',2,id)}${edge('M370 215V148',3,id)}
      ${edge('M515 295V265',2,id)}${edge('M515 220V148',3,id)}${edge('M510 95V74',3,id)}
      ${block(294,295,146,48,vision?'MLP':'LiDAR Encoder|or Tokenizer',vision?'#f9e6e0':'#e3e7ec',vision,1)}
      ${block(294,215,146,48,vision?'Vision|Encoder':'Projector',vision?C.visionLight:C.projectorLight,!vision,2)}
      ${block(465,220,108,45,'Text|Encoder','#fff5d6',false,2)}
      ${tokenRow([480,499,518,537,556],174,['#fff1bd'],3)}
      ${block(260,95,313,49,'Large Language Model',C.cream,false,3)}
      ${layer(3,`<rect x="459" y="44" width="106" height="30" rx="6" fill="#dceff7"/>${txt(512,64,'Generated text',14,'text-anchor="middle"')}`,'Generated text')}
      <g class="text-prompt-mark"><rect x="488" y="293" width="55" height="30" rx="7" fill="#fff5d4"/>${txt(515,315,'Hₜ',22,'text-anchor="middle" class="motion-math"')}${txt(515,343,'Text prompt',13,'text-anchor="middle" class="text-prompt-caption"')}</g>
      ${layer(1,doppler.map((col,i)=>i===5?`<rect x="${302+i*23}" y="374" width="14" height="14" rx="2" fill="${col}"/>`:`<circle cx="${309+i*23}" cy="381" r="7" fill="${col}"/>`).join(''),'Radar input points')}
      ${tokenRow([309,332,355,378,401,424],281,vision?doppler:['#b3bcc6'],3)}
      ${travelers}
      ${txt(367,413,'𝒫',23,'text-anchor="middle" class="motion-math"')}
      ${layer(5,`<rect x="13" y="55" width="236" height="72" rx="4" fill="${vision?'#edf4e7':'#fff1c6'}"/>${cueText}`,'Radar-specific cues at risk')}
      ${layer(5,`<path class="training-line" pathLength="1" d="M585 360V100" marker-end="url(#${id}-training-arrow)"/>${txt(584,235,'LLM-dependent training',12,'text-anchor="middle" transform="rotate(-90 584 235)" class="training-label"')}`,'LLM-dependent training')}
      <g class="motion-legend">${flame(302,422)}${txt(315,427,'Trainable',11)}${frost(393,422)}${txt(406,427,'Frozen',11)}</g>
    </svg>`;
  }
  function render(s,editable){
    const id=`motion-${s.id.replace(/[^a-z0-9-]/gi,'')}`;
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div>
      <div class="alignment-viewport motion-viewport"><div class="alignment-canvas motion-comparison" role="group" aria-label="Vector motion comparison of radar alignment approaches">${panel('vision',id+'-v')}${panel('projector',id+'-p')}</div></div>
      <div class="alignment-takeaway scene-reveal" data-reveal="12">${editable('body',s.body,'p')}</div>
      <div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><button class="scene-button original-figure" data-original-figure>Original Figure 1</button></div>`;
  }
  function update(el,step,editing){
    const blank=!editing&&step===0,displayStep=editing?12:Math.max(0,step-1);
    el.dataset.build=String(displayStep);
    const viewport=el.querySelector('.alignment-viewport');if(viewport){viewport.classList.toggle('alignment-blank',blank);viewport.setAttribute('aria-hidden',String(blank));}
    const offsets=[0,-25,-106,-214,-214,-214];
    el.querySelectorAll('[data-panel]').forEach(panel=>{
      const vision=panel.dataset.panel==='vision';
      const visible=vision||displayStep>=6;
      const localStep=Math.min(5,Math.max(0,vision?displayStep:displayStep-6));
      panel.dataset.localBuild=String(localStep);
      panel.classList.toggle('panel-pending',!visible);
      panel.setAttribute('aria-hidden',String(!visible));
      panel.querySelectorAll('[data-reveal]').forEach(n=>{const show=visible&&Number(n.dataset.reveal)<=localStep;n.classList.toggle('revealed',show);n.setAttribute('aria-hidden',String(!show));});
      panel.querySelectorAll('[data-traveler]').forEach(n=>{n.style.transform=`translateY(${offsets[localStep]}px)`;n.classList.toggle('is-token',localStep>0);n.classList.toggle('is-embedded',localStep>=4);});
      panel.querySelectorAll('[data-space-point]').forEach(n=>{n.style.transform=localStep>=4?`translate(${n.dataset.dx}px,${n.dataset.dy}px)`:'translate(0px,0px)';n.classList.toggle('mapped',localStep>=4);});
    });
    el.querySelectorAll('.alignment-takeaway[data-reveal]').forEach(n=>{const show=displayStep>=12;n.classList.toggle('revealed',show);n.setAttribute('aria-hidden',String(!show));});
    const count=el.querySelector('.scene-state');if(count){count.innerHTML=`<span>${step+1} / ${stages.length}</span><span class="build-description"> · ${stages[step]}</span>`;count.setAttribute('aria-label',`${step+1} of ${stages.length}: ${stages[step]}`);}
    const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===stages.length-1?'Next slide':'Reveal next';}
  }
  window.MOTION_SVG={C,doppler,txt,frost,flame,layer,block,edge,tokenRow,escape};
  window.ALIGNMENT_SCENE={render,update,maxStep:stages.length-1};
})();
