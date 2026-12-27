// Balcony grill: L-shaped black steel railing with a wooden handrail.
import { Kit, box, finish, mats, turnGrain } from './_shared.js';

export const meta = {
  id: 'balconyGrill',
  folder: 'balcony grill design',
  name: 'Black steel balcony railing with wooden handrail',
  kind: 'railing',
  mount: 'floor',
  origin: 'Outer corner of the L, on top of the kerb. The long run goes along -X and faces out along +Z. The short run goes back along -Z.',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 1.74,
  metresPerBuildUnit: 0.125,
  estimateBasis: 'Low confidence. Bar spacing taken as 0.125 m, which makes the railing about 0.87 m tall. Proportions from top floor/top floor (1).jpg, bar count from Outside ( Final )/outside (4).jpg',
  sourcePhotos: ['balcony grill design/balcony grill design (1).jpg', 'balcony grill design/balcony grill design (2).jpg'],
  options: {
    longBars: 'Bars on the long run after the corner bar. Default 13.',
    mirror: 'Default false. True puts the long run along +X instead, for a corner on the other side.',
    shortBars: 'Bars on the short run after the corner bar. Default 5. Use 0 for a straight railing.',
  },
  placement: [
    { status: 'inferred', room: 'top floor', surface: 'floor', count: 1, position: 'Corner balcony, on the low kerb. The short run meets the wood-look cladding.', photo: 'top floor/top floor (1).jpg' },
    { status: 'inferred', room: 'room2 balcony', surface: 'floor', count: 1, position: 'Same design along the balcony. The bar count there has not been counted.', photo: 'Room2/room2 balcony/room2 balcony (1).jpg' },
    { status: 'inferred', room: 'room3 balcony', surface: 'floor', count: 1, position: 'Same design along the balcony. The bar count there has not been counted.', photo: 'Room3/room3 balcony/room3 balcony (5).jpg' },
  ],
};

export function create(options = {}) {
  const longBars = options.longBars ?? 13;
  const shortBars = options.shortBars ?? 5;
  const kit = new Kit();
  const black = mats.black();
  const wood = mats.handrail();
  const dir = options.mirror ? 1 : -1;

  // Build units: 1 is the distance between two bars.
  const bar = 0.17;
  const leg = 0.7;
  const flat = 0.24;
  const clear = 4.8;
  const gap = 0.62;
  const bottomY = leg + flat / 2;
  const topY = leg + flat + clear + flat / 2;
  const handY = topY + flat / 2 + gap + 0.19;

  /** One straight run. `place` maps distance along the run to a position. */
  const run = (count, postAt, length, along) => {
    const rail = (material, y, h, d) => {
      const g = along === 'x' ? box(length, h, d) : box(d, h, length);
      if (material === wood) turnGrain(g);
      kit.add(material, g, { p: along === 'x' ? [(dir * length) / 2, y, 0] : [0, y, -length / 2] });
    };
    rail(black, bottomY, flat, 0.34);
    rail(black, topY, flat, 0.34);
    rail(wood, handY, 0.38, 0.5);
    for (let i = 0; i <= count; i++) {
      if (i === 0 && along === 'z') continue; // the corner bar belongs to the long run
      const post = i > 0 && i % 5 === postAt;
      const y0 = post ? 0 : leg + flat;
      const y1 = post ? handY - 0.19 : topY - flat / 2;
      kit.add(black, box(bar, y1 - y0, bar), { p: along === 'x' ? [dir * i, (y0 + y1) / 2, 0] : [0, (y0 + y1) / 2, -i] });
    }
  };
  run(longBars, 4, longBars + 0.7, 'x');
  if (shortBars > 0) run(shortBars, 3, shortBars + 0.9, 'z');

  // Square the outside corner of the rails.
  for (const [material, y, h, d] of [[black, bottomY, flat, 0.34], [black, topY, flat, 0.34], [wood, handY, 0.38, 0.5]]) {
    kit.add(material, box(d / 2, h, d), { p: [(-dir * d) / 4, y, 0] });
    if (shortBars > 0) kit.add(material, box(d / 2, h, d / 2), { p: [(dir * d) / 4, y, d / 4] });
  }
  return finish(meta, kit.build(), options);
}
