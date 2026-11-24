/* A brief visual invitation to seek useful research and technologies. */
(() => {
'use strict';
function diagram(s,e){return `<svg class="discovery-map" viewBox="0 0 800 220" role="img" aria-label="A magnifying glass explores NVIDIA AI Day Seoul, Upstage Solar Day and PyTorch Day Korea" xmlns="http://www.w3.org/2000/svg">
<path class="discovery-route" d="M120 131Q211 8 340 83T651 96" fill="none" stroke="#d2dfE9" stroke-width="2" stroke-dasharray="5 8"/>
<defs><clipPath id="discovery-nvidia-circle"><circle r="60"/></clipPath><clipPath id="discovery-upstage-circle"><circle r="60"/></clipPath></defs>
<g class="discovery-node discovery-paper" style="--disc-delay:0s" transform="translate(120 115)"><circle r="60" fill="#78b800"/><image href="assets/events/nvidia.png" x="-60" y="-60" width="120" height="120" clip-path="url(#discovery-nvidia-circle)" aria-label="NVIDIA logo"/></g>
<g class="discovery-node discovery-model" style="--disc-delay:.25s" transform="translate(365 84)"><circle r="60" fill="#fff" stroke="#e2e7ec" stroke-width="1.3"/><image href="assets/events/upstage.png" x="-57" y="-57" width="114" height="114" clip-path="url(#discovery-upstage-circle)" aria-label="Upstage logo"/></g>
<g class="discovery-node discovery-tech" style="--disc-delay:.5s" transform="translate(650 115)"><circle r="60" fill="#fff" stroke="#e2e7ec" stroke-width="1.3"/><image href="assets/events/pytorch.png" x="-55" y="-55" width="110" height="110" aria-label="PyTorch logo"/></g>
<foreignObject x="0" y="184" width="240" height="36"><div xmlns="http://www.w3.org/1999/xhtml">${e('context',s.context,'p','discovery-event-label discovery-event-blue')}</div></foreignObject>
<foreignObject x="245" y="184" width="240" height="36"><div xmlns="http://www.w3.org/1999/xhtml">${e('gap',s.gap,'p','discovery-event-label discovery-event-purple')}</div></foreignObject>
<foreignObject x="530" y="184" width="240" height="36"><div xmlns="http://www.w3.org/1999/xhtml">${e('idea',s.idea,'p','discovery-event-label discovery-event-green')}</div></foreignObject>
<g class="discovery-search"><circle r="43" fill="#fff" fill-opacity=".12" stroke="#285e91" stroke-width="4"/><circle r="34" fill="none" stroke="#d3e3ef" stroke-width="1.5"/><path d="M31 31L61 61" stroke="#285e91" stroke-width="10" stroke-linecap="round"/><path d="M-25 -7Q-24 -24 -8 -28" fill="none" stroke="#aac8dd" stroke-width="3" stroke-linecap="round"/></g>
</svg>`;}
function render(s,e){return `<div class="cross-domain-discovery">${e('title',s.title,'h1','discovery-lead')}${e('subtitle',s.subtitle,'h2','discovery-question')}<div class="discovery-visual">${diagram(s,e)}</div>${e('body',s.body,'p','discovery-invitation')}</div>`;}
function update(el,n,editing){el.classList.add('discovery-slide');el.dataset.discoveryStep=String(editing?0:n);el.querySelector('.discovery-lead').setAttribute('aria-hidden',String(!editing&&n>0));el.querySelector('.discovery-visual').setAttribute('aria-hidden',String(editing||n===0));el.querySelector('.discovery-invitation').setAttribute('aria-hidden',String(!editing&&n===0));}
window.VLA_SCENES['cross-domain-question']={render,maxStep:1,update};
})();
