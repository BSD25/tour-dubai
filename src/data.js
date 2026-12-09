/** Paramètres de la maquette : unités illustratives en mètres. */
export const PROGRAMS = {
  all: {id:'01 / 05',title:'Un lieu, plusieurs expériences.',description:'Une silhouette urbaine ouverte sur la mer, entre productivité, bien-être et espaces de vie.',features:['Quartier mixte','Front de mer','Paysage végétalisé']},
  office: {id:'02 / 05',title:'Le travail prend de la hauteur.',description:'Tour tertiaire de 40 niveaux. Les plateaux modulables, zones de réunion et espaces de pause sont représentés à titre conceptuel.',features:['40 niveaux','Espaces flexibles','Terrasse panoramique']},
  residential: {id:'03 / 05',title:'L’horizon pour horizon.',description:'Résidences vitrées organisées autour de terrasses, jardins suspendus et lieux de convivialité.',features:['Appartements','Balcons','Jardins suspendus']},
  retail: {id:'04 / 05',title:'Une nouvelle vie au rez-de-ville.',description:'Socle commercial traversant : boutiques, restaurants et circulations ouvertes sur la promenade littorale.',features:['Boutiques','Restaurants','Promenade']},
  roof: {id:'05 / 05',title:'Des toits faits pour vivre.',description:'Trois rooftops équipés de piscines, jardins et espaces de sport. Les contraintes structurelles et réglementaires restent à valider.',features:['3 piscines','Sport & détente','Jardins']}
};
export const BUILDINGS = {
  office:{floors:40,floorHeight:3.75,width:17,depth:16,x:-15,z:-8},
  residential:{floors:22,floorHeight:3.35,width:20,depth:17,x:18,z:0},
  retail:{floors:3,floorHeight:4.7,width:66,depth:42,x:0,z:0}
};
/** Équipements du podium placés dans la zone libre, sans collision avec les tours. */
export const AMENITIES = {
  podiumPool:{x:-11,z:13,width:13,depth:6},
  podiumSport:{x:18,z:14,width:14,depth:9},
  officePool:{x:0,z:0,width:11,depth:7},
  residentialPool:{x:0,z:0,width:13,depth:9}
};