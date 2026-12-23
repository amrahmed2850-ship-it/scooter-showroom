// Mechanical parts and materials shared by every scooter.
import * as THREE from 'three';
import { loft, panel, tube, clean, mirror, box, cyl, ball, spin, merge, guard } from './kit.js';

export const materials = c => {
  const P = o => new THREE.MeshPhysicalMaterial(o), S = o => new THREE.MeshStandardMaterial(o), two = THREE.DoubleSide;
  const paint = col => P({ color: col, metalness: c.matte ? 0.1 : 0.25, roughness: c.matte ? 0.55 : 0.3, clearcoat: c.matte ? 0.15 : 1, clearcoatRoughness: c.matte ? 0.5 : 0.06, side: two });
  return {
    paint: paint(c.paint), paint2: paint(c.paint2 ?? c.paint), accent: P({ color: c.accent ?? '#c8102e', roughness: 0.35, clearcoat: 0.8, side: two }),
    gloss: P({ color: '#0b0c0e', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, side: two }),
    plastic: S({ color: '#1b1c1f', roughness: 0.62, side: two }), dark: S({ color: '#0e0f11', roughness: 0.8, side: two }),
    rubber: S({ color: '#141416', roughness: 0.88, side: two }), seat: S({ color: c.seat ?? '#17181b', roughness: 0.68, side: two }), seat2: S({ color: c.seat2 ?? c.seat ?? '#17181b', roughness: 0.7, side: two }),
    rim: P({ color: c.rim ?? '#15161a', metalness: 0.75, roughness: 0.36, clearcoat: 0.5, side: two }), steel: S({ color: '#c9ccd1', metalness: 1, roughness: 0.28, side: two }),
    alloy: S({ color: '#8d9197', metalness: 0.85, roughness: 0.48, side: two }), engine: S({ color: c.engine ?? '#2a2c30', metalness: 0.6, roughness: 0.5, side: two }),
    chrome: S({ color: '#eceef1', metalness: 1, roughness: 0.08, side: two }), mirror: S({ color: '#dfe7ee', metalness: 1, roughness: 0.03, side: two }),
    glass: P({ color: '#dfe8ee', roughness: 0.04, transparent: true, opacity: 0.34, clearcoat: 1, side: two, depthWrite: false }), smoke: P({ color: '#15181c', roughness: 0.06, transparent: true, opacity: 0.72, clearcoat: 1, side: two, depthWrite: false }),
    lamp: P({ color: '#c3ccd4', metalness: 0.55, roughness: 0.16, clearcoat: 1, emissive: '#fff4dc', emissiveIntensity: 0, side: two }),
    drl: S({ color: '#f4f7fa', roughness: 0.3, emissive: '#eaf4ff', emissiveIntensity: 0.15, side: two }),
    amber: P({ color: '#e2720c', roughness: 0.22, clearcoat: 1, emissive: '#ff7a00', emissiveIntensity: 0.12, side: two }),
    red: P({ color: '#b00d16', roughness: 0.2, clearcoat: 1, emissive: '#ff1a1a', emissiveIntensity: 0.12, side: two }),
    screen: S({ color: '#06080a', roughness: 0.12, emissive: '#2a6f8f', emissiveIntensity: 0.1, side: two }),
  };
};
/** lamps on / off */
export const setLights = (m, on) => { m.lamp.emissiveIntensity = on ? 1.7 : 0; m.drl.emissiveIntensity = on ? 2.4 : 0.15; m.red.emissiveIntensity = on ? 1.5 : 0.12; m.screen.emissiveIntensity = on ? 1.6 : 0.1; };

