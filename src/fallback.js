import { BUILDINGS, AMENITIES } from './data.js';
import { PODIUM_HEIGHT, POOLS } from './geometry.js';

/**
 * Dessin axonométrique local 2D, accessible sans WebGL et sans CDN.
 * Ce mode n'est pas une vraie scène tridimensionnelle.
 */
export function createFallback(mount,{onStatus=()=>{},onLabels=()=>{}}={}){
  const c=document.createElement('canvas');
  c.setAttribute('role','img');
  c.setAttribute('aria-label','Aperçu axonométrique du complexe Marina Vertex : 40 étages de bureaux, résidences, commerces et trois piscines en rooftop');
  c.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  mount.replaceChildren(c);
  const ctx=c.getContext('2d');
  if(!ctx) {onStatus('Le rendu de prévisualisation est indisponible sur cet appareil.');return {setView(){},setNight(){},setWire(){},setLabels(){},highlightFloor(){},reset(){},resize(){},dispose(){}};}
  let night=false,wire=false,showLabels=true,view='all',floor=20,angle=-.69,zoom=1,spin=false,startX=0,d=0;
  const baseFloor = 14.1;
  const views={
    all:{cx:0,cy:67,scale:1},office:{cx:-15,cy:90,scale:1.45},
    residential:{cx:18,cy:52,scale:1.7},retail:{cx:0,cy:10,scale:1.3},
    roof:{cx:0,cy:100,scale:1.25}
  };
  function render(){
    const w=c.clientWidth||850,h=c.clientHeight||530;
    const dpr=Math.min(devicePixelRatio||1,2);
    c.width=Math.floor(w*dpr);c.height=Math.floor(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const v=views[view];
    const scale=Math.min(w/165,h/170)*zoom*v.scale;
    const co=Math.cos(angle),si=Math.sin(angle);
    const project=(x,y,z)=>({
      x:w*.51+(x*co-z*si-v.cx*co)*scale,
      y:h*.81-((x*si+z*co)*.35+y*.68-v.cy*.68-v.cx*si*.35)*scale
    });
    function shape(points,color,stroke){
      ctx.beginPath();
      points.forEach(([x,y,z],i)=>{
        const p=project(x,y,z);
        i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
      });
      ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      ctx.strokeStyle=stroke;ctx.lineWidth=.85;ctx.stroke();
    }
    function box(x,y,z,dx,dy,dz,color){
      const a=[x-dx/2,y-dy/2,z-dz/2],b=[x+dx/2,y-dy/2,z-dz/2],
        c1=[x+dx/2,y-dy/2,z+dz/2],e=[x-dx/2,y-dy/2,z+dz/2],
        aa=[a[0],y+dy/2,a[2]],bb=[b[0],y+dy/2,b[2]],
        cc=[c1[0],y+dy/2,c1[2]],ee=[e[0],y+dy/2,e[2]];
      shape([a,b,bb,aa],color,night?'#20435a':'#466977');
      shape([b,c1,cc,bb],color,night?'#20435a':'#416878');
      shape([c1,e,ee,cc],color,night?'#20435a':'#618b91');
      shape([aa,bb,cc,ee],night?'#31546e':'#c3d6c9',night?'#75a2ac':'#8caca6');
    }
    ctx.fillStyle=night?'#071626':'#0e2e3a';
    ctx.fillRect(0,0,w,h);
    const gradient=ctx.createLinearGradient(0,h*.48,0,h);
    gradient.addColorStop(0,night?'#09283e':'#15536a');
    gradient.addColorStop(1,night?'#113a4a':'#237a8a');
    ctx.fillStyle=gradient;ctx.fillRect(0,h*.65,w,h*.35);
    box(0,-1,0,135,2,114,night?'#2a5557':'#6d8984');
    box(0,-.1,-42,135,.4,12,'#c7bf9c');
    box(0,.1,0,85,.5,62,night?'#40615e':'#a7b3a5');
    const p=BUILDINGS.retail;
    box(0,baseFloor/2,0,p.width,baseFloor,p.depth,night?'#275875':'#4c99aa');
    for(let f=1;f<3;f++) {
      const y=f*4.7;
      box(0,y,0,66,.21,42,night?'#9acdc4':'#c7d7c7');
    }
    function tower(name){
      const b=BUILDINGS[name],fh=b.floorHeight,ht=b.floors*fh;
      box(b.x,baseFloor+ht/2,b.z,b.width,ht,b.depth,night?'#1e536e':name==='office'?'#3f829c':'#529da8');
      for(let i=1;i<=b.floors;i++){
        const yy=baseFloor+i*fh;
        box(b.x,yy,b.z,b.width+.3,.11,b.depth+.3,night?'#88c7ce':'#a8cbd0');
      }
      for(let i=7;i<b.floors-2;i+=name==='office'?9:7){
        box(b.x,baseFloor+i*fh,b.z,b.width+1,.45,b.depth+1,'#93b7a5');
      }
      box(b.x,baseFloor+ht+.3,b.z,b.width+1,.65,b.depth+1,'#e1e6d9');
    }
    tower('residential');tower('office');
    // Pools are positioned on each building's flat roof.
    for(const q of POOLS) {
      box(q.x,q.y+.7,q.z,q.width+.8,.55,q.depth+.8,'#e3e5d7');
      box(q.x,q.y+1,q.z,q.width,.15,q.depth,'#30c5cc');
    }
    box(AMENITIES.podiumSport.x,baseFloor+.7,AMENITIES.podiumSport.z,14,.2,9,'#3f947e');
    if(view==='office'){
      box(-15,baseFloor+(floor-.3)*3.75,-8,18,.5,17,'#e1df85');
    }
    if(wire){
      ctx.fillStyle='#b9eedc';ctx.font='12px system-ui';ctx.fillText('VUE FILAIRE SIMPLIFIÉE',20,h-18);
    }
    const labelData=[
      ['40 ÉTAGES',-15,166,-8],
      ['RÉSIDENCES',18,91,0],
      ['SPORT & PISCINE',18,21,14],
      ['COMMERCES',0,8,24]
    ];
    if(showLabels){
      ctx.font='600 10px system-ui';
      ctx.textBaseline='middle';
      for(const [label,x,y,z] of labelData){
        const pt=project(x,y,z);
        if(pt.x<0||pt.x>w||pt.y<0||pt.y>h)continue;
        const tw=ctx.measureText(label).width+18;
        ctx.fillStyle=night?'rgba(13,37,48,.85)':'rgba(8,40,50,.84)';
        ctx.fillRect(pt.x-tw/2,pt.y-12,tw,24);
        ctx.fillStyle='#defcf4';ctx.fillText(label,pt.x-tw/2+9,pt.y);
      }
    }
    ctx.fillStyle='#ffffff91';ctx.font='11px system-ui';
    ctx.fillText('MODE AXONOMÉTRIQUE LOCAL · APERÇU INDICATIF',17,23);
  }
  function down(e){spin=true;startX=e.clientX;c.setPointerCapture?.(e.pointerId);}
  function move(e){if(spin){angle+=(e.clientX-startX)*.006;startX=e.clientX;render();}}
  function up(){spin=false;}
  function wheel(e){e.preventDefault();zoom=Math.max(.55,Math.min(2.5,zoom+(e.deltaY<0?.08:-.08)));render();}
  c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',wheel,{passive:false});
  render();onLabels([]);
  return {
    setView(x){view=views[x]?x:'all';render();},
    setNight(x){night=!!x;render();},
    setWire(x){wire=!!x;render();},
    setLabels(x){showLabels=!!x;render();},
    highlightFloor(x){floor=Math.max(1,Math.min(40,Number(x)||20));render();},
    reset(){view='all';angle=-.69;zoom=1;render();},
    resize:render,
    dispose(){c.removeEventListener('pointerdown',down);c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up);c.removeEventListener('wheel',wheel); if(c.parentNode===mount)mount.removeChild(c);}
  };
}
