(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const progress=$('.readbar');
const updateProgress=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'};
addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress);addEventListener('load',updateProgress);updateProgress();
// Native Lottie data is embedded locally, with the pinned Lottie-web renderer loaded separately.
const themeButtons=all('[data-ui-theme]'),themePanels=all('[data-ui-panel]');
themeButtons.forEach(button=>button.addEventListener('click',()=>{
 const selected=button.dataset.uiTheme;
 themeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 themePanels.forEach(p=>p.hidden=p.dataset.uiPanel!==selected);
}));
const cards=all('[data-motion]');let theme='light',ready=false,loading=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const states=new Map(cards.map(card=>[card,{anim:null,playing:false,visible:false,userPaused:reduced}]));
function status(card,msg){$('.motion-status',card).textContent=msg}
function sync(card){let st=states.get(card);const play=$('.motion-play',card);
 const should=!!st.anim&&st.visible&&!st.userPaused;
 if(st.anim){if(should)st.anim.play();else st.anim.pause()}
 st.playing=should;play.textContent=should?'Pause':'Play';play.setAttribute('aria-pressed',String(should));}
function setup(card){
 const st=states.get(card),key=card.dataset.motion+'-'+theme,stage=$('.motion-stage',card),poster=$('.motion-poster',card),target=$('.motion-target',card);
 if(st.anim){st.anim.destroy();st.anim=null}
 target.replaceChildren();poster.hidden=false;poster.src='assets/mobile/'+key+'-poster.png';stage.classList.toggle('dark',theme==='dark');
 $('.motion-play',card).disabled=true;$('.motion-restart',card).disabled=true;
 if(!ready){status(card,loading?'Loading animation…':'Animation player unavailable.');return}
 const data=window.mobileMotion&&window.mobileMotion[key];
 if(!data){status(card,'Source animation unavailable.');return}
 try{
  const anim=window.lottie.loadAnimation({container:target,renderer:'svg',loop:true,autoplay:false,animationData:JSON.parse(JSON.stringify(data)),rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
  st.anim=anim;
  anim.addEventListener('DOMLoaded',()=>{if(st.anim!==anim)return;poster.hidden=true;$('.motion-play',card).disabled=false;$('.motion-restart',card).disabled=false;status(card,reduced?'Motion paused by default.':'');sync(card)});
  anim.addEventListener('data_failed',()=>{if(st.anim===anim)status(card,'Unable to play.')});
 }catch(err){status(card,'Unable to play.')}
}
window.startMobileMotion=()=>{if(ready)return;if(!window.lottie)return;ready=true;loading=false;cards.forEach(setup)};
window.motionUnavailable=()=>{if(ready)return;loading=false;cards.forEach(c=>status(c,'Animation player unavailable.'))};
if(window.lottie)window.startMobileMotion();
setTimeout(()=>{if(!ready)window.motionUnavailable()},12000);
all('.motion-theme [data-theme]').forEach(b=>b.addEventListener('click',()=>{if(theme===b.dataset.theme)return;theme=b.dataset.theme;all('.motion-theme [data-theme]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));cards.forEach(setup)}));
cards.forEach(card=>{
 const st=states.get(card);
 $('.motion-play',card).onclick=()=>{st.userPaused=!st.userPaused;sync(card)};
 $('.motion-restart',card).onclick=()=>{if(st.anim){st.userPaused=false;st.anim.goToAndPlay(0,true);sync(card)}};
});
if('IntersectionObserver' in window){const ob=new IntersectionObserver(entries=>{for(const e of entries){let st=states.get(e.target);st.visible=e.isIntersecting;sync(e.target)}},{threshold:.12});cards.forEach(c=>ob.observe(c))}
else cards.forEach(c=>{states.get(c).visible=true;sync(c)});
})();
