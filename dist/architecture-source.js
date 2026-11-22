/* PPT slide 6: reveal the original architecture in computational order.
   Every token on the three VLM input streams has its own click step. */
(() => {
 'use strict';
 const {layer,tools,update}=window.SOURCE_REVEALS;
 const regions=[];
 const add=(description,rects)=>regions.push({description,rects});
 add('Camera, radar, ego state and navigation command',[[0,0,154,102],[0,103,162,206],[0,326,221,145]]);
 add('Vision Encoder: encode camera frames',[[153,12,161,88],[310,49,350,14]]);
 [7,32,57,81,106,130,154].forEach((y,i)=>add(`Visual token ${i+1} / 7`,[[660,y,27,22]]));
 add('Radar: point embedding with Point MLP',[[162,117,117,191],[105,307,178,24]]);
 add('Radar: spatial self-attention within each frame',[[279,117,119,191]]);
 add('Radar: temporal Transformer and frame tokens',[[383,77,166,229],[380,308,170,29]]);
 add('Radar: polar queries and Polar-Time Readout',[[548,63,113,245],[548,308,112,29]]);
 [178,203,227,252,277,301,326].forEach((y,i)=>add(`Radar token ${i+1} / 7`,[[660,y,27,23]]));
 add('Physical-Aware Tokenizer: bind each value to its unit',[[219,342,329,129]]);
 add('Text Encoder: encode physical quantities and command',[[548,341,112,130]]);
 [347,371,395,419,443].forEach((y,i)=>add(`Text token ${i+1} / 5`,[[660,y,27,24]]));
 add('Feed the visual, radar and text tokens into the VLM',[[689,0,120,471]]);
 add('Generate the structured rationale: command',[[808,0,385,56]]);
 add('Generate the structured rationale: ego state',[[808,56,385,26]]);
 add('Generate the structured rationale: object state',[[808,82,385,81]]);
 add('Generate the structured rationale: visual cue',[[808,163,385,40]]);
 add('Generate the structured rationale: driving rationale',[[808,203,385,46]]);
 add('Generate the future trajectory waypoints',[[808,249,385,35]]);
 add('Physical rationale and trajectory planning complete',[[0,0,1193,471]]);
 const steps=regions.map(x=>x.description);
 function diagram(s){const id='source-architecture-'+s.id.replace(/[^a-z0-9-]/gi,'');return `<svg class="architecture-source-svg" viewBox="0 0 1193 471" role="group" aria-label="Original RaPhy-AD architecture: encode each modality, create visual radar and text tokens, generate structured physical reasoning, then predict trajectory" xmlns="http://www.w3.org/2000/svg"><defs>${regions.map((r,i)=>`<clipPath id="${id}-${i}">${r.rects.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</clipPath>`).join('')}</defs>${regions.map((r,i)=>layer(i,`<g clip-path="url(#${id}-${i})" role="group" aria-label="${r.description}"><image href="assets/raphy-architecture/architecture-original.png" width="1193" height="471"/></g>`)).join('')}</svg>`;}
 function render(s,edit){return `<div class="alignment-heading architecture-source-heading">${edit('title',s.title,'h1','alignment-title')}</div><div class="architecture-source-viewport alignment-viewport">${diagram(s)}</div><div class="architecture-source-notes"><div><span aria-hidden="true">▪</span>${edit('context',s.context,'p')}</div><div><span aria-hidden="true">▪</span>${edit('gap',s.gap,'p')}</div></div>${tools()}`;}
 window.RAPHY_SCENES.architecture={render,maxStep:steps.length-1,update:(el,step,editing)=>update(el,step,editing,steps,'architecture-source-slide')};
})();
