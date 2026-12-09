import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { Script } from 'node:vm';

const root = new URL('../', import.meta.url);

test('Les ressources locales de chaque page publiée sont présentes', () => {
  const pages = ['index.html', 'variante.html', 'atelier/index.html', 'atelier/maquette.html', 'atelier/scenarios.html'];
  for (const page of pages) {
    const url = new URL(page, root);
    const html = readFileSync(url, 'utf8');
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const asset = new URL(match[1], url);
      if (asset.protocol !== 'file:') continue;
      const fragment = asset.hash.slice(1);
      asset.hash = '';
      assert.ok(statSync(asset).isFile(), page + ' → ' + match[1]);
      if (fragment) {
        assert.ok(readFileSync(asset, 'utf8').includes('id="' + fragment + '"'), page + ' → #' + fragment);
      }
      if (asset.pathname.includes('/atelier/') && asset.pathname.endsWith('.js')) {
        new Script(readFileSync(asset, 'utf8'), { filename: asset.pathname });
      }
    }
  }
});
