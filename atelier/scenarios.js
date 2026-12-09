"use strict";
// Valeurs de départ fictives pour un exercice de conception.
const version = "tour-dubai.scenario/1";
const fields = {
  energy: [
    ["setpoint","Consigne intérieure (°C)",24,18,30,0.5],
    ["cop","Coefficient de performance",4,1,9,0.1],
    ["lighting","Puissance d’éclairage (kW)",12,0,100,0.1],
    ["pv","Surface photovoltaïque (m²)",100,0,3000,1]
  ],
  finance: [
    ["rate","Actualisation annuelle (%)",6,0,20,0.1],
    ["vacancy","Vacance locative (%)",8,0,100,0.1],
    ["opex","Frais sur loyers encaissés (%)",15,0,100,0.1],
    ["terminal","Revente finale (% du prix net initial)",90,0,300,1],
    ["cost","Coût total imputé (millions AED)",280,0,2000,0.1],
    ["common","Charges communes nettes (millions AED/an)",1,0,50,0.1],
    ["equity","Apport initial (millions AED)",100,0,2000,0.1],
    ["credit","Ligne de crédit (millions AED)",110,0,2000,0.1],
    ["interest","Intérêt annuel de la ligne (%)",5,0,30,0.1]
  ]
};
const types = [
  ["Studio",60,30,760000,58000],
  ["T2",120,60,1200000,87000],
  ["T3",90,45,1660000,119000],
  ["T4",30,15,2700000,180000]
];
function defaults() {
  const assumptions = Object.fromEntries(Object.values(fields).flat().map(([key,,value])=>[key,value]));
  const lots = types.map(([type,,sold,price,rent])=>({type,sold,price,rent}));
  return {version, assumptions, lots};
}
function checkNumber(value,min,max,key,integer=false) {
  if (!Number.isFinite(value) || value<min || value>max || (integer && !Number.isInteger(value))) {
    throw new Error("Valeur à corriger pour « "+key+" » (de "+min+" à "+max+").");
  }
}
function validate(s) {
  if (s?.version!==version) throw new Error("Version de scénario inconnue.");
  for (const [k,label,,min,max] of Object.values(fields).flat()) checkNumber(s.assumptions?.[k],min,max,label);
  if (!Array.isArray(s.lots)||s.lots.length!==types.length) throw new Error("Les quatre types de logement sont requis.");
  let sold=0;
  types.forEach(([type,stock],i)=>{
    const row=s.lots[i];
    if(row?.type!==type) throw new Error("Type de logement attendu : "+type);
    checkNumber(row.sold,0,stock,type+" vendus",true);
    checkNumber(row.price,1,100000000,type+" prix");
    checkNumber(row.rent,0,10000000,type+" loyer");
    sold+=row.sold;
  });
  if(sold===0||sold===300) throw new Error("Le programme impose au moins un lot vendu et un lot conservé.");
}
function energyDay(a, presence) {
  return Array.from({length:24},(_,hour)=>{
    const occupied=hour>=8&&hour<18;
    const lightOn=presence?occupied:(hour>=7&&hour<20);
    const light=lightOn?a.lighting:0;
    const it=occupied?15:0;
    const outdoor=32+6*Math.cos((hour-15)*Math.PI/12);
    const transmission=0.4*100*Math.max(0,outdoor-a.setpoint)/1000;
    const cooling=(transmission+it+light)/a.cop;
    // Moyennes horaires sur un pas d'une heure : kW × 1 h = kWh.
    const demand=it+light+cooling;
    const irradiance=hour>6&&hour<18?0.8*Math.sin((hour-6)*Math.PI/12):0;
    const pv=irradiance*a.pv*0.2*0.85;
    const used=Math.min(demand,pv);
    return {hour,outdoor,transmission,light,it,cooling,demand,pv,used,grid:demand-used,surplus:pv-used};
  });
}
function portfolio(s) {
  const a=s.assumptions;
  let sold=0,sales=0,grossRent=0,terminal=0;
  for (const [i,row] of s.lots.entries()) {
    const kept=types[i][1]-row.sold;
    sold+=row.sold;
    sales+=row.sold*row.price;
    grossRent+=kept*row.rent;
    terminal+=kept*row.price*a.terminal/100;
  }
  const annualRent=grossRent*(1-a.vacancy/100)*(1-a.opex/100);
  const rows=[];
  let cash=a.equity*1e6,debt=0,npv=0,firstDeficit=null,maxDebt=0;
  for(let year=0;year<=21;year++) {
    const capex=year<=1?a.cost*500000:0;
    const salesReceipt=year===1?sales:0;
    const rent=year>=2?annualRent:0;
    const charges=year>=2?a.common*1e6:0;
    const resale=year===21?terminal:0;
    const flow=salesReceipt+rent+resale-capex-charges;
    npv+=flow/(1+a.rate/100)**year;
    const interest=debt*a.interest/100;
    cash+=flow-interest;
    const draw=Math.min(Math.max(0,-cash),Math.max(0,a.credit*1e6-debt));
    cash+=draw;
    debt+=draw;
    const repay=Math.min(Math.max(0,cash),debt);
    debt-=repay;
    cash-=repay;
    maxDebt=Math.max(maxDebt,debt);
    if(cash < -0.01 && firstDeficit===null) firstDeficit={year,amount:-cash};
    rows.push({year,capex,sales:salesReceipt,rent,charges,resale,flow,interest,draw,repay,cash,debt});
  }
  return {sold,kept:300-sold,npv,rows,firstDeficit,maxDebt,feasible:!firstDeficit && debt<0.01};
}
if(typeof module!=="undefined"&&module.exports) module.exports={defaults,validate,energyDay,portfolio};

