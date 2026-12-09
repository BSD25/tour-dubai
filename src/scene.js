import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BUILDINGS, AMENITIES } from './data.js';
import { PODIUM_HEIGHT, heightOf, POOLS, FOCUS } from './geometry.js';

/**
 * Visualisation architecturale de concept uniquement.
 * La scène respecte les volumes de data.js, mais ne constitue pas un BIM.
 */
export function createScene(mount, {onStatus=()=>{}, onLabels=()=>{}}={}) {
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.setSize(mount.clientWidth || 900, mount.clientHeight || 520);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // The architecture and sun are fixed; orbiting the camera reuses the shadow map.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  mount.replaceChildren(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd6e8ed);
  scene.fog = new THREE.Fog(0xd6e8ed,270,580);
  const camera = new THREE.PerspectiveCamera(42,1,.1,1000);
  camera.position.set(...FOCUS.all.camera);
  const controls = new OrbitControls(camera,renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .072;
  controls.maxPolarAngle = Math.PI*.48;
  controls.minPolarAngle = .12;
  controls.minDistance = 32;
  controls.maxDistance = 340;
  controls.target.set(...FOCUS.all.target);
  controls.update();

  const hemi = new THREE.HemisphereLight(0xe0f3ff,0xa5957d,1.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6c6,2.35);
  sun.position.set(-105,145,85);
  sun.castShadow = true;
  sun.target.position.set(0,40,0);
  scene.add(sun.target);
  Object.assign(sun.shadow.camera, {left:-120, right:120, top:125, bottom:-125, near:5, far:370});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias = .12;
  scene.add(sun);
  const cool = new THREE.DirectionalLight(0xc8e5f4,.8);
  cool.position.set(65,40,-110);
  scene.add(cool);

  const material = (color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.65,metalness:.08,...extra});
  const stone=material(0x827c6f), cement=material(0xc8bdac), sidewalk=material(0xa6a59a);
  const landscape=material(0x285e4d), grass=material(0x3e8365), leaf=material(0x2b7959);
  const glass=material(0x699ea4,{metalness:.21,roughness:.25,transparent:true,opacity:.93});
  const officeGlass=material(0x5e919f,{metalness:.32,roughness:.23});
  const resGlass=material(0x80a8a4,{metalness:.28,roughness:.27});
  const frame=material(0xb8b3a5,{metalness:.42,roughness:.39});
  const bright=material(0xd0d5c9,{metalness:.15,roughness:.76});
  const glow=material(0xffeac8,{emissive:0xffcea0,emissiveIntensity:.28,roughness:.27});
  const turquoise=material(0x21b7ba,{metalness:.22,roughness:.16,transparent:true,opacity:.89});
  const waterEdge=material(0xdce9dd,{metalness:.45,roughness:.28});
  const beach=material(0xd3c49f,{roughness:.96});
  const dark=material(0x1c3037), track=material(0x256a5e), sportLine=material(0xd2ead9,{emissive:0x124239});
  const sea=material(0x13566a,{metalness:.35,roughness:.28});
  const mats=[stone,cement,sidewalk,landscape,grass,leaf,glass,officeGlass,resGlass,frame,bright,glow,turquoise,waterEdge,beach,dark,track,sportLine,sea];
  // Emissive glazing masks reuse the two tower meshes and follow their floor counts.
  function windowLights(building, roomsAcross) {
    const canvas = document.createElement('canvas');
    canvas.width = roomsAcross * 12;
    canvas.height = building.floors * 12;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let floor = 0; floor < building.floors; floor++) {
      for (let room = 0; room < roomsAcross; room++) {
        const pattern = (floor * 23 + room * 13 + floor * room) % 17;
        if (pattern < 6) {
          context.fillStyle = pattern < 3 ? '#ffe4b2' : '#e5c7ac';
          context.fillRect(room * 12 + 2, floor * 12 + 3, 8, 6);
        }
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  officeGlass.emissiveMap = windowLights(BUILDINGS.office, 6);
  resGlass.emissiveMap = windowLights(BUILDINGS.residential, 5);
  let isNight=false,isWire=false,showLabels=true;
  const wireMeshes=[];
  const baseGeometry=new THREE.BoxGeometry(1,1,1);
  const sphereGeo=new THREE.SphereGeometry(1,7,5);
  const cylinderGeo=new THREE.CylinderGeometry(1,1,1,8);
  const planeGeo=new THREE.PlaneGeometry(1,1);
  const tracked=[];
  function box(w,h,d,x,y,z,mat,parent=scene,{wire=true}={}) {
    const mesh=new THREE.Mesh(baseGeometry,mat);
    mesh.scale.set(w,h,d); mesh.position.set(x,y,z);
    mesh.receiveShadow = true;
    mesh.castShadow = h > 5 && w > 2 && d > 2;
    parent.add(mesh);
    if(wire) wireMeshes.push(mesh);
    return mesh;
  }
  function plane(w,d,x,y,z,mat,parent=scene) {
    const mesh=new THREE.Mesh(planeGeo,mat);
    mesh.rotation.x=-Math.PI/2;
    mesh.scale.set(w,d,1);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function tree(x,z,y=0,s=1,parent=scene) {
    box(.65*s,3.8*s,.65*s,x,y+1.9*s,z,stone,parent);
    const tree=new THREE.Mesh(sphereGeo,leaf);
    tree.scale.set(2.2*s,2.5*s,2.1*s);tree.position.set(x,y+5.6*s,z);parent.add(tree);
  }
  const deckTop = { podium: .28 + .92/2, tower: .45 + .65/2 };
  function pool(x,z,y,w,d) {
    box(w+.85,.24,d+.85,x,y+.12,z,waterEdge);
    box(w,.08,d,x,y+.26,z,turquoise);
    for(let i=0;i<4;i++){
      const side=i<2? -1:1;
      const chairX=x+(i%2===0?-w*.34:w*.34);
      box(1.8,.12,3,chairX,y+.12,z+side*(d/2+2.3),bright);
    }
  }

  // Urban environment: sea to the north, beach edge and active frontage.
  box(440,4,270,0,-4,0,stone);
  box(440,.3,95,0,-1.7,-95,sea);
  box(440,.4,12,0,-1.45,-42,beach);
  box(440,.2,9,0,-1.22,-32,sidewalk);
  box(122,.35,96,0,-.8,8,cement);
  box(108,.3,84,0,-.42,8,landscape);
  box(90,.45,62,0,-.16,7,sidewalk);
  for (let i=-3;i<=3;i++) {
    tree(i*14,-33,0,.61);
    box(1,.7,1.1,i*14,-.3,-26,dark);
  }
  for(const z of [-38,43]) for(let i=-4;i<=4;i++) {
    const x=i*12;
    if(Math.abs(x)>39) tree(x,z,.15,.65);
  }
  // Neighboring skyline forms, deliberately abstract (not based on real parcels).
  for(let i=0;i<16;i++){
    const x=-195+(i%8)*53;
    const z= i<8?90:-115;
    const h=12+((i*17)%47);
    if(Math.abs(x)<60) continue;
    box(14,h,16,x,h/2-1.6,z,i%3===0?glass:dark);
    box(15,.8,17,x,h-1.4,z,stone);
  }
  const p=BUILDINGS.retail;
  box(p.width,PODIUM_HEIGHT,p.depth,p.x,PODIUM_HEIGHT/2,p.z,glass);
  box(p.width+3,.92,p.depth+3,p.x,PODIUM_HEIGHT+.28,p.z,cement);
  for(let f=1;f<p.floors;f++){
    const y=f*p.floorHeight;
    box(p.width+.25,.45,p.depth+.25,0,y,0,frame);
  }
  // Shopfront columns, entrance canopy and pedestrian flow.
  for(let x=-30;x<=30;x+=8){
    box(.34,PODIUM_HEIGHT,.35,x,PODIUM_HEIGHT/2,p.depth/2+.1,frame);
    box(.34,PODIUM_HEIGHT,.35,x,PODIUM_HEIGHT/2,-p.depth/2-.1,frame);
  }
  box(18,.45,4.2,0,5.3,p.depth/2+2,bright);
  for(let i=0;i<6;i++) box(2,.4,2,-26+i*10,.3,p.depth/2+8,landscape);

  function tower(kind) {
    const b=BUILDINGS[kind],h=heightOf(kind), y0=PODIUM_HEIGHT;
    const isOffice=kind==='office', cladding=isOffice?officeGlass:resGlass;
    box(b.width,h,b.depth,b.x,y0+h/2,b.z,cladding);
    // Floor lines, facade mullions and photovoltaic-effect shading ribs.
    for(let f=0;f<=b.floors;f++){
      const y=y0+f*b.floorHeight;
      box(b.width+.55,.16,b.depth+.55,b.x,y,b.z,frame);
    }
    for(let side of [-1,1]){
      const zz=b.z+side*(b.depth/2+.045);
      for(let x=-b.width/2+2;x<b.width/2;x+=3.8) {
        box(.17,h,.28,b.x+x,y0+h/2,zz,frame);
      }
      const xx=b.x+side*(b.width/2+.045);
      for(let z=-b.depth/2+2;z<b.depth/2;z+=3.8) {
        box(.28,h,.17,xx,y0+h/2,b.z+z,frame);
      }
    }
    // Green intermittent sky bands.
    for(let f=6;f<b.floors-2;f+=isOffice?9:7){
      const yy=y0+f*b.floorHeight;
      box(b.width+2.2,.6,b.depth+2.2,b.x,yy,b.z,bright);
      for(const side of [-1,1]) {
        for(let dx=-b.width/2+2;dx<b.width/2-1;dx+=4) {
          box(2.5,.75,.9,b.x+dx,yy+.54,b.z+side*(b.depth/2+.85),grass);
        }
      }
    }
    box(b.width+1.2,.65,b.depth+1.2,b.x,y0+h+.45,b.z,waterEdge);
    // Vertical crown lights, especially useful at night.
    for(let sx of [-1,1]) for(let sz of [-1,1]) {
      box(.25,Math.min(16,h*.15),.25,b.x+sx*b.width/2,y0+h-7,b.z+sz*b.depth/2,glow);
    }
  }
  tower('office');tower('residential');
  // Podium recreation zone.
  box(12,.34,9,AMENITIES.podiumSport.x,PODIUM_HEIGHT+.65,AMENITIES.podiumSport.z,track);
  box(14,.14,.14,AMENITIES.podiumSport.x,PODIUM_HEIGHT+.87,AMENITIES.podiumSport.z,sportLine);
  for(const dx of [-5.7,5.7]) box(.12,.15,8.5,AMENITIES.podiumSport.x+dx,PODIUM_HEIGHT+.87,AMENITIES.podiumSport.z,sportLine);
  box(11,.12,.1,AMENITIES.podiumSport.x,PODIUM_HEIGHT+2.1,AMENITIES.podiumSport.z,sportLine);
  for (const q of POOLS) {
    const deck = q.id === 'podium' ? deckTop.podium : deckTop.tower;
    pool(q.x,q.z,q.y+deck,q.width,q.depth);
  }
  // Rooftop planting (not structural drawings).
  for(let i=0;i<5;i++){
    box(2.4,.8,1.4,-28+i*3,PODIUM_HEIGHT+.8,7.8,grass);
  }
  for(const b of [BUILDINGS.office,BUILDINGS.residential]){
    const y=PODIUM_HEIGHT+b.floors*b.floorHeight;
    for(let s of [-1,1]) {
      box(2,.7,1.4,b.x+s*(b.width/2-1.65),y+1,b.z,grass);
    }
  }
  // Promenade and roof labels are projected in screen space.
  const markers=[
    {name:'40 NIVEAUX BUREAUX',point:new THREE.Vector3(-15,PODIUM_HEIGHT+151,-8)},
    {name:'RÉSIDENCES',point:new THREE.Vector3(18,PODIUM_HEIGHT+76,0)},
    {name:'ROOFTOP SPORT & PISCINE',point:new THREE.Vector3(13,PODIUM_HEIGHT+4,15)},
    {name:'BOUTIQUES & RESTAURANTS',point:new THREE.Vector3(0,6,26)},
  ];
  let selectedFloor=20,activeView='all';
  const floorMarker=box(19,.35,17,-15,PODIUM_HEIGHT+(selectedFloor-.4)*BUILDINGS.office.floorHeight,-8,glow,scene,{wire:false});
  function highlightFloor(value) {
    selectedFloor=Math.max(1,Math.min(40,Number(value)||20));
    floorMarker.position.y=PODIUM_HEIGHT+(selectedFloor-.4)*BUILDINGS.office.floorHeight;
    floorMarker.visible=activeView==='office';
  }
  highlightFloor(20);

  const targetPos=new THREE.Vector3(...FOCUS.all.camera);
  const targetLook=new THREE.Vector3(...FOCUS.all.target);
  let moveCamera=false;
  function setView(which) {
    activeView=FOCUS[which]?which:'all';
    targetPos.set(...FOCUS[activeView].camera);
    targetLook.set(...FOCUS[activeView].target);
    floorMarker.visible=activeView==='office';
    moveCamera=true;
  }
  function reset() { setView('all'); }
  function setNight(active){
    isNight=!!active;
    scene.background.set(isNight?0x152737:0xd6e8ed);
    scene.fog.color.copy(scene.background);
    hemi.intensity=isNight?.34:1.55;
    sun.intensity=isNight?.13:2.35;
    cool.color.set(isNight?0x82b3de:0xc8e5f4);
    cool.intensity=isNight?.76:.8;
    renderer.toneMappingExposure=isNight?1.05:1.1;
    glow.emissiveIntensity=isNight?2.3:.28;
    turquoise.emissive.set(isNight?0x17777c:0x000000);
    glass.emissive.set(isNight?0x0b2439:0x000000);
    officeGlass.emissive.set(isNight?0xffdda9:0x000000);
    resGlass.emissive.set(isNight?0xffc28f:0x000000);
  }
  function setWire(active) {
    isWire=!!active;
    // Do not allocate cloned materials during UI interactions.
    for(const m of mats) m.wireframe=isWire;
  }
  function setLabels(active) {showLabels=!!active; if(!active) onLabels([]);}
  const onControlStart=()=>{moveCamera=false;};
  controls.addEventListener('start',onControlStart);
  function resize(){
    const w=Math.max(1,mount.clientWidth),h=Math.max(1,mount.clientHeight);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
  }
  let frameId=0,disposed=false,lastLabelUpdate=0;
  function render(now=0) {
    if(disposed) return;
    if(moveCamera){
      camera.position.lerp(targetPos,.075);
      controls.target.lerp(targetLook,.075);
      if(camera.position.distanceTo(targetPos)<.2 && controls.target.distanceTo(targetLook)<.2) moveCamera=false;
    }
    controls.update();
    renderer.render(scene,camera);
    if(showLabels&&now-lastLabelUpdate>140){
      lastLabelUpdate=now;
      const rect=renderer.domElement.getBoundingClientRect();
      const labels=markers.map(m=>{
        const pt=m.point.clone().project(camera);
        return {name:m.name,x:(pt.x*.5+.5)*rect.width,y:(-.5*pt.y+.5)*rect.height,visible:pt.z<1&&pt.x>-1&&pt.x<1&&pt.y>-1&&pt.y<1};
      });
      onLabels(labels);
    }
    frameId=requestAnimationFrame(render);
  }
  resize();render();
  const contextLost=e=>{e.preventDefault();onStatus('WebGL interrompu : actualisez la page pour réessayer.');};
  renderer.domElement.addEventListener('webglcontextlost',contextLost,false);
  return {
    setView,setNight,setWire,setLabels,highlightFloor,reset,resize,
    dispose(){
      disposed=true;cancelAnimationFrame(frameId);
      controls.removeEventListener('start',onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost',contextLost);
      scene.traverse(obj=>{if(obj.isGeometry&&!tracked.includes(obj)) tracked.push(obj);});
      for(const g of [baseGeometry,sphereGeo,cylinderGeo,planeGeo])g.dispose();
      officeGlass.emissiveMap?.dispose();
      resGlass.emissiveMap?.dispose();
      sun.shadow.dispose();
      for(const m of mats)m.dispose();
      renderer.dispose();
      if(renderer.domElement.parentNode===mount)mount.removeChild(renderer.domElement);
    }
  };
}