const spoke = (r0, r1, w0, w1, d, a, lean = 0) => {
  const s = new THREE.Shape([new THREE.Vector2(r0, -w0), new THREE.Vector2(r1, lean - w1), new THREE.Vector2(r1, lean + w1), new THREE.Vector2(r0, w0)]);
  return clean(new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 })).translate(0, 0, -d / 2).rotateZ(a);
};
/** wheel at the origin. style: 'split' (paired), 'y', 'single', 'fan' (swept) */
export const wheel = (add, grp, { R, w, rim, n = 5, style = 'split', disc = 0, knob = false, white = false }) => {
  const h = R - rim, prof = [], NA = 180, NP = 34, pos = [], idx = [], frac = v => v - Math.floor(v);
  for (let j = 0; j <= NP; j++) { const a = (j / NP * 2 - 1) * 2.25, s = Math.sin(a), c = Math.cos(a); prof.push([w * Math.sign(s) * Math.abs(s) ** 0.8, rim + h * 0.42 + h * 0.58 * Math.sign(c) * Math.abs(c) ** (c > 0 ? 0.75 : 1) * (c > 0 ? 1 : 0.75)]); }
  for (let i = 0; i < NA; i++) for (let j = 0; j <= NP; j++) {
    const [z, r0] = prof[j], u = z / w, t = i / NA; let r = r0;
    if (r0 > R - h * 0.42) r -= knob ? (frac(t * 26 + (Math.abs(u) > 0.42 ? 0.5 : 0)) < 0.34 || Math.abs(Math.abs(u) - 0.42) < 0.07 ? 0.011 : 0) : (frac(t * 20 + Math.abs(u) * 1.15) < 0.13 && Math.abs(u) > 0.1 ? 0.004 : 0);
    pos.push(r * Math.cos(t * 2 * Math.PI), r * Math.sin(t * 2 * Math.PI), z);
  }
  const k = NP + 1; for (let i = 0; i < NA; i++) for (let j = 0; j < NP; j++) { const a = i * k + j, b = (i + 1) % NA * k + j; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); add('rubber', g, grp);
  const rw = w * 0.72;
  add('rim', spin([[-rw, rim + 0.006], [-rw - 0.004, rim + 0.002], [-rw, rim - 0.006], [-rw * 0.7, rim - 0.016], [0, rim - 0.022], [rw * 0.7, rim - 0.016], [rw, rim - 0.006], [rw + 0.004, rim + 0.002], [rw, rim + 0.006]]), grp);
  if (white) add('steel', merge([spin([[-rw - 0.006, rim + 0.004], [-rw - 0.007, rim - 0.004], [-rw - 0.003, rim - 0.008]]), spin([[rw + 0.006, rim + 0.004], [rw + 0.007, rim - 0.004], [rw + 0.003, rim - 0.008]])]), grp);
  const S = [], r1 = rim - 0.014, r0 = rim * 0.24;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.PI / 2;
    if (style === 'split') for (const q of [-1, 1]) S.push(spoke(r0, r1, 0.008, 0.006, 0.02, a + q * 0.13, q * rim * 0.05));
    else if (style === 'y') { S.push(spoke(r0, rim * 0.58, 0.012, 0.01, 0.022, a)); for (const q of [-1, 1]) S.push(spoke(rim * 0.52, r1, 0.008, 0.006, 0.018, a, q * rim * 0.24)); }
    else if (style === 'fan') S.push(spoke(r0, r1, 0.013, 0.007, 0.022, a, rim * 0.3));
    else S.push(spoke(r0, r1, 0.016, 0.011, 0.024, a));
  }
  add('rim', merge([...S, cyl(rim * 0.3, 0.05, 0, 0, 0), cyl(rim * 0.17, 0.085, 0, 0, 0)]), grp); add('steel', cyl(0.009, w * 2 + 0.07, 0, 0, 0, 0.009, 16), grp);
  if (disc) {
    const s = new THREE.Shape(); s.absarc(0, 0, disc, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(0, 0, disc * 0.62, 0, Math.PI * 2, true); s.holes.push(hole);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = disc * (i % 2 ? 0.76 : 0.88), p = new THREE.Path(); p.absarc(r * Math.cos(a), r * Math.sin(a), 0.0042, 0, Math.PI * 2, true); s.holes.push(p); }
    add('steel', clean(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 40 })).translate(0, 0, -w * 0.72 - 0.014), grp);
    const arms = []; for (let i = 0; i < 5; i++) arms.push(spoke(rim * 0.25, disc * 0.68, 0.009, 0.007, 0.004, i / 5 * Math.PI * 2)); add('alloy', merge(arms).translate(0, 0, -w * 0.72 - 0.012), grp);
  }
};

