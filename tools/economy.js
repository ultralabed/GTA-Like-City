// 量收支（NEXT.md 8e-1）：三種工作一個遊戲小時賺多少、一個遊戲星期固定花多少。只量，不改遊戲。
// 用法：python3 build.py && npm i three@0.147.0 --prefix /tmp/three && THREE_DIR=/tmp/three/node_modules/three node tools/economy.js
// 需要 playwright。量法：公車、車速用方向鍵自動駕駛真的開（其他車關掉、不算行人）；外送、載客的時間 = 遊戲裡的路線長度 ÷ 量到的速度。
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const THREE = process.env.THREE_DIR || path.resolve('node_modules/three');

// 假設（改這裡可以重算）
const STOP_SEC = 3;                 // 上下車、接餐點各停幾秒
const WEEK = {                      // 一個遊戲星期的日常開銷
  '每天一份定食': 45 * 7, '每天一罐飲料': 20 * 7, '房租（租 14 號）': 60,
  '自己開車兩箱油': 40 * 2, '修車一次（壞兩成）': Math.round(.2 * 90),
};
const CAR_TANK_M = 900, CAR_TANK_$ = 40;   // 47-player.js：car.tank、car.full
const WORK_HOURS = 56;                      // 認真上班的一週：每天 8 個遊戲小時（實際約 28 分鐘）

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(path.join(THREE, r.request().url().split('three@0.147.0/')[1])), contentType: 'application/javascript' }));
  await p.route('http://game.test/**', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
    .replace('window.__room={', 'window.__e=c=>eval(c);window.__room={').replace('if(composer){finalPass.uniforms.exposure', 'if(window.__nodraw)scene.updateMatrixWorld();else if(composer){finalPass.uniforms.exposure') }));
  await p.addInitScript(() => { Element.prototype.requestPointerLock = function () {}; window.__nodraw = true; window.requestAnimationFrame = () => 0; });
  await p.goto('http://game.test/'); await p.waitForFunction('window.__room', null, { timeout: 120000 });

  const out = await p.evaluate(({ STOP_SEC }) => {
    const R = window.__room, E = window.__e, DT = .05;
    const LN = E('LN'), BL = E('BL'), hourSec = 1 / E('SPEEDS[1][0]');
    const off = () => R.cars.forEach(c => { c.on = false; c.g.visible = false; c.t = 999; });
    const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
    let frames = 0, dist = 0;
    const step = () => { off(); const q = R.ride, x = q && q.x, z = q && q.z; R.stepFrames(1); frames++; if (q) dist += Math.hypot(q.x - x, q.z - z); };
    // 用方向鍵沿著一串點開；stop=true 停在最後一點
    const drive = (pts, stop) => { const v = R.ride, k = R.keys; let i = 0, jam = 0, jams = 0, back = 0;
      for (let n = 0; ; n++) { if (n > 2500) throw new Error('drive stuck at ' + v.x.toFixed(1) + ',' + v.z.toFixed(1));
        const [tx, tz] = pts[i], dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), last = i === pts.length - 1, ahead = dx * Math.cos(v.h) - dz * Math.sin(v.h);
        if (!last && (d < 1.8 || d < 6 && ahead < 0)) { i++; continue; }
        if (last && (stop ? ahead < .6 : d < 3)) break;
        let e = Math.atan2(-dz, dx) - v.h; e = Math.atan2(Math.sin(e), Math.cos(e));
        const tv = last && stop ? Math.max(1, Math.min(6, ahead * .6)) : Math.abs(e) > .25 || d < 6 && !last ? 3 : 7;
        k.KeyA = e > .04; k.KeyD = e < -.04; k.KeyW = v.v < tv; k.KeyS = v.v > tv + 1.5;
        if (Math.abs(v.v) < .05 && ++jam > 25) { if (++jams > 3) throw new Error('jam at ' + v.x.toFixed(1) + ',' + v.z.toFixed(1)); jam = 0; back = 30; }   // 卡住就倒車再試
        if (back > 0) { back--; k.KeyW = k.KeyA = k.KeyD = false; k.KeyS = true; }
        step(); }
      k.KeyA = k.KeyD = k.KeyW = false; if (stop) { k.KeyS = true; for (let m = 0; v.v > .3 && m < 100; m++) step(); } k.KeyS = false; };
    const EAST = [[8, LN.e], [15, LN.e]], SIDE = [[36, LN.e], [47.3, LN.e], [49.6, LN.e + 1], [LN.s, LN.e + 3.5], [LN.s, 30], [LN.s, 38.2]],
      SOUTH = [[LN.s, 70], [LN.s, 74], [LN.s - 1.2, BL.sw - 1], [LN.s - 3.5, BL.sw], [30, BL.sw], [4, BL.sw]],
      BACK = [[BL.wn + 5, BL.sw], [BL.wn + 1.2, BL.sw - 1.2], [BL.wn, BL.sw - 4], [BL.wn, LN.e + 4], [BL.wn + 1.2, LN.e + 1.2], [BL.wn + 4, LN.e], [-6, LN.e]];

    E('rideHit=(o=>function(...a){const q=o.apply(this,a);return q&&q.pos?false:q;})(rideHit)');   // 量時間不算行人（停下來讓路的時間不列入）
    R.clock = 10; R.stepFrames(5); off();
    // 公車：上工，開一趟、繞回來、再開一趟；第二趟的「結帳到結帳」就是一趟要多久
    R.pos.x = 15; R.pos.z = 15.5; R.stepFrames(5); E('busWorkStart()'); if (!R.ride) throw new Error('no bus');
    const serve = pts => { const at = E('busJob.at'); drive(pts, true); for (let n = 0; E('busJob.at') === at; n++) { if (n > 300) throw new Error('door did not open at stop ' + at); step(); } };
    serve(EAST); serve(SIDE); serve(SOUTH);
    let f0 = frames, cash0 = R.cash; drive(BACK, false); serve(EAST); serve(SIDE); serve(SOUTH);
    const bus = { sec: (frames - f0) * DT, pay: R.cash - cash0, base: E('BUS_PAY'), max: E('BUS_PAY+3*BUS_NICE') };
    E('busWorkEnd()'); E('ride=null');
    // 車速：自己的車繞同一圈
    const car = R.rides[0]; car.x = -6; car.z = LN.e; car.h = 0; car.v = 0; car.fuel = 1; R.pos.x = car.x; R.pos.z = car.z + 1.5; R.stepFrames(3); R.getIn(car); if (R.ride !== car) throw new Error('not in car');
    f0 = frames; dist = 0; for (const leg of [EAST, SIDE, SOUTH, BACK]) drive(leg, false);
    const carSpeed = dist / ((frames - f0) * DT); R.getOut(); R.stepFrames(5);
    // 跑步速度：在大馬路上按住 Shift+W 共 30 秒
    let run = 0; R.keys.ShiftLeft = R.keys.KeyW = true;
    for (let n = 0; n < 600; n++) { if (n % 60 === 0) { R.pos.x = -20; R.pos.z = LN.e; R.yaw = -Math.PI / 2; } off(); const x = R.pos.x, z = R.pos.z; R.stepFrames(1); if (n % 60 > 4) run += Math.hypot(R.pos.x - x, R.pos.z - z); }
    R.keys.ShiftLeft = R.keys.KeyW = false; const runSpeed = run / (600 * 55 / 60 * DT);
    // 外送：每一戶跑過去再跑回櫃台
    const door = E('townAt.diner.doorAt'), eatsPay = E('EATS_PAY'), eatsBest = eatsPay + E('EATS_EXTRA');
    const hs = R.houses.filter(h => h.front && !h.lot.forSale && h.lot.tpl !== 'shop' && Math.hypot(h.front.x - door[0], h.front.z - door[1]) > 15);
    const eats = { n: hs.length, sec: mean(hs.map(h => 2 * E('eatsWay')(door, h.front) / runSpeed + STOP_SEC)), way: mean(hs.map(h => 2 * E('eatsWay')(door, h.front))), base: eatsPay, best: eatsBest };
    eats.carSec = eats.way / carSpeed + STOP_SEC;
    // 載客：在不同時間真的叫 300 次車；上一個下車點開到客人身邊，再載到目的地
    const route = (a, c) => { R.pos.x = a[0]; R.pos.z = a[1]; return R.wpRoute(c).L; };
    const rides = []; let from = [10, LN.e];
    R.pos.x = car.x; R.pos.z = car.z + 1.5; R.stepFrames(3);
    for (let i = 0; i < 300; i++) {
      if (i % 30 === 0) { R.clock = 9 + (i / 30) % 11; for (let n = 0; n < 200; n++) R.stepFrames(1); }
      R.pos.x = car.x; R.pos.z = car.z + 1.5; E('ride=rides[0]'); R.quest = null; R.rainOnT = false; E('startFare()'); const q = R.quest; if (!q) continue;
      const at = [q.from.pos.x, q.from.pos.z], to = [q.dest[1], q.dest[2]]; E('ride=null');
      const pick = route(from, at), go = route(at, to); from = to;
      rides.push({ pick, go, pay: q.reward * 1.2, base: q.reward }); R.quest = null; }
    const taxi = { n: rides.length, m: mean(rides.map(r => r.pick + r.go)), sec: mean(rides.map(r => (r.pick + r.go) / carSpeed + 2 * STOP_SEC)), base: mean(rides.map(r => r.base)), best: mean(rides.map(r => r.pay)) };
    return { hourSec, carSpeed, runSpeed, bus, eats, taxi };
  }, { STOP_SEC });
  await b.close();

  const per = (pay, sec) => Math.round(pay * out.hourSec / sec), f = (x, d = 1) => x.toFixed(d);
  const fuel = Math.round(out.taxi.m / CAR_TANK_M * CAR_TANK_$);
  const eatsFuel = Math.round(out.eats.way / CAR_TANK_M * CAR_TANK_$);
  const jobs = [
    ['開公車', out.bus.sec, out.bus.base, out.bus.max, 0],
    ['食堂外送（用跑的）', out.eats.sec, out.eats.base, out.eats.best, 0],
    ['食堂外送（開自己的車，扣油錢）', out.eats.carSec, out.eats.base, out.eats.best, eatsFuel],
    ['載客（扣油錢）', out.taxi.sec, out.taxi.base, out.taxi.best, fuel],
  ];
  console.log(`一個遊戲小時 = ${f(out.hourSec, 0)} 秒（正常速度）；車速 ${f(out.carSpeed)} m/s，跑步 ${f(out.runSpeed)} m/s；自動駕駛公車這趟實領 $${out.bus.pay}`);
  console.log(`載客取樣 ${out.taxi.n} 次，平均 ${f(out.taxi.m, 0)} m、油錢 $${fuel}；外送 ${out.eats.n} 戶`);
  console.log('工作 | 一趟秒數 | 一趟底薪～做得好 | 每遊戲小時（底薪～做得好）');
  for (const [name, sec, base, best, cost] of jobs) console.log(`${name} | ${f(sec, 0)} | $${f(base - cost, 0)}～$${f(best - cost, 0)} | $${per(base - cost, sec)}～$${per(best - cost, sec)}`);
  const week = Object.values(WEEK).reduce((a, c) => a + c, 0), rates = jobs.map(j => per(j[3] - j[4], j[1]));
  console.log(`一個遊戲星期固定開銷 $${week}（${Object.entries(WEEK).map(([k, v]) => k + ' $' + v).join('、')}）`);
  console.log(`付一週開銷要做 ${f(week / Math.max(...rates))}～${f(week / Math.min(...rates))} 個遊戲小時；套房 $3000 要 ${f(3000 / Math.max(...rates))}～${f(3000 / Math.min(...rates))} 個遊戲小時（一週有 168 個）`);
  jobs.forEach((j, i) => console.log(`${j[0]}：一週做 ${WORK_HOURS} 小時（底薪）賺 $${rates[i] * WORK_HOURS}，扣開銷剩 $${rates[i] * WORK_HOURS - week}，套房要存 ${f(3000 / (rates[i] * WORK_HOURS - week))} 週`));
  if (errs.length) { console.error('pageerror:', errs); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
