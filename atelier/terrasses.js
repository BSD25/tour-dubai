/* Maquettes de principe des terrasses. Une unité géométrique représente un mètre. */
(() => {
  "use strict";

  const c = {
    stone: "#e6dac4", concrete: "#f7f1e4", edge: "#c5b59c", slate: "#687776",
    wood: "#b7835d", darkWood: "#825c42", steel: "#496464", white: "#fff8e9",
    blue: "#409aa4", water: "#55b9ba", glint: "#96d4ca", poolTile: "#297e87",
    hedge: "#597a5c", leaf: "#73936d", turf1: "#668961", turf2: "#739569",
    warmLight: "#ffe6ad", poolLight: "#a7f3ff",
    chalk: "#f1f0d7", court: "#519497", cushion: "#f1bb88", panel: "#344e65",
  };

  // Segment horizontal défini par ses extrémités, pour les lignes de jeu et les garde-corps.
  function line(s, x1, z1, x2, z2, y, width, height, color) {
    const dx = x2 - x1, dz = z2 - z1;
    s.box((x1 + x2) / 2, y, (z1 + z2) / 2, Math.hypot(dx, dz), height,
      width, color, -Math.atan2(dz, dx));
  }

  function outline(s, x, z, width, depth, y, thickness, color) {
    const l = x - width / 2, r = x + width / 2, b = z - depth / 2, f = z + depth / 2;
    line(s, l, b, r, b, y, thickness, .04, color);
    line(s, l, f, r, f, y, thickness, .04, color);
    line(s, l, b, l, f, y, thickness, .04, color);
    line(s, r, b, r, f, y, thickness, .04, color);
  }

  function rooftop(s, width, depth) {
    s.box(0, -.62, 0, width - .45, .68, depth - .45, c.edge);
    s.box(0, -.23, 0, width, .46, depth, c.stone);
    // Un acrotère bas rend visible le périmètre de la toiture, y compris côté caméra.
    const x = width / 2 - .2, z = depth / 2 - .2;
    for (const sign of [-1, 1]) {
      s.box(0, .35, sign * z, width, .7, .35, c.concrete);
      s.box(sign * x, .35, 0, .35, .7, depth - .4, c.concrete);
      s.box(0, 1.12, sign * z, width - .2, .07, .08, c.steel);
      s.box(sign * x, 1.12, 0, .08, .07, depth - .2, c.steel);
      for (let k = -x + .4; k <= x; k += 4) {
        s.box(k, .9, sign * z, .065, .4, .065, c.steel);
      }
      for (let k = -z + .4; k <= z; k += 4) {
        s.box(sign * x, .9, k, .065, .4, .065, c.steel);
      }
    }
  }

  function planter(s, x, z, width, depth) {
    s.box(x, .3, z, width, .6, depth, c.edge);
    s.box(x, .79, z, width - .28, .5, depth - .22, c.hedge);
    s.box(x, .42, z + depth / 2 + .014, width * .73, .055, .038, c.warmLight);
    const n = Math.max(1, Math.floor(width / 1.6));
    for (let i = 0; i < n; i++) {
      s.cylinder(x + ((i + .5) / n - .5) * width, 1.14, z, Math.min(.54, depth * .41),
        .42 + .12 * (i % 2), c.leaf);
    }
  }

  function bench(s, x, z, width = 2.4) {
    s.box(x, .51, z, width, .17, .66, c.wood);
    s.box(x, .84, z - .27, width, .54, .12, c.wood);
    for (const side of [-1, 1]) s.box(x + side * width * .36, .21, z, .16, .42, .48, c.steel);
  }

  function lounger(s, x, z) {
    s.box(x, .27, z, .77, .31, 1.95, c.wood);
    s.box(x, .46, z, .72, .12, 1.86, c.white);
    s.box(x, .57, z - .61, .68, .15, .41, c.cushion);
  }

  function parasol(s, x, z) {
    s.cylinder(x, 1.22, z, .065, 2.44, c.darkWood);
    s.cylinder(x, 2.5, z, 1.45, .14, c.white);
    s.cylinder(x, 2.6, z, .83, .09, c.stone);
  }

  function pool(s, x, z, width, depth, lanes = false) {
    // Le rectangle bleu intérieur a exactement les dimensions de plan d’eau annoncées.
    s.box(x, .13, z, width + .85, .26, depth + .85, c.white);
    s.box(x, .277, z, width + .18, .07, depth + .18, c.poolTile);
    s.box(x, .324, z, width, .045, depth, c.water);
    // Pièces lumineuses affleurantes le long des deux margelles.
    for (const side of [-1, 1]) {
      for (const fraction of [-.32, 0, .32]) {
        s.box(x + width * fraction, .320, z + side * (depth / 2 + .044),
          Math.min(width * .15, 1.40), .027, .070, c.poolLight);
      }
    }
    if (lanes) {
      s.box(x, .359, z, width - .36, .03, .065, c.white);
      for (const offset of [-depth / 4, depth / 4]) {
        s.box(x, .356, z + offset, width - 2, .02, .10, c.blue);
        for (const side of [-1, 1]) s.box(x + side * (width / 2 - 1), .36,
          z + offset, .11, .025, .48, c.blue);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        s.box(x - width * .24 + i * width * .14, .358, z + (i % 2 ? .4 : -.6),
          width * .12, .018, .075, c.glint);
      }
      for (let i = 0; i < 3; i++) {
        s.box(x - width / 2 + i * .29 + .23, .36, z + depth * .24, .12, .024,
          depth * .36, c.glint);
      }
    }
    for (const pos of [-.22, .22]) {
      const lx = x + width * .32 + pos, lz = z + depth / 2;
      s.cylinder(lx, .66, lz + .20, .04, .72, c.steel);
      s.cylinder(lx, .66, lz - .10, .04, .72, c.steel);
      s.box(lx, 1.01, lz + .05, .08, .08, .37, c.steel);
    }
  }

  function goal(s, x, z, sign) {
    for (const side of [-1, 1]) {
      s.box(x, 1.17, z + side * 1.5, .10, 2.0, .10, c.white);
      s.box(x + sign * .46, .22, z + side * 1.5, .96, .08, .09, c.white);
    }
    s.box(x, 2.18, z, .10, .1, 3.10, c.white);
    s.box(x + sign * .88, .22, z, .09, .09, 3.10, c.white);
  }

  function football(s, x, z) {
    const width = 30, depth = 18, l = x - 15, r = x + 15;
    s.box(x, .08, z, 32.6, .16, 20.1, c.turf1);
    for (let i = 0; i < 8; i++) {
      s.box(l + (i + .5) * width / 8, .173, z, width / 8, .025, depth,
        i % 2 ? c.turf2 : c.turf1);
    }
    const paint = (x1,z1,x2,z2) => line(s,x1,z1,x2,z2,.204,.085,.025,c.chalk);
    outline(s,x,z,width,depth,.201,.085,c.chalk);
    paint(x,z - 9,x,z + 9);
    for (let i = 0; i < 22; i++) {
      const a = i * Math.PI / 11, b = (i + 1) * Math.PI / 11;
      paint(x + 2.8 * Math.cos(a),z + 2.8 * Math.sin(a),
        x + 2.8 * Math.cos(b),z + 2.8 * Math.sin(b));
    }
    for (const side of [-1, 1]) {
      const end = side < 0 ? l : r, box = end - side * 3.7;
      paint(end,z - 3.7,box,z - 3.7); paint(box,z - 3.7,box,z + 3.7);
      paint(box,z + 3.7,end,z + 3.7); goal(s,end,z,side);
    }
  }

  function padel(s, x, z) {
    const l = x - 10, r = x + 10, b = z - 5, f = z + 5;
    s.box(x,.085,z,20.45,.17,10.45,c.slate); s.box(x,.183,z,20,.035,10,c.court);
    outline(s,x,z,20,10,.218,.065,c.chalk);
    for (const dx of [-6.95, 6.95]) line(s,x+dx,b,x+dx,f,.223,.07,.02,c.chalk);
    line(s,x-6.95,z,x+6.95,z,.223,.07,.02,c.chalk);
    line(s,x,b,x,f,1.15,.06,.065,c.chalk);
    for (const end of [b, f]) {
      for (let xx = l; xx <= r; xx += 4) s.box(xx,1.6,end,.08,3.2,.08,c.steel);
      line(s,l,end,r,end,3.16,.065,.09,c.steel);
    }
    for (const end of [l,r]) {
      for (let zz = b+2; zz < f; zz += 2) s.box(end,1.60,zz,.07,3.2,.07,c.steel);
      line(s,end,b,end,f,3.16,.065,.09,c.steel);
    }
    for (let zz=b+.25; zz<f; zz+=.48) s.box(x,.7,zz,.035,.87,.035,c.steel);
  }

  function baseDeck(s) {
    rooftop(s,62,42);
    football(s,-12,-8); padel(s,17,-12);
    // Mâts en retrait des lignes de touche et de l’enceinte de padel.
    for (const [x, z, direction] of [[-25, -19, 1], [1, 2.5, -1], [9, -18.3, 1], [25, -5.8, -1]]) {
      s.box(x, 2.55, z, .16, 5.1, .16, c.steel);
      s.box(x, 5.10, z + direction * .30, .68, .18, .78, c.steel);
      s.box(x, 5.00, z + direction * .38, .54, .06, .52, c.warmLight);
    }
    pool(s,-19,10,12,6);
    for (let i=0;i<5;i++) lounger(s,-26+i*2.7,16.9);
    parasol(s,-24.5,15.3); parasol(s,-16.5,15.3);
    planter(s,-14,3.5,27,1); planter(s,14,-4,17,1);
    s.box(12,.08,10,27,.16,12,c.wood);
    for (const xx of [1,11,21]) {
      bench(s,xx,6,3); bench(s,xx,13,3); parasol(s,xx+1.8,10);
    }
    planter(s,12,17.1,22,1.1);
    s.label(-13,2.1,-8,"Foot à cinq"); s.label(17,3.7,-12,"Padel");
    s.label(-19,1.6,10,"Bassin de détente · 12 × 6 m");
  }

  function treadmill(s,x,z) {
    s.box(x,.35,z,1.02,.35,2.05,c.slate);
    s.box(x,.56,z,.76,.10,1.55,c.steel);
    for (const d of [-.4,.4]) s.box(x+d,1,z-.65,.075,1.25,.075,c.steel);
    s.box(x,1.62,z-.66,.85,.27,.25,c.slate);
  }

  function gym(s,x,z) {
    const w=23,d=9;
    s.box(x,.12,z,w,.24,d,c.wood);
    s.box(x,1.75,z-d/2,w,3.5,.20,c.concrete);
    s.box(x-w/2,1.75,z,.20,3.5,d,c.concrete);
    // Façade face au bassin représentée ouverte pour lire les appareils.
    for(const dx of [-w/2,-w/6,w/6,w/2]) s.box(x+dx,1.77,z+d/2,.22,3.54,.22,c.steel);
    s.box(x,3.48,z+d/2,w,.26,.24,c.steel);
    for (const dx of [-w / 3, 0, w / 3]) {
      s.box(x + dx, 3.34, z + d / 2, w / 3 - .35, .065, .18, c.warmLight);
    }
    for(const dx of [-9,-7.2,-5.4,-3.6]) treadmill(s,x+dx,z+.8);
    for(const dx of [0,2,4]) {
      s.box(x+dx,.51,z+1,.62,.45,1.65,c.slate);
      s.box(x+dx,.98,z+.48,1.55,.09,.09,c.steel);
      for (const side of [-1,1]) s.box(x+dx+side*.62,.98,z+.48,.19,.36,.36,c.slate);
    }
    for (let i=0;i<3;i++) s.box(x+7+i*1.35,.27,z+1,.79,.06,2.2,c.court);
    bench(s,x+7,z-2.5,4);
  }

  function sportsDeck(s) {
    rooftop(s,40,25); gym(s,-3,-6);
    pool(s,-2,4.2,25,4,true);
    for(let i=0;i<7;i++) lounger(s,-14+i*3.35,9);
    parasol(s,-12.4,8.3); parasol(s,-2.4,8.3);
    planter(s,14.4,-5.2,6,1.35); bench(s,14.4,-3);
    planter(s,14.4,6.6,5.2,1.2); bench(s,14.4,4);
    s.label(-4,4.1,-8,"Salle de sport"); s.label(-2,1.5,4.2,"Bassin de nage · 25 × 4 m");
  }

  function pergola(s,x,z) {
    for (const dx of [-4.7,4.7]) for (const dz of [-2.4,2.4]) {
      s.box(x+dx,1.65,z+dz,.22,3.3,.22,c.darkWood);
    }
    for (const dz of [-2.4,2.4]) s.box(x,3.22,z+dz,10.2,.25,.23,c.wood);
    for (const dz of [-2.4, 2.4]) s.box(x, 3.07, z + dz, 9.2, .065, .15, c.warmLight);
    for(let i=0;i<8;i++) s.box(x-4.9+i*1.4,3.41,z,.17,.22,5.9,c.wood);
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      s.box(x+(i-1.5)*2.34,3.59,z+(j-.5)*2.42,2.27,.12,2.35,c.panel);
      s.box(x+(i-1.5)*2.34,3.666,z+(j-.5)*2.42,.035,.022,2.31,c.slate);
    }
  }

  function summitDeck(s) {
    rooftop(s,32,21); pool(s,6.6,-4.8,10,4);
    s.box(-7,.075,-3.9,12,.15,9,c.wood); pergola(s,-7,-4);
    bench(s,-7,-5.6,5); bench(s,-7,-2.3,5);
    for(let i=0;i<4;i++) lounger(s,2.5+i*2.35,-.3);
    for(const x of [-10.8,-3.6,3.6,10.8]) {
      bench(s,x,5.5,3.1); planter(s,x,8,3.9,.94);
    }
    s.label(-7,4.5,-4,"Pergola photovoltaïque");
    s.label(6.6,1.45,-4.8,"Bassin panoramique · 10 × 4 m");
    s.label(0,1.8,6.9,"Belvédère");
  }

  const models = {socle:baseDeck, sport:sportsDeck, sommet:summitDeck};
  window.terrasses = function terrasses(scene, key) {
    if (!Object.hasOwn(models,key)) throw new RangeError("Terrasse inconnue : " + key);
    models[key](scene);
  };
})();
