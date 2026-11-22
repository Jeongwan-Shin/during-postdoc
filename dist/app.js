(() => {
  'use strict';
  const slides = window.POSTDOC_SLIDES;
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const safe = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  $('slides').innerHTML = slides.map((s, i) => `<section id="${safe(s.id)}" class="slide ${safe(s.kind)}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${slides.length}: ${safe(s.title)}" inert><header class="slide-header"><img class="dgist-logo" src="assets/dgist.png" alt="DGIST"><span class="lab-header">Intelligent Radio Sensing Lab</span></header><div class="slide-body">${s.eyebrow ? `<p class="eyebrow">${safe(s.eyebrow)}</p>` : ''}${s.kind === 'contents' ? `<h1 class="content-heading">${safe(s.title)}</h1>` : ''}${s.body}</div><footer class="slide-footer"><span class="footer-title">During PostDoc</span><span>${i+1}</span></footer></section>`).join('');
  $('overview-list').innerHTML = slides.map((s, i) => `<button class="overview-item" data-goto="${i+1}"><span>${pad(i+1)}</span><span>${safe(s.title)}</span></button>`).join('');
  let current = 0;
  const readHash = () => { const m = location.hash.match(/^#\/(\d+)$/); return m ? Math.max(0, Math.min(slides.length-1, Number(m[1])-1)) : 0; };
  function render() {
    current = readHash();
    [...$('slides').children].forEach((el,i) => {el.classList.toggle('active', i===current);el.inert=i!==current;el.setAttribute('aria-hidden',String(i!==current));});
    $('counter').textContent = `${pad(current+1)} / ${pad(slides.length)}`;
    $('chapter-label').textContent = slides[current].chapter;
    $('prev').disabled = current === 0;
    $('next').disabled = current === slides.length-1;
    $('progress').style.width = `${(current+1)/slides.length*100}%`;
    document.querySelectorAll('.overview-item').forEach((el,i) => el.setAttribute('aria-current', String(i===current)));
    document.title = `${slides[current].title} · During PostDoc`;
  }
  function go(page) {
    const next = Math.max(1,Math.min(slides.length,page));
    if (location.hash === `#/${next}`) render(); else location.hash = `/${next}`;
  }
  function toggleDialog(id) { const d=$(id); if (d.open) d.close(); else { document.querySelectorAll('dialog[open]').forEach(x=>x.close()); d.showModal(); } }
  async function fullscreen() {
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else if(document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else {$('announcement').textContent='이 브라우저에서는 전체 화면 기능을 지원하지 않습니다.'; toggleDialog('help');}
    } catch { $('announcement').textContent='전체 화면을 열 수 없습니다. 브라우저의 전체 화면 메뉴를 이용해 주세요.'; }
  }
  $('prev').addEventListener('click',()=>go(current));
  $('next').addEventListener('click',()=>go(current+2));
  $('overview-button').addEventListener('click',()=>toggleDialog('overview'));
  $('help-button').addEventListener('click',()=>toggleDialog('help'));
  $('fullscreen-button').addEventListener('click',fullscreen);
  $('print-button').addEventListener('click',()=>{$('help').close();window.print();});
  document.querySelectorAll('[data-goto]').forEach(el=>el.addEventListener('click',()=>{go(Number(el.dataset.goto));$('overview').close();}));
  document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>$(el.dataset.close).close()));
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();}}));
  document.addEventListener('fullscreenchange',()=>{$('fullscreen-button').setAttribute('aria-pressed',String(!!document.fullscreenElement));});
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable) return;
    if(document.querySelector('dialog[open]'))return;
    const key=e.key.toLowerCase();
    if(['arrowright','arrowdown','pagedown'].includes(key)||(key===' '&&e.target===document.body)){e.preventDefault();go(current+2);}
    else if(['arrowleft','arrowup','pageup'].includes(key)){e.preventDefault();go(current);}
    else if(key==='home'){e.preventDefault();go(1);}
    else if(key==='end'){e.preventDefault();go(slides.length);}
    else if(key==='o'){e.preventDefault();toggleDialog('overview');}
    else if(key==='f'){e.preventDefault();fullscreen();}
    else if(key==='?'||key==='h'){e.preventDefault();toggleDialog('help');}
    else if(key==='p'){e.preventDefault();window.print();}
  });
  let touch;
  $('deck').addEventListener('touchstart',e=>{if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  $('deck').addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?2:0));},{passive:true});
  $('deck').addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  window.addEventListener('hashchange',render);
  render();
})();
