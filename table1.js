(() => {
  'use strict';
  const series = [
    {name:'Vision-anchored', color:'#79a478', config:'Vision + text pre-encoders · Token + PCL', values:{1:[15.45,15.45,12.73,19.09],5:[22.73,28.18,24.55,28.18],10:[30.00,38.18,32.73,35.45]}},
    {name:'Projector-based', color:'#aa83bd', config:'No pre-encoder · CLS + LConst', values:{1:[1.82,1.82,1.82,4.55],5:[5.45,8.18,10.00,9.09],10:[10.91,12.73,15.45,10.91]}},
    {name:'mmLIP (Ours)', color:'#19518b', config:'Text pre-encoder · Token + PCL', values:{1:[20.00,15.45,18.18,22.73],5:[29.09,30.91,32.73,35.45],10:[35.45,42.73,43.64,49.09]}}
  ];
  const tasks=['Description','QA','Action recognition','Description'];
  const reasonFields=['context','gap','idea'];
  const state=new WeakMap();
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function chart(){
    return `<svg class="retrieval-chart" viewBox="0 0 1100 244" role="group" aria-label="Table 1: Recall at 10 for three alignment strategies across four zero-shot retrieval tasks">
      <text x="448" y="22" text-anchor="middle" class="retrieval-direction">Radar → Text</text><text x="952" y="22" text-anchor="middle" class="retrieval-direction">Text → Radar</text>
      <text x="64" y="42" class="retrieval-axis-title">Recall (%)</text>
      ${[0,10,20,30,40,50,60].map(v=>`<line x1="76" x2="1080" y1="${204-v*2.5}" y2="${204-v*2.5}" class="retrieval-grid ${v===0?'retrieval-baseline':''}"/><text x="61" y="${209-v*2.5}" text-anchor="end" class="retrieval-axis-label">${v}</text>`).join('')}
      <line x1="826" x2="826" y1="14" y2="236" class="retrieval-divider"/>
      ${tasks.map((task,t)=>{
        const x=196+t*252;
        return series.map((s,j)=>{const v=s.values[10][t],bx=x+(j-1)*49-19;return `<g data-result-series="${j}" data-result-task="${t}" tabindex="0" role="button" aria-expanded="false" aria-label="${escape(s.name)} · ${t===3?'Text to radar':'Radar to text'} ${task}: ${v.toFixed(2)}%. Show method details."><rect class="retrieval-hit-area" x="${bx-4}" y="48" width="46" height="161" fill="transparent"/><rect class="retrieval-bar" x="${bx}" y="${204-v*2.5}" width="38" height="${v*2.5}" rx="2" fill="${s.color}" data-value="${v}"/><text class="retrieval-value" x="${bx+19}" y="${196-v*2.5}" text-anchor="middle" fill="${s.color}">${v.toFixed(2)}</text></g>`;}).join('')+`<text x="${x}" y="230" text-anchor="middle" class="retrieval-task-label">${task}</text>`;
      }).join('')}
    </svg>`;
  }
  function render(s,editable){
    let url='';try{const u=new URL(s.sourceUrl);if(['https:','http:'].includes(u.protocol))url=u.href;}catch{}
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div>
      <div class="retrieval-content" data-demo-interactive>
        <div class="retrieval-toolbar"><div class="retrieval-legend">${series.map((s,j)=>`<button type="button" data-result-method="${j}" aria-expanded="false"><i style="background:${s.color}"></i>${s.name}</button>`).join('')}</div><div class="retrieval-metrics" role="group" aria-label="Recall metric">${[1,5,10].map(k=>`<button type="button" class="retrieval-metric" data-recall="${k}" aria-pressed="${k===10}">R@${k}</button>`).join('')}</div>${url?`<a class="scene-button retrieval-source" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Source: Table 1</a>`:''}</div>
        <div class="retrieval-interactive"><div class="retrieval-chart-viewport">${chart()}</div><aside class="retrieval-detail" role="region" aria-label="Alignment method details" hidden><div class="retrieval-detail-header"><h2 data-detail-name></h2><button type="button" data-close-detail aria-label="Close method details">×</button></div><table class="retrieval-detail-table"><tbody><tr><th scope="row">Task</th><td data-detail-task></td></tr><tr><th scope="row" data-detail-metric>R@10</th><td data-detail-score></td></tr><tr><th scope="row">Setup</th><td data-detail-config></td></tr></tbody></table><div class="retrieval-detail-reasons">${reasonFields.map(key=>editable(key,s[key],'p',`retrieval-detail-reason detail-${key}`)).join('')}</div></aside></div>
        <p class="retrieval-hint">Hover over a bar or select a method to see its explanation.</p>
        <section class="retrieval-interpretation"><h2>Why direct radar–text alignment matters</h2>${editable('body',s.body,'p','retrieval-summary')}</section>
        <p class="retrieval-provenance">Table 1 · Authors’ interpretation from Section 6.2.</p>
      </div>`;
  }
  function update(el){
    const model=state.get(el)||{metric:10,selected:null,pinned:false};state.set(el,model);
    const k=model.metric;
    const card=el.querySelector('.retrieval-detail');
    const close=(suppressHover=false)=>{model.suppressHover=suppressHover;model.selected=null;model.pinned=false;card.hidden=true;el.querySelectorAll('[data-result-series],[data-result-method]').forEach(n=>{n.setAttribute('aria-expanded','false');n.classList.remove('detail-active');});};
    const show=(j,t,pin=false)=>{
      model.selected={j,t};model.pinned=pin;
      card.hidden=false;card.style.setProperty('--series-color',series[j].color);card.dataset.side=t!==null&&t>=2?'left':'right';
      card.querySelector('[data-detail-name]').textContent=series[j].name;
      card.querySelector('[data-detail-task]').textContent=t===null?'All four retrieval tasks':`${t===3?'Text → Radar':'Radar → Text'} · ${tasks[t]}`;
      card.querySelector('[data-detail-metric]').textContent=`R@${model.metric}`;
      card.querySelector('[data-detail-score]').textContent=t===null?series[j].values[model.metric].map(v=>`${v.toFixed(2)}%`).join(' · '):`${series[j].values[model.metric][t].toFixed(2)}%`;
      card.querySelector('[data-detail-config]').textContent=series[j].config;
      card.querySelector('[data-detail-task]').closest('tr').hidden=t===null;
      card.querySelector('[data-detail-score]').closest('tr').hidden=t===null;
      card.querySelectorAll('.retrieval-detail-reason').forEach((n,i)=>n.hidden=i!==j);
      el.querySelectorAll('[data-result-series],[data-result-method]').forEach(n=>{const match=Number(n.dataset.resultSeries??n.dataset.resultMethod)===j&&(t===null||n.dataset.resultTask===String(t));n.setAttribute('aria-expanded',String(match));n.classList.toggle('detail-active',match);});
    };
    el.querySelectorAll('[data-recall]').forEach(button=>{
      button.setAttribute('aria-pressed',String(Number(button.dataset.recall)===k));
      button.onclick=()=>{model.metric=Number(button.dataset.recall);update(el);};
    });
    el.querySelector('.retrieval-chart')?.setAttribute('aria-label',`Table 1: Recall at ${k} for three alignment strategies across four zero-shot retrieval tasks`);
    el.querySelectorAll('[data-result-series]').forEach(g=>{
      const j=Number(g.dataset.resultSeries),t=Number(g.dataset.resultTask),v=series[j].values[k][t];
      const bar=g.querySelector('.retrieval-bar'),label=g.querySelector('text');
      bar.setAttribute('y',204-v*2.5);bar.setAttribute('height',v*2.5);bar.dataset.value=String(v);
      label.setAttribute('y',196-v*2.5);label.textContent=v.toFixed(2);
      g.setAttribute('aria-label',`${series[j].name} · ${t===3?'Text to radar':'Radar to text'} ${tasks[t]}: ${v.toFixed(2)}%. Show method details.`);
      g.onpointerenter=e=>{if(e.pointerType==='mouse'&&!model.suppressHover)show(j,t);};
      g.onfocus=()=>{if(!model.pinned)show(j,t);};
      g.onclick=()=>{if(model.pinned&&model.selected?.j===j&&model.selected?.t===t)close();else {show(j,t,true);if(matchMedia('(max-width:700px) and (orientation:portrait)').matches)card.scrollIntoView({block:'nearest',behavior:'smooth'});}};
      g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick();}if(e.key==='Escape'){e.preventDefault();close(true);}};
    });
    el.querySelectorAll('[data-result-method]').forEach(button=>{
      const j=Number(button.dataset.resultMethod);
      button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!model.suppressHover)show(j,null);};
      button.onfocus=()=>{if(!model.pinned)show(j,null);};
      button.onclick=()=>{if(model.pinned&&model.selected?.j===j&&model.selected?.t===null)close();else {show(j,null,true);if(matchMedia('(max-width:700px) and (orientation:portrait)').matches)card.scrollIntoView({block:'nearest',behavior:'smooth'});}};
    });
    el.querySelector('.retrieval-content').onpointerleave=()=>{if(!model.pinned)close();};
    el.querySelector('.retrieval-content').onfocusout=e=>{if(!model.pinned&&!el.querySelector('.retrieval-content').contains(e.relatedTarget))close();};
    el.querySelector('.retrieval-content').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close(true);}};
    el.querySelector('.retrieval-content').onpointermove=()=>{model.suppressHover=false;};
    card.querySelector('[data-close-detail]').onclick=()=>close(true);
    if(model.selected)show(model.selected.j,model.selected.t,model.pinned);else close();
  }
  window.TABLE1_SCENE={render,update,maxStep:0};
})();
