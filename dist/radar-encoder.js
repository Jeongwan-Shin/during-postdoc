/* RaPhy-AD radar encoder (page 20).
   Left: the full encoder pipeline stays as a base map; the active stage is highlighted.
   Right: one large explanatory panel per click, which fades in and out.
   Stages 1–2 (point representation, Fourier encoding + Point MLP) are built so far. */
(() => {
 'use strict';
 const C={ink:'#182a3b',muted:'#6e7e8d',line:'#97a8b7',blue:'#418cb6',blueD:'#174f88',blueL:'#eaf2fb',
  green:'#78ad73',greenD:'#3f6b3a',greenL:'#e7f0e1',purple:'#8a7cc4',purpleL:'#efecf9',orange:'#de8a2a',orangeL:'#fdf0e1',
  pink:'#d98f86',pinkL:'#fbe1de',gold:'#fcc53c',goldL:'#fff4d6',gray:'#f3f5f8'};
 const t=(x,y,v,size=16,fill=C.ink,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${v}</text>`;
 const tc=(x,y,v,size,fill,extra='')=>t(x,y,v,size,fill,'text-anchor="middle" '+extra);
 const box=(x,y,w,h,fill,stroke,rx=8,sw=1.6,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
 const arr=(x1,y1,x2,y2,id,color=C.line)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="2" fill="none" marker-end="url(#${id})"/>`;
 const d=s=>`style="--d:${s}s"`;
 const math=(x,y,w,h,m,size=30,extra='')=>`<foreignObject x="${x}" y="${y}" width="${w}" height="${h}" ${extra}><div xmlns="http://www.w3.org/1999/xhtml" class="re-math" style="font-size:${size}px"><math display="block">${m}</math></div></foreignObject>`;
 const mi=v=>`<mi>${v}</mi>`,sub=(a,b)=>`<msub><mrow>${a}</mrow><mrow>${b}</mrow></msub>`,sup=(a,b)=>`<msup><mrow>${a}</mrow><mrow>${b}</mrow></msup>`,ss=(a,b,c)=>`<msubsup><mrow>${a}</mrow><mrow>${b}</mrow><mrow>${c}</mrow></msubsup>`;
 const R=(a,b)=>`<msup><mi>ℝ</mi><mrow>${a}<mo>×</mo>${b}</mrow></msup>`;
 const Mt=sub(mi('M'),mi('t'));

 /* ---------- Left: pipeline base map ---------- */
 const cols=[70,190,320];
 function frame(cx,y){const pts=[[-26,10,C.orange],[10,6,C.orange],[-32,30,C.blue],[-22,38,C.blue],[-4,24,C.green],[4,16,C.blue],[24,32,C.green]];
  return box(cx-44,y,88,54,'#fff','#8d9aab',8,1.6)+pts.map(([dx,dy,c])=>`<circle cx="${cx+dx}" cy="${y+dy+4}" r="4.2" fill="${c}"/>`).join('');}
 function pipeline(id){
  const labels=['Frame 1','Frame 2','Frame T'];
  const row=(y,h,lines,fill,stroke,fs=15)=>cols.map(cx=>box(cx-54,y,108,h,fill,stroke,8)+lines.map((l,i)=>tc(cx,y+h/2+5+(i-(lines.length-1)/2)*16,l,fs,C.ink,'font-weight="600"')).join('')).join('');
  const arrows=(y1,y2)=>cols.map(cx=>arr(cx,y1,cx,y2,id)).join('');
  const toks=(y,colors)=>cols.map(cx=>colors.map((c,i)=>box(cx-38+i*16,y,13,13,c,'none',2,0)).join('')).join('');
  return `<g class="re-pipe">
   <g class="re-stage" data-re-stage="1">${cols.map((cx,i)=>frame(cx,4)+tc(cx,78,labels[i],15,C.ink,'font-weight="600"')).join('')}${tc(255,34,'⋯',20,C.muted)}</g>
   ${arrows(84,100)}
   <g class="re-stage" data-re-stage="2">${row(102,34,['Point MLP'],C.blueL,C.blue)}</g>
   ${arrows(136,150)}
   <g class="re-stage" data-re-stage="3">${row(152,44,['Spatial','Self-Attention'],C.blueL,C.blue,14)}</g>
   ${arrows(196,210)}
   <g class="re-stage" data-re-stage="4">${row(212,44,['Learnable Query','Aggregation'],C.greenL,C.green,12.5)}${toks(266,['#5f8f5a','#6b9b66','#78ad73','#8cbc87','#a2cb9d'])}</g>
   ${arrows(281,296)}
   <g class="re-stage" data-re-stage="5">${box(14,298,362,50,C.purpleL,C.purple,9)}${tc(195,320,'Temporal Transformer',17,C.ink,'font-weight="700"')}${tc(195,339,'Cross-frame dependencies',13,C.muted)}</g>
   ${arr(195,348,195,364,id)}
   <g class="re-stage" data-re-stage="6">${box(14,366,362,50,C.orangeL,C.orange,9)}${tc(195,388,'Polar-Time Readout',17,C.ink,'font-weight="700"')}${tc(195,407,'Azimuth × Range × Time',13,C.muted)}</g>
   ${arr(195,416,195,432,id)}
   <g class="re-stage" data-re-stage="7">${['#2f5f8a','#3a6e9b','#418cb6','#5a9cc2','#5f8f5a','#78ad73','#8cbc87','#b9772a','#de8a2a','#e9a45a'].map((c,i)=>box(104+i*18.5,436,15,22,c,'none',3,0)).join('')}${tc(195,484,'Radar Tokens → VLM',17,C.ink,'font-weight="700"')}</g>
  </g>`;
 }

 /* ---------- Right: stage panels ---------- */
 const X0=450,W=750;
 const head=(n,title,stage)=>`<g class="re-head" data-re-head="${stage}">${box(0,0,96,32,stage===1?C.blueL:C.blueL,C.blue,16,1.4)}${tc(48,22,'Step '+n,16,C.blueD,'font-weight="700"')}${t(112,24,title,24,C.ink,'font-weight="700"')}</g>`;
 const panel=(step,html)=>`<g class="re-sub" data-re-sub="${step}">${html}</g>`;

 // Step 1-a: a radar frame is a set of points.
 function setView(){
  const fr=[[60,'1',7],[250,'2',9],[520,'T',6]];
  const dots=[[18,22],[52,14],[34,46],[78,40],[94,20],[62,60],[110,52],[24,66],[88,72]];
  const frames=fr.map(([x,lab,n],k)=>`<g class="re-a" ${d(.35+k*.15)}>${box(x,140,150,96,'#fff','#8d9aab',10)}${dots.slice(0,n).map(([dx,dy],j)=>`<circle class="re-pop" ${d(.6+k*.15+j*.05)} cx="${x+20+dx}" cy="${140+8+dy}" r="5.5" fill="${[C.blue,C.orange,C.green][j%3]}"/>`).join('')}</g>`
   +`<g class="re-a" ${d(.9+k*.15)}>${math(x,244,150,40,sub(`<mi>𝒫</mi>`,mi(lab==='T'?'T':lab))+`<mo>:</mo><mspace width=".2em"/>`+sub(mi('M'),mi(lab==='T'?'T':lab))+`<mo>=</mo><mn>${n}</mn>`,20,'class="re-center"')}</g>`).join('')+`<g class="re-a" ${d(.8)}>${tc(455,196,'⋯',34,C.muted)}</g>`;
  const defs=[[mi('T'),'number of radar frames'],[mi('t'),'current frame index'],[Mt,'number of radar points in frame <tspan font-style="italic">t</tspan>'],[mi('i'),'index of an individual radar point']];
  return panel(2,`${head(1,'Point Representation',1)}
   <g class="re-a" ${d(.1)}>${math(0,52,W,70,`<mrow>${sub(`<mi>𝒫</mi>`,mi('t'))}<mo>=</mo>${ss('<mo>{</mo>'+sub(mi('p'),'<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')+'<mo>}</mo>','<mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow>',Mt)}</mrow>`,36,'class="re-center"')}</g>
   ${frames}
   <g class="re-a" ${d(1.2)}>${box(20,300,710,128,'#f7f9fb','#dfe5eb',12,1.2)}<path d="M375 314V414" stroke="#dfe5eb" stroke-width="1.2"/><path d="M36 364H714" stroke="#dfe5eb" stroke-width="1.2"/></g>
   ${defs.map(([m,txt],k)=>{const x=36+(k%2)*355,y=306+Math.floor(k/2)*58;return `<g class="re-a" ${d(1.35+k*.12)}>${box(x,y+9,48,34,C.blueL,'none',8,0)}${math(x,y+6,48,40,m,22,'class="re-center"')}${t(x+62,y+32,txt,17,C.ink)}</g>`;}).join('')}
   <g class="re-a" ${d(2)}>${tc(W/2,462,'<tspan font-style="italic" font-family="STIX Two Math,serif">M</tspan><tspan baseline-shift="sub" font-size="12" font-style="italic" font-family="STIX Two Math,serif">t</tspan> varies from frame to frame.',18,C.muted)}</g>`);
 }

 // Step 1-b: what one radar return measures.
 function geomView(id){
  const ox=230,oy=440,th=25*Math.PI/180,r=250,px=ox+r*Math.sin(th),py=oy-r*Math.cos(th);
  const arc=R0=>{const a=45*Math.PI/180;return `M${ox-R0*Math.sin(a)} ${oy-R0*Math.cos(a)}A${R0} ${R0} 0 0 1 ${ox+R0*Math.sin(a)} ${oy-R0*Math.cos(a)}`;};
  const thArc=`M${ox} ${oy-70}A70 70 0 0 1 ${ox+70*Math.sin(th)} ${oy-70*Math.cos(th)}`;
  const vx=px+60*Math.sin(th),vy=py-60*Math.cos(th);
  const feats=[['Position (x, y)',C.ink],['Range (r)',C.blueD],['Azimuth (θ)',C.orange],['Radial velocity (v',C.ink],['Doppler residual (Δv',C.ink],['RCS (ρ)',C.purple]];
  const labs=['Position (x, y)','Range (r)','Azimuth (θ)','Radial velocity (v<tspan baseline-shift="super" font-size="13">rad</tspan>)','Doppler residual (Δv<tspan baseline-shift="super" font-size="13">dop</tspan>)','Reflectivity, RCS (ρ)'];
  return panel(3,`${head(1,'Point Representation',1)}<g class="re-geom-body">
   <g class="re-a" ${d(.1)}>
    <path d="M${ox-210} ${oy}H${ox+250}" stroke="${C.line}" stroke-width="2"/><path d="M${ox} ${oy}V${oy-330}" stroke="${C.line}" stroke-width="2"/>
    ${t(ox+10,oy-318,'x',20,C.ink,'font-style="italic"')}${t(ox+238,oy-10,'y',20,C.ink,'font-style="italic"')}
    <path d="M${ox} ${oy}L${ox-210} ${oy-210}M${ox} ${oy}L${ox+210} ${oy-210}" stroke="#b5c0cb" stroke-width="1.6"/>
    ${[100,190,280].map(R0=>`<path d="${arc(R0)}" fill="none" stroke="#b5c0cb" stroke-width="1.6" stroke-dasharray="6 6"/>`).join('')}
   </g>
   <g class="re-a" ${d(.3)}>${box(ox-20,oy-26,40,54,'#c9d1da','#8d9aab',8,1.6)}${tc(ox,oy+54,'Ego vehicle',18,C.ink,'font-weight="600"')}</g>
   <g class="re-a" ${d(.6)}><path d="M${px} ${py}H${ox}M${px} ${py}V${oy}" stroke="#9aa6b2" stroke-width="1.6" stroke-dasharray="5 5"/></g>
   <path class="re-draw" ${d(.6)} pathLength="1" d="M${ox} ${oy}L${px} ${py}" stroke="${C.blue}" stroke-width="4" stroke-linecap="round"/>
   <g class="re-a" ${d(1.1)}>${t((ox+px)/2+12,(oy+py)/2,'r',26,C.blue,'font-weight="700" font-style="italic"')}</g>
   <path class="re-draw" ${d(1.2)} pathLength="1" d="${thArc}" fill="none" stroke="${C.orange}" stroke-width="4"/>
   <g class="re-a" ${d(1.4)}>${t(ox+4,oy-84,'θ',24,C.orange,'font-weight="700" font-style="italic"')}</g>
   <g class="re-pop" ${d(.45)}><circle cx="${px}" cy="${py}" r="11" fill="${C.orange}" stroke="#fff" stroke-width="2"/></g>
   <circle class="re-ping" ${d(.9)} cx="${px}" cy="${py}" r="11" fill="none" stroke="${C.orange}" stroke-width="2"/>
   <g class="re-a" ${d(1.7)}><path d="M${px+8*Math.sin(th)} ${py-8*Math.cos(th)}L${vx} ${vy}" stroke="${C.green}" stroke-width="3" marker-end="url(#${id}-g)"/>${t(vx+8,vy+4,'v',20,C.greenD,'font-weight="700" font-style="italic"')}${t(vx+18,vy-6,'rad',12,C.greenD)}</g>
   <g class="re-a" ${d(.9)}><path d="M${px+15} ${py+2}L462 132" stroke="#b5c0cb" stroke-width="1.4"/></g>
   <g class="re-a" ${d(1)}>${t(470,108,'Radar point',26,C.ink,'font-weight="700"')}</g>
   ${labs.map((l,k)=>`<g class="re-a" ${d(1.3+k*.18)}><circle cx="478" cy="${150+k*42}" r="4.5" fill="${[C.ink,C.blue,C.orange,C.green,C.green,C.purple][k]}"/>${t(492,157+k*42,l,20,C.ink)}</g>`).join('')}</g>`);
 }

 // Step 1-c: one point -> 8-D feature.
 const chips=[['x','Cartesian',C.gray,'#8d9aab'],['y','Cartesian',C.gray,'#8d9aab'],['r','Range',C.blueL,C.blue],['sin θ','Azimuth',C.goldL,C.orange],['cos θ','Azimuth',C.goldL,C.orange],['v<tspan baseline-shift="super" font-size="12">rad</tspan>','Radial velocity',C.greenL,C.green],['Δv<tspan baseline-shift="super" font-size="12">dop</tspan>','Doppler residual',C.greenL,C.green],['ρ','RCS',C.purpleL,C.purple]];
 function chipRow(x,y,w,h,size,anim){return chips.map(([k,,f,s],i)=>{const g=`${box(x+i*(w+8),y,w,h,f,s,7,1.6)}${tc(x+i*(w+8)+w/2,y+h/2+7,k,size,C.ink,'font-weight="600"')}`;return `<g class="${anim?'re-drop':''}" ${d(.5+i*.1)}>${/^(sin|cos)/.test(k)?`<g data-cue="polar-sincos" class="cue-link" role="button" tabindex="0" aria-label="Why add sin θ and cos θ?">${g}</g>`:g}</g>`;}).join('');}
 function featView(){
  const w=80,x=(W-(8*w+7*8))/2;
  const groups=[[0,3,'Geometry'],[3,5,'Direction'],[5,7,'Motion'],[7,8,'Reflectivity']];
  const eq=`<mrow>${sub('<mi>𝐱</mi>',mi('i'))}<mo>=</mo><mo>[</mo>${sub(mi('x'),mi('i'))}<mo>,</mo>${sub(mi('y'),mi('i'))}<mo>,</mo>${sub(mi('r'),mi('i'))}<mo>,</mo><mi>sin</mi>${sub(mi('θ'),mi('i'))}<mo>,</mo><mi>cos</mi>${sub(mi('θ'),mi('i'))}<mo>,</mo>${ss(mi('v'),mi('i'),mi('rad'))}<mo>,</mo><mi mathvariant="normal">Δ</mi>${ss(mi('v'),mi('i'),mi('dop'))}<mo>,</mo>${sub(mi('ρ'),mi('i'))}<mo>]</mo></mrow>`;
  return panel(4,`${head(1,'Point Representation',1)}
   <g class="re-a" ${d(.1)}>${math(0,204,W,58,eq,28,'class="re-center"')}</g>
   ${groups.map(([a,b,l],k)=>{const x1=x+a*(w+8),x2=x+b*(w+8)-8;return `<g class="re-a" ${d(1.3+k*.12)}><path d="M${x1} 300V293H${x2}V300" fill="none" stroke="${C.line}" stroke-width="1.6"/>${tc((x1+x2)/2,286,l,15,C.muted,'font-weight="600"')}</g>`;}).join('')}
   ${chipRow(x,306,w,44,19,true)}
   ${chips.map(([,m],i)=>`<g class="re-a" ${d(.9+i*.08)}>${tc(x+i*(w+8)+w/2,368,m.split(' ')[0],13.5,C.muted)}${m.includes(' ')?tc(x+i*(w+8)+w/2,384,m.split(' ').slice(1).join(' '),13.5,C.muted):''}</g>`).join('')}
   <g class="re-a" ${d(1.8)}>${box(70,396,W-140,54,C.blueL,C.blue,12,1.4)}${tc(W/2,418,'Not only Cartesian coordinates: the range, direction and velocity',16.5,C.blueD,'font-weight="600"')}${tc(W/2,440,'that the radar measures directly are kept as explicit features.',16.5,C.blueD,'font-weight="600"')}</g>
   <g class="re-a" ${d(2.2)}>${tc(W/2,476,'One radar point  →  8-dimensional feature',20,C.ink,'font-weight="700"')}${tc(W/2,497,'Δv<tspan baseline-shift="super" font-size="11">dop</tspan>: Doppler residual after ego-motion compensation',13.5,C.muted)}</g>`);
 }

 // Step 1-d: a frame becomes an M_t x 8 matrix.
 function matView(){
  const w=56,h=26,x=150,y=118,rows=6;
  let cells='';
  for(let r=0;r<rows;r++){const yy=y+r*(h+6)+(r>=5?26:0);if(r===5){cells+=tc(x-40,yy-6,'⋮',22,C.muted)+chips.map((_,i)=>tc(x+i*(w+6)+w/2,yy-6,'⋮',20,C.muted)).join('');}
   cells+=`<g class="re-row" ${d(.4+r*.09)}>${t(x-60,yy+19,'p',17,C.ink,'font-style="italic"')}${t(x-50,yy+24,r===5?'t,M':'t,'+(r+1),11,C.muted)}${chips.map(([,,f,s],i)=>box(x+i*(w+6),yy,w,h,f,s,4,1.2)).join('')}</g>`;}
  return panel(5,`${head(1,'Point Representation',1)}
   <g class="re-a" ${d(.1)}>${chipRow(x,72,w,32,16,false).replace(/font-size="12"/g,'font-size="10"')}</g>
   ${cells}
   <g class="re-a" ${d(1.3)}><path d="M${x+8*(w+6)+6} ${y}h10V${y+rows*(h+6)+20}h-10" fill="none" stroke="${C.ink}" stroke-width="1.6"/>${t(x+8*(w+6)+26,y+8*(h+6)/2+14,'M',20,C.ink,'font-style="italic" font-weight="600"')}${t(x+8*(w+6)+44,y+8*(h+6)/2+20,'t',13,C.ink,'font-style="italic"')}</g>
   <g class="re-a" ${d(1.6)}>${math(0,380,W,56,`<mrow>${sub('<mi>𝐗</mi>',mi('t'))}<mo>∈</mo>${R(Mt,'<mn>8</mn>')}<mspace width="1.4em"/><mtext>e.g.</mtext><mspace width=".4em"/>${Mt}<mo>=</mo><mn>512</mn><mo>→</mo>${sub('<mi>𝐗</mi>',mi('t'))}<mo>∈</mo>${R('<mn>512</mn>','<mn>8</mn>')}</mrow>`,28,'class="re-center"')}</g>
   <g class="re-a" ${d(2)}>${tc(W/2,470,'One row per radar point: M<tspan baseline-shift="sub" font-size="12">t</tspan> rows × 8 features.',17,C.muted)}</g>`);
 }

 // Step 2-a: Fourier encoding of x, y, r.
 function wave(fn,f,x,y,w,a){let p='';for(let k=0;k<=120;k++){const u=k/120,v=fn(2*Math.PI*f*u*.5+0);p+=(k?'L':'M')+(x+u*w).toFixed(1)+' '+(y-a*v).toFixed(1);}return p;}
 function fourierView(){
  const sp=v=>`<tspan baseline-shift="super" font-size="13">${v}</tspan>`;
  const it=v=>`<tspan font-style="italic">${v}</tspan>`;
  const rowsTxt=[`sin(2${sp('0')}π${it('u')})`,`cos(2${sp('0')}π${it('u')})`,'⋮',`sin(2${sp('K−1')}π${it('u')})`,`cos(2${sp('K−1')}π${it('u')})`];
  const bx=78,bw=150,by=88,bh=176;
  const colv=`${t(0,by+bh/2+8,`${it('ϕ')}(${it('u')}) =`,22,C.ink)}<path d="M${bx+8} ${by}H${bx}V${by+bh}H${bx+8}M${bx+bw-8} ${by}H${bx+bw}V${by+bh}H${bx+bw-8}" fill="none" stroke="${C.ink}" stroke-width="1.8"/>${rowsTxt.map((r,k)=>tc(bx+bw/2,by+30+k*33,r,19,C.ink)).join('')}${t(bx+bw+10,by+bh/2+8,`∈ ℝ${sp('2'+'<tspan font-style="italic">K</tspan>')}`,22,C.ink)}`;
  const wx=360,ww=380;
  const rows=[0,1,2,3].map(k=>{const y=94+k*66;return `<g class="re-a" ${d(.6+k*.25)}>${t(wx-44,y+7,'2',19,C.ink,'font-weight="600"')}${t(wx-33,y-3,String(k),13,C.ink)}<path d="M${wx} ${y}H${wx+ww}" stroke="#dfe5eb" stroke-width="1.2"/></g><path class="re-draw" ${d(.7+k*.25)} pathLength="1" d="${wave(Math.sin,2**k,wx,y,ww,22)}" fill="none" stroke="${C.blue}" stroke-width="3"/><path class="re-draw" ${d(.8+k*.25)} pathLength="1" d="${wave(Math.cos,2**k,wx,y,ww,22)}" fill="none" stroke="${C.orange}" stroke-width="3"/>`;}).join('');
  return panel(6,`${head(2,'Fourier Encoding',2)}
   <g class="re-a" ${d(.1)}>${colv}</g>
   <g class="re-a" ${d(.4)}>${tc(150,300,`${it('u')} ∈ { ${it('x')}<tspan baseline-shift="sub" font-size="13">i</tspan>, ${it('y')}<tspan baseline-shift="sub" font-size="13">i</tspan>, ${it('r')}<tspan baseline-shift="sub" font-size="13">i</tspan> }`,20,C.ink)}</g>
   ${rows}
   <g class="re-a" ${d(1.8)}><circle cx="${wx+110}" cy="340" r="6" fill="${C.blue}"/>${t(wx+122,346,'Sine',17,C.ink)}<circle cx="${wx+200}" cy="340" r="6" fill="${C.orange}"/>${t(wx+212,346,'Cosine',17,C.ink)}${tc(wx+ww/2,368,'Low → high frequency: position at multiple scales',16,C.muted)}</g>
   <g class="re-a" ${d(2.1)}>${box(10,318,290,82,C.blueL,C.blue,12,1.4)}${tc(155,344,'10 m vs. 10.1 m',18,C.blueD,'font-weight="700"')}${tc(155,366,'look alike as scalars, but differ',15,C.blueD)}${tc(155,386,'clearly at high frequencies.',15,C.blueD)}</g>
   <g class="re-a" ${d(2.4)}>${math(wx-20,378,ww+40,36,`<mrow><mi>K</mi><mo>=</mo><mn>8</mn><mspace width=".6em"/><mo>⇒</mo><mspace width=".6em"/><mi>ϕ</mi><mo>(</mo>${sub(mi('x'),mi('i'))}<mo>)</mo><mo>,</mo><mi>ϕ</mi><mo>(</mo>${sub(mi('y'),mi('i'))}<mo>)</mo><mo>,</mo><mi>ϕ</mi><mo>(</mo>${sub(mi('r'),mi('i'))}<mo>)</mo><mo>∈</mo>${sup('<mi>ℝ</mi>','<mn>16</mn>')}</mrow>`,19,'class="re-center"')}</g>
   <g class="re-a" ${d(2.8)}>${box(10,422,W-20,70,C.goldL,'#d9a21e',12,1.6)}${tc(W/2,450,'Why? To help the network learn spatial differences between radar points',18,C.ink,'font-weight="700"')}${tc(W/2,476,'more effectively at multiple resolutions.',18,C.ink,'font-weight="700"')}</g>`);
 }

 // Step 2-b: concatenate into a 56-D feature.
 function concatView(){
  const unit=10.5,x0=(W-56*unit-24)/2,parts=[[8,'Raw features',C.gray,'#8d9aab'],[16,'ϕ(x)',C.blueL,C.blue],[16,'ϕ(y)',C.greenL,C.green],[16,'ϕ(r)',C.orangeL,C.orange]];
  let x=x0,segs='';parts.forEach(([n,l,f,s],k)=>{const w=n*unit;segs+=`<g class="re-drop" ${d(.5+k*.2)}>${box(x,150,w,54,f,s,8,1.6)}${tc(x+w/2,184,String(n),22,C.ink,'font-weight="700"')}${tc(x+w/2,228,l,17,C.muted,'font-weight="600"')}</g>`;x+=w+8;});
  const eq=`<mrow>${sub('<mover><mi>𝐱</mi><mo>~</mo></mover>','<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')}<mo>=</mo><mo>[</mo>${sub('<mi>𝐱</mi>','<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')}<mo>,</mo><mi>ϕ</mi><mo>(</mo>${sub(mi('x'),'<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')}<mo>)</mo><mo>,</mo><mi>ϕ</mi><mo>(</mo>${sub(mi('y'),'<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')}<mo>)</mo><mo>,</mo><mi>ϕ</mi><mo>(</mo>${sub(mi('r'),'<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>')}<mo>)</mo><mo>]</mo></mrow>`;
  return panel(7,`${head(2,'Fourier Encoding',2)}
   <g class="re-a" ${d(.1)}>${math(0,58,W,64,eq,30,'class="re-center"')}</g>
   ${segs}
   <g class="re-a" ${d(1.4)}><path d="M${W/2} 244V266" stroke="${C.line}" stroke-width="2"/><path d="M${W/2-6} 260L${W/2} 268L${W/2+6} 260" fill="none" stroke="${C.line}" stroke-width="2"/></g>
   <g class="re-grow" ${d(1.6)}>${box(x0,276,56*unit+24,50,'#dfe8f2',C.blueD,10,1.8)}${tc(W/2,308,'56-dimensional feature',21,C.blueD,'font-weight="700"')}</g>
   <g class="re-a" ${d(2)}>${tc(W/2,372,'8 + 16 + 16 + 16 = 56',24,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(2.3)}>${math(0,392,W,56,`<mrow>${R(Mt,'<mn>8</mn>')}<mspace width=".5em"/><mo>⟶</mo><mspace width=".5em"/>${R(Mt,'<mn>56</mn>')}</mrow>`,28,'class="re-center"')}</g>
   <g class="re-a" ${d(2.6)}>${tc(W/2,480,'The number of points M<tspan baseline-shift="sub" font-size="12">t</tspan> is unchanged; only the feature dimension grows.',17,C.muted)}</g>`);
 }

 // Step 2-c: shared Point MLP -> 384-D point embedding (Appendix D: D = 384).
 function mlpView(id){
  const ys=[154,212,300];
  const inC=i=>i<2?'#9aa6b2':i<6?C.blue:i<10?'#5aa58f':C.orange;
  const bar=(x,y)=>[...Array(14)].map((_,i)=>`<rect x="${x+i*12}" y="${y}" width="9.5" height="32" rx="2" fill="${inC(i)}"/>`).join('');
  const emb=(x,y)=>[...Array(22)].map((_,i)=>`<rect x="${x+i*13}" y="${y}" width="10" height="32" rx="2" fill="${['#2f4f6f','#3a5f86','#4a78a8','#5a8fc4','#3f6f9e'][(i*7+3)%5]}"/>`).join('');
  const nodes=[[288,4],[322,6],[356,4]].map(([x,n])=>[...Array(n)].map((_,i)=>`<circle cx="${x}" cy="${240+(i-(n-1)/2)*28}" r="8.5" fill="#fff" stroke="${C.blueD}" stroke-width="2"/>`).join('')).join('');
  const lab=k=>k===2?'p<tspan baseline-shift="sub" font-size="12">t,M</tspan>':`p<tspan baseline-shift="sub" font-size="12">t,${k+1}</tspan>`;
  const tilde='<mover accent="true"><mi>𝐱</mi><mo>&#x2DC;</mo></mover>',ti='<mrow><mi>t</mi><mo>,</mo><mi>i</mi></mrow>';
  return panel(8,`${head(2,'Point MLP: point embedding',2)}
   <g class="re-a" ${d(.1)}>${math(0,50,W,62,`<mrow>${sub('<mi>𝐡</mi>',ti)}<mo>=</mo>${sub(mi('f'),'<mi>pt</mi>')}<mo>(</mo>${sub(tilde,ti)}<mo>)</mo><mo>∈</mo>${sup('<mi>ℝ</mi>',mi('D'))}<mspace width="1.2em"/><mi>D</mi><mo>=</mo><mn>384</mn></mrow>`,30,'class="re-center"')}</g>
   <g class="re-a" ${d(.3)}>${tc(136,140,'56-dim',17,C.ink,'font-weight="700"')}${tc(322,140,'Shared Point MLP',17,C.blueD,'font-weight="700"')}${tc(583,140,'384-dim embedding',17,C.ink,'font-weight="700"')}</g>
   ${ys.map((y,k)=>`<g class="re-a" ${d(.35+k*.15)}>${t(4,y+23,lab(k),19,C.ink,'font-style="italic"')}${bar(52,y)}</g>`).join('')}
   <g class="re-a" ${d(.7)}>${tc(136,276,'⋮',24,C.muted)}</g>
   <g class="re-a" ${d(.85)}>${box(262,148,120,186,C.blueL,C.blue,14,1.8)}${nodes}</g>
   ${ys.map((y,k)=>`<g class="re-a" ${d(1.05+k*.12)}>${arr(224,y+16,256,y+16,id)}${arr(388,y+16,432,y+16,id)}</g>`).join('')}
   ${ys.map((y,k)=>`<g class="re-grow" ${d(1.4+k*.2)}>${emb(440,y)}</g>`).join('')}
   <g class="re-a" ${d(2)}>${tc(583,276,'⋮',24,C.muted)}</g>
   <g class="re-a" ${d(2.2)}>${math(0,340,W,74,`<mrow><munder><mrow>${R(Mt,'<mn>56</mn>')}</mrow><mtext style="font-size:.55em">Input features</mtext></munder><mspace width=".6em"/><mover><mo stretchy="false">⟶</mo><mtext style="font-size:.5em">MLP</mtext></mover><mspace width=".6em"/><munder><mrow>${R(Mt,'<mn>384</mn>')}</mrow><mtext style="font-size:.55em">Point embeddings</mtext></munder></mrow>`,28,'class="re-center"')}</g>
   <g class="re-a" ${d(2.6)}>${box(60,420,W-120,66,C.goldL,'#d9a21e',12,1.4)}${tc(W/2,447,'So far, each radar point is processed independently.',18,C.ink,'font-weight="650"')}${tc(W/2,473,'Its relationship to the other radar points is not yet considered.',18,C.ink,'font-weight="650"')}</g>`);
 }

 // Step 3-a: independent vs. contextualized points.
 function saPictureView(){
  const B=[[80,72],[128,82],[92,132],[128,172]],O=[[212,172],[252,206],[216,242]],G=[[272,62],[36,232]];
  const pts=(ox,anim)=>[...B.map(p=>[p,C.blue]),...O.map(p=>[p,C.orange]),...G.map(p=>[p,'#9aa6b2'])].map(([[x,y],c],k)=>`<circle class="${anim?'re-pop':''}" ${d(.3+k*.05)} cx="${ox+x}" cy="${60+y}" r="10" fill="${c}"/>`).join('');
  const groups=(ox,after)=>`${box(ox+56,60+40,104,170,after?'#e3edf8':'none',C.blue,14,1.8,'stroke-dasharray="7 6"')}${box(ox+188,60+142,90,126,after?'#fbeee0':'none',C.orange,14,1.8,'stroke-dasharray="7 6"')}`;
  const L=(a,b,c,dash,k)=>`<path class="re-draw" ${d(1+k*.08)} pathLength="1" d="M${410+a[0]} ${60+a[1]}L${410+b[0]} ${60+b[1]}" stroke="${c}" stroke-width="${dash?2:3}" ${dash?'':''} fill="none"/>`;
  let k=0;const edges=[[B[0],B[1]],[B[0],B[2]],[B[0],B[3]],[B[1],B[2]],[B[1],B[3]],[B[2],B[3]]].map(([a,b])=>L(a,b,C.blue,false,k++)).join('')+[[O[0],O[1]],[O[1],O[2]],[O[2],O[0]]].map(([a,b])=>L(a,b,C.orange,false,k++)).join('');
  const weak=[[B[1],G[0]],[B[2],G[1]],[B[3],O[0]]].map(([a,b],i)=>`<path class="re-a" ${d(1.9+i*.1)} d="M${410+a[0]} ${60+a[1]}L${410+b[0]} ${60+b[1]}" stroke="#9aa6b2" stroke-width="2" stroke-dasharray="5 5" fill="none"/>`).join('');
  return panel(9,`${head(3,'Spatial Self-Attention',3)}
   <g class="re-a" ${d(.1)}>${box(20,60,320,300,'#fff','#c9d1da',14,1.6)}${groups(20,false)}${pts(20,true)}</g>
   <g class="re-a" ${d(.5)}>${tc(180,394,'Independent points',22,C.ink,'font-weight="700"')}${tc(180,420,'Before self-attention: only its own information',16,C.muted)}</g>
   <g class="re-a" ${d(.7)}><path d="M352 210H394" stroke="${C.line}" stroke-width="2.4"/><path d="M386 202L396 210L386 218" fill="none" stroke="${C.line}" stroke-width="2.4"/></g>
   <g class="re-a" ${d(.8)}>${box(410,60,320,300,'#fff','#c9d1da',14,1.6)}${groups(410,true)}</g>
   ${edges}${weak}
   <g class="re-a" ${d(.8)}>${pts(410,false)}</g>
   <g class="re-a" ${d(2.1)}>${tc(570,394,'Contextualized points',22,C.ink,'font-weight="700"')}${tc(570,420,'After self-attention: other points are reflected',16,C.muted)}</g>
   <g class="re-a" ${d(2.4)}>${math(0,438,W,54,`<mrow>${sub('<mi>𝐇</mi>',mi('t'))}<mo>=</mo><mo>[</mo>${sub('<mi>𝐡</mi>','<mrow><mi>t</mi><mo>,</mo><mn>1</mn></mrow>')}<mo>,</mo><mo>…</mo><mo>,</mo>${sub('<mi>𝐡</mi>',`<mrow><mi>t</mi><mo>,</mo>${Mt}</mrow>`)}<mo>]</mo></mrow>`,26,'class="re-center"')}</g>`);
 }

 // Step 3-b: self-attention within one frame + configuration.
 function saMathView(){
  const H=sub('<mi>𝐇</mi>',mi('t'));
  const Ht='<msub><mover accent="true"><mi>𝐇</mi><mo>&#x2DC;</mo></mover><mi>t</mi></msub>';
  const cfg=[['Spatial Transformer blocks','4'],['Embedding dimension','384'],['Attention heads','8'],['Head dimension','48']];
  return panel(10,`${head(3,'Spatial Self-Attention',3)}
   <g class="re-a" ${d(.1)}>${math(0,56,430,50,`<mrow><mi>Q</mi><mo>=</mo>${H}${sub(mi('W'),mi('Q'))}<mo>,</mo><mspace width=".7em"/><mi>K</mi><mo>=</mo>${H}${sub(mi('W'),mi('K'))}<mo>,</mo><mspace width=".7em"/><mi>V</mi><mo>=</mo>${H}${sub(mi('W'),mi('V'))}</mrow>`,24,'class="re-center"')}</g>
   <g class="re-a" ${d(.5)}>${math(0,116,430,96,`<mrow><mtext>Attention</mtext><mo stretchy="false">(</mo><mi>Q</mi><mo>,</mo><mi>K</mi><mo>,</mo><mi>V</mi><mo stretchy="false">)</mo><mo>=</mo><mtext>softmax</mtext><mrow><mo fence="true" stretchy="true" symmetric="true" minsize="2.4em">(</mo><mfrac><mrow><mi>Q</mi>${sup(mi('K'),'<mo>⊤</mo>')}</mrow><msqrt>${sub(mi('d'),mi('k'))}</msqrt></mfrac><mo fence="true" stretchy="true" symmetric="true" minsize="2.4em">)</mo></mrow><mi>V</mi></mrow>`,24,'class="re-center"')}</g>
   <g class="re-a" ${d(.9)}>${box(20,232,390,86,C.blueL,C.blue,12,1.4)}${tc(215,264,'Each point updates its feature by attending',18,C.blueD,'font-weight="650"')}${tc(215,290,'to the other points in the same frame.',18,C.blueD,'font-weight="650"')}</g>
   <g class="re-a" ${d(1.1)}>${t(460,76,'Configuration',17,C.ink,'font-weight="700"')}${t(730,76,'Value',17,C.ink,'font-weight="700" text-anchor="end"')}<path d="M460 88H730" stroke="${C.ink}" stroke-width="1.4"/></g>
   ${cfg.map(([a,b],k)=>`<g class="re-row" ${d(1.3+k*.15)}>${t(460,124+k*48,a,17,C.ink)}${t(730,124+k*48,b,19,C.blueD,'font-weight="700" text-anchor="end"')}<path d="M460 ${140+k*48}H730" stroke="#dfe5eb" stroke-width="1.2"/></g>`).join('')}
   <g class="re-a" ${d(2)}>${math(0,350,W,64,`<mrow>${H}<mo>∈</mo>${R(Mt,'<mn>384</mn>')}<mspace width=".6em"/><mo>⟶</mo><mspace width=".6em"/>${Ht}<mo>∈</mo>${R(Mt,'<mn>384</mn>')}</mrow>`,28,'class="re-center"')}</g>
   <g class="re-a" ${d(2.4)}>${tc(W/2,456,'The number of points is still unchanged.',20,C.ink,'font-weight="700"')}</g>`);
 }

 const Htil='<msub><mover accent="true"><mi>𝐇</mi><mo>&#x2DC;</mo></mover><mi>t</mi></msub>';
 const note=(y,l1,l2,fill=C.goldL,stroke='#d9a21e',x=40,w=W-80)=>`${box(x,y,w,l2?66:42,fill,stroke,12,1.4)}${tc(x+w/2,y+(l2?27:27),l1,17,C.ink,'font-weight="650"')}${l2?tc(x+w/2,y+53,l2,17,C.ink,'font-weight="650"'):''}`;

 // Step 4-a: variable point counts -> 10 learnable frame queries -> 10 frame tokens.
 function poolView(id){
  const fr=[['Frame 1',500],['Frame 2',320],['Frame 3',450]];
  const bars=fr.map(([l,n],k)=>`<g class="re-a" ${d(.1+k*.12)}>${t(20,82+k*30,l,16,C.ink,'font-weight="600"')}</g><g class="re-grow" style="--d:${.2+k*.12}s;transform-origin:left" >${box(100,68+k*30,n*.42,18,C.blueL,C.blue,4,1.2)}</g><g class="re-a" ${d(.5+k*.12)}>${t(108+n*.42,83+k*30,n+' points',15,C.muted)}</g>`).join('');
  const q=[...Array(10)].map((_,i)=>`<g class="re-pop" ${d(.9+i*.04)}>${box(300+i*34,184,28,32,'#8a7cc4','none',4,0)}</g>`).join('');
  let grid='';for(let r=0;r<6;r++)for(let c=0;c<6;c++)grid+=`<rect x="${40+c*17}" y="${262+r*15}" width="14" height="12" rx="2" fill="${['#2f5f8a','#418cb6','#5a9cc2','#3a6e9b'][(r*5+c*3)%4]}"/>`;
  const out=[...Array(10)].map((_,i)=>`<g class="re-drop" ${d(1.9+i*.05)}>${box(300+i*34,368,28,32,['#3f6b5a','#4a7f6a','#56907a','#5fa08a','#6bb09a'][i%5],'none',4,0)}</g>`).join('');
  return panel(11,`${head(4,'Frame Pooling: learnable queries',4)}
   ${bars}
   <g class="re-a" ${d(.7)}>${t(440,92,'Variable-length point clouds',17,C.ink,'font-weight="700"')}${t(440,116,'→ fixed number of tokens?',17,C.muted)}</g>
   <g class="re-a" ${d(.85)}>${tc(470,174,'10 Learnable Frame Queries',18,C.ink,'font-weight="700"')}${t(646,206,'Q : 10 × 384',16,C.ink,'font-weight="600"')}</g>${q}
   <g class="re-a" ${d(1.2)}>${grid}${tc(91,370,'Radar points',16,C.ink,'font-weight="700"')}${tc(91,390,'K, V  (M<tspan baseline-shift="sub" font-size="10">t</tspan> × 384)',14,C.muted)}</g>
   <g class="re-a" ${d(1.35)}>${arr(470,220,470,282,id)}${arr(146,306,292,306,id)}</g>
   <g class="re-a" ${d(1.5)}>${box(300,284,340,46,'#e2f1ec','#4aa58a',10,1.8)}${tc(470,314,'Cross-Attention',21,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(1.7)}>${arr(470,332,470,362,id)}</g>${out}
   <g class="re-a" ${d(2.3)}>${tc(470,428,'10 Frame Tokens  (10 × 384)',18,C.ink,'font-weight="700"')}${tc(470,452,'Appendix D, Table 18: 10 frame queries',14,C.muted)}</g>
   <g class="re-a" ${d(2.6)}>${box(40,420,180,64,C.goldL,'#d9a21e',10,1.4)}${tc(130,446,'500 or 1,000 points',15,C.ink,'font-weight="650"')}${tc(130,469,'→ always 10 tokens',15,C.ink,'font-weight="650"')}</g>`);
 }

 // Step 4-b: query/key/value sources and the attention product.
 function poolMathView(){
  const aw=[...Array(10)].map((_,r)=>`<g class="re-row" ${d(.6+r*.07)}>${[...Array(24)].map((_,c)=>{const centre=(r*2.3+2)%24,dd=Math.abs(c-centre),v=dd<1?1:dd<2.5?.65:dd<4?.3:.08;return `<rect x="${20+c*10}" y="${168+r*14}" width="8.5" height="12" rx="1.5" fill="#418cb6" fill-opacity="${v}"/>`;}).join('')}</g>`).join('');
  let kv='';for(let r=0;r<18;r++)for(let c=0;c<6;c++)kv+=`<rect x="${312+c*11}" y="${152+r*9.4}" width="9.5" height="7.8" rx="1" fill="#8a7cc4" fill-opacity="${.25+((r*7+c*5)%6)*.13}"/>`;
  let res='';for(let r=0;r<10;r++)for(let c=0;c<7;c++)res+=`<rect x="${470+c*16}" y="${168+r*14}" width="14" height="12" rx="1.5" fill="#4aa58a" fill-opacity="${.3+((r*3+c*7)%6)*.12}"/>`;
  return panel(12,`${head(4,'Frame Pooling: cross-attention',4)}
   <g class="re-a" ${d(.1)}>${math(0,46,W,48,`<mrow><mi>Q</mi><mo>=</mo>${sub(mi('Q'),'<mtext>learnable</mtext>')}${sub(mi('W'),mi('Q'))}<mo>,</mo><mspace width="1em"/><mi>K</mi><mo>=</mo>${Htil}${sub(mi('W'),mi('K'))}<mo>,</mo><mspace width="1em"/><mi>V</mi><mo>=</mo>${Htil}${sub(mi('W'),mi('V'))}</mrow>`,24,'class="re-center"')}</g>
   <g class="re-a" ${d(.3)}>${tc(140,150,'Attention weights  softmax(QKᵀ)',16,C.ink,'font-weight="700"')}</g>${aw}
   <g class="re-a" ${d(.4)}>${tc(140,330,'10 × M',17,C.ink,'font-weight="600"')}${t(170,335,'t',12,C.ink)}</g>
   <g class="re-a" ${d(1.3)}>${tc(282,246,'×',30,C.ink,'font-weight="600"')}<g>${kv}</g>${tc(345,340,'M',17,C.ink,'font-weight="600"')}${t(356,345,'t',12,C.ink)}${t(362,340,' × 384',17,C.ink,'font-weight="600"')}${tc(345,146,'V',16,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(1.7)}>${tc(430,246,'=',30,C.ink,'font-weight="600"')}${res}${tc(526,330,'10 × 384',17,C.ink,'font-weight="600"')}${tc(526,158,'Frame tokens',16,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(1.9)}>${t(612,200,'Each query',16,C.ink,'font-weight="600"')}${t(612,222,'attends to all',16,C.ink,'font-weight="600"')}${t(612,244,'radar points',16,C.ink,'font-weight="600"')}${t(612,266,'(weighted sum)',15,C.muted)}</g>
   <g class="re-a" ${d(2.2)}>${math(0,352,W,52,`<mrow>${R(Mt,'<mn>384</mn>')}<mspace width=".6em"/><mo>⟶</mo><mspace width=".6em"/>${R('<mn>10</mn>','<mn>384</mn>')}</mrow>`,26,'class="re-center"')}</g>
   <g class="re-a" ${d(2.6)}>${note(414,'Not Top-K selection of 10 important points:','attention summarizes all points into 10 latent tokens.')}</g>`);
 }

 // Step 5-a: intra-frame (spatial) vs. inter-frame (temporal) interaction.
 function temporalView(id){
  const cx=[125,375,625],names=['Frame 1','Frame 2','Frame T'],tokC=[C.blue,'#4aa58a',C.orange];
  const P=[[30,30],[74,16],[132,36],[48,72],[118,82]];
  const edges=[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
  const frames=cx.map((c,k)=>{const x=c-85,y=106;return `<g class="re-pop" ${d(.25+k*.2)}>${tc(c,96,names[k],19,C.ink,'font-weight="700"')}${box(x,y,170,100,C.blueL,C.blue,10,1.6)}</g>`+
   edges.map(([a,b],e)=>`<path class="re-draw" ${d(.55+k*.2+e*.03)} pathLength="1" d="M${x+P[a][0]} ${y+P[a][1]}L${x+P[b][0]} ${y+P[b][1]}" stroke="#5a8fc4" stroke-opacity=".6" stroke-width="1.4"/>`).join('')+
   `<g class="re-a" ${d(.5+k*.2)}>${P.map(([px,py])=>`<circle cx="${x+px}" cy="${y+py}" r="6.5" fill="${C.blue}"/>`).join('')}</g>`;}).join('');
  const toks=cx.map((c,k)=>`<g class="re-a" ${d(1.2+k*.15)}>${arr(c,212,c,232,id)}</g><g class="re-drop" ${d(1.35+k*.15)}>${[...Array(10)].map((_,i)=>box(c-84+i*17,238,13,28,tokC[k],'none',3,0)).join('')}${tc(c,290,'10 × 384',17,C.ink,'font-weight="600"')}</g>`).join('');
  const arcs=[[125,375,40],[375,625,40],[125,625,62],[185,560,52],[65,440,46],[310,685,46]].map(([a,b,h],k)=>`<path class="re-draw" ${d(1.9+k*.12)} pathLength="1" d="M${a} 298Q${(a+b)/2} ${298+h*2.5} ${b} 298" fill="none" stroke="${C.purple}" stroke-opacity="${k<3?.85:.55}" stroke-width="2.2"/>`).join('');
  return panel(13,`${head(5,'Temporal Transformer',5)}
   <g class="re-a" ${d(.1)}>${math(0,36,W,40,`<mrow>${sub(mi('T'),mi('r'))}<mo>=</mo><mn>10</mn><mspace width="1.5em"/><mi>𝐅</mi><mo>∈</mo>${sup('<mi>ℝ</mi>','<mrow><mn>10</mn><mo>×</mo><mn>10</mn><mo>×</mo><mn>384</mn></mrow>')}</mrow>`,22,'class="re-center"')}</g>
   ${frames}${toks}${arcs}
   <g class="re-a" ${d(2.7)}>${tc(W/2,400,'Temporal Attention  (Temporal Transformer × 3)',20,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(2.9)}>${math(0,408,W,38,`<mrow><mi>𝐅</mi><mo>⟶</mo><mover accent="true"><mi>𝐅</mi><mo>&#x2DC;</mo></mover></mrow>`,22,'class="re-center"')}</g>
   <g class="re-a" ${d(3.1)}><circle cx="150" cy="470" r="6" fill="${C.blue}"/>${t(162,476,'Intra-frame interaction (spatial)',15,C.muted)}<circle cx="420" cy="470" r="6" fill="${C.purple}"/>${t(432,476,'Inter-frame interaction (temporal)',15,C.muted)}</g>`);
 }

 // Step 5-b: why time matters: the lead vehicle closes in.
 function temporalExampleView(){
  const ex=[['Frame 1',20,92],['Frame 2',17,124],['Frame 3',14,156]];
  const lane=(x)=>`${box(x,60,200,262,'#f6f8fa','#dfe5eb',12,1.2)}${[40,100,160].map(dx=>`<path d="M${x+dx} 70V312" stroke="#b5c0cb" stroke-width="2" stroke-dasharray="10 9"/>`).join('')}`;
  return panel(14,`${head(5,'Temporal Transformer: an example',5)}
   ${ex.map(([l,m,y],k)=>{const x=30+k*245;return `<g class="re-a" ${d(.1+k*.35)}>${lane(x)}${box(x+78,262,44,40,C.blue,'none',8,0)}${tc(x+100,350,l,19,C.ink,'font-weight="700"')}</g>
    <g class="re-drop" ${d(.3+k*.35)}><path d="M${x+100} ${y+40}V262" stroke="${C.orange}" stroke-width="2" stroke-dasharray="5 5"/>${box(x+78,y,44,40,C.orange,'none',8,0)}${t(x+132,(y+40+262)/2+7,m+' m',20,C.ink,'font-weight="700"')}</g>`;}).join('')}
   <g class="re-a" ${d(1.3)}>${tc(W/2,378,'Example: the distance to the lead vehicle decreases over time.',16,C.muted)}</g>
   <g class="re-a" ${d(1.6)}>${note(396,'Radar gives Doppler in each frame; the Temporal Transformer','also learns how motion changes across frames (3 blocks).',C.purpleL,C.purple)}</g>`);
 }

 // Step 6: polar-time readout: azimuth x range grid with polar queries.
 function polarView(){
  const cx=268,cy=458,Rr=64,toXY=(deg,r)=>[cx+r*Math.sin(deg*Math.PI/180),cy-r*Math.cos(deg*Math.PI/180)];
  let cells='';for(let i=0;i<16;i++)for(let j=0;j<4;j++){const a1=-60+i*7.5,a2=a1+7.5,r1=j*Rr+(j?0:18),r2=(j+1)*Rr;const [x1,y1]=toXY(a1,r1),[x2,y2]=toXY(a1,r2),[x3,y3]=toXY(a2,r2),[x4,y4]=toXY(a2,r1);cells+=`<path data-polar-cell="${i}-${j}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r2} ${r2} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}L${x4.toFixed(1)} ${y4.toFixed(1)}A${r1} ${r1} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="#eef3f8" stroke="#b5c0cb" stroke-width="1"/>`;}
  const pts=[[-2,245,C.blue],[1,238,C.blue],[34,210,C.blue],[37,212,C.blue],[-44,180,C.blue],[-14,130,'#4aa58a'],[-12,118,'#4aa58a'],[-16,110,'#4aa58a'],[10,135,C.orange],[13,128,C.orange],[15,140,C.orange],[-4,72,C.blue]].map(([a,r,c],k)=>{const [x,y]=toXY(a,r*64/70);return `<circle class="re-pop" ${d(.9+k*.04)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c}"/>`;}).join('');
  const lab=(deg,r,txt,anchor)=>{const [x,y]=toXY(deg,r);return t(x,y,txt,15,C.ink,`text-anchor="${anchor}" font-weight="600"`);};
  const cfg=[['Azimuth range','−60°~+60°'],['Azimuth sectors N_θ','16'],['Range','0~40 m'],['Range bins N_r','4'],['Azimuth resolution','7.5°'],['Range resolution','10 m'],['Polar queries','64']];
  return panel(15,`${head(6,'Polar-Time Readout',6)}
   <g class="re-a" ${d(.1)}>${t(0,62,'Frame tokens carry time, but no token is tied to a direction or distance.',16,C.muted)}${t(0,84,'→ Partition radar space into Azimuth × Range, one polar query per cell.',16,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(.35)}>${cells}${(()=>{const [x,y]=toXY(-60,4*Rr);return t(x-6,y-6,'−60°',15,C.ink,'text-anchor="end" font-weight="600"');})()}${(()=>{const [x,y]=toXY(60,4*Rr);return t(x+6,y-6,'+60°',15,C.ink,'text-anchor="start" font-weight="600"');})()}${tc(cx,cy-270,'0°',15,C.ink,'font-weight="600"')}${[1,2,3,4].map(j=>lab(66,j*Rr-6,j*10+' m','start')).join('')}${box(cx-15,cy-6,30,36,'#c9d1da','#8d9aab',6,1.2)}</g>
   ${pts}
   <g class="re-a" ${d(1.4)}><path data-polar-beam d="" fill="none" stroke="${C.orange}" stroke-width="2.5"/></g>
   <g class="re-a" ${d(.6)}>${t(548,118,'Configuration',15,C.ink,'font-weight="700"')}${t(748,118,'Value',15,C.ink,'font-weight="700" text-anchor="end"')}<path d="M548 127H748" stroke="${C.ink}" stroke-width="1.2"/></g>
   ${cfg.map(([a,b],k)=>`<g class="re-row" ${d(.8+k*.1)}>${t(548,152+k*30,a.replace('N_θ','N<tspan baseline-shift="sub" font-size="10">θ</tspan>').replace('N_r','N<tspan baseline-shift="sub" font-size="10">r</tspan>'),14,C.ink)}${t(748,152+k*30,b,14,C.blueD,'font-weight="700" text-anchor="end"')}<path d="M548 ${161+k*30}H748" stroke="#dfe5eb"/></g>`).join('')}
   <g class="re-a" ${d(1.6)}>${box(556,378,194,104,C.orangeL,C.orange,12,1.4)}${t(570,404,'Polar query',15,C.ink,'font-weight="700"')}<text data-polar-q x="738" y="404" font-size="17" fill="${C.ink}" font-weight="700" text-anchor="end">#1</text>${t(570,432,'Azimuth anchor',14,C.ink)}<text data-polar-a x="738" y="432" font-size="15" fill="${C.blueD}" font-weight="700" text-anchor="end">−56.25°</text>${t(570,460,'Range anchor',14,C.ink)}<text data-polar-r x="738" y="460" font-size="15" fill="${C.blueD}" font-weight="700" text-anchor="end">5 m</text></g>`);
 }
 function polarTick(el,k){
  const i=k%16,j=Math.floor(k/16)%4;
  el.querySelectorAll('[data-polar-cell]').forEach(c=>{const on=c.dataset.polarCell===`${i}-${j}`;c.setAttribute('fill',on?'#f6c79a':'#eef3f8');c.setAttribute('stroke',on?'#de8a2a':'#b5c0cb');c.setAttribute('stroke-width',on?'2.4':'1');});
  const set=(s,v)=>{const n=el.querySelector(s);if(n)n.textContent=v;};
  set('[data-polar-q]','#'+(j*16+i+1));const a=-60+7.5*(i+.5);set('[data-polar-a]',(a>0?'+':a<0?'−':'')+Math.abs(a).toFixed(2)+'°');set('[data-polar-r]',(5+10*j)+' m');
 }


 // Step 6-b: the Temporal Transformer output (10 frames x 10 tokens = 100) is read out frame by frame:
 // 64 learnable polar queries attend to the 10 tokens of frame tau -> 64 polar tokens; 10 frames -> 640.
 function polarAttnView(id){
  const gx=42,gy=150,cs=13,gap=3;
  let grid='';for(let r=0;r<10;r++){grid+=`<g data-pa-in="${r}">${t(gx-8,gy+r*(cs+gap)+11,'t'+r,11,C.muted,'text-anchor="end"')}${[...Array(10)].map((_,c)=>box(gx+c*(cs+gap),gy+r*(cs+gap),cs,cs,'#4aa58a','none',2.5,0,`fill-opacity="${(.45+((r*3+c*7)%5)*.12).toFixed(2)}"`)).join('')}<rect class="pa-hl" x="${gx-4}" y="${gy+r*(cs+gap)-3}" width="${10*(cs+gap)+5}" height="${cs+6}" rx="4" fill="none" stroke="${C.orange}" stroke-width="2.4"/></g>`;}
  const ox=520;
  const fanAt=(cx,cy,Rr,cols,stroke='#fff')=>{let f='';const P=(deg,r)=>[cx+r*Math.sin(deg*Math.PI/180),cy-r*Math.cos(deg*Math.PI/180)];for(let i=0;i<16;i++)for(let j=0;j<4;j++){const a1=-60+i*7.5,a2=a1+7.5,r1=j*Rr/4+(j?0:Rr/9),r2=(j+1)*Rr/4;const [x1,y1]=P(a1,r1),[x2,y2]=P(a1,r2),[x3,y3]=P(a2,r2),[x4,y4]=P(a2,r1);f+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r2} ${r2} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}L${x4.toFixed(1)} ${y4.toFixed(1)}A${r1} ${r1} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${cols[j]}" stroke="${stroke}" stroke-width=".6"/>`;}return f;};
  // Each frame's 64 polar tokens drawn as a fan; frames stack left -> right with overlap.
  const outG=[...Array(10)].map((_,r)=>`<g class="pa-out" data-pa-out="${r}">${fanAt(556+r*16,262,46,['#a9c8e2','#7fb0d6','#5a9cc2','#3a6e9b'])}</g>`).join('');
  const fcx=356,fcy=146,Rr=11;let fan='';const toXY=(deg,r)=>[fcx+r*Math.sin(deg*Math.PI/180),fcy-r*Math.cos(deg*Math.PI/180)];
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){const a1=-60+i*7.5,a2=a1+7.5,r1=j*Rr+(j?0:5),r2=(j+1)*Rr;const [x1,y1]=toXY(a1,r1),[x2,y2]=toXY(a1,r2),[x3,y3]=toXY(a2,r2),[x4,y4]=toXY(a2,r1);fan+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r2} ${r2} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}L${x4.toFixed(1)} ${y4.toFixed(1)}A${r1} ${r1} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${['#f8d2a8','#f6c79a','#f2b37c','#eea062'][j]}" stroke="#fff" stroke-width=".6"/>`;}
  return panel(16,`${head(6,'Polar Queries: 100 tokens → 640 tokens',6)}
   <g class="re-a" ${d(.1)}>${math(0,40,W,44,`<mrow>${sub(mi('q'),'<mrow><mi>θ</mi><mo>,</mo><mi>r</mi></mrow>')}<mo>=</mo>${sub(mi('e'),'<mtext>learn</mtext>')}<mo>+</mo><mtext>PE</mtext><mo>(</mo>${sub(mi('θ'),'<mtext>anchor</mtext>')}<mo>,</mo>${sub(mi('r'),'<mtext>anchor</mtext>')}<mo>)</mo></mrow>`,22,'class="re-center"')}</g>
   <g class="re-a" ${d(.3)}>${tc(gx+78,120,'Temporal Transformer output',14,C.ink,'font-weight="700"')}${tc(gx+78,138,'10 frames × 10 tokens = 100',13,C.muted)}${grid}</g>
   <g class="re-a" ${d(.6)}>${fan}${tc(fcx,166,'64 polar queries 🔥',13,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(.8)}>${box(276,198,160,74,C.orangeL,C.orange,10,1.6)}${tc(356,222,'Cross-attention',14,C.ink,'font-weight="700"')}${tc(356,242,'Q: 64 polar queries',12,C.muted)}${tc(356,259,'K, V: 10 tokens of frame τ',12,C.muted)}${arr(356,172,356,196,id,C.orange)}</g>
   <g class="re-a" ${d(1.0)}><path data-pa-link d="" fill="none" stroke="${C.orange}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#${id})"/>${arr(438,236,506,236,id)}${tc(472,228,'64 × 384',12,C.ink,'font-weight="650"')}</g>
   <g class="re-a" ${d(1.1)}>${tc(640,150,'Polar tokens per frame',14,C.ink,'font-weight="700"')}${tc(640,168,'64 tokens each (16 azimuth × 4 range)',12,C.muted)}${outG}${t(540,290,'t0',12,C.muted,'font-weight="600"')}${t(735,290,'t9',12,C.muted,'font-weight="600" text-anchor="end"')}${tc(640,292,'→',13,C.muted)}${tc(640,312,'10 frames × 64 = 640',13,C.blueD,'font-weight="700"')}</g>
   <g class="re-a" ${d(1.3)}><text data-pa-tau x="356" y="296" text-anchor="middle" font-size="15" font-weight="700" fill="${C.orange}">frame τ = 0</text></g>
   
   <g class="re-a" ${d(1.8)}>${box(20,366,345,74,C.goldL,'#d9a21e',12,1.4)}${tc(192,394,'Per frame',15,C.ink,'font-weight="750"')}${tc(192,418,'10 tokens → 64 polar tokens',15,C.ink,'font-weight="600"')}${box(385,366,345,74,C.blueL,C.blue,12,1.4)}${tc(557,394,'Shared across frames',15,C.ink,'font-weight="750"')}${tc(557,418,'token #k = same direction & distance',15,C.ink,'font-weight="600"')}</g>`);
 }
 function polarAttnTick(el,k){
  const tau=k%11;const g=el.querySelector('[data-re-sub="16"]');if(!g)return;
  g.querySelectorAll('[data-pa-in]').forEach(r=>r.classList.toggle('hl',Number(r.dataset.paIn)===Math.min(tau,9)&&tau<10));
  g.querySelectorAll('[data-pa-out]').forEach(r=>r.classList.toggle('filled',Number(r.dataset.paOut)<=tau-0&&Number(r.dataset.paOut)<tau+1&&Number(r.dataset.paOut)<=Math.min(tau,9)));
  const T=g.querySelector('[data-pa-tau]');if(T)T.textContent=tau<10?`frame τ = ${tau}`:'all 10 frames → 640 tokens';
  const L=g.querySelector('[data-pa-link]');if(L){if(tau<10){const y=150+tau*16+6;L.setAttribute('d',`M${42+162} ${y}C236 ${y} 246 236 272 236`);}else L.setAttribute('d','');}
 }
 // Step 7: 10 x 16 x 4 = 640 radar tokens.
 function tokensView(id){
  const u=[18,0],v=[9,-14],w=[16,-10.5],ox=112,oy=332;
  let layers='';for(let k=9;k>=0;k--){let g='';for(let i=0;i<16;i++)for(let j=0;j<4;j++){const x=ox+i*u[0]+j*v[0]+k*w[0],y=oy+i*u[1]+j*v[1]+k*w[1];g+=`<path d="M${x} ${y}l${u[0]} ${u[1]}l${v[0]} ${v[1]}l${-u[0]} ${-u[1]}Z" fill="${['#3a6e9b','#418cb6','#5a9cc2','#4a7fae'][(i+j*3+k)%4]}" stroke="#eaf2fb" stroke-width=".7"/>`;}layers+=`<g class="re-pop" ${d(.5+(9-k)*.09)}>${g}</g>`;}
  const strip=[...Array(32)].map((_,i)=>`<g class="re-drop" ${d(1.9+i*.025)}>${box(78+i*19,384,15,26,['#2f5f8a','#3a6e9b','#418cb6','#5a9cc2'][(i*3)%4],'none',3,0)}</g>`).join('');
  return panel(17,`${head(7,'Radar Tokens',7)}
   <g class="re-a" ${d(.1)}>${math(0,40,W,56,`<mrow>${sub(mi('N'),'<mtext>rad</mtext>')}<mo>=</mo>${sub(mi('T'),mi('r'))}${sub(mi('N'),mi('θ'))}${sub(mi('N'),mi('r'))}<mo>=</mo><mn>10</mn><mo>×</mo><mn>16</mn><mo>×</mo><mn>4</mn><mo>=</mo><mn mathvariant="bold">640</mn></mrow>`,28,'class="re-center"')}</g>
   ${layers}
   <g class="re-a" ${d(1.4)}>${tc(ox+150,oy+26,'16 Azimuth sectors',16,C.ink,'font-weight="700"')}${t(ox+6,oy-22,'4 Range bins',16,C.ink,`font-weight="700" text-anchor="end"`)}<path d="M${ox+16*u[0]+10} ${oy+8}L${ox+16*u[0]+10+9*w[0]} ${oy+8+9*w[1]}" stroke="${C.line}" stroke-width="1.6"/>${t(ox+16*u[0]+22+9*w[0],oy+9*w[1]+14,'10 Time slots',16,C.ink,'font-weight="700"')}</g>
   <g class="re-a" ${d(1.7)}>${arr(375,356,375,378,id)}</g>${strip}
   <g class="re-a" ${d(2.4)}>${tc(375,440,'640 Radar Tokens × 384',22,C.ink,'font-weight="700"')}${tc(375,470,'→ fed into the VLM together with camera tokens and text tokens',16,C.muted)}</g>`);
 }

 const steps=['Title only','Radar encoder pipeline','Step 1 · A radar frame is a point set','Step 1 · What one radar point measures','Step 1 · One point → 8-D feature','Step 1 · One frame → M_t × 8','Step 2 · Fourier encoding of x, y, r','Step 2 · Concatenate → 56-D feature','Step 2 · Shared Point MLP → 384-D embedding','Step 3 · Independent → contextualized points','Step 3 · Self-attention within a frame','Step 4 · Variable points → 10 frame tokens','Step 4 · Cross-attention with learnable queries','Step 5 · Temporal Transformer over 10 slots','Step 5 · Motion across frames','Step 6 · Polar-Time Readout: azimuth × range','Step 6 · Learnable polar queries read out each slot','Step 7 · 640 radar tokens'];
 const stageOf=[0,0,1,1,1,1,2,2,2,3,3,4,4,5,5,6,6,7];

 function render(s,edit){
  const id='re-'+s.id.replace(/[^a-z0-9-]/gi,'');
  const svg=`<svg class="re-svg" viewBox="0 0 1200 500" role="group" aria-label="Radar encoder: frames, Point MLP, spatial self-attention, learnable query aggregation, temporal transformer, polar-time readout and radar tokens; the right panel explains each stage" xmlns="http://www.w3.org/2000/svg">
   <defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.line}"/></marker><marker id="${id}-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.green}"/></marker></defs>
   <g class="re-left">${pipeline(id)}</g>
   <g class="re-divider"><path d="M418 10V490" stroke="#dfe5eb" stroke-width="1.5"/></g>
   <g class="re-right" transform="translate(${X0} 0)">${setView()}${geomView(id)}${featView()}${matView()}${fourierView()}${concatView()}${mlpView(id)}${saPictureView()}${saMathView()}${poolView(id)}${poolMathView()}${temporalView(id)}${temporalExampleView()}${polarView()}${polarAttnView(id)}${tokensView(id)}</g>
  </svg>`;
  return `<div class="alignment-heading re-heading">${edit('title',s.title,'h1','alignment-title')}</div><div class="re-viewport alignment-viewport">${svg}</div>
   <div class="alignment-tools"><button class="scene-button" data-scene-reset>Reset</button><span class="scene-state" aria-live="polite"></span><button class="scene-button scene-advance" data-scene-next>Reveal next</button></div>`;
 }
 function update(el,step,editing){
  const last=steps.length-1,n=editing?last:Math.max(0,Math.min(last,step));
  el.classList.add('radar-encoder-slide');el.dataset.reStep=String(n);el.dataset.reStage=String(stageOf[n]);
  el.querySelectorAll('[data-re-sub]').forEach(g=>{const on=Number(g.dataset.reSub)===n;if(on&&!g.classList.contains('on')){g.classList.remove('on');void g.getBoundingClientRect();}g.classList.toggle('on',on);});
  el.querySelectorAll('[data-re-stage]').forEach(g=>g.classList.toggle('active',Number(g.dataset.reStage)===stageOf[n]));
  const st=el.querySelector('.scene-state');if(st)st.textContent=`${step+1} / ${steps.length} · ${steps[n]}`;
  const geo=el.querySelector('[data-re-sub="3"]'),gb=geo&&geo.querySelector('.re-geom-body');
  if(gb){const mini=n===4&&!editing;geo.classList.toggle('mini',mini);if(mini){gb.style.transform='';const bb=gb.getBBox(),k=Math.min(300/bb.width,160/bb.height),tx=(W-bb.width*k)/2-bb.x*k,ty=38-bb.y*k;requestAnimationFrame(()=>{gb.style.transform=`translate(${tx}px,${ty}px) scale(${k})`;});}else gb.style.transform='';}
  const next=el.querySelector('[data-scene-next]');if(next){next.disabled=editing;next.textContent=step===last?'Next slide':'Reveal next';}
  clearInterval(el._polarTimer);el._polarTimer=null;polarTick(el,0);
  clearInterval(el._paTimer);el._paTimer=null;polarAttnTick(el,editing?10:0);
  if(n===16&&!editing){let k=0;el._paTimer=setInterval(()=>{if(!el.isConnected){clearInterval(el._paTimer);return;}polarAttnTick(el,++k);},900);}
  if(n===15&&!editing){let k=0;el._polarTimer=setInterval(()=>{if(!el.isConnected){clearInterval(el._polarTimer);return;}polarTick(el,++k);},420);}
 }
 window.RAPHY_SCENES.encoder={render,maxStep:steps.length-1,update};
})();
