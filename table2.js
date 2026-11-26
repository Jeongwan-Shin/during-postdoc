(() => {
  'use strict';
  const models=window.POSTDOC_TABLE2_DATA;
  const methods=[
    {name:'Projector-based',color:'#aa83bd',field:'gap',setup:'LLM-trained MLP radar tokenizer'},
    {name:'Vision-based',color:'#92a3b3',field:'visionContext',setup:'Radar projected into a vision encoder'},
    {name:'Vision-anchored',color:'#79a478',field:'context',setup:'Radar → vision → text alignment'},
    {name:'mmLIP (Ours)',color:'#19518b',field:'idea',setup:'Direct radar–text token pretraining'}
  ];
  const tasks=['Action recognition','Active limb','Description','QA','Action recognition'];
  const state=new WeakMap();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=v=>Math.abs(v*10-Math.round(v*10))<1e-7?v.toFixed(1):v.toFixed(2);
  const column=(t,metric)=>t<2?t:2+(t-2)*2+(metric==='judge'?1:0);
  const metricName=(t,metric)=>t<2?'Accuracy (%)':metric==='judge'?'LLM-as-Judge':'METEOR (%)';
  function chart(){
    return `<svg class="retrieval-chart generation-chart" viewBox="0 0 1100 316" role="group" aria-label="Table 2 language generation comparison">
      <text x="262" y="22" text-anchor="middle" class="retrieval-direction">Closed-ended · Accuracy (%)</text><text x="775" y="22" text-anchor="middle" class="retrieval-direction" data-generation-open-label>Open-ended · METEOR (%)</text>
      <text x="64" y="42" class="retrieval-axis-title">Score</text>
      ${[0,20,40,60,80,100].map(v=>`<line x1="65" x2="1085" y1="${276-v*2.2}" y2="${276-v*2.2}" class="retrieval-grid ${v===0?'retrieval-baseline':''}"/><text x="53" y="${281-v*2.2}" text-anchor="end" class="retrieval-axis-label">${v}</text>`).join('')}
      <line x1="467" x2="467" y1="14" y2="308" class="retrieval-divider"/>
      ${tasks.map((task,t)=>{
        const x=160+t*205;
        return methods.map((m,j)=>`<g data-result-series="${j}" data-result-task="${t}" tabindex="0" role="button" aria-expanded="false" aria-label="${esc(m.name)}: ${task}"><rect class="retrieval-hit-area" x="${x+(j-1.5)*37-17}" y="48" width="34" height="228" fill="transparent"/><rect class="retrieval-bar" x="${x+(j-1.5)*37-13.5}" y="276" width="27" height="0" rx="2" fill="${m.color}"/><text class="retrieval-value" x="${x+(j-1.5)*37}" y="268" text-anchor="middle" fill="${m.color}"></text></g>`).join('')+`<text x="${x}" y="302" text-anchor="middle" class="retrieval-task-label">${task}</text>`;
      }).join('')}
    </svg>`;
  }
  function render(s,editable){
    return `<div class="alignment-heading">${editable('title',s.title,'h1','alignment-title')}${editable('subtitle',s.subtitle,'p','alignment-subtitle')}</div><div class="retrieval-content generation-content" data-demo-interactive>
      <div class="retrieval-toolbar generation-toolbar"><div class="retrieval-legend">${methods.map((m,j)=>`<button type="button" data-result-method="${j}" aria-expanded="false"><i style="background:${m.color}"></i>${m.name}</button>`).join('')}</div><select class="generation-model" data-generation-model aria-label="Language model backbone">${['LLM','VLM'].map(type=>`<optgroup label="${type}">${models.map((m,i)=>m.type===type?`<option value="${i}" ${i===6?'selected':''}>${esc(m.name)} · ${m.parameters}</option>`:'').join('')}</optgroup>`).join('')}</select><div class="retrieval-metrics" role="group" aria-label="Open-ended evaluation metric"><button type="button" class="retrieval-metric" data-generation-metric="meteor" aria-pressed="true">METEOR</button><button type="button" class="retrieval-metric" data-generation-metric="judge" aria-pressed="false">LLM-as-Judge</button></div></div>
      <div class="retrieval-interactive"><div class="retrieval-chart-viewport">${chart()}</div><aside class="retrieval-detail generation-detail" role="region" aria-label="Alignment method details" hidden><div class="retrieval-detail-header"><h2 data-detail-name></h2><button type="button" data-close-detail aria-label="Close method details">×</button></div><table class="retrieval-detail-table"><tbody><tr><th scope="row">Backbone</th><td data-detail-model></td></tr><tr data-detail-task-row><th scope="row">Task</th><td data-detail-task></td></tr><tr data-detail-score-row><th scope="row" data-detail-metric></th><td data-detail-score></td></tr><tr data-detail-gain-row><th scope="row">Gain</th><td data-detail-gain></td></tr><tr><th scope="row">Approach</th><td data-detail-config></td></tr></tbody></table>${methods.map(m=>editable(m.field,s[m.field],'p',`retrieval-detail-reason detail-${m.field}`)).join('')}</aside></div>
      <p class="retrieval-hint">Hover over a bar or select a method to see its explanation. The metric selector changes open-ended scores only.</p><section class="retrieval-interpretation"><h2>Aligned radar tokens enable stronger language understanding</h2>${editable('body',s.body,'p','retrieval-summary')}</section><p class="retrieval-provenance">Table 2 · Authors’ interpretation from Section 6.4. Each chart compares methods with the same backbone.</p>
    </div>`;
  }
  function update(el){
    const model=state.get(el)||{backbone:6,metric:'meteor',selected:null,pinned:false};state.set(el,model);
    const card=el.querySelector('.retrieval-detail'),backbone=models[model.backbone];
    const close=(suppressHover=false)=>{
      model.suppressHover=suppressHover;model.selected=null;model.pinned=false;card.hidden=true;
      el.querySelectorAll('[data-result-series],[data-result-method]').forEach(n=>{n.setAttribute('aria-expanded','false');n.classList.remove('detail-active');});
    };
    const show=(j,t,pin=false)=>{
      model.selected={j,t};model.pinned=pin;card.hidden=false;card.dataset.side=t!==null&&t>=2?'left':'right';card.style.setProperty('--series-color',methods[j].color);
      card.querySelector('[data-detail-name]').textContent=methods[j].name;
      card.querySelector('[data-detail-model]').textContent=`${backbone.name} · ${backbone.type} · ${backbone.parameters}`;
      card.querySelector('[data-detail-config]').textContent=methods[j].setup;
      card.querySelectorAll('.retrieval-detail-reason').forEach((n,i)=>n.hidden=i!==j);
      card.querySelector('[data-detail-task-row]').hidden=t===null;card.querySelector('[data-detail-score-row]').hidden=t===null;card.querySelector('[data-detail-gain-row]').hidden=t===null||j!==3;
      if(t!==null){
        const col=column(t,model.metric),v=backbone.values[j][col];
        card.querySelector('[data-detail-task]').textContent=`${t<2?'Closed-ended':'Open-ended'} · ${tasks[t]}`;
        card.querySelector('[data-detail-metric]').textContent=metricName(t,model.metric);
        card.querySelector('[data-detail-score]').textContent=fmt(v)+(t<2||model.metric==='meteor'?'%':'');
        const delta=backbone.values[3][col]-Math.max(...backbone.values.slice(0,3).map(row=>row[col]));
        card.querySelector('[data-detail-gain]').textContent=`+${fmt(delta)} ${t<2||model.metric==='meteor'?'pp':'points'} over best baseline`;
      }
      el.querySelectorAll('[data-result-series],[data-result-method]').forEach(n=>{const match=Number(n.dataset.resultSeries??n.dataset.resultMethod)===j&&(t===null||n.dataset.resultTask===String(t));n.setAttribute('aria-expanded',String(match));n.classList.toggle('detail-active',match);});
    };
    const pin=(j,t)=>{if(model.pinned&&model.selected?.j===j&&model.selected?.t===t)close(true);else {show(j,t,true);if(matchMedia('(max-width:700px) and (orientation:portrait)').matches)card.scrollIntoView({block:'nearest',behavior:'smooth'});}};
    const selector=el.querySelector('[data-generation-model]');selector.value=String(model.backbone);selector.onchange=()=>{model.backbone=Number(selector.value);update(el);};
    el.querySelectorAll('[data-generation-metric]').forEach(button=>{button.setAttribute('aria-pressed',String(button.dataset.generationMetric===model.metric));button.onclick=()=>{model.metric=button.dataset.generationMetric;update(el);};});
    el.querySelector('[data-generation-open-label]').textContent=`Open-ended · ${model.metric==='judge'?'LLM-as-Judge': 'METEOR (%)'}`;
    el.querySelector('.generation-chart').setAttribute('aria-label',`Table 2: ${backbone.name}, ${backbone.parameters} ${backbone.type}. Closed-ended accuracy and open-ended ${model.metric==='judge'?'LLM-as-Judge':'METEOR'} scores.`);
    el.querySelectorAll('[data-result-series]').forEach(g=>{
      const j=Number(g.dataset.resultSeries),t=Number(g.dataset.resultTask),v=backbone.values[j][column(t,model.metric)],bar=g.querySelector('.retrieval-bar'),label=g.querySelector('text');
      bar.setAttribute('y',276-v*2.2);bar.setAttribute('height',v*2.2);bar.dataset.value=String(v);label.setAttribute('y',268-v*2.2);label.textContent=fmt(v);
      g.setAttribute('aria-label',`${methods[j].name} · ${t<2?'Closed-ended':'Open-ended'} ${tasks[t]}: ${fmt(v)} ${metricName(t,model.metric)}. Show method details.`);
      g.onpointerenter=e=>{if(e.pointerType==='mouse'&&!model.suppressHover)show(j,t);};g.onfocus=()=>{if(!model.pinned)show(j,t);};g.onclick=()=>pin(j,t);
      g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin(j,t);}if(e.key==='Escape'){e.preventDefault();close(true);}};
    });
    el.querySelectorAll('[data-result-method]').forEach(button=>{const j=Number(button.dataset.resultMethod);button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!model.suppressHover)show(j,null);};button.onfocus=()=>{if(!model.pinned)show(j,null);};button.onclick=()=>pin(j,null);});
    const content=el.querySelector('.retrieval-content');content.onpointerleave=()=>{if(!model.pinned)close();};content.onfocusout=e=>{if(!model.pinned&&!content.contains(e.relatedTarget))close();};content.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close(true);}};content.onpointermove=()=>{model.suppressHover=false;};card.querySelector('[data-close-detail]').onclick=()=>close(true);
    if(model.selected)show(model.selected.j,model.selected.t,model.pinned);else close();
  }
  window.TABLE2_SCENE={render,update,maxStep:0};
})();
