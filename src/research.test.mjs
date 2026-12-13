import {test} from 'node:test';
import assert from 'node:assert/strict';
import {outliers} from './research.mjs';
import {direct} from './director.mjs';

test('ranks relative to four comparable peers and suppresses sparse baselines', () => {
  const rows = [100,100,120,150,900].map((views,i)=>({
    views,channel:'A',format:'short',publishedAt:'2026-11-29',url:`https://example.test/${i}`,
  }));
  rows.push({...rows[0],url:'another-format',format:'documentary',views:8000});
  rows.push({...rows[0],url:'different-age',publishedAt:'2026-01-01',views:9000});
  const result=outliers(rows,new Date('2026-12-04'));
  assert.equal(result[0].views,900);
  assert.equal(result[0].medianViews,110);
  assert.equal(result[0].peers,4);
  assert.equal(result.find(row=>row.url==='different-age').multiple,null);
  assert.equal(result.find(row=>row.url==='another-format').multiple,null);
});
test('scene director routes suitable subject matter and rejects blank scripts', () => {
  const project=direct({topic:'Orbit',script:'A satellite transmits a signal. This animated map follows a route along a river through the city before the signal vanishes.',format:'short'});
  assert.deepEqual(project.scenes.map(scene=>scene.kind),['orbit','map']);
  assert.throws(()=>direct({topic:'Orbit',script:' ',format:'short'}));
});

