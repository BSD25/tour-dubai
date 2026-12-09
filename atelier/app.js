"use strict";
const zones = [
  ["Niveaux 1 à 3", "Socle et promenade", "Deux halls et une galerie ombragée relient le parvis aux commerces et à la promenade publique. Sur le socle, le bassin de détente partage la terrasse avec le foot à cinq et le padel.", 90, 313, 230, 21],
  ["Niveaux 4 à 18", "Bureaux technologiques", "Quinze plateaux de 1 400 m² utiles accueillent une entreprise tech. Les salariés disposent de leur propre hall et accèdent aux terrasses partagées.", 121, 208, 172, 105],
  ["Niveau 19", "Sport et piscine", "Une salle de sport et des vestiaires donnent sur la terrasse intermédiaire. Le bassin de nage de référence mesure 25 × 4 m.", 121, 201, 172, 7],
  ["Niveaux 20 à 40", "Logements en gradins", "Les 21 niveaux totalisent 21 000 m² utiles. Le scénario de 300 lots comprend 60 studios, 120 T2, 90 T3 et 30 T4, dont certains dans les angles supérieurs.", 152, 54, 105, 147],
  ["Toit du niveau 40", "Belvédère panoramique", "Une piscine compacte et une pergola accompagnent le belvédère. Les trois terrasses sont accessibles sans supplément aux usagers autorisés.", 152, 45, 105, 9]
];
const zone = document.querySelector("#zone");
zones.forEach(([label], i) => zone.add(new Option(label, i)));
function draw() {
  const selected = Number(zone.value);
  const labels = [326, 273, 207, 135, 47];
  document.querySelector("#drawingZones").innerHTML = zones.map(([label, title, description, x, y, w, h], i) => {
    const fill = i === selected ? "#bd7049" : ["#aac0ae", "#6f9e94", "#327f75", "#80aaa4", "#35766a"][i];
    let floors = "";
    for (let dy = 7; dy < h; dy += 7) floors += '<path class="floor" d="M'+x+' '+(y+dy)+'h'+w+'" stroke="white" opacity=".62"/>';
    return '<g data-zone="'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'+floors+'<path d="M'+(x+w)+' '+labels[i]+'H346" stroke="#547c70"/><text x="354" y="'+(labels[i]+4)+'">'+label+'</text></g>';
  }).join("");
  const [,title,description] = zones[selected];
  document.querySelector("#zoneInfo").innerHTML = "<h3>"+title+"</h3><p>"+description+"</p>";
}
zone.addEventListener("change",draw);
document.querySelector("#tower").addEventListener("click", event => {
  const group = event.target.closest("[data-zone]");
  if (group) {zone.value=group.dataset.zone; draw();}
});
draw();
if (window.createTourViewer && window.exterieur) {
  const preview=window.createTourViewer(document.getElementById("preview3d"));
  preview.setLight("dore");
  preview.show(window.exterieur,{target:[0,65,0],radius:87,yaw:.55,pitch:.36});
}

const fr=(value,digits=1)=>value.toLocaleString("fr-FR",{maximumFractionDigits:digits});
const experiments=[
  {title:"Ombre du balcon",intro:"Baie de 2,40 m, soleil à 45° face à la façade.",label:"Profondeur du balcon (m)",id:"balcon",value:1,min:0,max:5,step:0.1,
   result:d=>fr(100*Math.min(1,d/2.4),0)+" % de hauteur ombrée",method:"Hauteur ombrée = profondeur × tangente de l’altitude solaire, plafonnée à la hauteur de la baie."},
  {title:"Eau des trois piscines",intro:"212 m² de plan d’eau et 265,4 m³ de volume dans le scénario de référence.",label:"Évaporation (mm/jour)",id:"eau",value:5,min:0,max:30,step:.1,
   result:mm=>fr(212*mm/1000,3)+" m³ évaporé(s) par jour",method:"Surface × perte de hauteur. Les purges, les lavages et les fuites s’ajoutent au bilan réel."},
  {title:"Vendre ou conserver",intro:"Lot fictif : vente immédiate à 1 200 000 AED nets, revente à 1 000 000 AED après 20 ans. Actualisation à 6 %.",label:"Loyer net annuel (AED)",id:"loyer",value:80000,min:0,max:500000,step:1,
   result:rent=>{const pv=rent*(1-1.06**-20)/.06+1000000*1.06**-20;const diff=pv-1200000;return fr(pv,0)+" AED actualisés · "+(diff>=0?"+":"−")+fr(Math.abs(diff),0)+" AED face à la vente";},
   method:"Loyers encaissés en fin d’année et revente finale, actualisés à la livraison. Exemple pédagogique pour un lot."}
];
for(const e of experiments){
  const card=document.createElement("article");
  card.className="experiment";
  card.innerHTML='<h3>'+e.title+'</h3><p>'+e.intro+'</p><label for="'+e.id+'">'+e.label+'</label><input id="'+e.id+'" type="number" required min="'+e.min+'" max="'+e.max+'" step="'+e.step+'" value="'+e.value+'"><output for="'+e.id+'" aria-live="polite"></output><small>'+e.method+'</small>';
  document.querySelector("#experiments").append(card);
  const input=card.querySelector("input"), output=card.querySelector("output");
  function update(){output.textContent=input.validity.valid?e.result(input.valueAsNumber):"Saisir une valeur entre "+fr(e.min)+" et "+fr(e.max)+" (pas de "+fr(e.step)+").";}
  input.addEventListener("input",update);update();
}
