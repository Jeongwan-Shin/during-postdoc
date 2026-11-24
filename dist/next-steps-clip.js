/* Independent YouTube excerpts for RaPhy (76–82s) and Robotics (59–76s). */
(() => {
'use strict';
let apiPromise;const records=new Map();
function api(){if(window.YT?.Player)return Promise.resolve(window.YT);if(apiPromise)return apiPromise;apiPromise=new Promise((resolve,reject)=>{const old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(typeof old==='function')old();resolve(window.YT);};const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=reject;document.head.appendChild(script);});return apiPromise;}
const visible=r=>r.enabled&&r.el.isConnected&&r.el.classList.contains('active')&&!document.hidden;
function stopTimer(r){if(r.timer){clearInterval(r.timer);r.timer=null;}}
function loadExcerpt(r){if(visible(r)&&r.ready){r.player.mute();r.player.loadVideoById({videoId:r.video,startSeconds:r.start,endSeconds:r.end});}}
function repeatExcerpt(r){if(visible(r)&&r.ready){r.player.seekTo(r.start,true);r.player.playVideo();}}
function dispose(r){stopTimer(r);try{r.player?.destroy();}catch{}records.delete(r.container);}
function pause(r){stopTimer(r);if(r.ready)r.player.pauseVideo();}
async function syncOne(el,container,enabled){let r=records.get(container);if(!enabled){if(r){r.enabled=false;pause(r);}return;}if(r){const was=r.enabled;r.enabled=true;if(r.ready&&!was)loadExcerpt(r);return;}
const mount=container.querySelector('.nxt-clip-player');if(!mount)return;r={el,container,mount,video:container.dataset.clipVideo,start:Number(container.dataset.clipStart),end:Number(container.dataset.clipEnd),enabled:true,ready:false,player:null,timer:null};records.set(container,r);
const error=()=>{const p=container.querySelector('.nxt-clip-error');if(p)p.hidden=false;};
try{const YT=await api();if(records.get(container)!==r||!mount.isConnected)return;r.player=new YT.Player(mount,{width:'100%',height:'100%',videoId:r.video,playerVars:{start:r.start,end:r.end,controls:0,playsinline:1,rel:0,origin:location.origin,autoplay:0},events:{onReady:e=>{r.ready=true;const iframe=e.target.getIframe();iframe.title=container.dataset.clipLabel;iframe.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen');iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');loadExcerpt(r);},onStateChange:e=>{stopTimer(r);if(!visible(r)){pause(r);return;}if(e.data===YT.PlayerState.ENDED)repeatExcerpt(r);else if(e.data===YT.PlayerState.PLAYING)r.timer=setInterval(()=>{if(!visible(r)){pause(r);return;}if(r.player.getCurrentTime()>=r.end)repeatExcerpt(r);},150);},onError:error}});}catch{error();}}
function sync(el,step,editing){for(const r of records.values())if(!r.container.isConnected)dispose(r);return Promise.all([...el.querySelectorAll('.nxt-video')].map(container=>syncOne(el,container,!editing&&step>=Number(container.dataset.clipAfter))));}
function visibility(){for(const r of records.values()){if(!visible(r))pause(r);else if(r.ready)loadExcerpt(r);}}
window.addEventListener('hashchange',()=>setTimeout(()=>{for(const r of records.values())if(!r.el.classList.contains('active'))r.enabled=false;visibility();},0));document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',()=>{for(const r of records.values())pause(r);});window.NEXT_STEPS_CLIP={sync};
})();
