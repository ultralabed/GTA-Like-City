// 量效能（NEXT.md 9a）：手機大小 844×390，8 個固定地點各朝四個方向，量一格畫的次數、三角形數和讀取秒數。只量，不改遊戲。
// 用法：python3 build.py && npm i three@0.147.0 --prefix /tmp/three && THREE_DIR=/tmp/three/node_modules/three node tools/perf.js
// 需要 playwright。「次數」是整格的 renderer.info.render.calls：主畫面＋影子＋光暈後製都算。中午 12 點、固定亂數，重跑只會差一點（人和車會走動）。
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const THREE = process.env.THREE_DIR || path.resolve('node_modules/three');
const DIRS = [['北', 0], ['西', Math.PI / 2], ['南', Math.PI], ['東', -Math.PI / 2]];   // yaw 0 看向 -z（海）

async function open(b, errs) {
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(path.join(THREE, r.request().url().split('three@0.147.0/')[1])), contentType: 'application/javascript' }));
  await p.route('http://game.test/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
    .replace('window.__room={', 'window.__e=c=>eval(c);window.__room={').replace('if(composer){finalPass.uniforms.exposure', 'if(window.__nodraw)scene.updateMatrixWorld();else if(composer){finalPass.uniforms.exposure') }));
  await p.addInitScript(() => { let s = 12345; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; });
  const t0 = Date.now();
  await p.goto('http://game.test/'); await p.waitForFunction('window.__room', null, { timeout: 180000, polling: 20 });   // 不指定 polling 會等畫面更新，多算好幾秒
  const ready = (Date.now() - t0) / 1000;
  await p.evaluate(() => { window.__room.stepFrames(1); window.__e('(()=>{const g=renderer.getContext();renderer.setRenderTarget(null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));})()'); });   // 第一格真的畫出來（含編譯著色器）；讀一個點才會等到畫完，finish 不會等
  return { c, p, ready, first: (Date.now() - t0) / 1000 };
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const loads = [];
  for (let i = 0; i < 2; i++) { const o = await open(b, errs); loads.push(o); await o.c.close(); }
  const o = await open(b, errs); loads.push(o);
  const out = await o.p.evaluate(DIRS => {
    const R = window.__room, E = window.__e; window.__nodraw = true;
    const no14 = R.houses.find(h => h.no === 14).front, diner = E('townAt.diner.doorAt');
    const SPOTS = [['大馬路×西路口', -67, 14], ['大馬路×支線街口', 48, 14], ['南路×西路口', -67, 75], ['南路×支線街口', 48, 75],
      ['14 號家門口', no14.x, no14.z], ['商店街（食堂門口）', diner[0], diner[1]], ['公園', 19.5, 17], ['碼頭', 20.2, -18]];
    // 一格的畫法和遊戲一樣，只是自己數：先關掉自動歸零
    const draw = () => { E('renderer.info.autoReset=false;renderer.info.reset();composer?composer.render():renderer.render(scene,camera)'); const r = E('renderer.info.render'); return [r.calls, r.triangles]; };
    // 分類：藏掉一類（影子是整趟不畫）再畫一次，少掉的就是那一類的花費
    const groups = () => ({
      '房子外殼（含遠房子合併版）': R.houses.flatMap(h => [h.shell, h.far && h.far.g]),
      '房子裡面的家具': R.houses.map(h => h.inner),
      '居民': E('people.map(n=>n.root)'),
      '車和可以騎的東西': E('cars.map(c=>c.g).concat(rides.map(r=>r.mesh||r.g))'),
      '寵物': E('pets.map(q=>q.g||q.root||q.mesh)'),
    });
    const rows = [], cost = {};
    for (const [name, x, z] of SPOTS) {
      const stand = yaw => { R.pos.x = x; R.pos.z = z; R.yaw = yaw; R.stepFrames(1); };
      R.clock = 12; for (let n = 0; n < 240; n++) stand(0);   // 讓遠房子合併版一間一間做好
      const row = { name, calls: [], tris: [] };
      for (const [, yaw] of DIRS) {
        R.clock = 12; for (let n = 0; n < 4; n++) stand(yaw);
        draw(); const [calls, tris] = draw(); row.calls.push(calls); row.tris.push(tris);
        const add = (k, c) => { cost[k] = cost[k] || [0, 0]; cost[k][0] += calls - c[0]; cost[k][1] += tris - c[1]; };
        E('renderer.shadowMap.enabled=false'); add('影子那一趟', draw()); E('renderer.shadowMap.enabled=true');
        const G = groups(), known = new Set();
        for (const k in G) { const list = G[k].filter(Boolean), was = list.map(q => q.visible); list.forEach(q => { known.add(q); q.visible = false; }); add(k, draw()); list.forEach((q, i) => { q.visible = was[i]; }); }
        const rest = E('scene.children').filter(q => !known.has(q) && q.visible && !q.isLight && q !== E('dyn') && q !== E('camera'));
        rest.forEach(q => { q.visible = false; }); add('其他街景（路、樹、路燈、店、公園、招牌…）', draw()); rest.forEach(q => { q.visible = true; });
      }
      rows.push(row);
    }
    const n = rows.length * DIRS.length;
    return { rows, cost: Object.entries(cost).map(([k, v]) => [k, v[0] / n, v[1] / n]).sort((a, b) => b[1] - a[1]), missing: Object.entries(groups()).filter(([, l]) => !l.filter(Boolean).length).map(q => q[0]) };
  }, DIRS);
  await b.close();
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  console.log(`讀取秒數（3 次取中間）：遊戲準備好 ${med(loads.map(l => l.ready)).toFixed(1)}，第一格畫好 ${med(loads.map(l => l.first)).toFixed(1)}`);
  console.log('| 地點 | 次數 北／西／南／東 | 三角形（千）北／西／南／東 |\n| --- | --- | --- |');
  for (const r of out.rows) console.log(`| ${r.name} | ${r.calls.join('／')} | ${r.tris.map(t => Math.round(t / 1000)).join('／')} |`);
  console.log('超過 570 的方向：' + out.rows.flatMap(r => r.calls).filter(c => c > 570).length + '／32');
  console.log('藏掉一類少掉多少（32 個畫面平均：次數、三角形千）：'); for (const [k, c, t] of out.cost) console.log(`  ${k}: ${Math.round(c)}、${Math.round(t / 1000)}`);
  if (out.missing.length) console.log('沒抓到物件的分類：' + out.missing.join('、'));
  console.log('pageerror:', errs.length ? errs : '無');
  if (errs.length || out.missing.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
