(() => {
  'use strict';
  const $=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0');
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=x=>JSON.parse(JSON.stringify(x));
  const KEY='during-postdoc-editor-v1';
  const textFields=['chapter','eyebrow','number','title','subtitle','body','note','presenter','affiliation','sourceUrl','sourceLabel','sourceId','imageAlt'];
  const kinds=['cover','contents','research','section','content'];
  function normalize(data){
    if(!data||data.schema!==1||!Array.isArray(data.slides)||!data.slides.length||data.slides.length>100)throw Error('지원하는 발표 백업 파일이 아닙니다.');
    const ids=new Set();
    return data.slides.map(s=>{
      if(!s||!kinds.includes(s.kind)||typeof s.title!=='string'||typeof s.id!=='string'||!s.id||s.id.length>100||ids.has(s.id))throw Error('슬라이드 정보가 올바르지 않습니다.');
      ids.add(s.id);const out={id:s.id.slice(0,100),kind:s.kind};
      for(const key of textFields)if(typeof s[key]==='string')out[key]=s[key].slice(0,20000);
      if(s.image&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.image)&&s.image.length<2200000)out.image=s.image;
      return out;
    });
  }
  let slides=clone(window.POSTDOC_SLIDES),current=0,editing=false,saveTimer,toastTimer,pendingConfirm;
  let history=[],loadError='';
  try{const cached=localStorage.getItem(KEY);if(cached)slides=normalize(JSON.parse(cached));}catch{loadError='저장된 내용을 읽지 못했습니다. 백업 파일이 있으면 불러와 주세요.';}
  function snapshot(){history.push({slides:clone(slides),id:slides[current]?.id});if(history.length>40)history.shift();$('undo').disabled=false;}
  function notify(message){$('editor-toast').textContent=message;$('editor-toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('editor-toast').hidden=true,5000);}
  function persist(){clearTimeout(saveTimer);try{localStorage.setItem(KEY,JSON.stringify({schema:1,slides}));$('save-status').textContent='이 브라우저에 저장됨';$('save-status').classList.remove('save-error');}catch{$('save-status').textContent='저장 공간이 부족합니다. 백업 파일을 저장해 주세요.';$('save-status').classList.add('save-error');}}
  function changed(){clearTimeout(saveTimer);$('save-status').textContent='저장 중…';saveTimer=setTimeout(persist,250);}
  const editable=(field,text,tag='p',cls='')=>`<${tag} class="${cls}" data-field="${field}"${editing?' contenteditable="plaintext-only" spellcheck="false"':''}>${safe(text)}</${tag}>`;
  const sourceLink=s=>{try{const u=new URL(s.sourceUrl);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  function content(s){
    if(s.kind==='cover')return `<div class="cover-main">${editable('title',s.title,'h1')}${editable('subtitle',s.subtitle,'p','cover-subtitle')}<div class="presenter">${editable('presenter',s.presenter,'p','presenter-name')}<img class="lab-wordmark" src="assets/lab-text.png" alt="IRSLAB"></div></div>${editable('affiliation',s.affiliation,'div','affiliation')}`;
    let head=editable('eyebrow',s.eyebrow,'p','eyebrow');
    if(s.kind==='contents')return head+editable('title',s.title,'h1','content-heading')+`<div class="contents-list">${slides.map((t,i)=>({t,i})).filter(({t})=>t.number).map(({t,i})=>`<button class="contents-row" data-goto="${i+1}"><span class="contents-num">${safe(t.number)}</span><span class="contents-copy"><strong>${safe(t.title.replace(/\n/g,' '))}</strong><small>${safe(t.subtitle)}</small></span><span class="contents-page">${pad(i+1)}</span></button>`).join('')}</div>`;
    const hasContent=!!(s.body?.trim()||s.image),url=sourceLink(s);
    if(hasContent||s.kind==='content')return head+`<div class="filled-content">${editable('title',s.title,'h1','filled-title')}${s.subtitle?editable('subtitle',s.subtitle,'p','filled-subtitle'):''}<div class="content-composition ${s.image?'with-image':''}">${editable('body',s.body,'div','body-copy')}${s.image?`<figure class="slide-figure"><img src="${s.image}" alt="${safe(s.imageAlt||'슬라이드 이미지')}"></figure>`:''}</div></div>${s.note?editable('note',s.note,'p','pending-note'):''}${url?`<a class="content-source" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(s.sourceLabel||'출처 보기')}</a>`:''}`;
    return head+`<div class="${s.kind==='research'?'research-main':'section-main'}">${editable('number',s.number,'p','section-index')}${editable('title',s.title,'h1')}${editable('subtitle',s.subtitle,'p','section-english')}</div>${url?`<div class="paper-source"><span class="source-label">SOURCE PAPER</span><a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(s.sourceLabel||'출처 보기')}</a><span class="paper-id">${safe(s.sourceId)}</span></div>`:''}${editable('note',s.note,'p','pending-note')}`;
  }
  function build(){
    $('slides').innerHTML=slides.map((s,i)=>`<section id="slide-${i}" class="slide ${s.kind}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${slides.length}: ${safe(s.title)}" inert><header class="slide-header"><img class="dgist-logo" src="assets/dgist.png" alt="DGIST"><span class="lab-header">Intelligent Radio Sensing Lab</span></header><div class="slide-body">${content(s)}</div><footer class="slide-footer"><span class="footer-title">During PostDoc</span><span>${i+1}</span></footer></section>`).join('');
    menus();render();
  }
  function menus(){
    $('overview-list').innerHTML=slides.map((s,i)=>`<button class="overview-item" data-goto="${i+1}" aria-current="${i===current}"><span>${pad(i+1)}</span><span>${safe(s.title.replace(/\n/g,' '))}</span></button>`).join('');
    $('edit-slide').innerHTML=slides.map((s,i)=>`<option value="${i}">${pad(i+1)} ${safe(s.title.replace(/\n/g,' '))}</option>`).join('');$('edit-slide').value=String(current);
  }
  const readHash=()=>{const m=location.hash.match(/^#\/(\d+)$/);return m?Math.max(0,Math.min(slides.length-1,Number(m[1])-1)):0;};
  function render(){current=readHash();[...$('slides').children].forEach((el,i)=>{el.classList.toggle('active',i===current);el.inert=i!==current;el.setAttribute('aria-hidden',String(i!==current));});$('counter').textContent=`${pad(current+1)} / ${pad(slides.length)}`;$('chapter-label').textContent=slides[current].chapter||'';$('prev').disabled=current===0;$('next').disabled=current===slides.length-1;$('progress').style.width=`${(current+1)/slides.length*100}%`;document.querySelectorAll('.overview-item').forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));document.title=`${slides[current].title.replace(/\n/g,' ')} · During PostDoc`;if(editing)editorFields();}
  function go(page){const next=Math.max(1,Math.min(slides.length,page));if(location.hash===`#/${next}`)render();else location.hash=`/${next}`;}
  const labels={title:'제목',subtitle:'부제',body:'본문',eyebrow:'상단 주제',number:'섹션 번호',note:'하단 메모',presenter:'발표자',affiliation:'소속',sourceLabel:'출처 이름',sourceUrl:'출처 링크',sourceId:'논문 ID',imageAlt:'이미지 설명'};
  function editorFields(){
    const s=slides[current];const fields=s.kind==='cover'?['title','subtitle','presenter','affiliation']:s.kind==='contents'?['title','eyebrow']:['title','subtitle','eyebrow',...(s.number?['number']:[]),'body','note','sourceLabel','sourceUrl',...(s.image?['imageAlt']:[])];
    $('editor-fields').innerHTML=fields.map(k=>`<label class="editor-label" for="field-${k}">${labels[k]}</label>${['title','body','affiliation'].includes(k)?`<textarea class="editor-input ${k==='body'?'body-input':''}" id="field-${k}" data-model-field="${k}" rows="${k==='body'?6:2}">${safe(s[k]||'')}</textarea>`:`<input class="editor-input" id="field-${k}" data-model-field="${k}" type="${k==='sourceUrl'?'url':'text'}" value="${safe(s[k]||'')}">`}`).join('');
    $('edit-slide').value=String(current);$('image-controls').hidden=['cover','contents'].includes(s.kind);$('remove-image').hidden=!s.image;$('image-upload').value='';$('move-earlier').disabled=current===0;$('move-later').disabled=current===slides.length-1;$('delete-slide').disabled=slides.length===1;$('undo').disabled=!history.length;
  }
  function setEditing(on){editing=on;document.body.classList.toggle('editing',on);$('editor').hidden=!on;$('edit-button').setAttribute('aria-pressed',String(on));$('edit-button').textContent=on?'편집 중':'편집';if(!on)persist();build();if(innerWidth<=700){if(on)$('editor').scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'});}if(on&&loadError){notify(loadError);loadError='';}}
  function toggleDialog(id){const d=$(id);if(d.open)d.close();else{document.querySelectorAll('dialog[open]').forEach(x=>x.close());d.showModal();}}
  function confirmAction(message,action){pendingConfirm=action;$('confirm-message').textContent=message;$('confirm-edit').showModal();}
  function mutate(action,index=current){snapshot();action();current=Math.max(0,Math.min(slides.length-1,index));historyState();}
  function historyState(){window.history.replaceState(null,'',`#/${current+1}`);changed();build();}
  function newId(){return `slide-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;}
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else notify('이 브라우저에서는 전체 화면을 지원하지 않습니다.');}catch{notify('브라우저의 전체 화면 메뉴를 이용해 주세요.');}}
  $('prev').onclick=()=>go(current);$('next').onclick=()=>go(current+2);$('overview-button').onclick=()=>toggleDialog('overview');$('help-button').onclick=()=>toggleDialog('help');$('fullscreen-button').onclick=fullscreen;$('print-button').onclick=()=>{$('help').close();window.print();};
  $('edit-button').onclick=()=>setEditing(!editing);$('done-editing').onclick=()=>setEditing(false);$('edit-slide').onchange=e=>go(Number(e.target.value)+1);
  document.addEventListener('click',e=>{const jump=e.target.closest('[data-goto]');if(jump){go(Number(jump.dataset.goto));$('overview').close();}const close=e.target.closest('[data-close]');if(close)$(close.dataset.close).close();});
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();}}));
  document.addEventListener('focusin',e=>{if(editing&&(e.target.matches('[data-model-field]')||e.target.matches('[data-field]')))snapshot();});
  $('editor-fields').addEventListener('input',e=>{const k=e.target.dataset.modelField;if(!k)return;slides[current][k]=e.target.value;const active=$('slides').children[current];const temp=document.createElement('div');temp.innerHTML=content(slides[current]);active.querySelector('.slide-body').replaceChildren(...temp.childNodes);changed();menus();});
  $('slides').addEventListener('input',e=>{if(!editing)return;const k=e.target.dataset.field;if(!k)return;slides[current][k]=e.target.innerText.replace(/\r/g,'');const input=$(`field-${k}`);if(input)input.value=slides[current][k];changed();menus();});
  $('add-slide').onclick=()=>{if(slides.length>=100)return notify('최대 100장까지 추가할 수 있습니다.');const chapter=slides[current].chapter;mutate(()=>slides.splice(current+1,0,{id:newId(),kind:'content',chapter,eyebrow:chapter,title:'새 슬라이드',body:''}),current+1);};
  $('duplicate-slide').onclick=()=>{if(slides.length>=100)return notify('최대 100장까지 추가할 수 있습니다.');const s=clone(slides[current]);s.id=newId();mutate(()=>slides.splice(current+1,0,s),current+1);};
  $('move-earlier').onclick=()=>{if(current>0)mutate(()=>{[slides[current-1],slides[current]]=[slides[current],slides[current-1]];},current-1);};
  $('move-later').onclick=()=>{if(current<slides.length-1)mutate(()=>{[slides[current+1],slides[current]]=[slides[current],slides[current+1]];},current+1);};
  $('delete-slide').onclick=()=>{if(slides.length>1)confirmAction('현재 슬라이드를 삭제할까요? 실행 취소로 되돌릴 수 있습니다.',()=>mutate(()=>slides.splice(current,1)));};
  $('undo').onclick=()=>{const last=history.pop();if(!last)return;slides=last.slides;current=Math.max(0,slides.findIndex(s=>s.id===last.id));historyState();};
  $('confirm-cancel').onclick=()=>$('confirm-edit').close();$('confirm-accept').onclick=()=>{$('confirm-edit').close();pendingConfirm?.();pendingConfirm=null;};
  $('image-upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1.5*1024*1024){notify('1.5 MB 이하의 PNG, JPG, WebP 이미지를 선택해 주세요.');e.target.value='';return;}const id=slides[current].id;const reader=new FileReader();reader.onload=()=>{const target=slides.find(s=>s.id===id);if(!target)return;snapshot();target.image=reader.result;target.imageAlt=file.name;changed();build();};reader.onerror=()=>notify('이미지를 읽을 수 없습니다.');reader.readAsDataURL(file);};
  $('remove-image').onclick=()=>mutate(()=>{delete slides[current].image;delete slides[current].imageAlt;});
  $('export-deck').onclick=()=>{persist();const blob=new Blob([JSON.stringify({schema:1,slides},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`During-PostDoc-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('백업 파일을 저장했습니다.');};
  $('import-deck').onclick=()=>$('backup-upload').click();$('backup-upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>15*1024*1024)throw Error('15 MB 이하의 백업 파일을 선택해 주세요.');const imported=normalize(JSON.parse(await file.text()));confirmAction('백업 내용으로 현재 발표를 바꿀까요? 실행 취소로 되돌릴 수 있습니다.',()=>mutate(()=>{slides=imported;},0));}catch(err){notify(err.message||'백업 파일을 읽을 수 없습니다.');}finally{e.target.value='';}};
  document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(['arrowright','arrowdown','pagedown'].includes(k)||(k===' '&&e.target===document.body)){e.preventDefault();go(current+2);}else if(['arrowleft','arrowup','pageup'].includes(k)){e.preventDefault();go(current);}else if(k==='home'){e.preventDefault();go(1);}else if(k==='end'){e.preventDefault();go(slides.length);}else if(k==='o')toggleDialog('overview');else if(k==='e')setEditing(!editing);else if(k==='f')fullscreen();else if(k==='?'||k==='h')toggleDialog('help');else if(k==='p')window.print();});
  let touch;$('deck').addEventListener('touchstart',e=>{if(!editing&&e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});$('deck').addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?2:0));},{passive:true});$('deck').addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  window.addEventListener('hashchange',render);window.addEventListener('beforeunload',()=>{if(saveTimer)persist();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)persist();});
  current=readHash();build();
})();
