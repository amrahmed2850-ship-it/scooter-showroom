// Geometry kit. Axes: x = forward, y = up, z = rider's right. Units = metres. Rear axle sits at x = 0.
import * as THREE from 'three';
import { TessellateModifier } from '../vendor/TessellateModifier.js';
import { mergeVertices, mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const pow = (b, e) => Math.sign(b) * Math.abs(b) ** e, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** monotone cubic through rows [t, a, b, ...] sorted by t: no overshoot between stations */
export const curve = rows => {
  const n = rows.length, cols = rows[0].length - 1, m = [];
  for (let c = 0; c < cols; c++) {
    const d = [], s = [];
    for (let i = 0; i < n - 1; i++) d.push((rows[i + 1][c + 1] - rows[i][c + 1]) / (rows[i + 1][0] - rows[i][0]));
    for (let i = 0; i < n; i++) s.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    m.push(s);
  }
  return t => {
    t = clamp(t, rows[0][0], rows[n - 1][0]);
    let i = 0; while (i < n - 2 && t > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
    return m.map((s, c) => (2 * u3 - 3 * u2 + 1) * a[c + 1] + (u3 - 2 * u2 + u) * h * s[i] + (3 * u2 - 2 * u3) * b[c + 1] + (u3 - u2) * h * s[i + 1]);
  };
};

/**
 * Closed shell from cross-sections along an axis.
 * axis 'x': rows [x, yTop, yBottom, halfWidth, nTop, nBottom, mid]   axis 'y': rows [y, xFront, xBack, halfWidth, nFront, nBack, mid]
 * n = superellipse exponent (1.3 pointed, 2 round, 5 boxy). mid = where the widest line sits between low (0) and high (1).
 */
export const loft = (axis, rows, { seg = 64, step = 0.012, split = 1.62 } = {}) => {
  const def = [0, 0, 0, 0, 2.4, 2.4, 0.5];
  rows = rows.map(r => def.map((d, i) => r[i] ?? d)).sort((a, b) => a[0] - b[0]);
  const f = curve(rows), p0 = rows[0][0], p1 = rows.at(-1)[0], N = Math.max(8, Math.ceil((p1 - p0) / step));
  const pos = [], idx = [], hi = [], lo = [], V = (p, q, z) => axis === 'x' ? [p, q, z] : [q, p, z];
  for (let i = 0; i <= N; i++) {
    const p = p0 + (p1 - p0) * i / N, [hi, lo, w, nh, nl, mid] = f(p), c0 = lo + (hi - lo) * mid;
    for (let k = 0; k < seg; k++) {
      const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = c >= 0 ? nh : nl;
      pos.push(...V(p, c0 + (c >= 0 ? hi - c0 : c0 - lo) * pow(c, 2 / n), w * pow(s, 2 / n)));
    }
  }
  const flip = axis === 'x', tri = (a, b, c, up) => { const t = flip ? [a, b, c] : [a, c, b]; idx.push(...t); (up ? hi : lo).push(...t); };
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) {
    const a = i * seg + k, b = i * seg + (k + 1) % seg, c = a + seg, d = b + seg, t = (k + 0.5) / seg * Math.PI * 2, up = Math.min(t, Math.PI * 2 - t) < split;
    tri(a, b, c, up); tri(b, d, c, up);
  }
  for (const [i, s] of [[0, 1], [N, -1]]) { // caps
    const [hi, lo] = f(i ? p1 : p0), c = pos.length / 3; pos.push(...V(i ? p1 : p0, (hi + lo) / 2, 0));
    for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; s > 0 ? tri(c, b, a) : tri(c, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const part = i => { const r = g.clone(); r.setIndex(i); return r; }; // hi = outer / upper skin, lo = the rest
  const across = (p, q) => { const [hi, lo, w, nh, nl, mid] = f(p), c0 = lo + (hi - lo) * mid, up = q >= c0, n = up ? nh : nl, u = Math.min(0.97, Math.abs(q - c0) / Math.max(1e-4, up ? hi - c0 : c0 - lo)); return w * (1 - u ** n) ** (1 / n); };
  const outer = (p, z, front) => { const [hi, lo, w, nh, nl, mid] = f(p), c0 = lo + (hi - lo) * mid, n = front ? nh : nl, u = Math.min(0.97, Math.abs(z) / Math.max(1e-4, w)); return c0 + (front ? hi - c0 : lo - c0) * (1 - u ** n) ** (1 / n); };
  return { g, get hi() { return part(hi); }, get lo() { return part(lo); }, side: axis === 'x' ? (x, y) => across(x, y) : (x, y) => across(y, x), face: (z, y) => outer(y, z, true), rear: (z, y) => outer(y, z, false), top: (x, z) => outer(x, z, true) };
};

/** polyline [a, b, radius] -> rounded outline sampled every `step` */
const outline = (pts, step) => {
  const out = [], n = pts.length;
  pts.forEach((p, i) => {
    const P = new THREE.Vector2(p[0], p[1]), r = p[2] ?? 0.012;
    const to = q => { const d = new THREE.Vector2(q[0], q[1]).sub(P), l = d.length(); return P.clone().addScaledVector(d, Math.min(r, l * 0.5) / l); };
    const a = to(pts[(i + n - 1) % n]), b = to(pts[(i + 1) % n]);
    for (let k = 0; k <= 8; k++) { const t = k / 8; out.push(new THREE.Vector2().addScaledVector(a, (1 - t) ** 2).addScaledVector(P, 2 * t * (1 - t)).addScaledVector(b, t * t)); }
  });
  const dense = [];
  out.forEach((p, i) => { const q = out[(i + 1) % out.length], l = p.distanceTo(q); if (l < 1e-4) return; const k = Math.ceil(l / step); for (let j = 0; j < k; j++) dense.push(p.clone().lerp(q, j / k)); });
  return dense;
};

/**
 * Body panel: an outline drawn in a flat view and wrapped on a surface.
 * view 'side' [x,y]->z, 'front'/'back' [z,y]->x, 'top' [x,z]->y. h = surface function or number.
 * puff = crown height, edge = how wide the rounded edge is, off = gap above the surface, depth = thickness.
 */
export const panel = (view, pts, h, { puff = 0.006, edge = 0.014, off = 0.002, depth = 0.014, step = 0.018, both } = {}) => {
  const o = outline(pts, step), H = typeof h === 'number' ? () => h : h, dir = view === 'back' ? -1 : 1;
  if (THREE.ShapeUtils.isClockWise(o)) o.reverse();
  let g = new THREE.ShapeGeometry(new THREE.Shape(o)).toNonIndexed();
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(new TessellateModifier(step * 1.01, 9).modify(g), 1e-5);
  const dist = (a, b) => { let m = 1e9; for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length], dx = q.x - p.x, dy = q.y - p.y, t = clamp(((a - p.x) * dx + (b - p.y) * dy) / (dx * dx + dy * dy), 0, 1), ex = p.x + dx * t - a, ey = p.y + dy * t - b; m = Math.min(m, ex * ex + ey * ey); } return Math.sqrt(m); };
  const lift = (a, b) => { const t = Math.min(1, dist(a, b) / edge); return H(a, b) + dir * (off + puff * Math.sqrt(1 - (1 - t) ** 2)); };
  const V = (a, b, d) => view === 'side' ? [a, b, d] : view === 'top' ? [a, d, b] : [d, b, a];
  const make = s => { // s mirrors across z = 0
    const pos = [], nor = [], idx = [...g.index.array], P = g.attributes.position, e = 0.002, M = v => (v[2] *= s, v);
    const S = s < 0 && view === 'side' ? (a, b) => lift(a, b) : lift;
    for (let i = 0; i < P.count; i++) {
      const a = P.getX(i), b = P.getY(i), d = S(a, b), n = new THREE.Vector3(...V(-(S(a + e, b) - S(a - e, b)) / (2 * e), -(S(a, b + e) - S(a, b - e)) / (2 * e), 1)).normalize().multiplyScalar(dir);
      pos.push(...M(V(a, b, d))); nor.push(...M([n.x, n.y, n.z]));
    }
    const base = P.count, L = o.length;
    o.forEach((p, i) => { const q = o[(i + 1) % L], r = o[(i + L - 1) % L], t = new THREE.Vector2(q.x - r.x, q.y - r.y).normalize(), top = S(p.x, p.y);
      for (const d of [top, top - dir * depth]) { pos.push(...M(V(p.x, p.y, d))); nor.push(...M(V(t.y, -t.x, 0))); } });
    for (let i = 0; i < L; i++) { const a = base + i * 2, b = base + (i + 1) % L * 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    // winding must agree with the stored normals
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
    for (let i = 0; i < idx.length; i += 3) { A.fromArray(pos, idx[i] * 3); B.fromArray(pos, idx[i + 1] * 3).sub(A); C.fromArray(pos, idx[i + 2] * 3).sub(A); N.fromArray(nor, idx[i] * 3); if (B.cross(C).dot(N) < 0) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; }
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); r.setIndex(idx); return r;
  };
  return (both ?? view === 'side') ? mergeGeometries([make(1), make(-1)]) : make(1);
};

const v3 = p => new THREE.Vector3(...p);
export const tube = (pts, r = 0.011, { tension = 0.5, closed = false, seg } = {}) => {
  const c = pts.length === 2 ? new THREE.LineCurve3(...pts.map(v3)) : new THREE.CatmullRomCurve3(pts.map(v3), closed, 'catmullrom', tension);
  return clean(new THREE.TubeGeometry(c, seg ?? Math.max(1, (pts.length - 1) * 10), r, 12, closed));
};
export const clean = g => { const r = g.index ? g : mergeVertices(g); r.deleteAttribute('uv'); return r; };
export const mirror = g => { const m = g.clone(), p = m.attributes.position, n = m.attributes.normal, i = m.index; for (let k = 0; k < p.count; k++) { p.setZ(k, -p.getZ(k)); n.setZ(k, -n.getZ(k)); } for (let k = 0; k < i.count; k += 3) { const t = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, t); } return mergeGeometries([g, m]); };
export const box = (w, h, d, x, y, z, rot = 0) => clean(new THREE.BoxGeometry(w, h, d)).rotateZ(rot).translate(x, y, z);
export const cyl = (r, len, x, y, z, r2 = r, seg = 32) => clean(new THREE.CylinderGeometry(r2, r, len, seg)).rotateX(Math.PI / 2).translate(x, y, z);
export const ball = (rx, ry, rz, x, y, z) => clean(new THREE.SphereGeometry(1, 36, 24)).scale(rx, ry, rz).translate(x, y, z);
/** profile [z, radius] spun around the wheel axis */
export const spin = (prof, seg = 72) => clean(new THREE.LatheGeometry(prof.map(([z, r]) => new THREE.Vector2(r, z)), seg)).rotateX(Math.PI / 2);
export const merge = a => mergeGeometries(a.map(g => { const c = g.index ? g : mergeVertices(g); c.deleteAttribute('uv'); return c; }));

/** mudguard: arc around the wheel, angles in degrees from +x, anticlockwise */
export const guard = (cx, cy, r, a0, a1, w, { crown = 0.03, taper = [0.6, 0.5], lip = 0.05, lift = 0 } = {}) => {
  const A = 48, K = 20, pos = [], idx = [];
  for (let i = 0; i <= A; i++) {
    const t = i / A, a = (a0 + (a1 - a0) * t) * Math.PI / 180, e = Math.min(1, taper[0] + (1 - taper[0]) * Math.sqrt(Math.min(1, t / 0.35)), taper[1] + (1 - taper[1]) * Math.sqrt(Math.min(1, (1 - t) / 0.35)));
    for (let k = 0; k <= K; k++) {
      const s = k / K * 2 - 1, z = w * e * Math.sin(s * Math.PI / 2), rr = r + lift * Math.abs(t - 0.5) * 2 + crown * (1 - Math.abs(s) ** 2.4) - lip * e * Math.max(0, Math.abs(s) - 0.62) / 0.38;
      pos.push(cx + rr * Math.cos(a), cy + rr * Math.sin(a), z);
    }
  }
  for (let i = 0; i < A; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; a1 > a0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
