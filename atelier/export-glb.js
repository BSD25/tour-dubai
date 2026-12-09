// Export GLB 2.0 autonome, en mètres, axe vertical Y.
(() => {
  "use strict";

  function geometry(kind) {
    const positions = [], normals = [];
    function triangle(a, b, c, normal) {
      positions.push(...a, ...b, ...c);
      normals.push(...normal, ...normal, ...normal);
    }
    // Sens antihoraire vu de l'extérieur, y compris les chapeaux du cylindre.
    const ring = kind === "box"
      ? [[-.5,-.5], [.5,-.5], [.5,.5], [-.5,.5]]
      : Array.from({length:14}, (_, i) => {
        const angle = 2 * Math.PI * i / 14;
        return [Math.cos(angle), Math.sin(angle)];
      });
    for (let i=0; i<ring.length; i++) {
      const [x,z] = ring[i], [u,v] = ring[(i+1) % ring.length];
      const length = Math.hypot(u-x,v-z);
      const normal = [(v-z)/length, 0, (x-u)/length];
      const a=[x,-.5,z], b=[u,-.5,v], c=[u,.5,v], d=[x,.5,z];
      triangle(a,d,c,normal);
      triangle(a,c,b,normal);
      triangle([0,.5,0],c,d,[0,1,0]);
      triangle([0,-.5,0],a,b,[0,-1,0]);
    }
    return {positions, normals};
  }

  function colorFactors(hex) {
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw Error("Couleur GLB non reconnue : " + hex);
    const rgb = hex.length === 4 ? [...hex.slice(1)].map(c=>c+c).join("") : hex.slice(1);
    const values=[0,2,4].map(i=>{
      const v=parseInt(rgb.slice(i,i+2),16)/255;
      return v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
    });
    return [...values,1];
  }

  function serialize(builder) {
    const gltf = {
      asset:{version:"2.0", generator:"BSD25 · Tour Dubaï"},
      scene:0, scenes:[{nodes:[]}], nodes:[], meshes:[], materials:[],
      accessors:[], bufferViews:[], buffers:[{byteLength:0}]
    };
    const binParts=[], sharedGeometry=new Map(), meshIndex=new Map(), materialIndex=new Map();
    function addVectorBuffer(values, bounds) {
      const index=gltf.accessors.length, data=new Float32Array(values);
      gltf.bufferViews.push({buffer:0, byteOffset:gltf.buffers[0].byteLength, byteLength:data.byteLength, target:34962});
      gltf.buffers[0].byteLength+=data.byteLength;
      binParts.push(new Uint8Array(data.buffer));
      const accessor={bufferView:index, componentType:5126, count:values.length/3, type:"VEC3"};
      if(bounds){
        accessor.min=[Infinity,Infinity,Infinity];accessor.max=[-Infinity,-Infinity,-Infinity];
        data.forEach((v,i)=>{const a=i%3;accessor.min[a]=Math.min(v,accessor.min[a]);accessor.max[a]=Math.max(v,accessor.max[a]);});
      }
      gltf.accessors.push(accessor);
      return index;
    }
    function mesh(kind,color) {
      const key=kind+color;
      if(meshIndex.has(key)) return meshIndex.get(key);
      if(!materialIndex.has(color)) {
        materialIndex.set(color,gltf.materials.length);
        const baseColorFactor = colorFactors(color);
        const material = { name: color, pbrMetallicRoughness: { baseColorFactor, metallicFactor: 0, roughnessFactor: .75 } };
        if (color === "#ffe6ad" || color === "#a7f3ff") {
          material.emissiveFactor = baseColorFactor.slice(0, 3);
        }
        gltf.materials.push(material);
      }
      if(!sharedGeometry.has(kind)){
        const {positions,normals}=geometry(kind);
        sharedGeometry.set(kind,{POSITION:addVectorBuffer(positions,true),NORMAL:addVectorBuffer(normals,false)});
      }
      const index=gltf.meshes.length;
      gltf.meshes.push({name:kind+" "+color,primitives:[{attributes:sharedGeometry.get(kind),material:materialIndex.get(color)}]});
      meshIndex.set(key,index);
      return index;
    }
    function node(value){gltf.scenes[0].nodes.push(gltf.nodes.length);gltf.nodes.push(value);}
    builder({
      box(x,y,z,w,h,d,c,rotation=0){
        const value={mesh:mesh("box",c),translation:[x,y,z],scale:[w,h,d]};
        if(rotation) value.rotation=[0,Math.sin(rotation/2),0,Math.cos(rotation/2)];
        node(value);
      },
      cylinder(x,y,z,r,h,c){node({mesh:mesh("cylinder",c),translation:[x,y,z],scale:[r,h,r]});},
      label(x,y,z,text){node({name:String(text),translation:[x,y,z],extras:{annotation:true}});}
    });
    const json=new TextEncoder().encode(JSON.stringify(gltf));
    const jsonSize=Math.ceil(json.length/4)*4, binSize=gltf.buffers[0].byteLength;
    const out=new Uint8Array(28+jsonSize+binSize);
    const view=new DataView(out.buffer);
    const uint=(offset,value)=>view.setUint32(offset,value,true);
    uint(0,0x46546c67);uint(4,2);uint(8,out.length);
    uint(12,jsonSize);uint(16,0x4e4f534a);out.fill(32,20,20+jsonSize);out.set(json,20);
    uint(20+jsonSize,binSize);uint(24+jsonSize,0x004e4942);
    let offset=28+jsonSize;
    for(const bytes of binParts){out.set(bytes,offset);offset+=bytes.length;}
    return out;
  }
  window.serializeTourGLB = serialize;
  window.exportTourGLB = function exportTourGLB(builder,fileName="tour-dubai.glb") {
    const blob=new Blob([serialize(builder)],{type:"model/gltf-binary"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;link.download=/\.glb$/i.test(fileName)?fileName:fileName+".glb";
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
})();
