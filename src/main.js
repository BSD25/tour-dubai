import { PROGRAMS } from './data.js';
import { createFallback } from './fallback.js?v=bbd55145';
const mount=document.querySelector('#scene');
const status=document.querySelector('#sceneStatus');
const labelRoot=document.querySelector('#labels');
const viewButtons=[...document.querySelectorAll('[data-view]')];
const floorBox=document.querySelector('#floorArea');
const floorSlider=document.querySelector('#floorSlider');
const floorValue=document.querySelector('#floorValue');
const controls={night:document.querySelector('#toggleNight'),wire:document.querySelector('#toggleWire'),labels:document.querySelector('#toggleLabels'),reset:document.querySelector('#reset')};
const state={view:'all',night:false,wire:false,labels:true,floor:20};
let engine=createFallback(mount,{onStatus:m=>status.textContent=m});
status.textContent='APERÇU LOCAL DISPONIBLE';
function showLabels(items){
 labelRoot.replaceChildren();if(!state.labels)return;
 for(const entry of items){if(!entry.visible)continue;const span=document.createElement('span');span.className='scene-label';span.textContent=entry.name;span.style.left=entry.x+'px';span.style.top=entry.y+'px';labelRoot.append(span);}
}
function selectView(key){
 if(!(key in PROGRAMS))return;state.view=key;const program=PROGRAMS[key];
 document.querySelector('#programId').textContent=program.id;
 document.querySelector('#programTitle').textContent=program.title;
 document.querySelector('#programDescription').textContent=program.description;
 const chips=document.querySelector('#features');chips.replaceChildren();
 for(const s of program.features){const el=document.createElement('span');el.textContent=s;chips.append(el);}
 for(const button of viewButtons){const active=button.dataset.view===key;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
 floorBox.hidden=key!=='office';engine.setView(key);
}
for(const button of viewButtons)button.addEventListener('click',()=>selectView(button.dataset.view));
controls.reset.addEventListener('click',()=>{selectView('all');engine.reset();});
for(const [key,method] of [['night','setNight'],['wire','setWire'],['labels','setLabels']]){
 controls[key].addEventListener('click',()=>{
  state[key]=!state[key];engine[method](state[key]);
  controls[key].setAttribute('aria-pressed',String(state[key]));
  controls[key].classList.toggle('selected',state[key] && key!=='labels');
  if(key==='labels'&&!state.labels)labelRoot.replaceChildren();
 });
}
floorSlider.addEventListener('input',()=>{state.floor=Number(floorSlider.value);floorValue.textContent=state.floor+' / 40';engine.highlightFloor(state.floor);});
selectView('all');
controls.labels.setAttribute('aria-pressed','true');controls.night.setAttribute('aria-pressed','false');controls.wire.setAttribute('aria-pressed','false');
const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>engine.resize()):null;
observer?.observe(mount);window.addEventListener('resize',()=>engine.resize());
async function upgrade(){
 let timer;const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Délai réseau dépassé')),7000)});
 try{
  const module=await Promise.race([import('./scene.js?v=8f9eb0f0'),timeout]);
  clearTimeout(timer);
  const old=engine;const next=module.createScene(mount,{onStatus:m=>status.textContent=m,onLabels:showLabels});
  old.dispose();engine=next;
  engine.setView(state.view);engine.setNight(state.night);engine.setWire(state.wire);engine.setLabels(state.labels);engine.highlightFloor(state.floor);
  status.textContent='3D INTERACTIVE ACTIVÉE';
 }catch(error){
  clearTimeout(timer);
  if(!mount.querySelector('canvas')){engine=createFallback(mount,{onStatus:m=>status.textContent=m});engine.setView(state.view);}
  status.textContent='MODE LOCAL 2D · SANS WEBGL';
  console.info('Marina Vertex : repli axonométrique utilisé',error.message);
 }
}
upgrade();
