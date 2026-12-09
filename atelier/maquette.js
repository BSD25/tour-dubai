"use strict";
const canvas = document.querySelector("#maquette");
const viewer = window.createTourViewer(canvas);
const sceneSelect = document.querySelector("#view");
const typeSelect = document.querySelector("#type");
const scenes = {
  tour: ["Tour et promenade", "40 niveaux avec des retraits successifs vers le front de mer. Les commerces s’ouvrent sur le socle, les bureaux occupent les niveaux intermédiaires et les logements les étages supérieurs.", window.exterieur, [0,65,0], 91, .36],
  bureaux: ["Plateau de bureaux tech", "Une vue ouverte sur les espaces de travail, les salles de réunion et les circulations d’un étage type.", window.bureaux, [0,1.3,0], 30, .90],
  commerces: ["Galerie et commerces", "Les boutiques desservent une galerie semi-ouverte entre les halls et la promenade publique.", window.commerces, [1,1.5,0], 30, .90],
  logements: ["Étage résidentiel", "Plans-types meublés. Sélectionnez une typologie pour comparer la distribution des pièces et la place du balcon.", s => window.logements(s,typeSelect.value), [0,1,.5], 13, 1.0],
  socle: ["Sports sur le socle", "Terrain de foot à cinq, padel et bassin de détente occupent la terrasse la plus large.", s => window.terrasses(s,"socle"), [0,1.4,0], 39, .87],
  sport: ["Terrasse sportive", "Le bassin de nage prolonge la salle de sport au niveau 19.", s => window.terrasses(s,"sport"), [0,1.4,0], 25, .87],
  sommet: ["Belvédère panoramique", "Une piscine compacte et une pergola équipent le rooftop partagé au-dessus du niveau 40.", s => window.terrasses(s,"sommet"), [0,1.4,0], 21, .85]
};
function displayScene(){
  const key=sceneSelect.value;
  const [title,description,builder,target,defaultRadius,pitch]=scenes[key];
  const apartment=key==="logements";
  document.querySelector("#types").hidden=!apartment;
  document.querySelector("#titreVue").textContent=apartment?title+" · "+typeSelect.value:title;
  document.querySelector("#descriptionVue").textContent=description;
  const radius=apartment?{Studio:7,T2:9,T3:10.5,T4:13}[typeSelect.value]:defaultRadius;
  viewer.show(builder,{target,radius,yaw:.55,pitch});
}
document.querySelector(".light-picker").addEventListener("change", event => {
  if (event.target.name === "lumiere") viewer.setLight(event.target.value);
});
sceneSelect.addEventListener("change",displayScene);
typeSelect.addEventListener("change",displayScene);
document.querySelector("#exportGlb").addEventListener("click",()=>{
  const key=sceneSelect.value;
  const name=key==="logements"?"logement-"+typeSelect.value:key;
  window.exportTourGLB(scenes[key][2],name+".glb");
});
const actions={left:()=>viewer.rotate(-Math.PI/8),right:()=>viewer.rotate(Math.PI/8),in:()=>viewer.zoom(1.25),out:()=>viewer.zoom(.8),reset:()=>viewer.reset()};
for(const [id,action] of Object.entries(actions))document.getElementById(id).addEventListener("click",action);
canvas.addEventListener("keydown",event=>{
  const action={ArrowLeft:actions.left,ArrowRight:actions.right,"+":actions.in,"=":actions.in,"-":actions.out,"0":actions.reset}[event.key];
  if(action){event.preventDefault();action();}
});
displayScene();
