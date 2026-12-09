/* Orthographic architectural viewer. Distances are expressed in model units (metres). */
(() => {
  "use strict";
  const TAU = 2 * Math.PI;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const palette = new Map();
  const colorReader = document.createElement("canvas").getContext("2d");
  function rgb(color) {
    if (!palette.has(color)) {
      colorReader.fillStyle = "#a9b5b3";
      colorReader.fillStyle = color;
      colorReader.fillRect(0, 0, 1, 1);
      palette.set(color, Array.from(colorReader.getImageData(0, 0, 1, 1).data).slice(0, 3));
    }
    return palette.get(color);
  }

  function buildGeometry(builder) {
    const faces = [], labels = [], vertices = [];
    function face(points, normal, color) {
      // The ambient component preserves detail on the shaded sides of cutaway rooms.
      const shade = .72 + .28 * Math.max(0, dot(normal, [-.45, .80, .39]));
      const bytes = rgb(color).map(channel => Math.round(channel * shade));
      const rgba = new Uint8Array([bytes[0],bytes[1],bytes[2],255]);
      faces.push({points, normal, pixel: new Uint32Array(rgba.buffer)[0]});
      for (let i = 1; i < points.length - 1; i++) {
        for (const p of [points[0], points[i], points[i+1]]) vertices.push(...p, bytes[0]/255, bytes[1]/255, bytes[2]/255);
      }
    }
    function box(x, y, z, width, height, depth, color, angle = 0) {
      const cs = Math.cos(angle), sn = Math.sin(angle), w = width/2, d = depth/2, h = height/2;
      const corners = [[-w,-d],[w,-d],[w,d],[-w,d]];
      const ring = dy => corners.map(([u,v]) => [x+u*cs+v*sn, y+dy, z-u*sn+v*cs]);
      const bottom = ring(-h), top = ring(h);
      face(top,[0,1,0],color);
      face(bottom,[0,-1,0],color);
      const normals = [[-sn,0,-cs],[cs,0,-sn],[sn,0,cs],[-cs,0,sn]];
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        face([bottom[i],bottom[j],top[j],top[i]],normals[i],color);
      }
    }
    function cylinder(x,y,z,r,h,color) {
      const count = 14, top = [], bottom = [];
      for(let i=0;i<count;i++) {
        const a=i*TAU/count, u=x+r*Math.cos(a), v=z+r*Math.sin(a);
        top.push([u,y+h/2,v]); bottom.push([u,y-h/2,v]);
      }
      face(top,[0,1,0],color); face(bottom,[0,-1,0],color);
      for(let i=0;i<count;i++) {
        const j=(i+1)%count, a=(i+.5)*TAU/count;
        face([bottom[i],bottom[j],top[j],top[i]],[Math.cos(a),0,Math.sin(a)],color);
      }
    }
    builder({box, cylinder, label: (x,y,z,text) => labels.push({position:[x,y,z],text:String(text)})});
    return {faces, labels, vertices:new Float32Array(vertices)};
  }

  function makeGpu() {
    const surface = document.createElement("canvas");
    const gl = surface.getContext("webgl", {alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});
    if (!gl) return null;
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`
      attribute vec3 position, color;
      uniform vec3 target, rightAxis, upAxis, eyeAxis;
      varying lowp vec3 tint;
      void main() {
        vec3 p=position-target;
        gl_Position=vec4(dot(p,rightAxis),dot(p,upAxis),-dot(p,eyeAxis),1.0);
        tint=color;
      }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying lowp vec3 tint;
      void main(){ gl_FragColor=vec4(tint,1.0); }`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const batch=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,batch);
    for (const [name,offset] of [["position",0],["color",12]]) {
      const location=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(location); gl.vertexAttribPointer(location,3,gl.FLOAT,false,24,offset);
    }
    const uniforms = Object.fromEntries(["target","rightAxis","upAxis","eyeAxis"].map(n=>[n,gl.getUniformLocation(program,n)]));
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0,0,0,0);
    let count=0;
    return {
      load(vertices){gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);count=vertices.length/6;},
      draw(ctx, canvas, target, basis, halfWidth, halfHeight, depth){
        if(gl.isContextLost()) return false;
        if(surface.width!==canvas.width || surface.height!==canvas.height){
          surface.width=canvas.width;surface.height=canvas.height;
        }
        gl.viewport(0,0,surface.width,surface.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(uniforms.target,target);
        gl.uniform3fv(uniforms.rightAxis,basis.right.map(v=>v/halfWidth));
        gl.uniform3fv(uniforms.upAxis,basis.up.map(v=>v/halfHeight));
        gl.uniform3fv(uniforms.eyeAxis,basis.eye.map(v=>v/depth));
        gl.drawArrays(gl.TRIANGLES,0,count);
        ctx.drawImage(surface,0,0,canvas.width,canvas.height);
        return true;
      }
    };
  }

  // A small depth rasterizer keeps rooms and furniture correctly occluded even
  // on computers that disable WebGL. It reuses its frame/depth buffers.
  function makeSoftware(ctx) {
    let frame, pixels, depths;
    const background=new Uint32Array(new Uint8Array([233,238,231,255]).buffer)[0];
    function triangle(a,b,c,color,w,h){
      const xmin=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
      const xmax=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
      const ymin=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
      const ymax=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      if(xmax<xmin||ymax<ymin)return;
      const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1];
      const area=ux*vy-uy*vx;
      if(Math.abs(area)<.01)return;
      const sdx=vy/area, sdy=-vx/area, tdx=-uy/area, tdy=ux/area;
      const dx=xmin+.5-a[0],dy=ymin+.5-a[1];
      let startS=dx*sdx+dy*sdy,startT=dx*tdx+dy*tdy;
      for(let y=ymin;y<=ymax;y++,startS+=sdy,startT+=tdy){
        let s=startS,t=startT,index=y*w+xmin;
        for(let x=xmin;x<=xmax;x++,index++,s+=sdx,t+=tdx){
          if(s<-.00001||t<-.00001||s+t>1.00001)continue;
          const z=a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]);
          if(z>=depths[index]){depths[index]=z;pixels[index]=color;}
        }
      }
    }
    return (faces,axes,project,w,h)=>{
      if(!frame||frame.width!==w||frame.height!==h){
        frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depths=new Float32Array(w*h);
      }
      pixels.fill(background);depths.fill(-Infinity);
      for(const f of faces){
        if(dot(f.normal,axes.eye)<=.00001)continue;
        const points=f.points.map(p=>{const screen=project(p);screen.push(dot(p,axes.eye));return screen;});
        for(let i=1;i<points.length-1;i++)triangle(points[0],points[i],points[i+1],f.pixel,w,h);
      }
      ctx.putImageData(frame,0,0);
    };
  }
  window.createTourViewer = function(canvas) {
    const ctx = canvas.getContext("2d");
    const software=makeSoftware(ctx);
    let gpu=null;
    try {gpu=makeGpu();} catch { /* The same scene remains usable in software. */ }
    let scene, home, yaw=0, pitch=0, radius=20, target=[0,0,0], depth=100;
    let frame=0;
    const positions=new Map();
    function basis(){
      const a=Math.sin(yaw), b=Math.cos(yaw), s=Math.sin(pitch), c=Math.cos(pitch);
      return {right:[b,0,-a], up:[-a*s,c,-b*s], eye:[a*c,s,b*c]};
    }
    function render() {
      frame=0;
      if(!scene) return;
      const bounds=canvas.getBoundingClientRect();
      const dpr=Math.min(window.devicePixelRatio || 1,2,gpu?Infinity:1200/Math.max(1,bounds.width));
      const width=Math.max(1,Math.round(bounds.width*dpr)), height=Math.max(1,Math.round(bounds.height*dpr));
      if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height;}
      const axes=basis(), scale=Math.min(width,height)/(2*radius);
      const centerX=dot(target,axes.right), centerY=dot(target,axes.up);
      function project(point){return [width/2+(dot(point,axes.right)-centerX)*scale,height/2-(dot(point,axes.up)-centerY)*scale];}
      ctx.fillStyle="#e9eee7";ctx.fillRect(0,0,width,height);
      if (!gpu || !gpu.draw(ctx,canvas,target,axes,width/(2*scale),height/(2*scale),depth)) {
        software(scene.faces,axes,project,width,height);
      }
      // Labels are screen-space callouts. Overlapping callouts are hidden at small scales.
      ctx.save();ctx.scale(dpr,dpr);ctx.font="600 11px system-ui, sans-serif";ctx.textBaseline="middle";
      const used=[];
      for(const entry of scene.labels){
        const [px,py]=project(entry.position).map(v=>v/dpr);
        const w=ctx.measureText(entry.text).width+14,h=21,x=px-w/2,y=py-h-5;
        if(x<3||y<3||x+w>width/dpr-3||py>height/dpr-3)continue;
        if(used.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&y<r.y+r.h+3&&y+h+3>r.y))continue;
        used.push({x,y,w,h});
        ctx.fillStyle="rgba(251,251,242,.94)";ctx.fillRect(x,y,w,h);
        ctx.strokeStyle="#abc1b6";ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
        ctx.fillStyle="#203d38";ctx.fillText(entry.text,x+7,y+h/2);
        ctx.beginPath();ctx.arc(px,py,2,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(render);}
    function reset(){
      if(!home)return;
      yaw=home.yaw??.63;pitch=home.pitch??.48;
      radius=home.radius;target=[...home.target];schedule();
    }
    function zoom(factor){
      if(!home||!(factor>0))return;
      radius=clamp(radius/factor,home.radius*.12,home.radius*4);schedule();
    }
    function rotate(angle){yaw+=angle;schedule();}
    function pan(dx,dy) {
      const axes=basis(), units=2*radius/Math.max(1,Math.min(canvas.clientWidth,canvas.clientHeight));
      target=target.map((v,i)=>v+(-dx*axes.right[i]+dy*axes.up[i])*units);
    }
    canvas.style.touchAction="none";
    canvas.addEventListener("pointerdown",e=>{
      if(e.button!==0&&e.button!==2)return;
      canvas.setPointerCapture(e.pointerId);positions.set(e.pointerId,[e.clientX,e.clientY]);
    });
    canvas.addEventListener("pointermove",e=>{
      const old=positions.get(e.pointerId);
      if(!old||!home)return;
      const next=[e.clientX,e.clientY],dx=next[0]-old[0],dy=next[1]-old[1];
      positions.set(e.pointerId,next);
      if(positions.size>1){
        const other=[...positions.entries()].find(([id])=>id!==e.pointerId)[1];
        const before=Math.hypot(old[0]-other[0],old[1]-other[1]);
        const after=Math.hypot(next[0]-other[0],next[1]-other[1]);
        if(before>2&&after>2)zoom(after/before);pan(dx/2,dy/2);
      }else if(e.shiftKey||e.buttons===2)pan(dx,dy);
      else {yaw-=dx*.009;pitch=clamp(pitch+dy*.008,.035,1.54);}
      schedule();
    });
    for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,e=>positions.delete(e.pointerId));
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0015));},{passive:false});
    new ResizeObserver(schedule).observe(canvas);
    return {
      show(builder,options){
        scene=buildGeometry(builder);home={...options,target:[...options.target]};
        // Adapt depth precision to the scene and leave headroom for panning.
        depth=3*home.radius;
        for(const f of scene.faces)for(const p of f.points){
          depth=Math.max(depth,2*Math.hypot(p[0]-home.target[0],p[1]-home.target[1],p[2]-home.target[2]));
        }
        if(gpu)gpu.load(scene.vertices);reset();
      },
      reset,zoom,rotate
    };
  };
})();
