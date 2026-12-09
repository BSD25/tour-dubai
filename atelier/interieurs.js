// Maquettes de principe en mètres. Les murs proches du visiteur sont coupés.
(() => {
  "use strict";
  const c = {
    wall: "#eee4d0", edge: "#c5b99e", floor: "#e1cfae", wood: "#ac7f55",
    oak: "#c99b69", dark: "#354548", glass: "#9bc0bd", blue: "#557781",
    sea: "#499b99", leaf: "#73865c", sand: "#ddc59d", cream: "#f7edd6",
    rust: "#ae654b", white: "#f5f2e7", linen: "#b1c2ba", path: "#cfbfa8", warmLight: "#ffe6ad"
  };
  function slab(s, x, z, w, d, colour, y = 0.045) {
    s.box(x, y, z, w, 0.08, d, colour);
  }
  function wall(s, x, z, w, d, h = 2.15, colour = c.wall) {
    s.box(x, h / 2 + 0.08, z, w, h, d, colour);
  }
  function chair(s, x, z, direction = 1, colour = c.blue) {
    s.box(x, 0.27, z, 0.37, 0.38, 0.38, c.dark);
    s.box(x, 0.52, z, 0.58, 0.13, 0.56, colour);
    s.box(x, 0.8, z + direction * 0.23, 0.58, 0.5, 0.12, colour);
  }
  function plant(s, x, z, size = 1) {
    s.cylinder(x, 0.31 * size, z, 0.32 * size, 0.52 * size, c.rust);
    s.cylinder(x, size * 0.77, z, size * 0.39, size * 0.47, c.leaf);
    s.box(x + size * 0.12, size * 1.05, z, size * 0.43, size * 0.34, size * 0.43, "#8c9c6a", 0.5);
  }
  function sofa(s, x, z, width) {
    s.box(x, 0.4, z, width, 0.54, 0.86, c.linen);
    s.box(x, 0.78, z - 0.37, width, 0.58, 0.17, c.linen);
    for (const side of [-1, 1]) {
      s.box(x + side * (width / 2 - 0.07), 0.66, z, 0.14, 0.33, 0.82, c.linen);
      s.box(x + side * width * 0.24, 0.72, z, width * 0.42, 0.08, 0.56, c.cream);
    }
  }
  function housing(s, type = "T2") {
    const sizes = {Studio: [6.4, 38, 0], T2: [10, 60, 1], T3: [11, 83, 2], T4: [15, 135, 3]};
    const [w, area, rooms] = sizes[type] || sizes.T2;
    const d = area / w, left = -w / 2, right = w / 2, back = -d / 2, front = d / 2;
    const wet = rooms ? w * 0.29 : 2.12;
    const divider = -0.02 * d;
    slab(s, 0, 0, w, d, c.floor);
    wall(s, 0, back, w, 0.12);
    wall(s, left, 0, 0.12, d, 0.69);
    const doorZ = front - .88;
    wall(s, right, (back + doorZ - .46) / 2, .12, doorZ - .46 - back, .48);
    wall(s, right, (doorZ + .46 + front) / 2, .12, front - doorZ - .46, .48);
    slab(s, right - .38, doorZ, .66, .8, c.path, .10);
    // Balcon hors surface intérieure et baie à allège basse.
    slab(s, 0, front + 0.65, w, 1.3, "#d5d9c9");
    wall(s, 0, front + 1.3, w, 0.08, 0.55, c.glass);
    for (const x of [left, right]) wall(s, x, front + 0.65, 0.08, 1.3, 0.55, c.glass);
    wall(s, left + w * .17, front, w * .34, .06, .48, c.glass);
    wall(s, right - w * .17, front, w * .34, .06, .48, c.glass);
    // Salle d'eau, douche à l'italienne et vasque ; porte vers le séjour.
    slab(s, left + wet / 2, (back + divider) / 2, wet, divider - back, "#b1c9c4", .096);
    wall(s, left + wet, (back + divider) / 2, .10, divider - back, 1.45);
    wall(s, left + (wet - .87) / 2, divider, wet - .87, .1, 1.13);
    slab(s, left + .55, back + .58, .92, .95, c.white, .16);
    wall(s, left + 1.0, back + .58, .055, .95, 1.3, c.glass);
    s.box(left + .46, .53, divider - .43, .64, .77, .55, c.oak);
    s.cylinder(left + .46, .96, divider - .43, .22, .10, c.white);
    s.cylinder(left + wet - .48, .32, back + .94, .24, .45, c.white);
    s.box(left + wet - .48, .64, back + .58, .48, .62, .19, c.white);
    s.label(left + wet / 2, 1.9, back + .4, "Salle d’eau");
    // Les chambres s'ouvrent individuellement sur le séjour ; le studio reste ouvert.
    const bays = Math.max(rooms, 1);
    const bayW = (w - wet) / bays;
    for (let i = 0; i < bays; i++) {
      const start = left + wet + i * bayW, x = start + bayW * .55;
      if (i) wall(s, start, (back + divider) / 2, .1, divider - back, 1.5);
      if (rooms) wall(s, start + .9 + (bayW - .9) / 2, divider, bayW - .9, .1, 1.0);
      const bedW = i ? 1.1 : 1.55, bedZ = back + 1.25;
      s.box(x, .38, bedZ, bedW, .5, 2.02, c.wood);
      s.box(x, .68, bedZ, bedW, .18, 1.99, c.white);
      s.box(x, .795, bedZ + .36, bedW, .055, 1.18, i ? c.blue : c.rust);
      s.box(x, .82, bedZ - .68, bedW * .8, .13, .36, c.cream);
      s.box(start + .36, .34, back + .53, .42, .47, .44, c.oak);
      // Applique à diffuseur opalin au-dessus de la table de chevet.
      s.box(start + .36, 1.19, back + .09, .27, .38, .08, c.dark);
      s.box(start + .36, 1.20, back + .16, .21, .29, .11, c.warmLight);
      s.label(x, 2.1, back + .25, rooms ? "Chambre " + (i + 1) : "Coin nuit");
    }
    // Cuisine côté mur et mobilier de séjour.
    const kitchenL = Math.min(front - divider - .8, 3.1);
    s.box(left + .43, .55, divider + kitchenL / 2 + .3, .72, .9, kitchenL, c.oak);
    s.box(left + .43, 1.04, divider + kitchenL / 2 + .3, .77, .1, kitchenL, c.cream);
    s.box(left + .43, 1.099, divider + .85, .44, .025, .48, c.dark);
    s.box(left + .43, 1.099, divider + kitchenL - .1, .41, .025, .38, c.glass);
    // Ligne de lumière intégrée au chant avant du plan de travail.
    s.box(left + .82, 1.025, divider + kitchenL / 2 + .3, .025, .045, kitchenL - .1, c.warmLight);
    const lampX = right - .28, lampZ = divider + 1.65;
    s.cylinder(lampX, .12, lampZ, .21, .10, c.dark);
    s.cylinder(lampX, .81, lampZ, .04, 1.30, c.wood);
    s.cylinder(lampX, 1.54, lampZ, .18, .22, c.warmLight);
    sofa(s, right - 1.5, divider + .85, Math.min(2.45, w * .27));
    slab(s, right - 1.5, front - .92, 1.74, 1.04, "#c29470", .10);
    s.cylinder(right - 1.5, .42, front - .90, .38, .56, c.wood);
    if (w >= 10) {
      s.cylinder(left + 3.2, .44, front - 1.1, .14, .7, c.dark);
      s.cylinder(left + 3.2, .84, front - 1.1, .63, .10, c.oak);
      chair(s, left + 3.2, front - .27);
      chair(s, left + 3.2, front - 1.93, -1);
    }
    plant(s, right - .55, front + .6, .75);
    s.label(0, .9, front + 1.36, "Balcon");
    s.label(right - 1.55, 1.4, front - .7, "Séjour");
  }
  function offices(s) {
    slab(s, 0, 0, 40, 35, c.floor);
    wall(s, 0, -17.5, 40, .27, 2.6, c.glass);
    wall(s, -20, 0, .27, 35, 1.15, c.glass);
    for (const z of [-9.55,9.55]) wall(s, 20, z, .27, 15.9, 1.15, c.glass);
    for (let x = -20; x <= 20; x += 5) wall(s, x, -17.42, .22, .3, 2.75, c.dark);
    slab(s, 0, .25, 39.5, 3.1, c.path, .095);
    // Bench desks with individual screens and seats.
    for (const x of [-14, -5, 4, 13]) {
      for (const z of [-12,-5.7]) {
        s.box(x, .48, z, 5.0, .78, 1.16, c.dark);
        s.box(x, .91, z, 6.3, .14, 1.84, c.cream);
        // Luminaire de bureau sur pied, le long de l’axe médian du plateau.
        s.box(x, 1.61, z, .09, 1.26, .12, c.dark);
        s.box(x, 2.26, z, 3.6, .11, .26, c.dark);
        s.box(x, 2.20, z, 3.52, .035, .23, c.warmLight);
        for (const dx of [-1.6,1.6]) {
          for (const side of [-1,1]) {
            s.box(x+dx, 1.33, z+side*.20, .83,.54,.07,c.dark);
            chair(s,x+dx,z+side*1.35,side);
          }
        }
      }
    }
    // Rear open office, two meeting suites and a lounge on the sea front.
    for (const x of [-12, 0]) {
      slab(s,x,10,9.6,10.8,c.linen,.094);
      for (const side of [-1,1]) wall(s,x+side*4.8,10,.12,10.8,1.65,c.glass);
      wall(s,x,15.4,9.6,.12,.65,c.glass);
      wall(s,x-1,4.6,7.6,.12,1.65,c.glass);
      s.box(x,.45,10,2.1,.71,4,c.wood);
      s.box(x,.87,10,2.8,.14,5.7,c.oak);
      for (const dz of [-1.7,0,1.7]) {
        chair(s,x-1.85,10+dz);
        chair(s,x+1.85,10+dz,-1);
      }
      s.box(x,1.46,15.25,2.5,1.25,.12,c.dark);
      s.box(x - 1, 1.74, 4.6, 7.3, .055, .14, c.warmLight);
    }
    slab(s,12.5,10,10,10.5,"#c7ab8e",.094);
    sofa(s,12,8.5,4.5);sofa(s,12,13,4.5);
    s.cylinder(12,.48,10.5,1,.65,c.oak);
    for (const x of [-18.5,18.5]) for (const z of [-14.8,2.7,14.4]) plant(s,x,z,1.5);
    s.label(0,3,-12,"Plateau tech · 32 postes illustrés");
    s.label(-7,2.9,11,"Salles de réunion");
    s.label(13,2.5,10,"Salon commun");
  }
  function shops(s) {
    slab(s,0,0,40,22,c.path);
    slab(s,0,0,40,5.3,c.cream,.10);
    slab(s,21.8,0,3.55,22,"#c5c6b6");
    slab(s,24.4,0,1.5,22,"#78b4b1");
    // Shops face the open, shaded central gallery. Each has a separate threshold.
    for (const x of [-14,0,14]) for (const side of [-1,1]) {
      const z=side*6.9;
      slab(s,x,z,11.3,7,"#d4c7b1",.10);
      wall(s,x,z+side*3.47,11.3,.14,.95);
      wall(s,x-5.64,z,.14,7,1.22);
      wall(s,x+5.64,z,.14,7,1.22);
      wall(s,x-3.5,z-side*3.47,4.2,.09,1.25,c.glass);
      wall(s,x+3.5,z-side*3.47,4.2,.09,1.25,c.glass);
      for (const dx of [-3.5, 3.5]) {
        s.box(x + dx, 1.36, z - side * 3.47, 4.2, .08, .16, c.dark);
        s.box(x + dx, 1.34, z - side * 3.56, 4.03, .055, .045, c.warmLight);
      }
      if (x===14) {
        s.box(x, .64, z+side*2.35,7,.99,1,c.wood);
        s.box(x,1.19,z+side*2.35,7.15,.12,1.1,c.cream);
        for(const dx of [-3,0,3]){
          s.cylinder(x+dx,.48,z-side*.55,.16,.73,c.dark);
          s.cylinder(x+dx,.9,z-side*.55,.71,.12,c.oak);
          chair(s,x+dx,z-side*.55+1.02);
          chair(s,x+dx,z-side*.55-1.02,-1);
        }
      } else {
        for (const dx of [-3.35,0,3.35]) {
          s.box(x+dx,.67,z,1.32,1.16,3.3,c.oak);
          s.box(x+dx,1.28,z,1.5,.12,3.5,c.cream);
          for(const row of [-1,0,1]) s.box(x+dx,1.5,z+row*.88,.87,.35,.62,row===0?c.rust:c.leaf);
        }
        s.box(x,.59,z+side*2.55,5.4,.99,.69,c.dark);
      }
    }
    // A few pergola frames indicate the shade structure while keeping the shops visible.
    for(const x of [-18,-11,-4,3,10,17]){
      for(const z of [-2.7,2.7]) wall(s,x,z,.17,.17,3.15,c.dark);
      s.box(x,3.3,0,.24,.21,5.7,c.wood);
      s.box(x,3.17,0,.16,.065,4.90,c.warmLight);
    }
    for(const z of [-2.65,2.65]) s.box(0,3.48,z,39,.2,.29,c.wood);
    for(const x of [-18.8,7.2,19.5])plant(s,x,1.92,.9);
    s.label(-14,2.8,-7.2,"Supérette");
    s.label(0,2.8,7,"Boutiques");
    s.label(13.8,2.8,-7.4,"Café");
    s.label(0,4,.2,"Galerie ombragée");
    s.label(22,2.0,8.0,"Promenade");
  }
  window.bureaux = offices;
  window.logements = housing;
  window.commerces = shops;
})();
