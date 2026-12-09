"use strict";
// node --test tests.cjs
const test=require("node:test");
const assert=require("node:assert/strict");
const {defaults,validate,energyDay,portfolio}=require("./scenarios.js");
const nearly=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} vs ${b}`);
test("Scénario initial et aller-retour JSON",()=>{
  const s=defaults();
  validate(s);
  const decoded=JSON.parse(JSON.stringify(s));validate(decoded);
  assert.deepEqual(portfolio(s),portfolio(decoded));
  assert.deepEqual(s.lots.map(r=>r.sold),[30,60,45,15]);
  delete decoded.assumptions.rate;assert.throws(()=>validate(decoded),/Actualisation/);
});
test("Versions, stocks et montants contrôlés",()=>{
  const s=defaults();
  assert.throws(()=>validate({...s,version:"future"}),/Version/);
  s.lots[0].sold=61;assert.throws(()=>validate(s),/Studio vendus/);
  s.lots[0].sold=.5;assert.throws(()=>validate(s),/Studio vendus/);
  s.lots.forEach(r=>r.sold=0);assert.throws(()=>validate(s),/au moins un/);
});
test("Bilans électriques horaires, COP et photovoltaïque à midi",()=>{
  const a=defaults().assumptions;
  for(const presence of [true,false]){
    const rows=energyDay(a,presence);
    assert.equal(rows.length,24);
    nearly(rows[12].pv,13.6);
    for(const r of rows){
      nearly(r.used+r.grid,r.demand);
      nearly(r.used+r.surplus,r.pv);
      nearly(r.cooling*a.cop,r.transmission+r.light+r.it);
    }
    assert.equal(rows[7].light,presence?0:12);
    assert.equal(rows[8].light,12);
  }
});
test("Vente unique et conservation sur 20 ans",()=>{
  const s=defaults();const r=portfolio(s);
  assert.equal(r.sold,150);assert.equal(r.kept,150);assert.equal(r.rows.length,22);
  assert.equal(r.rows.filter(row=>row.sales>0).length,1);
  assert.equal(r.rows.filter(row=>row.rent>0).length,20);
  assert.equal(r.rows.filter(row=>row.resale>0).length,1);
  const rent=s.lots.reduce((v,row)=>v+row.sold*row.rent,0)*.92*.85;
  nearly(r.rows[21].rent,rent);
  s.assumptions.rate=0;nearly(portfolio(s).npv,r.rows.reduce((v,row)=>v+row.flow,0));
});
test("Trésorerie et financement séparés de la VAN économique",()=>{
  const s=defaults();const base=portfolio(s);
  s.assumptions.credit=0;s.assumptions.equity=0;
  const constrained=portfolio(s);
  assert.equal(constrained.feasible,false);assert.equal(constrained.firstDeficit.year,0);
  assert.equal(constrained.firstDeficit.amount,140e6);nearly(constrained.npv,base.npv);
  assert.equal(base.feasible,true);
});
