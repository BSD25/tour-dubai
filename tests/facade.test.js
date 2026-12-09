import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('../atelier/exterieur.js', import.meta.url), 'utf8'), {window});
const boxes = [];
window.exterieur({
  box(x, y, z, w, h, d, color) { boxes.push({x,y,z,w,h,d,color,top:y+h/2,bottom:y-h/2}); },
  cylinder() {}, label() {}
});
const near = (a,b) => Math.abs(a-b) < 1e-6;

test('Le niveau 19 reçoit une dalle unique et le vitrage s’arrête en sous-face', () => {
  const decks = boxes.filter(b => near(b.top,71.85) && near(b.w,50) && near(b.d,40));
  assert.equal(decks.length,1);
  const glazing = boxes.find(b => b.w===48 && b.d===38);
  assert.ok(near(glazing.top,decks[0].bottom));
});

test('Les terrasses de retrait couvrent toute la largeur du niveau inférieur', () => {
  for (const [level,x,z,width,depth] of [[10,-7,-13,38,32],[17,-9,-14,34,30]]) {
    const base=76.5+level*3.25;
    const decks=boxes.filter(b=>near(b.top,base+.33) && near(b.h,.43));
    assert.equal(decks.length,1);
    assert.deepEqual([decks[0].x,decks[0].z,decks[0].w,decks[0].d],[x,z,width,depth]);
  }
});

test('Les quatre côtés des balcons sont raccordés à leur dalle sur les 21 niveaux', () => {
  for (let floor=0; floor<21; floor++) {
    const base=76.5+floor*3.25;
    const deck=boxes.find(b=>near(b.top,base+.33) && near(b.h,.43));
    const rails = boxes.filter(b=>b.color==='#b9d1c9' && near(b.bottom,deck.top));
    const horizontal=rails.filter(b=>b.w>b.d), lateral=rails.filter(b=>b.w<b.d);
    assert.equal(horizontal.length,2);
    assert.equal(lateral.length,2);
    assert.ok(horizontal.some(b=>b.z<deck.z) && horizontal.some(b=>b.z>deck.z));
    assert.ok(lateral.some(b=>b.x<deck.x) && lateral.some(b=>b.x>deck.x));
  }
});

test('La façade ouest laisse les baies et les garde-corps visibles sur les trois retraits', () => {
  for (const [x, width, base, levels] of [[-7,38,76.5,10],[-9,34,109,7],[-11,30,131.75,4]]) {
    const westEdge=x-width/2;
    const westPiers=boxes.filter(b=>b.color==='#f6f2e7' && b.h>levels*3 && near(b.bottom,base) && Math.abs(b.x-westEdge)<2);
    assert.equal(westPiers.length,3);
    for(const pier of westPiers) {
      assert.ok(pier.x-pier.w/2>westEdge+.5);
      assert.ok(pier.d<1);
    }
  }
});
