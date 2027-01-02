// 哪些東西畫了但看不到（NEXT.md 9g-1）：照 tools/perf.js 站 8 個地點、轉 4 個方向，把每一次畫記下來，再畫一張「編號圖」（一樣東西一個顏色）數誰佔了幾點。只量，不改遊戲。
// 用法：python3 build.py && THREE_DIR=/tmp/three/node_modules/three node tools/hidden.js   （SCALE：編號圖放大幾倍，預設 2，一點切成四格才抓得到很細的東西；約 3 分鐘以上）
// 「看不到」= 不透明的在只畫不透明東西的圖上 0 點；透明和鏤空的（玻璃、天邊的霧、光暈）拿不透明那張圖的深度各自畫，一點都沒露出來才算。它們不擋別人。
// 檢查欄：真的把看不到的都跳過再畫一次遊戲畫面，和原本差幾點（0 = 判斷沒錯）。
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const THREE = process.env.THREE_DIR || path.resolve('node_modules/three'), SCALE = +process.env.SCALE || 2;
const DIRS = [['北', 0], ['西', Math.PI / 2], ['南', Math.PI], ['東', -Math.PI / 2]];

// 在遊戲裡面跑的那一段（用 __e 執行，看得到遊戲的變數）
function setup(SCALE) {
  const draw0 = renderer.renderBufferDirect;
  const H = { mode: '', list: null, ids: null, skip: null, see: null, slots: [] };
  const key = (o, m, g) => o.id + ':' + (g ? g.start + '.' + g.materialIndex : '') + ':' + m.side;
  const seeThrough = m => m.transparent || m.alphaTest > 0;
  const idMat = (n, slot, o, m) => {
    const kind = o.isPoints ? 'P' : o.isLine ? 'L' : o.isSprite ? 'S' : 'M', see = seeThrough(m);
    const size = kind === 'P' ? (m.isPointsMaterial ? m.size : 2) : 0, att = kind === 'P' && m.isPointsMaterial && m.sizeAttenuation;
    const k = [n, kind, m.side, +m.depthTest, +(m.depthWrite && !see), +m.colorWrite, size, +att, +m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits].join();
    const M = H.slots[slot] || (H.slots[slot] = {});
    if (M[k]) return M[k];
    const T = kind === 'P' ? THREE.PointsMaterial : kind === 'L' ? THREE.LineBasicMaterial : kind === 'S' ? THREE.SpriteMaterial : THREE.MeshBasicMaterial;
    const x = new T({ fog: false });
    x.color.setRGB((n & 255) / 255, (n >> 8 & 255) / 255, (n >> 16 & 255) / 255);
    x.toneMapped = false; x.blending = THREE.NoBlending;
    if (see) { x.blending = THREE.CustomBlending; x.blendEquation = THREE.MaxEquation; x.blendSrc = x.blendDst = THREE.OneFactor; }   // 三個一組，一人一個顏色通道，重疊也分得開
    x.side = m.side; x.depthTest = m.depthTest; x.depthWrite = m.depthWrite && !see; x.colorWrite = m.colorWrite;
    x.polygonOffset = m.polygonOffset; x.polygonOffsetFactor = m.polygonOffsetFactor; x.polygonOffsetUnits = m.polygonOffsetUnits;
    if (kind === 'P') { x.size = size; x.sizeAttenuation = att; }
    return M[k] = x;
  };
  renderer.renderBufferDirect = function (cam, sc, geo, mat, obj, group) {
    const pass = sc === null ? 'shadow' : cam.isOrthographicCamera ? 'post' : 'main';
    if (H.mode === 'id') {
      if (pass !== 'main') return;
      const see = seeThrough(mat), k = key(obj, mat, group); let e = H.ids.get(k); if (!e) H.ids.set(k, e = { slot: H.ids.size, see, o: obj });
      let n = e.slot + 1;                                  // 第一趟（H.see 空）只畫不透明的；之後每趟只畫指定的三個透明的
      if (!H.see) { if (see) return; } else { const c = H.see.indexOf(k); if (c < 0) return; n = 255 << 8 * c; }
      const ic = obj.instanceColor; if (ic) obj.instanceColor = null;
      try { return draw0.call(this, cam, sc, geo, idMat(n, e.slot, obj, mat), obj, group); } finally { if (ic) obj.instanceColor = ic; }
    }
    if (H.skip && pass === 'main' && H.skip.has(key(obj, mat, group))) return;
    if (H.list) H.list.push({ pass, o: obj, k: pass === 'main' ? key(obj, mat, group) : '' });
    return draw0.apply(this, arguments);
  };
  const size = renderer.getDrawingBufferSize(new THREE.Vector2()), W = size.x * SCALE, Ht = size.y * SCALE;
  const depth = new THREE.DepthTexture(W, Ht, THREE.UnsignedIntType);        // 24 位元深度，和遊戲畫面一樣細
  const rt = new THREE.WebGLRenderTarget(W, Ht, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: depth });
  const buf = new Uint8Array(W * Ht * 4);
  const render = () => composer ? composer.render() : renderer.render(scene, camera);
  const screen = () => { render(); const g = renderer.getContext(), a = new Uint8Array(size.x * size.y * 4); renderer.setRenderTarget(null); g.readPixels(0, 0, size.x, size.y, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
  // 編號圖：回傳每一次畫佔幾點
  const idCount = () => {
    const bg = scene.background, sh = renderer.shadowMap.enabled, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), ac = renderer.autoClear, px = new Map();
    scene.background = null; renderer.shadowMap.enabled = false; renderer.autoClear = false; renderer.setClearColor(0, 0); renderer.setRenderTarget(rt);
    H.mode = 'id'; H.see = null; renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, Ht, buf);
    const byId = new Map(); for (let i = 0; i < buf.length; i += 4) { const id = buf[i] | buf[i + 1] << 8 | buf[i + 2] << 16; if (id) byId.set(id, (byId.get(id) || 0) + 1); }
    const see = []; for (const [k, e] of H.ids) if (e.see) see.push(k); else px.set(k, byId.get(e.slot + 1) || 0);
    for (let i = 0; i < see.length; i += 3) {             // 深度留著，只清顏色
      H.see = see.slice(i, i + 3); renderer.setRenderTarget(rt); renderer.clear(true, false, false); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, Ht, buf);
      const n = [0, 0, 0]; for (let j = 0; j < buf.length; j += 4) for (let c = 0; c < 3; c++) if (buf[j + c]) n[c]++;
      H.see.forEach((k, c) => px.set(k, n[c]));
    }
    renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.autoClear = ac; renderer.shadowMap.enabled = sh; scene.background = bg; H.mode = ''; H.see = null;
    return px;
  };
  const kinds = () => {
    const m = new Map(), add = (l, k) => l.forEach(o => o && m.set(o, k));
    add(houses.flatMap(h => [h.shell, h.far && h.far.g]), '房子外殼'); add(houses.map(h => h.inner), '家具'); add(people.map(n => n.root), '居民'); add([me.root], '自己');
    add(cars.map(c => c.g).concat(rides.map(r => r.mesh || r.g)), '車和腳踏車'); add(pets.map(q => q.g || q.root || q.mesh), '寵物'); add(bodies.map(b => b.mesh), 'dyn'); add([dyn], 'dyn');
    return m;
  };
  const box = new THREE.Box3(), v = new THREE.Vector3();
  const kindOf = (o, K) => {
    for (let q = o; q && q !== scene; q = q.parent) {
      if (q === weldRoot || q.userData.blockBake) return '併好的街景';
      const k = K.get(q); if (k) return k;
      if (q === jointApart) return 'dyn';
    }
    return '街上沒併的';
  };
  const about = o => {   // 大小（公尺，最長邊）和離鏡頭多遠
    if (o.isInstancedMesh) return { size: -1, dist: -1 };
    if (!o.geometry) return { size: -1, dist: v.setFromMatrixPosition(o.matrixWorld).distanceTo(camera.position) };
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    const s = box.getSize(v), size = Math.max(s.x, s.y, s.z); return { size, dist: box.getCenter(v).distanceTo(camera.position) };
  };
  window.__hidden = () => {
    renderer.info.autoReset = false; renderer.info.reset(); H.list = []; const real = screen(); const list = H.list; H.list = null;
    const total = renderer.info.render.calls;
    // 太小不畫的（89-tiny.js）：關掉那條規則畫編號圖和原畫面，看它藏掉的東西其實佔幾點
    const tiny = new Set([...tinyHidden].map(q => q.id)); occStats.ids = []; screen(); const occ = new Set(occStats.ids); occStats.ids = null; tinyStats.off = true; occStats.off = true; const full = screen();
    H.ids = new Map(); const px = idCount(); tinyStats.off = false; occStats.off = false;
    let tSeen = 0, tPx = 0, tDiff = 0; for (const [k, n] of px) if (n && tiny.has(+k.split(':')[0])) { tSeen++; tPx += n / (SCALE * SCALE); }
    let oSeen = 0, oPx = 0; for (const [k, n] of px) if (n && occ.has(+k.split(':')[0])) { oSeen++; oPx += n / (SCALE * SCALE); }
    for (let i = 0; i < real.length; i += 4) if (Math.abs(real[i] - full[i]) > 2 || Math.abs(real[i + 1] - full[i + 1]) > 2 || Math.abs(real[i + 2] - full[i + 2]) > 2) tDiff++;
    const main = list.filter(d => d.pass === 'main'), unseen = main.filter(d => !px.get(d.k)), K = kinds();
    const unknown = main.filter(d => !px.has(d.k)).length;
    H.skip = new Set(unseen.map(d => d.k)); const cut = screen(); H.skip = null;
    let diff = 0; for (let i = 0; i < real.length; i += 4) if (Math.abs(real[i] - cut[i]) > 2 || Math.abs(real[i + 1] - cut[i + 1]) > 2 || Math.abs(real[i + 2] - cut[i + 2]) > 2) diff++;
    const shadowList = list.filter(d => d.pass === 'shadow'), anchors = new Map([...shadowBatches].map(B => [B.mesh, B.anchor])), sh = { '併好的一批': 0, '人車關節': 0, '沒併的': 0 };
    for (const d of shadowList) { const a = anchors.get(d.o); sh[a ? (a === scene ? '併好的一批' : '人車關節') : '沒併的']++; }
    return { total, counted: list.length, shadow: shadowList.length, main: main.length, post: list.length - shadowList.length - main.length, unseen: unseen.map(d => Object.assign({ kind: kindOf(d.o, K) }, about(d.o))), unknown, diff, sh, w: W, h: Ht, tiny: tinyStats.on, tSeen, tPx: Math.round(tPx * 10) / 10, tDiff, occ: occ.size, oSeen, oPx };
  };
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(path.join(THREE, r.request().url().split('three@0.147.0/')[1])), contentType: 'application/javascript' }));
  await p.route('http://game.test/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
    .replace('window.__room={', 'window.__e=c=>eval(c);window.__room={').replace('if(composer){finalPass.uniforms.exposure', 'if(window.__nodraw)scene.updateMatrixWorld();else if(composer){finalPass.uniforms.exposure') }));
  await p.addInitScript(() => { let s = 12345; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; });
  await p.goto('http://game.test/'); await p.waitForFunction('window.__room', null, { timeout: 180000, polling: 20 });
  await p.evaluate(() => { window.__room.stepFrames(1); window.__nodraw = true; });
  await p.evaluate(`window.__e(${JSON.stringify('(' + setup + ')(' + SCALE + ')')})`);
  const spots = await p.evaluate(() => {
    const R = window.__room, no14 = R.houses.find(h => h.no === 14).front, diner = window.__e('townAt.diner.doorAt');
    return [['大馬路×西路口', -67, 14], ['大馬路×支線街口', 48, 14], ['南路×西路口', -67, 75], ['南路×支線街口', 48, 75],
      ['14 號家門口', no14.x, no14.z], ['商店街（食堂門口）', diner[0], diner[1]], ['公園', 19.5, 17], ['碼頭', 20.2, -18]];
  });
  const rows = [];
  for (const [name, x, z] of spots) {
    const stand = (yaw, n) => p.evaluate(([x, z, yaw, n]) => { const R = window.__room; R.clock = 12; for (let i = 0; i < n; i++) { R.pos.x = x; R.pos.z = z; R.yaw = yaw; R.stepFrames(1); } }, [x, z, yaw, n]);
    await stand(0, 240);
    for (const [dn, yaw] of DIRS) { await stand(yaw, 4); await p.evaluate(() => window.__hidden()); rows.push(Object.assign({ name: name + ' ' + dn }, await p.evaluate(() => window.__hidden()))); }
  }
  await b.close();
  const sizeB = s => s < 0 ? '整批' : s < .3 ? '<0.3m' : s < 1 ? '0.3–1m' : s < 3 ? '1–3m' : s < 10 ? '3–10m' : '≥10m';
  const distB = d => d < 0 ? '—' : d < 20 ? '<20m' : d < 48 ? '20–48m' : d < 90 ? '48–90m' : '≥90m';
  const tally = (list, f) => { const m = new Map(); for (const q of list) m.set(f(q), (m.get(f(q)) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
  const KINDS = ['街上沒併的', '併好的街景', '車和腳踏車', 'dyn', '居民', '房子外殼', '家具', '寵物', '自己'];
  console.log(`編號圖 ${rows[0].w}×${rows[0].h}`);
  console.log('| 畫面 | 總次數 | 影子（併好／人車關節／沒併） | 主畫面 | 後製 | 看不到 | 跳過看不到的差幾點 | 太小不畫（裡面看得到幾樣／幾點） | 被房子擋住不畫（裡面看得到幾樣／幾點） | 兩條規則開關差幾點 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) console.log(`| ${r.name} | ${r.total} | ${r.shadow}（${Object.values(r.sh).join('／')}） | ${r.main} | ${r.post} | ${r.unseen.length} | ${r.diff} | ${r.tiny}（${r.tSeen}／${r.tPx}） | ${r.occ}（${r.oSeen}／${r.oPx}） | ${r.tDiff} |`);
  console.log('\n每個畫面看不到的前 15 名（種類 大小 距離×次數）：');
  for (const r of rows) console.log(`${r.name}：` + tally(r.unseen, q => `${q.kind} ${sizeB(q.size)} ${distB(q.dist)}`).slice(0, 15).map(([k, n]) => `${k}×${n}`).join('、'));
  const over = rows.filter(r => r.total > 570), rng = f => over.length ? `${Math.min(...over.map(f))}～${Math.max(...over.map(f))}` : '—';
  console.log(`\n超過 570 的畫面 ${over.length}／32：主畫面 ${rng(r => r.main)}，看不到 ${rng(r => r.unseen.length)}，影子 ${rng(r => r.shadow)}；最貴 ${Math.max(...rows.map(r => r.total))}`);
  console.log('看不到的（超過的畫面平均）：' + KINDS.map(k => [k, over.reduce((n, r) => n + r.unseen.filter(q => q.kind === k).length, 0) / (over.length || 1)]).filter(q => q[1]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${Math.round(n)}`).join('、'));
  console.log('跳過看不到的之後畫面差幾點：最多 ' + Math.max(...rows.map(r => r.diff)) + '，合計 ' + rows.reduce((n, r) => n + r.diff, 0));
  const bad = rows.filter(r => r.total !== r.counted || r.unknown);
  if (bad.length) console.log('次數對不上的畫面：' + bad.map(r => `${r.name}(${r.total}/${r.counted}, ${r.unknown})`).join('、'));
  console.log('pageerror:', errs.length ? errs : '無');
  if (errs.length || bad.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
