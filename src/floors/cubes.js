// Three open cubes that hang at the wall end between hall and dining: two under the beam, one below them against the wall.
// Read off hall1 (8), hall1 dinning area (1), (4), (5) and its ceiling (2): a black body as deep as the wall, light insides,
// a cream or brown rim around every cube, and walnut boards on the open sides and underneath.
const CREAM_RIM = '#ddd6c9', INSIDE = '#cbc4b9';
// y: face of the wall end. top: underside of the beam. x0, x1: the two faces of the wall.
export function hangingCubes({ y = 2.55, top = 2.93, x0 = -0.15, x1 = 0 } = {}) {
  const C = 0.34, IN = 0.028, E = 0.016, T = 0.02, out = [];
  const a = y + E, b = a + C, c = b + IN, d = c + C, hi = top - E, mid = hi - C, lowTop = mid - IN, low = lowTop - C;
  const put = (look, xa, xb, ya, yb, za, zb) => out.push({ x: xa, y: ya, z: za, w: xb - xa, d: yb - ya, h: zb - za, ...(look[0] === '#' ? { color: look } : { mat: look }) });
  // Black body
  const K = (ya, yb, za, zb) => put('black', x0 + 0.004, x1 - 0.004, ya, yb, za, zb);
  K(y, a, low - E, top); K(a, d + E, hi, top); K(b, c, mid - E, hi); K(b, b + E, low - E, mid - E); K(a, b, lowTop, mid); K(c, d + E, mid - E, mid); K(d, d + E, mid, hi); K(a, b, low - E, low);
  // Insides and rims
  for (const [ya, yb, za, zb, rim] of [[a, b, mid, hi, 'walnut'], [c, d, mid, hi, CREAM_RIM], [a, b, low, lowTop, CREAM_RIM]]) {
    const ring = (look, xa, xb, t) => { put(look, xa, xb, ya, yb, za, za + t); put(look, xa, xb, ya, yb, zb - t, zb); put(look, xa, xb, ya, ya + t, za + t, zb - t); put(look, xa, xb, yb - t, yb, za + t, zb - t); };
    ring(INSIDE, x0 + 0.006, x1 - 0.006, 0.013); ring(rim, x0 - 0.003, x0 + 0.007, 0.02); ring(rim, x1 - 0.007, x1 + 0.003, 0.02);
  }
  // Walnut boards: under and beside the lower cube, under and beside the outer cube
  const W = (ya, yb, za, zb) => put('walnut', x0 - 0.005, x1 + 0.005, ya, yb, za, zb), u = low - E, v = mid - E, s = b + E;
  W(y, s + T, u - T, u); W(s, s + T, u, v - T); W(s, d + E + T, v - T, v); W(d + E, d + E + T, v, top);
  return out;
}
