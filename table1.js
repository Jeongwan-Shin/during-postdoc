(() => {
  'use strict';
  const series = [
    {name:'Vision-anchored', color:'#79a478', config:'Vision + text pre-encoders · Token + PCL', values:{1:[15.45,15.45,12.73,19.09],5:[22.73,28.18,24.55,28.18],10:[30.00,38.18,32.73,35.45]}},
    {name:'Projector-based', color:'#aa83bd', config:'No pre-encoder · CLS + LConst', values:{1:[1.82,1.82,1.82,4.55],5:[5.45,8.18,10.00,9.09],10:[10.91,12.73,15.45,10.91]}},
    {name:'mmLIP (Ours)', color:'#19518b', config:'Text pre-encoder · Token + PCL', values:{1:[20.00,15.45,18.18,22.73],5:[29.09,30.91,32.73,35.45],10:[35.45,42.73,43.64,49.09]}}
  ];
  const tasks=['Description','QA','Action recognition','Description'];
  const state=new WeakMap();
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function chart(){
    return `<svg class="retrieval-chart" viewBox="0 0 1100 238" role="img" aria-label="Table 1: Recall at 10 for three alignment strategies across four zero-shot retrieval tasks">
      <text x="64" y="15" class="retrieval-axis-title">Recall (%)</text>
      ${[0,10,20,30,40,50,60].map(v=>`<line x1="76" x2="1080" y1="${176-v*2.5}" y2="${176-v*2.5}" class="retrieval-grid ${v===0?'retrieval-baseline':''}"/><text x="61" y="${181-v*2.5}" text-anchor="end" class="retrieval-axis-label">${v}</text>`).join('')}
      <line x1="826" x2="826" y1="22" y2="233" class="retrieval-divider"/>
      ${tasks.map((task,t)=>{
        const x=196+t*252;
        return series.map((s,j)=>{const v=s.values[10][t],bx=x+(j-1)*49-19;return `<g data-result-series="${j}" data-result-task="${t}"><rect class="retrieval-bar" x="${bx}" y="${176-v*2.5}" width="38" height="${v*2.5}" rx="2" fill="${s.color}" data-value="${v}"/><text class="retrieval-value" x="${bx+19}" y="${168-v*2.5}" text-anchor="middle" fill="${s.color}">${v.toFixed(2)}</text><title>${escape(s.name)} · ${t===3?'Text to radar':'Radar to text'} ${task}: ${v.toFixed(2)}%</title></g>`;}).join('')+`<text x="${x}" y="201" text-anchor="middle" class="retrieval-task-label">${task}</text>`;
      }).join('')}
      <text x="448" y="229" text-anchor="middle" class="retrieval-direction">Radar → Text</text><text x="952" y="229" text-anchor="middle" class="retrieval-direction">Text → Radar</text>
    </svg>`;
  }
  function render(s,editable){
    let url='';try{const u=new URL(s.sourceUrl);if(['https:','http:'].includes(u.protocol))url=u.href;}catch{}
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div>
      <div class="retrieval-content" data-demo-interactive>
        <div class="retrieval-toolbar"><div class="retrieval-legend">${series.map(s=>`<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div><div class="retrieval-metrics" role="group" aria-label="Recall metric">${[1,5,10].map(k=>`<button type="button" class="retrieval-metric" data-recall="${k}" aria-pressed="${k===10}">R@${k}</button>`).join('')}</div>${url?`<a class="scene-button retrieval-source" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Source: Table 1</a>`:''}</div>
        <div class="retrieval-chart-viewport">${chart()}</div>
        <div class="retrieval-configs">${series.map(s=>`<span>${s.config}</span>`).join('')}</div>
        <div class="retrieval-reasons">${[['context','Vision-anchored','#79a478'],['gap','Projector-based','#aa83bd'],['idea','mmLIP (Ours)','#19518b']].map(([key,label,color])=>`<section style="--series-color:${color}"><h2>${label}</h2>${editable(key,s[key],'p','retrieval-reason')}</section>`).join('')}</div>
        ${editable('body',s.body,'p','retrieval-provenance')}
      </div>`;
  }
  function update(el){
    const k=state.get(el)||10;
    el.querySelectorAll('[data-recall]').forEach(button=>{
      button.setAttribute('aria-pressed',String(Number(button.dataset.recall)===k));
      button.onclick=()=>{state.set(el,Number(button.dataset.recall));update(el);};
    });
    el.querySelector('.retrieval-chart')?.setAttribute('aria-label',`Table 1: Recall at ${k} for three alignment strategies across four zero-shot retrieval tasks`);
    el.querySelectorAll('[data-result-series]').forEach(g=>{
      const j=Number(g.dataset.resultSeries),t=Number(g.dataset.resultTask),v=series[j].values[k][t];
      const bar=g.querySelector('rect'),label=g.querySelector('text');
      bar.setAttribute('y',176-v*2.5);bar.setAttribute('height',v*2.5);bar.dataset.value=String(v);
      label.setAttribute('y',168-v*2.5);label.textContent=v.toFixed(2);
      g.querySelector('title').textContent=`${series[j].name} · ${t===3?'Text to radar':'Radar to text'} ${tasks[t]}: ${v.toFixed(2)}%`;
    });
  }
  window.TABLE1_SCENE={render,update,maxStep:0};
})();
