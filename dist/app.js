(() => {
  'use strict';
  const $=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0');
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=x=>JSON.parse(JSON.stringify(x));
  const KEY='during-postdoc-editor-v1';
  const textFields=['chapter','eyebrow','number','title','subtitle','body','note','presenter','affiliation','sourceUrl','sourceLabel','sourceId','imageAlt','context','gap','idea','contextLabel','references','captionOutput','actionOutput','qaOutput','limbOutput','captionInstruction','actionInstruction','qaInstruction','limbInstruction','visionContext','sceneKey'];
  const kinds=['cover','contents','research','section','content','intro','alignment','mmlip-stages','mmlip-encoder','mmlip-confidence','mmlip-demo','mmlip-multitask','mmlip-results','mmlip-generation-results','raphy'];
  function normalize(data){
    if(!data||data.schema!==1||!Array.isArray(data.slides)||!data.slides.length||data.slides.length>100)throw Error('This is not a supported presentation backup.');
    const ids=new Set();
    return data.slides.map(s=>{
      if(!s||!kinds.includes(s.kind)||typeof s.title!=='string'||typeof s.id!=='string'||!s.id||s.id.length>100||ids.has(s.id))throw Error('The slide data is invalid.');
      ids.add(s.id);const out={id:s.id.slice(0,100),kind:s.kind};
      for(const key of textFields)if(typeof s[key]==='string')out[key]=s[key].slice(0,20000);
      if(s.image&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.image)&&s.image.length<2200000)out.image=s.image;
      return out;
    });
  }
  let slides=clone(window.POSTDOC_SLIDES),current=0,editing=false,saveTimer,toastTimer,pendingConfirm;
  let history=[],loadError='';
  const buildSteps=new Map();
  let lastSceneSwipe=0;
  function migrate(data){
    const restored=normalize(data);
    if((data.contentRevision||1)>=window.POSTDOC_CONTENT_REVISION)return restored;
    const priorDefaults=data.contentRevision===12?window.POSTDOC_REVISION_12_SLIDES:data.contentRevision===11?window.POSTDOC_REVISION_11_SLIDES:data.contentRevision===10?window.POSTDOC_REVISION_10_SLIDES:data.contentRevision===9?window.POSTDOC_REVISION_9_SLIDES:data.contentRevision===8?window.POSTDOC_REVISION_8_SLIDES:data.contentRevision===7?window.POSTDOC_REVISION_7_SLIDES:data.contentRevision===6?window.POSTDOC_REVISION_6_SLIDES:data.contentRevision===5?window.POSTDOC_REVISION_5_SLIDES:data.contentRevision===4?window.POSTDOC_REVISION_4_SLIDES:data.contentRevision===3?window.POSTDOC_REVISION_3_SLIDES:(data.contentRevision===2?window.POSTDOC_REVISION_2_SLIDES:window.POSTDOC_PREVIOUS_SLIDES);
    const previous=new Map(priorDefaults.map(s=>[s.id,s]));
    const defaults=new Map(window.POSTDOC_SLIDES.map(s=>[s.id,s]));
    for(const slide of restored){
      const before=previous.get(slide.id),after=defaults.get(slide.id);
      if(!before||!after)continue;
      for(const [key,value] of Object.entries(after)){
        if(slide[key]===before[key]||((slide[key]===undefined||slide[key]==='')&&before[key]===undefined))slide[key]=value;
      }
    }
    if(!restored.some(s=>s.id==='mmlip-alignment')){const anchor=restored.findIndex(s=>s.id==='research-one');restored.splice(anchor<0?Math.min(3,restored.length):anchor+1,0,clone(defaults.get('mmlip-alignment')));}
    if(!restored.some(s=>s.id==='mmlip-ours')){const anchor=restored.findIndex(s=>s.id==='mmlip-alignment');restored.splice(anchor<0?Math.min(4,restored.length):anchor+1,0,clone(defaults.get('mmlip-ours')));}
    for(const [id,afterId] of [['mmlip-figure2-encoder','mmlip-ours'],['mmlip-figure2-confidence','mmlip-figure2-encoder']]){if(!restored.some(s=>s.id===id)){const anchor=restored.findIndex(s=>s.id===afterId);restored.splice(anchor<0?Math.min(5,restored.length):anchor+1,0,clone(defaults.get(id)));}}
    if(!restored.some(s=>s.id==='mmlip-front-lunge')){const anchor=restored.findIndex(s=>s.id==='mmlip-figure2-confidence');restored.splice(anchor<0?Math.min(7,restored.length):anchor+1,0,clone(defaults.get('mmlip-front-lunge')));}
    if(!restored.some(s=>s.id==='mmlip-multitask-output')){const anchor=restored.findIndex(s=>s.id==='mmlip-front-lunge');restored.splice(anchor<0?Math.min(8,restored.length):anchor+1,0,clone(defaults.get('mmlip-multitask-output')));}
    if(!restored.some(s=>s.id==='mmlip-table1'))restored.push(clone(defaults.get('mmlip-table1')));
    const resultsIndex=restored.findIndex(s=>s.id==='mmlip-table1'),demoIndex=restored.findIndex(s=>s.id==='mmlip-front-lunge');
    if(resultsIndex>=0&&demoIndex>=0&&resultsIndex!==demoIndex+1){const [resultSlide]=restored.splice(resultsIndex,1);restored.splice(restored.findIndex(s=>s.id==='mmlip-front-lunge')+1,0,resultSlide);}
    if(!restored.some(s=>s.id==='mmlip-table2')){const anchor=restored.findIndex(s=>s.id==='mmlip-multitask-output');restored.splice(anchor<0?Math.min(10,restored.length):anchor+1,0,clone(defaults.get('mmlip-table2')));}
    let raphyAnchor='research-two';
    for(const item of window.POSTDOC_SLIDES.filter(s=>s.kind==='raphy')){if(!restored.some(s=>s.id===item.id)){const anchor=restored.findIndex(s=>s.id===raphyAnchor);restored.splice(anchor<0?Math.max(0,restored.findIndex(s=>s.id==='seminars')):anchor+1,0,clone(item));}raphyAnchor=item.id;}
    return restored;
  }
  try{const cached=localStorage.getItem(KEY);if(cached)slides=migrate(JSON.parse(cached));}catch{loadError='Could not read saved changes. Please import a backup if you have one.';}
  function snapshot(){history.push({slides:clone(slides),id:slides[current]?.id});if(history.length>40)history.shift();$('undo').disabled=false;}
  function notify(message){$('editor-toast').textContent=message;$('editor-toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('editor-toast').hidden=true,5000);}
  function persist(){clearTimeout(saveTimer);try{localStorage.setItem(KEY,JSON.stringify({schema:1,contentRevision:window.POSTDOC_CONTENT_REVISION,slides}));$('save-status').textContent='Saved in this browser';$('save-status').classList.remove('save-error');}catch{$('save-status').textContent='Storage is full. Please export a backup.';$('save-status').classList.add('save-error');}}
  function changed(){clearTimeout(saveTimer);$('save-status').textContent='Saving…';saveTimer=setTimeout(persist,250);}
  const editable=(field,text,tag='p',cls='')=>`<${tag} class="${cls}" data-field="${field}"${editing?' contenteditable="plaintext-only" spellcheck="false"':''}>${safe(text)}</${tag}>`;
  const sourceLink=s=>{try{const u=new URL(s.sourceUrl);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  function sceneFor(s){if(s.kind==='raphy')return window.RAPHY_SCENES[s.sceneKey]||null;return s.kind==='alignment'?window.ALIGNMENT_SCENE:s.kind==='mmlip-stages'?window.MMLIP_SCENE:s.kind==='mmlip-demo'?window.LUNGE_SCENE:s.kind==='mmlip-multitask'?window.MULTITASK_SCENE:s.kind==='mmlip-results'?window.TABLE1_SCENE:s.kind==='mmlip-generation-results'?window.TABLE2_SCENE:window.FIGURE2_SCENES[s.kind]||null;}
  function content(s){
    if(sceneFor(s))return editable('eyebrow',s.eyebrow,'p','eyebrow')+sceneFor(s).render(s,editable);
    if(s.kind==='cover')return `<div class="cover-main">${editable('title',s.title,'h1')}${editable('subtitle',s.subtitle,'p','cover-subtitle')}<div class="presenter">${editable('presenter',s.presenter,'p','presenter-name')}<img class="lab-wordmark" src="assets/lab-text.png" alt="IRSLAB"></div></div>${editable('affiliation',s.affiliation,'div','affiliation')}`;
    let head=editable('eyebrow',s.eyebrow,'p','eyebrow');
    if(s.kind==='contents')return head+editable('title',s.title,'h1','content-heading')+`<div class="contents-list">${slides.map((t,i)=>({t,i})).filter(({t})=>t.number).map(({t,i})=>`<button class="contents-row" data-goto="${i+1}"><span class="contents-num">${safe(t.number)}</span><span class="contents-copy"><strong>${safe(t.title.replace(/\n/g,' '))}</strong><small>${safe(t.subtitle)}</small></span><span class="contents-page">${pad(i+1)}</span></button>`).join('')}</div>`;
    const hasContent=!!(s.body?.trim()||s.image),url=sourceLink(s);
    if(s.kind==='intro')return head+`<div class="intro-content">${editable('title',s.title,'h1','intro-title')}${editable('subtitle',s.subtitle,'p','intro-paper-title')}<div class="intro-rows">${[['context',s.contextLabel||'Motivation'],['gap','Research gap'],['idea','Core idea']].map(([key,label])=>`<div class="intro-row"><h2>${label}</h2>${editable(key,s[key],'p','intro-copy')}</div>`).join('')}</div></div>${s.note?editable('note',s.note,'p','pending-note'):''}`;
    if(hasContent||s.kind==='content')return head+`<div class="filled-content">${editable('title',s.title,'h1','filled-title')}${s.subtitle?editable('subtitle',s.subtitle,'p','filled-subtitle'):''}<div class="content-composition ${s.image?'with-image':''}">${editable('body',s.body,'div','body-copy')}${s.image?`<figure class="slide-figure"><img src="${s.image}" alt="${safe(s.imageAlt||'Slide image')}"></figure>`:''}</div></div>${s.note?editable('note',s.note,'p','pending-note'):''}${url?`<a class="content-source" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(s.sourceLabel||'View source')}</a>`:''}`;
    return head+`<div class="${s.kind==='research'?'research-main':'section-main'}">${editable('number',s.number,'p','section-index')}${editable('title',s.title,'h1')}${editable('subtitle',s.subtitle,'p','section-english')}</div>${url?`<div class="paper-source"><span class="source-label">SOURCE PAPER</span><a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(s.sourceLabel||'View source')}</a><span class="paper-id">${safe(s.sourceId)}</span></div>`:''}${editable('note',s.note,'p','pending-note')}`;
  }
  function build(){
    $('slides').innerHTML=slides.map((s,i)=>`<section id="slide-${i}" class="slide ${s.kind}${sceneFor(s)&&s.kind!=='alignment'?' alignment':''}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${slides.length}: ${safe(s.title)}" inert><header class="slide-header"><img class="dgist-logo" src="assets/dgist.png" alt="DGIST"><span class="lab-header">Intelligent Radio Sensing Lab</span></header><div class="slide-body">${content(s)}</div><footer class="slide-footer" aria-label="References">${editable('references',s.references,'div','slide-references')}</footer></section>`).join('');
    menus();render();
  }
  function menus(){
    $('overview-list').innerHTML=slides.map((s,i)=>`<button class="overview-item" data-goto="${i+1}" aria-current="${i===current}"><span>${pad(i+1)}</span><span>${safe(s.title.replace(/\n/g,' '))}</span></button>`).join('');
    $('edit-slide').innerHTML=slides.map((s,i)=>`<option value="${i}">${pad(i+1)} ${safe(s.title.replace(/\n/g,' '))}</option>`).join('');$('edit-slide').value=String(current);
  }
  const readHash=()=>{const m=location.hash.match(/^#\/(\d+)$/);return m?Math.max(0,Math.min(slides.length-1,Number(m[1])-1)):0;};
  function render(){current=readHash();[...$('slides').children].forEach((el,i)=>{el.classList.toggle('active',i===current);el.inert=i!==current;el.setAttribute('aria-hidden',String(i!==current));});$('counter').textContent=`${pad(current+1)} / ${pad(slides.length)}`;$('prev').disabled=current===0;$('next').disabled=current===slides.length-1;$('progress').style.width=`${(current+1)/slides.length*100}%`;document.querySelectorAll('.overview-item').forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));document.title=`${slides[current].title.replace(/\n/g,' ')} · During PostDoc`;if(sceneFor(slides[current]))sceneFor(slides[current]).update($('slides').children[current],buildSteps.get(slides[current].id)||0,editing);if(editing)editorFields();}
  function go(page){const next=Math.max(1,Math.min(slides.length,page));if(location.hash===`#/${next}`)render();else location.hash=`/${next}`;}
  function sceneStep(delta){const s=slides[current];if(!sceneFor(s)||editing)return false;const step=buildSteps.get(s.id)||0;if((delta>0&&step>=sceneFor(s).maxStep)||(delta<0&&step<=0))return false;buildSteps.set(s.id,step+delta);sceneFor(s).update($('slides').children[current],step+delta,editing);return true;}
  function advance(){if(!sceneStep(1))go(current+2);}
  function retreat(){if(!sceneStep(-1))go(current);}
  const labels={title:'Title',subtitle:'Subtitle',body:'Body',eyebrow:'Section label',number:'Section number',note:'Footer note',presenter:'Presenter',affiliation:'Affiliation',sourceLabel:'Source label',sourceUrl:'Source URL',sourceId:'Paper ID',imageAlt:'Image description',context:'Motivation',gap:'Research gap',idea:'Core idea',references:'References (other papers)',captionOutput:'Captioning output',actionOutput:'Action recognition output',qaOutput:'Action QA output',limbOutput:'Active-limb QA output',captionInstruction:'Captioning instruction',actionInstruction:'Action recognition instruction',qaInstruction:'Action QA instruction',limbInstruction:'Active-limb QA instruction'};
  function editorFields(){
    const s=slides[current];const fields=s.kind==='cover'?['title','subtitle','presenter','affiliation']:s.kind==='contents'?['title','eyebrow','references']:['title','subtitle','eyebrow',...(s.number?['number']:[]),...(s.kind==='mmlip-multitask'?['captionOutput','actionOutput','qaOutput','limbOutput','captionInstruction','actionInstruction','qaInstruction','limbInstruction','body']:['intro','mmlip-encoder','mmlip-confidence','mmlip-results','mmlip-generation-results','raphy'].includes(s.kind)?['context','gap','idea',...(['mmlip-generation-results','raphy'].includes(s.kind)&&s.visionContext?['visionContext']:[]),'body']:['body']),'note','references','sourceLabel','sourceUrl',...(s.image?['imageAlt']:[])];
    $('editor-fields').innerHTML=fields.map(k=>`<label class="editor-label" for="field-${k}">${s.kind==='raphy'&&['context','gap','idea','visionContext'].includes(k)?({context:'Explanation 1',gap:'Explanation 2',idea:'Explanation 3',visionContext:'Explanation 4'})[k]:['mmlip-results','mmlip-generation-results','raphy'].includes(s.kind)&&['context','gap','idea'].includes(k)?({context:'Vision-anchored explanation',gap:'Projector-based explanation',idea:'mmLIP explanation'})[k]:k==='visionContext'?'Vision-based explanation':k==='context'?(s.contextLabel||labels[k]):labels[k]}</label>${['title','body','affiliation','context','gap','idea','references','captionOutput','actionOutput','qaOutput','limbOutput','captionInstruction','actionInstruction','qaInstruction','limbInstruction','visionContext'].includes(k)?`<textarea class="editor-input ${k==='body'?'body-input':''}" id="field-${k}" data-model-field="${k}" rows="${k==='body'?6:2}">${safe(s[k]||'')}</textarea>`:`<input class="editor-input" id="field-${k}" data-model-field="${k}" type="${k==='sourceUrl'?'url':'text'}" value="${safe(s[k]||'')}">`}`).join('');
    $('edit-slide').value=String(current);$('image-controls').hidden=['cover','contents','intro','alignment','mmlip-stages','mmlip-encoder','mmlip-confidence','mmlip-demo','mmlip-multitask','mmlip-results','mmlip-generation-results','raphy'].includes(s.kind);$('remove-image').hidden=!s.image;$('image-upload').value='';$('move-earlier').disabled=current===0;$('move-later').disabled=current===slides.length-1;$('delete-slide').disabled=slides.length===1;$('undo').disabled=!history.length;
  }
  function setEditing(on){editing=on;document.body.classList.toggle('editing',on);$('editor').hidden=!on;$('edit-button').setAttribute('aria-pressed',String(on));$('edit-button').textContent=on?'Editing':'Edit';if(!on)persist();build();if(innerWidth<=700){if(on)$('editor').scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'});}if(on&&loadError){notify(loadError);loadError='';}}
  function toggleDialog(id){const d=$(id);if(d.open)d.close();else{document.querySelectorAll('dialog[open]').forEach(x=>x.close());d.showModal();}}
  function confirmAction(message,action){pendingConfirm=action;$('confirm-message').textContent=message;$('confirm-edit').showModal();}
  function mutate(action,index=current){snapshot();action();current=Math.max(0,Math.min(slides.length-1,index));historyState();}
  function historyState(){window.history.replaceState(null,'',`#/${current+1}`);changed();build();}
  function newId(){return `slide-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;}
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else notify('Fullscreen is not supported in this browser.');}catch{notify('Please use the fullscreen option in your browser.');}}
  $('prev').onclick=retreat;$('next').onclick=advance;$('overview-button').onclick=()=>toggleDialog('overview');$('help-button').onclick=()=>toggleDialog('help');$('fullscreen-button').onclick=fullscreen;$('print-button').onclick=()=>{$('help').close();window.print();};
  $('edit-button').onclick=()=>setEditing(!editing);$('done-editing').onclick=()=>setEditing(false);$('edit-slide').onchange=e=>go(Number(e.target.value)+1);
  document.addEventListener('click',e=>{const jump=e.target.closest('[data-goto]');if(jump){go(Number(jump.dataset.goto));$('overview').close();}const close=e.target.closest('[data-close]');if(close)$(close.dataset.close).close();});
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();}}));
  document.addEventListener('focusin',e=>{if(editing&&(e.target.matches('[data-model-field]')||e.target.matches('[data-field]')))snapshot();});
  $('editor-fields').addEventListener('input',e=>{const k=e.target.dataset.modelField;if(!k)return;slides[current][k]=e.target.value;const active=$('slides').children[current];if(k==='references')active.querySelector('.slide-references').textContent=e.target.value;const temp=document.createElement('div');temp.innerHTML=content(slides[current]);active.querySelector('.slide-body').replaceChildren(...temp.childNodes);if(sceneFor(slides[current]))sceneFor(slides[current]).update(active,buildSteps.get(slides[current].id)||0,editing);changed();menus();});
  $('slides').addEventListener('input',e=>{if(!editing)return;const k=e.target.dataset.field;if(!k)return;slides[current][k]=e.target.innerText.replace(/\r/g,'');const input=$(`field-${k}`);if(input)input.value=slides[current][k];changed();menus();});
  $('add-slide').onclick=()=>{if(slides.length>=100)return notify('You can add up to 100 slides.');const chapter=slides[current].chapter;mutate(()=>slides.splice(current+1,0,{id:newId(),kind:'content',chapter,eyebrow:chapter,title:'New slide',body:''}),current+1);};
  $('duplicate-slide').onclick=()=>{if(slides.length>=100)return notify('You can add up to 100 slides.');const s=clone(slides[current]);s.id=newId();mutate(()=>slides.splice(current+1,0,s),current+1);};
  $('move-earlier').onclick=()=>{if(current>0)mutate(()=>{[slides[current-1],slides[current]]=[slides[current],slides[current-1]];},current-1);};
  $('move-later').onclick=()=>{if(current<slides.length-1)mutate(()=>{[slides[current+1],slides[current]]=[slides[current],slides[current+1]];},current+1);};
  $('delete-slide').onclick=()=>{if(slides.length>1)confirmAction('Delete this slide? You can restore it with Undo.',()=>mutate(()=>slides.splice(current,1)));};
  $('undo').onclick=()=>{const last=history.pop();if(!last)return;slides=last.slides;current=Math.max(0,slides.findIndex(s=>s.id===last.id));historyState();};
  $('confirm-cancel').onclick=()=>$('confirm-edit').close();$('confirm-accept').onclick=()=>{$('confirm-edit').close();pendingConfirm?.();pendingConfirm=null;};
  $('choose-image').onclick=()=>$('image-upload').click();
  $('image-upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1.5*1024*1024){notify('Choose a PNG, JPG, or WebP image under 1.5 MB.');e.target.value='';return;}const id=slides[current].id;const reader=new FileReader();reader.onload=()=>{const target=slides.find(s=>s.id===id);if(!target)return;snapshot();target.image=reader.result;target.imageAlt=file.name;changed();build();};reader.onerror=()=>notify('Could not read the image.');reader.readAsDataURL(file);};
  $('remove-image').onclick=()=>mutate(()=>{delete slides[current].image;delete slides[current].imageAlt;});
  $('export-deck').onclick=()=>{persist();const blob=new Blob([JSON.stringify({schema:1,contentRevision:window.POSTDOC_CONTENT_REVISION,slides},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`During-PostDoc-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup exported.');};
  $('import-deck').onclick=()=>$('backup-upload').click();$('backup-upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>15*1024*1024)throw Error('Choose a backup under 15 MB.');const imported=normalize(JSON.parse(await file.text()));confirmAction('Replace this presentation with the backup? You can restore the current version with Undo.',()=>mutate(()=>{slides=imported;},0));}catch(err){notify(err.message||'Could not read the backup.');}finally{e.target.value='';}};
  document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(['arrowright','arrowdown','pagedown'].includes(k)||(k===' '&&e.target===document.body)){e.preventDefault();advance();}else if(['arrowleft','arrowup','pageup'].includes(k)){e.preventDefault();retreat();}else if(k==='home'){e.preventDefault();go(1);}else if(k==='end'){e.preventDefault();go(slides.length);}else if(k==='o')toggleDialog('overview');else if(k==='e')setEditing(!editing);else if(k==='f')fullscreen();else if(k==='?'||k==='h')toggleDialog('help');else if(k==='p')window.print();});
  $('slides').addEventListener('postdoc:scene-step',e=>{const s=slides[current],scene=sceneFor(s),step=e.detail?.step;if(e.target!==$('slides').children[current]||!scene||!Number.isInteger(step)||step<0||step>scene.maxStep)return;buildSteps.set(s.id,step);scene.update($('slides').children[current],step,editing);});
  $('slides').addEventListener('click',e=>{if(e.target.closest('[data-original-figure2]')){toggleDialog('original-figure2');return;}if(e.target.closest('[data-original-figure]')){toggleDialog('original-figure');return;}if(e.target.closest('[data-scene-reset]')){buildSteps.set(slides[current].id,0);sceneFor(slides[current])?.update($('slides').children[current],0,editing);return;}if(e.target.closest('[data-scene-next]')){advance();return;}if(!editing&&sceneFor(slides[current])&&Date.now()-lastSceneSwipe>500&&!e.target.closest('button,a,input,textarea,select,[contenteditable],[data-demo-interactive]'))advance();});
  let touch;$('deck').addEventListener('touchstart',e=>{if(!editing&&e.touches.length===1&&!e.target.closest('.alignment-viewport,[data-demo-interactive]'))touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});$('deck').addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){lastSceneSwipe=Date.now();if(dx<0)advance();else retreat();}},{passive:true});$('deck').addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  window.addEventListener('hashchange',render);window.addEventListener('beforeunload',()=>{if(saveTimer)persist();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)persist();});
  current=readHash();build();
})();
