"use strict";

// Concept en mètres. L'origine se situe au centre du socle ; +Z mène à la marina.
window.exterieur = function exterieur(scene) {
  const { box, cylinder, label } = {
    box: scene.box.bind(scene),
    cylinder: scene.cylinder.bind(scene),
    label: scene.label.bind(scene)
  };
  const m = {
    porcelain: "#f6f2e7", shadow: "#cfdad4", warm: "#d8c6a9",
    limestone: "#e7d9bb", paving: "#e6ded0", bronze: "#a88560",
    frame: "#698982", glass: "#91b6b5", darkGlass: "#537d82",
    paleGlass: "#b9d1c9", deck: "#ccb99b", water: "#459ca8",
    pool: "#42b8c5", white: "#fff8e6", shrub: "#70947d",
    foliage: "#79957d", soil: "#85715d", road: "#8c9996",
    warmLight: "#ffe6ad", poolLight: "#a7f3ff"
  };
  const podiumH = 14.10;
  const officesTop = 71.85;
  const homeBase = 76.50;
  const roof = 144.75;

  function slab(x, height, z, width, depth, thickness, color) {
    box(x, height - thickness / 2, z, width, thickness, depth, color);
  }
  function stripe(x, y, z, w, d, color = m.white) {
    box(x, y, z, w, 0.045, d, color);
  }
  function planter(x, y, z, w, d) {
    box(x, y + 0.28, z, w, 0.56, d, m.shadow);
    box(x, y + 0.70, z, w - 0.22, 0.54, d - 0.22, m.shrub);
  }
  function tree(x, y, z) {
    cylinder(x, y + 0.24, z, 1.15, 0.48, m.limestone);
    cylinder(x, y + 1.85, z, 0.18, 3.4, m.soil);
    cylinder(x, y + 3.75, z, 1.9, 1.34, m.foliage);
    cylinder(x - 0.42, y + 4.65, z + 0.32, 1.25, 0.77, m.shrub);
  }
  function pool(x, y, z, w, d) {
    box(x, y + 0.10, z, w + 0.82, 0.2, d + 0.82, m.porcelain);
    box(x, y + 0.215, z, w, 0.06, d, m.pool);
    for (const side of [-1, 1]) {
      stripe(x, y + 0.25, z + side * (d / 2 - 0.10), w * 0.83, 0.14, m.poolLight);
    }
    stripe(x, y + 0.26, z + d * 0.20, w * 0.76, 0.10, "#9ededa");
    stripe(x - w * 0.14, y + 0.26, z - d * 0.15, w * 0.41, 0.07, "#92d8d6");
  }
  function fence(x, y, z, w, d, netHeight, color) {
    for (const side of [-1, 1]) {
      box(x, y + netHeight, z + side * d / 2, w, 0.10, 0.11, color);
      box(x + side * w / 2, y + netHeight, z, 0.11, 0.10, d, color);
      for (let post = 0; post <= 4; post++) {
        box(x - w/2 + post*w/4, y + netHeight/2, z + side*d/2, 0.13, netHeight, 0.13, color);
      }
    }
  }
  function court(x, y, z, w, d, padel) {
    box(x, y + 0.10, z, w + 0.72, 0.20, d + 0.72, padel ? "#508e9a" : "#6e9a78");
    const paint = y + 0.23;
    for (const sign of [-1, 1]) {
      stripe(x, paint, z + sign*d/2, w, 0.13);
      stripe(x + sign*w/2, paint, z, 0.13, d);
    }
    if (padel) {
      for (const sign of [-1, 1]) stripe(x + sign*w*0.34, paint, z, 0.12, d);
      stripe(x, paint, z, w*0.68, 0.11);
      box(x, y + 0.74, z, 0.15, 1.02, d, "#c8d6cb");
    } else {
      stripe(x, paint, z, 0.13, d);
      for (const sign of [-1, 1]) {
        const gx = x + sign*w/2;
        box(gx, y + 2.05, z, 0.14, 0.15, 3.5, m.white);
        for (const p of [-1, 1]) box(gx, y + 1.10, z + p*1.68, 0.16, 1.9, 0.16, m.white);
        stripe(gx - sign*2.7, paint, z, 0.13, 6);
      }
    }
    fence(x, y, z, w + 0.7, d + 0.7, padel ? 2.8 : 2.4, m.frame);
  }

  // Quartier et front d'eau : la traversée publique est alignée sur x = 0.
  slab(0, -0.10, -5, 151, 99, 0.75, m.paving);
  slab(0, -0.48, 69, 151, 49.5, 0.50, m.water);
  slab(0, 0.02, -43, 151, 8, 0.12, m.road);
  for (let x = -67; x <= 67; x += 10) stripe(x, 0.04, -43, 4.6, 0.18);
  slab(0, 0.08, 39.5, 151, 9.5, 0.26, m.limestone);
  slab(0, 0.12, 44.15, 151, 0.48, 0.45, "#a8bab1");
  for (const x of [-62,-49,-34,-19,18,33,49,62]) {
    tree(x, 0.1, 37.5);
    // Bornes de promenade, hors de la traversée publique.
    box(x - 2.5, 0.67, 41.7, 0.31, 1.16, 0.31, m.frame);
    box(x - 2.5, 1.15, 41.7, 0.35, 0.16, 0.35, m.warmLight);
    box(x + 2.8, 0.48, 40.1, 3.1, 0.72, 0.78, m.bronze);
  }
  // Pontons, bateaux de plaisance et contexte urbain en retrait.
  for (const x of [-55,42]) {
    slab(x, 0.04, 53.0, 2.2, 18, 0.28, m.deck);
    slab(x - 4.2, 0.04, 60.8, 10.4, 1.7, 0.28, m.deck);
    box(x - 5, 0.06, 64.8, 7.1, 0.78, 2.55, m.white);
    box(x - 5.2, 0.74, 64.8, 3.3, 0.69, 1.9, m.darkGlass);
  }
  for (const [x,z,w,d,h] of [[-60,-19,13,22,17],[60,-21,16,19,22]]) {
    box(x, h/2, z, w,h,d, "#ced6cf");
    for (let yp=3.7; yp<h; yp+=3.8) slab(x,yp,z,w+0.6,d+0.6,0.22,"#e3e7dd");
  }
  // Le rez-de-chaussée est traversant. La galerie est matérialisée par un sol clair.
  stripe(0, 0.08, 0, 7, 74, "#f2dfbe");
  const podiumFloorHeight = 4.7;
  const podiumFloorSlab = 0.45;
  const groundHeight = podiumFloorHeight - podiumFloorSlab;
  for (const sign of [-1, 1]) {
    box(sign*23.4, groundHeight/2, -0.8, 37.2, groundHeight, 58.4, m.darkGlass);
    box(sign * 23.4, 4.18, 28.57, 34.8, 0.13, 0.20, m.warmLight);
    for (let x=0;x<5;x++) box(sign*(8+x*7.7),groundHeight/2,28.55,0.42,groundHeight,0.36,m.bronze);
  }
  for (const z of [-29,0,29]) {
    for (const x of [-4.2,4.2,-39.8,39.8]) cylinder(x,groundHeight/2,z,0.44,groundHeight,m.porcelain);
  }
  for (const floor of [2,3]) {
    const low=(floor-1)*podiumFloorHeight;
    const height=podiumFloorHeight-(floor===3 ? 0.55 : podiumFloorSlab);
    box(0,low+height/2,0,81,height,60,m.glass);
    slab(0,low,0,84,64,podiumFloorSlab,m.porcelain);
    for (const side of [-1,1]) {
      for (let x=-34;x<=34;x+=8.5) box(x,low+height/2,side*30.05,0.29,height,0.19,m.frame);
    }
  }
  slab(0,podiumH,0,84,64,0.55,m.limestone);

  // Un seul plateau au niveau 19 : son parement sert aussi de rive aux bureaux.
  const officeX=-5, officeZ=-10;
  const officeSlab=0.38, deckSlab=0.48;
  const glazingTop=officesTop-deckSlab;
  const glassHeight=glazingTop-podiumH, glassY=podiumH+glassHeight/2;
  box(officeX,glassY,officeZ,48,glassHeight,38,m.glass);
  for (let floor=1; floor<=15; floor++) {
    const top=podiumH+floor*3.85;
    const transition=floor===15;
    slab(officeX,top,officeZ,50,40,transition ? deckSlab : officeSlab,
      transition ? m.deck : floor%5===0 ? m.porcelain : m.shadow);
    if (floor % 5 === 0) {
      for (const side of [-1,1]) {
        box(officeX, top - 0.22, officeZ + side*20.02, 48.8, 0.14, 0.09, m.warmLight);
        box(officeX + side*25.02, top - 0.22, officeZ, 0.09, 0.14, 38.8, m.warmLight);
      }
    }
  }
  for (const side of [-1,1]) {
    for (let dx=-22;dx<=22;dx+=4) box(officeX+dx,glassY,officeZ+side*19.06,0.24,glassHeight,0.24,m.frame);
    for (let dz=-17;dz<=17;dz+=4) box(officeX+side*24.06,glassY,officeZ+dz,0.24,glassHeight,0.24,m.frame);
  }
  for (const x of [-28.9,-27.9,-26.9,17.1,18.1,19.1]) {
    box(x,glassY,9.45,0.32,glassHeight,0.82,m.bronze);
  }
  court(-21.8,podiumH,21.2,31,15,false);
  court(8.7,podiumH,22.0,20,10,true);
  pool(30.8,podiumH,8.5,12,6);
  planter(31.3,podiumH,-4,9,1.3);
  planter(-19.0,podiumH,31,29,1.1);
  planter(14,podiumH,31,20,1.1);

  // Niveau 19 : salle de sport et bassin de nage sur la même dalle de transition.
  const gymHeight=homeBase-0.10-officesTop;
  box(-7,officesTop+gymHeight/2,-14,38.2,gymHeight,29,m.darkGlass);
  pool(-6,officesTop,6.6,25,4);
  for (const x of [-21,9,13]) box(x,officesTop+0.36,5.9,1.1,0.5,2.0,m.porcelain);
  planter(16.7,officesTop,-4,2.0,13);

  // 21 niveaux de logements ; deux retraits supplémentaires donnent des terrasses d'angle.
  const homes = [
    {start:0, end:10, x:-7, z:-13, w:38, d:32},
    {start:10,end:17, x:-9, z:-14, w:34, d:30},
    {start:17,end:21, x:-11,z:-15, w:30, d:28}
  ];
  for (const [partIndex,part] of homes.entries()) {
    const {start,end,x,z,w,d}=part;
    const bottom=homeBase+start*3.25, top=homeBase+end*3.25;
    // Le vitrage s'arrête sous le prochain plancher, y compris au dernier toit.
    const soffit=top-(end===21 ? 0.56 : 0.10);
    const glassHeight=soffit-bottom, glassY=bottom+glassHeight/2;
    box(x,glassY,z,w-2.8,glassHeight,d-3.0,m.darkGlass);
    for (let n=start;n<end;n++) {
      const base=homeBase+n*3.25;
      // Au retrait, la dalle ferme toute l'emprise du niveau précédent.
      // Elle porte à la fois le niveau plus étroit et sa terrasse découverte.
      const deck = n===start && partIndex>0 ? homes[partIndex-1] : part;
      slab(deck.x,base+0.33,deck.z,deck.w,deck.d,0.43,m.porcelain);
      // Les quatre garde-corps reposent sur le balcon. Les travées latérales
      // se terminent contre les traverses pour éviter les faces doubles aux angles.
      const railY=base+0.33, railH=1.02, inset=0.18;
      const spanX=deck.w-2*inset, spanZ=deck.d-2*inset;
      for (const side of [-1,1]) {
        box(deck.x,railY+railH/2,deck.z+side*spanZ/2,spanX+.13,railH,.13,m.paleGlass);
        box(deck.x+side*spanX/2,railY+railH/2,deck.z,.13,railH,spanZ-.13,m.paleGlass);
        box(deck.x,railY+railH+.06,deck.z+side*spanZ/2,spanX+.18,.12,.18,m.porcelain);
        box(deck.x+side*spanX/2,railY+railH+.06,deck.z,.18,.12,spanZ-.18,m.porcelain);
      }
      if (n % 3 === 1) {
        const bayX = x + (n % 2 ? -1 : 1) * w * 0.21;
        box(bayX, base + 1.90, z + (d - 3) / 2 + 0.03, w * 0.19, 0.2, 0.10, m.warmLight);
      }
      if (n%4===0) planter(x+w/2-3,base+0.35,z+d/2-1.0,4.6,1.0);
    }
    // Lames verticales, joints de baies et voile latéral clair.
    for (let step=0;step<7;step++) {
      const xx=x-w/2+2.2+step*(w-4.4)/6;
      for (const side of [-1,1]) box(xx,glassY,z+side*((d-3)/2+0.05),0.26,glassHeight,0.17,m.bronze);
    }
    for (const side of [-1,1]) {
      const glazingX=x+side*(w-2.8)/2;
      for (let i=1;i<=5;i++) {
        const zz=z-d/2+i*d/6;
        box(glazingX+side*.05,glassY,zz,.17,glassHeight,.26,m.frame);
      }
    }
    // Trois lames claires rythment la façade ouest, en retrait du nez de balcon.
    for (const bay of [-1,0,1]) {
      box(x-(w-2.8)/2-.17,glassY,z+bay*(d-3)*.32,.42,glassHeight,.78,m.porcelain);
    }
  }
  slab(-11,roof,-15,30.5,28.5,0.56,m.limestone);
  pool(-10.2,roof,-6.0,10,4);
  // Pergola ajourée, puis panneaux photovoltaïques sur le plan arrière du belvédère.
  for (const x of [-23,-14,-5,1]) {
    for (const z of [-26,-15]) box(x,roof+1.58,z,0.32,3.16,0.32,m.bronze);
  }
  for (let x=-23;x<=1;x+=2) box(x,roof+3.26,-20.4,0.28,0.25,12.6,m.bronze);
  for (let i=0;i<5;i++) box(-20.9+i*4.4,roof+3.48,-23.2,4.15,0.18,5.0,"#487277");
  for (const x of [-23,-15,-7,1]) {
    box(x, roof + 3.13, -20.4, 0.12, 0.12, 10.6, m.warmLight);
  }
  planter(-22,roof,-8,2,6);
  planter(1,roof,-8,2,6);
  // Repères destinés à l'exploration, pas à l'exécution des travaux.
  label(4,roof+7.5,-18,"Belvédère · toit du 40");
  label(22,officesTop+2,9,"Piscine · niveau 19");
  label(42,podiumH+3,23,"Terrasse du socle");
};
