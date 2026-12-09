import test from 'node:test';
import assert from 'node:assert/strict';
import { createFallback } from '../src/fallback.js';

// Sample the actual painted faces at a point where both façades overlap.
function contains(polygon, px, py) {
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const [x,y]=polygon[i], [u,v]=polygon[j];
    if((y>py)!==(v>py) && px<(u-x)*(py-y)/(v-y)+x) inside=!inside;
  }
  return inside;
}

test('la façade visible change lorsque la caméra passe de l’autre côté des tours', t => {
  let faces=[], polygon=[];
  const events=new Map();
  const context={
    setTransform(){faces=[];}, createLinearGradient(){return {addColorStop(){}};},
    fillRect(){}, beginPath(){polygon=[];}, moveTo(x,y){polygon.push([x,y]);},
    lineTo(x,y){polygon.push([x,y]);}, closePath(){}, stroke(){},
    fill(){faces.push({polygon,color:this.fillStyle});},
    measureText(){return {width:50};},fillText(){}
  };
  const canvas={
    clientWidth:850,clientHeight:530,style:{},setAttribute(){},getContext:()=>context,
    addEventListener:(type,fn)=>events.set(type,fn), removeEventListener(){}
  };
  const globals={document:globalThis.document,devicePixelRatio:globalThis.devicePixelRatio};
  globalThis.document={createElement:()=>canvas};
  globalThis.devicePixelRatio=1;
  t.after(()=>{for(const [key,value] of Object.entries(globals)){
    if(value===undefined)delete globalThis[key];else globalThis[key]=value;
  }});
  const viewer=createFallback({replaceChildren(){}});
  viewer.setLabels(false);
  for(const [angle,x,expected] of [
    [Math.PI/2,-23.5,'rgb(103,145,156)'],
    [-Math.PI/2,28,'rgb(101,126,123)'],
  ]){
    viewer.reset();
    events.get('pointerdown')({clientX:0});
    events.get('pointermove')({clientX:(angle+.69)/.006});
    events.get('pointerup')({});
    const y=60,z=-4,scale=Math.min(850/165,530/170);
    const px=850*.51+(x*Math.cos(angle)-z*Math.sin(angle))*scale;
    const py=530*.53-((x*Math.sin(angle)+z*Math.cos(angle))*.35+(y-67)*.68)*scale;
    const visible=faces.findLast(face=>contains(face.polygon,px,py));
    assert.equal(visible?.color,expected);
  }
  viewer.dispose();
});