/** everything below the skin: wheels, fork, engine, exhaust, shocks, stand, bars. `s` = scooter spec */
export const chassis = (add, s) => {
  add.spec(s);
  const { wb, Rf, Rr, wf = 0.05, wr = 0.055, rimF, rimR, bar, electric } = s, W = { n: s.spokes ?? 5, style: s.style, knob: s.knob, white: s.white };
  wheel(add, 'fw', { R: Rf, w: wf, rim: rimF, disc: s.disc ?? 0.115, ...W }); wheel(add, 'rw', { R: Rr, w: wr, rim: rimR, disc: s.rdisc ? 0.105 : 0, ...W });
  // fork, drawn along the steering axis
  const k = Math.tan((s.rake ?? 26.5) * Math.PI / 180), F = y => wb - 0.02 - k * (y - Rf), z = wf + 0.034, top = s.forkTop ?? 0.8;
  add(s.goldFork ? 'accent' : 'plastic', mirror(merge([tube([[wb, Rf, z], [F(Rf + 0.2), Rf + 0.2, z]], 0.021), box(0.05, 0.06, 0.03, wb - 0.004, Rf, z)])), 'steer');
  add('steel', mirror(tube([[F(Rf + 0.2), Rf + 0.2, z], [F(top), top, z]], 0.015)), 'steer');
  add('dark', merge([box(0.04, 0.03, z * 2 + 0.03, F(top - 0.02), top - 0.02, 0, 0.45), tube([[F(top - 0.02), top - 0.02, 0], [bar[0], bar[1] - 0.02, 0]], 0.02)]), 'steer');
  if (s.column) add('paint', tube([[F(Rf + 0.24), Rf + 0.24, 0], [F(0.78), 0.78, 0]], 0.034), 'steer');
  if (s.disc !== 0) add(s.caliper ?? 'alloy', box(0.045, 0.085, 0.035, wb - 0.1, Rf + 0.05, -(wf * 0.72 + 0.016), 0.4), 'steer');
  // handlebar, grips, levers, mirrors
  const [bx, by] = bar, hw = s.barW ?? 0.34, rise = s.barRise ?? 0.03;
  add('dark', mirror(tube([[bx, by, 0], [bx - 0.005, by + rise * 0.6, 0.12], [bx - 0.03, by + rise, 0.22], [bx - 0.075, by + rise, hw]], 0.011)), 'steer');
  const dir = new THREE.Vector3(-0.045, 0, 0.12).normalize(), gx = bx - 0.03 - 0.045 * (hw - 0.235) / 0.12;
  add('rubber', mirror(tube([[bx - 0.036, by + rise, 0.235], [gx, by + rise, hw]], 0.0172)), 'steer'); add('steel', mirror(tube([[gx, by + rise, hw], [gx + dir.x * 0.018, by + rise, hw + dir.z * 0.018]], 0.015)), 'steer');
  add('plastic', mirror(merge([box(0.045, 0.045, 0.055, bx - 0.022, by + rise, 0.2), box(0.03, 0.03, 0.045, bx + 0.012, by + rise + 0.012, 0.185)])), 'steer');
  add('alloy', mirror(tube([[bx + 0.018, by + rise + 0.004, 0.2], [bx + 0.03, by + rise, 0.24], [gx + 0.05, by + rise - 0.006, hw - 0.01]], 0.0052)), 'steer');
  const m = { x: bx + 0.02, y: by + rise + 0.2, z: 0.3, round: false, stem: 'dark', ...s.mirrors };
  add(m.stem, mirror(tube([[bx - 0.01, by + rise + 0.01, 0.19], [bx + 0.01, by + rise + 0.09, m.z - 0.075], [m.x, m.y - 0.025, m.z - 0.012]], 0.0056)), 'steer');
  if (m.round) { add(m.stem === 'chrome' ? 'chrome' : 'plastic', mirror(cyl(0.056, 0.022, 0, 0, 0, 0.062, 40).rotateY(-Math.PI / 2).translate(m.x, m.y, m.z)), 'steer'); add('mirror', mirror(cyl(0.054, 0.002, 0, 0, 0, 0.054, 40).rotateY(Math.PI / 2).translate(m.x - 0.0125, m.y, m.z)), 'steer'); }
  else { const o = [[-0.066, -0.026, 0.02], [0.05, -0.036, 0.03], [0.07, 0.02, 0.03], [0.02, 0.038, 0.03], [-0.062, 0.026, 0.02]]; const g = d => panel('front', o, 0, d);
    add('plastic', mirror(g({ puff: 0.024, edge: 0.034, depth: 0.012, step: 0.01 }).translate(m.x, m.y, m.z)), 'steer'); add('mirror', mirror(panel('back', o.map(([a, b, r]) => [a * 0.88, b * 0.86, r * 0.85]), 0, { puff: 0.001, depth: 0.001, step: 0.02 }).translate(m.x - 0.0105, m.y, m.z)), 'steer'); }
  // swing unit
  const e = s.engineX ?? 0.36;
  if (electric) { add('engine', merge([cyl(rimR * 0.86, wr * 1.7, 0, 0, 0, rimR * 0.86, 48)]), 'rw'); add('dark', mirror(merge([tube([[0, Rr, wr + 0.045], [e, 0.31, wr + 0.045]], 0.022), box(0.07, 0.06, 0.03, 0, Rr, wr + 0.045)]))); }
  else {
    const cs = loft('x', [[-0.075, Rr + 0.03, Rr - 0.03, 0.016], [-0.04, Rr + 0.065, Rr - 0.065, 0.026, 3, 3], [0.1, Rr + 0.066, Rr - 0.066, 0.032, 3, 3], [e - 0.08, Rr + 0.085, Rr - 0.065, 0.034, 3, 3], [e - 0.02, Rr + 0.07, Rr - 0.05, 0.028, 3, 3], [e + 0.02, Rr + 0.03, Rr - 0.02, 0.016]]);
    add('engine', cs.g.clone().translate(0, 0, -wr - 0.052)); add(s.caseCap ?? 'plastic', merge([[-0.0, 0.036], [e - 0.1, 0.05]].map(([x, r]) => cyl(r, 0.014, x, Rr + 0.004, -wr - 0.086, r * 0.9))));
    add('steel', merge([-0.05, 0.05, 0.13, e - 0.17, e - 0.02].flatMap((x, i) => [cyl(0.0055, 0.01, x, Rr + (i % 2 ? 0.052 : -0.05), -wr - 0.083, 0.0055, 6)])));
    add('engine', merge([box(0.17, 0.13, 0.15, e - 0.05, 0.3, 0.01, 0.12), ...[0, 1, 2, 3, 4, 5].map(i => box(0.008, 0.115, 0.14, e + 0.045 + i * 0.017, 0.315, 0, 0.12))])); add('alloy', cyl(0.062, 0.05, e - 0.06, 0.3, 0.095, 0.055));
    add('dark', loft('x', [[-0.13, Rr + 0.2, Rr + 0.09, 0.02], [-0.08, Rr + 0.215, Rr + 0.085, 0.036, 4, 4], [0.1, Rr + 0.2, Rr + 0.085, 0.036, 4, 4], [0.17, Rr + 0.17, Rr + 0.09, 0.02]]).g.translate(0, 0, -wr - 0.05)); // airbox
    // silencer, rider's right
    const x = { len: 0.36, r: 0.05, x: 0.02, y: Rr + 0.03, tilt: 0.17, ...s.exhaust }, can = spin([[-x.len / 2, 0.001], [-x.len / 2, x.r * 0.62], [-x.len / 2 + 0.03, x.r], [x.len / 2 - 0.05, x.r * 1.04], [x.len / 2 - 0.004, x.r * 0.72], [x.len / 2, x.r * 0.5], [x.len / 2 - 0.02, 0.001]], 40).rotateY(-Math.PI / 2).scale(1, 1.12, 0.86).rotateZ(-x.tilt), zc = wr + 0.085;
    add(x.mat ?? 'dark', can.translate(x.x, x.y, zc)); add(x.shield ?? 'plastic', panel('side', [[x.x - x.len * 0.36, x.y + 0.03], [x.x + x.len * 0.32, x.y - 0.028], [x.x + x.len * 0.34, x.y + 0.012], [x.x - x.len * 0.3, x.y + 0.082]].map(p => [...p, 0.012]), zc + x.r, { both: false, puff: 0.006, off: 0.008 }));
    add('steel', tube([[x.x + x.len * 0.46, x.y - 0.03, zc], [0.3, 0.19, zc - 0.02], [e + 0.06, 0.2, 0.05], [e + 0.12, 0.28, 0.02]], 0.0135));
  }
  // rear shocks: spring + damper
  const shock = zz => { const a = [0.0, Rr + 0.06, zz], b = [s.shockX ?? 0.06, s.shockY ?? 0.58, zz], pts = []; for (let i = 0; i <= 150; i++) { const t = i / 150, q = t * Math.PI * 2 * 9; pts.push([a[0] + (b[0] - a[0]) * (0.25 + t * 0.68) + 0.021 * Math.cos(q), a[1] + (b[1] - a[1]) * (0.25 + t * 0.68), zz + 0.021 * Math.sin(q)]); } return [tube(pts, 0.0042, { seg: 300 }), tube([a, b], 0.0105)]; };
  const zs = wr + 0.05, A = shock(zs), B = shock(-zs); add(s.spring ?? 'steel', merge([A[0], B[0]])); add('dark', merge([A[1], B[1]]));
  // rear hugger, number plate, main stand, keel
  add('plastic', guard(0, Rr, Rr + 0.022, 60, 192, wr + 0.012, { crown: 0.014, lip: 0.03 }));
  if (s.plate) { const [px, py, r = 0.35] = s.plate; add('plastic', merge([box(0.008, 0.17, 0.12, px + 0.012, py, 0, -r), box(0.022, 0.2, 0.09, px + 0.016 + Math.sin(r) * 0.15, py + Math.cos(r) * 0.15, 0, -r)])); add('drl', box(0.004, 0.1, 0.155, px, py - 0.01, 0, -r)); add('red', cyl(0.018, 0.008, 0, 0, 0).rotateY(Math.PI / 2).translate(px - 0.02, py - 0.095, 0)); }
  add('dark', merge([mirror(tube([[e + 0.02, 0.2, 0.07], [e - 0.12, 0.085, 0.11], [e - 0.19, 0.075, 0.13]], 0.011)), tube([[e - 0.05, 0.14, -0.09], [e - 0.05, 0.14, 0.09]], 0.009)]));
  if (s.keel !== false) add('dark', loft('x', [[0.18, 0.5, 0.33, 0.07], [0.3, 0.5, 0.25, 0.1, 4, 4], [wb - 0.52, 0.3, 0.2, 0.11, 4, 4], [wb - 0.42, 0.32, 0.24, 0.08]]).g);
};
