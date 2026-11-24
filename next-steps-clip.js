/* YouTube-hosted excerpt: playback is limited to 01:16–01:22. */
(() => {
'use strict';
const VIDEO='u2TxYhv3UKE',START=76,END=82;let apiPromise,record=null;
function api(){if(window.YT?.Player)return Promise.resolve(window.YT);if(apiPromise)return apiPromise;apiPromise=new Promise((resolve,reject)=>{const old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(typeof old==='function')old();resolve(window.YT);};const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=reject;document.head.appendChild(script);});return apiPromise;}
const visible=r=>r?.enabled&&r.el.isConnected&&r.el.classList.contains('active')&&!document.hidden;
function stopTimer(r){if(r?.timer){clearInterval(r.timer);r.timer=null;}}
function loadExcerpt(r){if(visible(r)&&r.ready){r.player.mute();r.player.loadVideoById({videoId:VIDEO,startSeconds:START,endSeconds:END});}}
function repeatExcerpt(r){if(visible(r)&&r.ready){r.player.seekTo(START,true);r.player.playVideo();}}
function dispose(){if(!record)return;stopTimer(record);try{record.player?.destroy();}catch{}record=null;}
function pause(r){stopTimer(r);if(r?.ready)r.player.pauseVideo();}
async function sync(el,enabled){const container=el.querySelector('.nxt-video');if(!container)return;if(record&&(record.el!==el||record.container!==container))dispose();if(!enabled){if(record){record.enabled=false;pause(record);}return;}if(record){const was=record.enabled;record.enabled=true;if(record.ready&&!was)loadExcerpt(record);return;}
const mount=container.querySelector('.nxt-clip-player');if(!mount)return;const r=record={el,mount,container,enabled:true,ready:false,player:null,timer:null};
try{const YT=await api();if(record!==r||!mount.isConnected)return;r.player=new YT.Player(mount,{width:'100%',height:'100%',videoId:VIDEO,playerVars:{start:START,end:END,controls:0,playsinline:1,rel:0,origin:location.origin,autoplay:0},events:{onReady:e=>{r.ready=true;const iframe=e.target.getIframe();iframe.title='RaPhy reference excerpt · 01:16–01:22';iframe.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen');iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');loadExcerpt(r);},onStateChange:e=>{stopTimer(r);if(!visible(r)){pause(r);return;}if(e.data===YT.PlayerState.ENDED){repeatExcerpt(r);}else if(e.data===YT.PlayerState.PLAYING){r.timer=setInterval(()=>{if(!visible(r)){pause(r);return;}if(r.player.getCurrentTime()>=END)repeatExcerpt(r);},150);}},onError:()=>{el.querySelector('.nxt-clip-error').hidden=false;}}});}catch{const error=el.querySelector('.nxt-clip-error');if(error)error.hidden=false;}}
function visibility(){if(record&&!visible(record))pause(record);else if(record?.ready)loadExcerpt(record);}
window.addEventListener('hashchange',()=>setTimeout(()=>{if(record&&!record.el.classList.contains('active'))record.enabled=false;visibility();},0));document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',()=>pause(record));window.NEXT_STEPS_CLIP={sync};
})();
