/* Figure 2, rebuilt with native vector geometry and accessible MathML.
   Equations follow mmLIP §§4.1–4.2 (pp.4–5); stop-gradient rationale: Appendix A. */
(() => {
  const {C,doppler,txt,frost,flame,layer,block,edge,escape}=window.MOTION_SVG;
  const mi=x=>`<mi>${x}</mi>`,mo=x=>`<mo>${x}</mo>`,mn=x=>`<mn>${x}</mn>`,mt=x=>`<mtext>${x}</mtext>`,r=(...x)=>`<mrow>${x.join('')}</mrow>`,sub=(a,b)=>`<msub>${a}${b}</msub>`,sup=(a,b)=>`<msup>${a}${b}</msup>`,ss=(a,b,c)=>`<msubsup>${a}${b}${c}</msubsup>`,fr=(a,b)=>`<mfrac>${a}${b}</mfrac>`,par=a=>r(mo('('),a,mo(')')),eq=mo('='),plus=mo('+'),minus=mo('−'),sum=(low,up='')=>up?`<munderover>${mo('∑')}${low}${up}</munderover>`:`<munder>${mo('∑')}${low}</munder>`,exp=a=>r(mi('exp'),par(a)),ratio=(a,b)=>r(a,mo('/'),b);
  const z=(mod,idx,b)=>ss(mi('z'),r(mi(mod),idx?mo(',')+mi(idx):''),par(mi(b)));
  const sim=(idx='i,j',token=false)=>ss(mi('s'),r(...idx.split(',').flatMap((s,i)=>[i?mo(','):'',mi(s)]),token?mo(',')+mi('k'):''),par(mi('b')));
  const math=(body,label)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="${escape(label)}">${body}</math>`;
  function equations(){
    const h0=ss(mi('h'),mi('i'),par(mn(0))),hl=ss(mi('h'),mi('i'),par(r(mi('ℓ'),plus,mn(1))));
    const point=r(sub(mi('p'),mi('i')),eq,par(r(...['x','y','z','d','s'].flatMap((x,i)=>[i?mo(','):'',sub(mi(x),mi('i'))]))));
    const embed=r(h0,eq,mi('W'),sub(mi('p'),mi('i')),plus,mi('b'));
    const attention=r(hl,eq,sum(r(mi('j'),eq,mn(1)),mi('N')),ss(mi('α'),r(mi('i'),mi('j')),par(mi('ℓ'))),ss(mi('W'),mi('v'),par(mi('ℓ'))),ss(mi('h'),mi('j'),par(mi('ℓ'))));
    const tokenSim=r(sim('i,j',true),eq,mi('cos'),par(r(z('r','i','b'),mo(','),z('t','k','j'))));
    const tokenLoss=r(sub(mi('ℒ'),mt('token')),eq,minus,sum(r(mi('b'),mo(','),mi('i'),mo(','),mi('k'))),ss(mi('m'),mi('i'),par(mi('b'))),mi('log'),fr(exp(ratio(sim('i,b',true),mi('τ'))),r(sum(r(mi('j'),eq,mn(1)),mi('B')),sum(sup(mi('k'),mo('′'))),exp(ratio(ss(mi('s'),r(mi('i'),mo(','),mi('j'),mo(','),sup(mi('k'),mo('′'))),par(mi('b'))),mi('τ'))))));
    const relevance=r(ss(mi('c'),mi('i'),par(mi('b'))),eq,`<munder>${mi('max')}${mi('j')}</munder>`,sim());
    const confidence=r(ss(mi('conf'),mi('i'),par(mi('b'))),eq,mt('stopgrad'),par(r(mi('σ'),par(fr(ss(mi('c'),mi('i'),par(mi('b'))),sub(mi('τ'),mi('w')))))));
    const alpha=r(sub(mi('α'),mi('e')),eq,mi('max'),par(r(mn(0),mo(','),mn(1),minus,fr(mi('e'),sub(mi('E'),mt('warm'))))));
    const weight=r(ss(mi('w'),mi('i'),par(r(mi('b'),mo(','),mi('e')))),eq,sub(mi('α'),mi('e')),plus,par(r(mn(1),minus,sub(mi('α'),mi('e')))),ss(mi('conf'),mi('i'),par(mi('b'))));
    const ell=r(ss(mi('ℓ'),mi('i'),par(mi('b'))),eq,minus,mi('log'),fr(exp(ratio(sim('i,b'),mi('τ'))),r(sum(r(mi('j'),eq,mn(1)),mi('B')),exp(ratio(sim(),mi('τ'))))));
    const weighted=r(sub(mi('ℒ'),mt('pcl')),eq,fr(r(sum(r(mi('b'),mo(','),mi('i'))),ss(mi('w'),mi('i'),par(r(mi('b'),mo(','),mi('e')))),ss(mi('ℓ'),mi('i'),par(mi('b')))),r(sum(r(mi('b'),mo(','),mi('i'))),ss(mi('w'),mi('i'),par(r(mi('b'),mo(','),mi('e')))))));
    return {point:math(point,'Point attributes: x, y, z, Doppler, intensity'),embed:math(embed,'Linear embedding of each radar point'),attention:math(attention,'Self-attention updates each point using all radar points'),tokenSim:math(tokenSim,'Cosine similarity of a radar point and a text token across batch samples'),tokenLoss:math(tokenLoss,'Token-level InfoNCE loss from Section 4.2'),relevance:math(relevance,'Per-point maximum cosine similarity over all text samples'),confidence:math(confidence,'Sigmoid confidence with stop-gradient'),alpha:math(alpha,'Linear curriculum schedule over the warm-up epochs'),weight:math(weight,'Mix uniform and confidence weights'),ell:math(ell,'Per-point contrastive loss against the paired global text'),weighted:math(weighted,'Normalized confidence-weighted Point Confidence Loss')};
  }
  const E=equations();
  function token(x,y,label,fill,w=48){
    const radar=label.includes('ᵣ'),batch=label.includes('ᴮ')?'B':label.includes('²')?'2':label.includes('³')?'3':'1';
    const idx=radar?(label.includes('ₙ')?'N':'1'):'';
    return `<g class="f2-token"><rect x="${x}" y="${y}" width="${w}" height="34" rx="4" fill="${fill}"/><text x="${x+w/2}" y="${y+21}" font-size="17" text-anchor="middle" class="token-math">z<tspan baseline-shift="sub" font-size="10">${radar?'r':'t'}${idx?','+idx:''}</tspan><tspan baseline-shift="super" font-size="10">(${batch})</tspan></text></g>`;
  }
  const defs=id=>`<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.line}"/></marker></defs>`;
  function pointBatch(){
    const points=[[45,90],[69,76],[88,117],[110,85],[132,107],[104,58],[64,124],[123,137],[40,142],[82,53],[144,66]];
    return `<g role="group" aria-label="Radar batch with target circles and clutter squares">${[10,5,0].map(d=>`<rect x="${18+d}" y="${44-d}" width="146" height="123" rx="5" fill="white" stroke="#cbd6df" stroke-dasharray="4 3"/>`).join('')}<path class="f2-axis" d="M45 142L148 153M45 142L27 155M45 142V62"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${doppler[i%5]}"/>`).join('')}<rect x="49" y="104" width="8" height="8" rx="1" fill="#dde3e8"/><rect x="124" y="151" width="8" height="8" rx="1" fill="#dde3e8"/>${txt(92,191,'Radar batch 1 … B',16,'text-anchor="middle"')}</g>`;
  }
  function encoderSVG(id){
    let grid='';for(let row=0;row<4;row++)for(let col=0;col<8;col++)grid+=`<rect class="f2-cell" style="--cell-delay:${(row+col)*35}ms" x="${306+col*31}" y="${235+row*33}" width="31" height="33" fill="${Math.floor(col/2)===row?'#c56d68':'#f7fafc'}" stroke="#94a5b1" stroke-width=".8"/>`;
    return `<svg class="motion-panel f2-diagram" viewBox="0 0 620 440" role="group" aria-label="Figure 2 first part: radar point encoder and token-level alignment" xmlns="http://www.w3.org/2000/svg">${defs(id)}${txt(92,27,'Radar observations',19,'text-anchor="middle" class="motion-panel-title"')}${pointBatch()}
      ${edge('M178 105H231',1,id)}${block(235,78,334,47,'mmLIP · Radar Point Encoder','#f5c4bf',true,1)}${layer(1,txt(401,63,'Spatial + Doppler + intensity',15,'text-anchor="middle" class="motion-muted"'))}
      ${edge('M401 126V158',2,id)}${layer(2,[337,402,467,532].map((x,i)=>token(x-24,164,['zᵣ,₁⁽¹⁾','zᵣ,ₙ⁽¹⁾','zᵣ,₁⁽ᴮ⁾','zᵣ,ₙ⁽ᴮ⁾'][i],i%2?'#e9e393':'#93c7b5')).join(''),'Radar point tokens')}
      <g role="group" aria-label="Paired text descriptions">${[8,4,0].map(d=>`<rect x="${17+d}" y="${249-d}" width="125" height="99" rx="5" fill="#fff5d4" stroke="#dbd5be"/>`).join('')}${txt(79,278,'Kicking with',16,'text-anchor="middle"')}${txt(79,300,'the right leg',16,'text-anchor="middle"')}${txt(80,374,'Paired descriptions',15,'text-anchor="middle"')}</g>
      ${edge('M145 294H163',1,id)}${layer(1,`<rect x="168" y="232" width="55" height="137" rx="4" fill="${C.cream}" stroke="#718594"/>${txt(195,300,'Text Encoder',18,'text-anchor="middle" transform="rotate(-90 195 300)"')}${frost(208,354)}`,'Frozen text encoder')}
      ${edge('M225 294H239',2,id)}${layer(2,[0,1,2,3].map(i=>token(244,235+i*33,['zₜ⁽¹⁾','zₜ⁽²⁾','zₜ⁽³⁾','zₜ⁽ᴮ⁾'][i],'#fff5d4',44)).join(''),'Text embeddings')}
      ${layer(3,grid+txt(430,395,'Token-level contrastive alignment',18,'text-anchor="middle"')+txt(430,419,'Paired sample: positive · Other samples: negative',14,'text-anchor="middle" class="motion-muted"'),'Batch-wise contrastive loss matrix')}
      ${[337,402,467,532].map(x=>edge(`M${x} 200V230`,3,id)).join('')}
      <g class="motion-legend">${flame(39,418)}${txt(52,423,'Trainable',12)}${frost(141,418)}${txt(155,423,'Frozen',12)}</g>
    </svg>`;
  }
  const scores=[[.15,.2,.82,.4,.12,.31,.18,.24],[.85,.23,.3,.45,.22,.21,.3,.2],[.25,.3,.41,.88,.21,.35,.2,.4],[.22,.29,.3,.4,.26,.86,.42,.83]];
  const strengths=Array.from({length:8},(_,i)=>Math.max(...scores.map(row=>row[i])));
  function bars(x,y,alpha,label){
    // Four schematic bars, matching Figure 2's equal / mixed / selective profiles.
    const heights=alpha===1?[80,80,80,80]:alpha===0?[16,10,80,16]:[46,30,80,46];
    return `<g class="f2-curriculum-plot" role="group" aria-label="${label} weights"><path class="f2-curriculum-axis" d="M${x} ${y-96}V${y}H${x+133}"/><path d="M${x-4} ${y-91}L${x} ${y-100}L${x+4} ${y-91}ZM${x+128} ${y-4}L${x+138} ${y}L${x+128} ${y+4}Z" fill="#182a3b"/>${heights.map((h,i)=>`<rect class="f2-weight-bar" x="${x+13+i*27}" y="${y-h}" width="21" height="${h}" fill="#efadb2"/>`).join('')}${txt(x+66,y+23,label,16,'text-anchor="middle"')}${txt(x+66,y+42,alpha===1?'αₑ ≈ 1':alpha===0?'αₑ ≈ 0':'αₑ decreases',14,'text-anchor="middle" class="motion-math"')}</g>`;
  }
  function confidenceSVG(id){
    let grid='';for(let row=0;row<4;row++)for(let col=0;col<8;col++){const v=scores[row][col],best=v===strengths[col];grid+=`<rect class="f2-cell" x="${78+col*29}" y="${103+row*34}" width="29" height="34" fill="#765a9c" fill-opacity="${v}" stroke="#b6a9c8" stroke-width=".7"/>${best?layer(1,`<rect class="f2-max-cell" x="${79+col*29}" y="${104+row*34}" width="27" height="32" fill="none" stroke="#d77b71" stroke-width="3"/>`):''}`;}
    const radarTokens=[78,140,202,264].map((x,i)=>token(x,61,['zᵣ,₁⁽¹⁾','zᵣ,ₙ⁽¹⁾','zᵣ,₁⁽ᴮ⁾','zᵣ,ₙ⁽ᴮ⁾'][i],i%2?'#e9e393':'#93c7b5',44)).join('');
    const textTokens=[0,1,2,3].map(i=>token(14,103+i*34,['zₜ⁽¹⁾','zₜ⁽²⁾','zₜ⁽³⁾','zₜ⁽ᴮ⁾'][i],'#fff5d4',48)).join('');
    return `<svg class="motion-panel f2-diagram" viewBox="0 0 620 440" role="group" aria-label="Figure 2 second part: per-point confidence, detached weights, and curriculum mixing" xmlns="http://www.w3.org/2000/svg">${defs(id)}${txt(194,24,'Similarity matrix',20,'text-anchor="middle" class="motion-panel-title"')}${txt(194,50,'Radar point tokens',15,'text-anchor="middle" class="motion-muted"')}<g role="group" aria-label="Radar point token boxes above the similarity matrix">${radarTokens}</g><g role="group" aria-label="Text CLS token boxes beside the similarity matrix">${textTokens}</g>${grid}${txt(38,259,'Text CLS',13,'text-anchor="middle" class="motion-muted"')}${txt(194,259,'Cosine similarity · schematic',13,'text-anchor="middle" class="motion-muted"')}
      ${edge('M314 171H346',1,id)}${layer(1,`<rect x="351" y="117" width="81" height="123" rx="4" fill="#eee6f4" stroke="#a496b7"/>${txt(391,146,'maxⱼ',21,'text-anchor="middle" class="motion-math"')}${txt(391,175,'c₁',19,'text-anchor="middle" class="motion-math"')}${txt(391,198,'⋮',19,'text-anchor="middle"')}${txt(391,223,'cₚ',19,'text-anchor="middle" class="motion-math"')}`,'Maximum over text samples for each radar point')}
      ${edge('M434 171H468',2,id)}${layer(2,`<rect x="474" y="116" width="130" height="125" rx="4" fill="#edf4e7" stroke="#a1b292"/>${txt(539,143,'σ(c / τw)',19,'text-anchor="middle" class="motion-math"')}<path class="f2-sigmoid" d="M496 202C518 202 516 164 538 164H563"/>${txt(539,225,'stopgrad',16,'text-anchor="middle" class="f2-detach"')}`,'Sigmoid and detached confidence')}
      ${layer(3,txt(302,283,'Curriculum-style mixing schedule',20,'text-anchor="middle" class="motion-panel-title"')+bars(53,386,1,'Early epochs')+bars(248,386,.5,'Mid epochs')+bars(443,386,0,'Late epochs'),'Transition from uniform to confidence-aware weights')}
      ${layer(4,`<g class="f2-weighted-sum"><rect x="370" y="250" width="11" height="11" rx="2" fill="#b1c99e"/>${txt(392,261,'wᵢ × ℓᵢ',17,'class="motion-math"')}${txt(476,261,'→  ℒpcl',19,'class="motion-math"')}</g>`,'Weighted point losses produce PCL')}
    </svg>`;
  }
  function explanation(step,title,equations,field,text,editable){return `<section class="f2-explanation scene-reveal" data-method-reveal="${step}"><h2>${title}</h2><div class="f2-equations">${equations}</div>${editable(field,text,'p','f2-reason')}</section>`;}
  function render(s,editable){
    const encoder=s.kind==='mmlip-encoder',id='f2-'+s.id.replace(/[^a-z0-9-]/gi,'');
    const details=encoder?
      explanation(1,'Model radar physics',`<div class="f2-equation-pair">${E.point}${E.embed}</div>`+E.attention,'context',s.context,editable)+
      explanation(3,'Align individual radar and text tokens',E.tokenSim+`<div class="f2-loss-equation">${E.tokenLoss}</div>`,'gap',s.gap,editable)+
      explanation(4,'Why keep point-level representations?','','idea',s.idea,editable):
      explanation(1,'Measure semantic relevance',`<div class="f2-equation-pair">${E.relevance}${E.confidence}</div>`,'context',s.context,editable)+
      explanation(3,'Detach confidence, then introduce it gradually',E.alpha+E.weight,'gap',s.gap,editable)+
      explanation(4,'Aggregate the weighted point losses',`<div class="f2-final-equations">${E.ell}${E.weighted}</div>`,'idea',s.idea,editable);
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="f2-layout"><div class="alignment-viewport f2-viewport">${encoder?encoderSVG(id):confidenceSVG(id)}</div><div class="f2-content">${details}</div></div><div class="alignment-takeaway scene-reveal" data-method-reveal="5">${editable('body',s.body,'p')}</div><div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button><button class="scene-button original-figure" data-original-figure2>Original Figure 2</button></div>`;
  }
  const stages={
    'mmlip-encoder':['Radar–text pairs','Radar-aware point encoder','Point and text embeddings','Token-level contrastive learning','Why local tokens matter','Encoder and alignment complete'],
    'mmlip-confidence':['Radar–text similarity','Per-point relevance across texts','Sigmoid confidence with stop-gradient','Curriculum-style mixing','Normalized weighted contrastive loss','Point Confidence Loss complete']
  };
  function update(el,step,editing){
    const n=editing?5:step;el.dataset.build=String(n);
    el.querySelectorAll('[data-reveal],[data-method-reveal]').forEach(g=>{const show=Number(g.dataset.reveal??g.dataset.methodReveal)<=n;g.classList.toggle('revealed',show);g.setAttribute('aria-hidden',String(!show));});
    const names=stages[el.classList.contains('mmlip-encoder')?'mmlip-encoder':'mmlip-confidence'];
    el.querySelector('.scene-state').innerHTML=`<span>${step+1} / 6</span><span class="build-description"> · ${names[step]}</span>`;
    const button=el.querySelector('[data-scene-next]');button.disabled=editing;button.textContent=step===5?'Next slide':'Reveal next';
  }
  window.FIGURE2_SCENES={'mmlip-encoder':{render,update,maxStep:5},'mmlip-confidence':{render,update,maxStep:5}};
})();