if(typeof document!=="undefined") {
  const byId=id=>document.getElementById(id);
  const fmt=(n,d=0)=>n.toLocaleString("fr-FR",{maximumFractionDigits:d});
  const refs={};
  function number(id,value,min,max,step,label) {
    const node=document.createElement("input");
    Object.assign(node,{id,type:"number",min,max,step,value,required:true});
    node.setAttribute("aria-label",label);refs[id]=node;
    return node;
  }
  for(const [section,specs] of Object.entries(fields)){
    for(const [key,text,val,min,max,step] of specs){
      const label=document.createElement("label");
      label.append(text,number(key,val,min,max,step,text));byId(section).append(label);
    }
  }
  for(const [type,stock,sold,price,rent] of types){
    const row=byId("lots").insertRow();
    row.insertCell().textContent=type;row.insertCell().textContent=stock;
    for(const [key,value,min,max] of [["sold",sold,0,stock],["price",price,1,1e8],["rent",rent,0,1e7]]) {
      row.insertCell().append(number(type+key,value,min,max,1,type+" "+({sold:"vendus",price:"prix",rent:"loyer"}[key])));
    }
  }
  function read() {
    const s=defaults();
    for(const k of Object.keys(s.assumptions)) s.assumptions[k]=refs[k].valueAsNumber;
    for(const row of s.lots) for(const k of ["sold","price","rent"]) row[k]=refs[row.type+k].valueAsNumber;
    validate(s);return s;
  }
  function write(s) {
    validate(s);
    for(const [key] of Object.values(fields).flat()) refs[key].value=s.assumptions[key];
    for(const row of s.lots) for(const k of ["sold","price","rent"])refs[row.type+k].value=row[k];
    render();
  }
  function table(id,caption,headers,data){
    const t=document.createElement("table");
    t.createCaption().textContent=caption;
    const h=t.createTHead().insertRow();
    for(const text of headers){const th=document.createElement("th");th.textContent=text;h.append(th);}
    const body=t.createTBody();
    for(const cols of data){const tr=body.insertRow();for(const val of cols)tr.insertCell().textContent=val;}
    byId(id).replaceChildren(t);
  }
  function cards(id,values){
    byId(id).replaceChildren(...values.map(([value,label])=>{
      const div=document.createElement("div"),v=document.createElement("strong"),l=document.createElement("small");
      v.textContent=value;l.textContent=label;div.append(v,l);return div;
    }));
  }
  function render(){
    byId("message").textContent="";
    try {
      const s=read(), fixed=energyDay(s.assumptions,false), auto=energyDay(s.assumptions,true);
      const sum=(arr,key)=>arr.reduce((v,r)=>v+r[key],0);
      cards("energyResult",[[fmt(sum(fixed,"grid"),1)+" kWh","Import réseau · horaire fixe"],[fmt(sum(auto,"grid"),1)+" kWh","Import réseau · présence"],[fmt(sum(auto,"pv"),1)+" kWh","Production solaire de la journée"]]);
      table("hourly","Commande par présence • énergie par pas d’une heure (kWh)",["Heure","Demande","PV","PV utilisé","Import","Surplus"],auto.map(r=>[r.hour+" h",...["demand","pv","used","grid","surplus"].map(k=>fmt(r[k],2))]));
      const result=portfolio(s);
      const feasibility=r=>r.feasible?"Finançable":r.firstDeficit?"Déficit en année "+r.firstDeficit.year+" de "+fmt(r.firstDeficit.amount)+" AED":"Dette finale non remboursée";
      cards("financeResult",[[result.sold+" / "+result.kept,"Lots vendus / conservés"],[fmt(result.npv/1e6,2)+" M AED","Valeur actuelle nette du périmètre résidentiel"],[feasibility(result),"Test de financement sur flux annuels"]]);
      const candidates=[["Saisie",result],...[.25,.5,.75].map(p=>[Math.round(p*100)+" % visés par type",portfolio({...s,lots:s.lots.map((r,i)=>({...r,sold:Math.round(types[i][1]*p)}))})])];
      candidates.sort((a,b)=>Number(b[1].feasible)-Number(a[1].feasible)||b[1].npv-a[1].npv);
      table("policies","Classement des quatre répartitions testées, priorité à la faisabilité puis à la VAN",["Stratégie","Lots vendus","VAN (M AED)","Financement"],candidates.map(([label,r])=>[label,r.sold,fmt(r.npv/1e6,2),feasibility(r)]));
      table("cash","Trésorerie en millions AED • année 0 = démarrage",["Année","Flux avant dette","Intérêts","Encours","Trésorerie"],result.rows.map(r=>[r.year,...["flow","interest","debt","cash"].map(k=>fmt(r[k]/1e6,2))]));
      for(const id of ["save","csvEnergy","csvFinance"])byId(id).disabled=false;
    }catch(error){
      for(const id of ["energyResult","hourly","financeResult","policies","cash"])byId(id).replaceChildren();
      for(const id of ["save","csvEnergy","csvFinance"])byId(id).disabled=true;
      byId("message").textContent=error.message;
    }
  }
  function download(name,text,mime){
    const url=URL.createObjectURL(new Blob([text],{type:mime})),link=document.createElement("a");
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function csv(rows){
    const keys=Object.keys(rows[0]);
    return "\uFEFF"+[keys.join(";"),...rows.map(row=>keys.map(k=>typeof row[k]==="number"?String(Math.round(row[k]*1e6)/1e6).replace(".",","):row[k]).join(";"))].join("\r\n")+"\r\n";
  }
  // Only the most recent user action may replace the displayed assumptions.
  let revision = 0;
  for (const input of Object.values(refs)) {
    input.addEventListener("input", () => { revision++; render(); });
  }
  byId("save").onclick=()=>download("tour-dubai-scenario.json",JSON.stringify(read(),null,2),"application/json");
  byId("csvEnergy").onclick=()=>{const a=read().assumptions;const rows=[false,true].flatMap(p=>energyDay(a,p).map(r=>({commande:p?"presence":"horaire",heure:r.hour,temperature_C:r.outdoor,transmission_kWh:r.transmission,eclairage_kWh:r.light,informatique_kWh:r.it,electricite_froid_kWh:r.cooling,demande_kWh:r.demand,pv_kWh:r.pv,autoconsommation_kWh:r.used,import_kWh:r.grid,surplus_kWh:r.surplus})));download("energie-kWh.csv",csv(rows),"text/csv;charset=utf-8");};
  byId("csvFinance").onclick=()=>{const rows=portfolio(read()).rows.map(r=>({annee:r.year,cout_AED:r.capex,ventes_AED:r.sales,loyer_net_AED:r.rent,charges_AED:r.charges,revente_AED:r.resale,flux_economique_AED:r.flow,interets_AED:r.interest,tirage_AED:r.draw,remboursement_AED:r.repay,tresorerie_AED:r.cash,dette_AED:r.debt}));download("finances-AED.csv",csv(rows),"text/csv;charset=utf-8");};
  byId("reset").onclick = () => { revision++; write(defaults()); };
  byId("load").onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    const requestedRevision = ++revision;
    e.target.value = "";
    try{
      if(f.size>150000)throw new Error("Fichier trop volumineux.");
      const text = await f.text();
      if (revision !== requestedRevision) return;
      write(JSON.parse(text));
      byId("message").textContent="Scénario chargé.";
    } catch (error) {
      if (revision === requestedRevision) byId("message").textContent="Import refusé. "+error.message;
    }
  };
  render();
}
