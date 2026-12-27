// Shared builder for the barred windows. Sizes are fractions of the outer frame height.
import * as THREE from 'three';
import { Kit, box, cyl, mats, rod, turnGrain } from './_shared.js';

/**
 * Fixed outer frame with round steel bars in front of closed, glazed sashes.
 * The frame front is at z = 0 (inside wall surface) and everything else sits behind it.
 */
export function barredWindow({
  sashes, openingWidth, border, mullion, bars, barRadius, barStart, barEnd,
  stile, panes, paneTop, paneBottom, rail, sashMaterial, glass, sill = null,
}) {
  const kit = new Kit();
  const white = mats.white();
  const steel = mats.steel();
  const depth = 0.075;
  const height = 1;
  const width = sashes * openingWidth + (sashes - 1) * mullion + border * 2;
  const openingHeight = height - border * 2;
  const top = height / 2 - border;

  for (const s of [-1, 1]) {
    kit.add(white, box(width, border, depth), { p: [0, s * (height - border) / 2, -depth / 2] });
    kit.add(white, box(border, openingHeight, depth), { p: [s * (width - border) / 2, 0, -depth / 2] });
  }

  for (let i = 0; i < sashes; i++) {
    const x = -width / 2 + border + openingWidth / 2 + i * (openingWidth + mullion);
    if (i > 0) kit.add(white, box(mullion, openingHeight, depth), { p: [x - (openingWidth + mullion) / 2, 0, -depth / 2] });

    // Bars sit in front of the sash.
    for (let b = 0; b < bars; b++) {
      const t = bars === 1 ? 0.5 : barStart + ((barEnd - barStart) * b) / (bars - 1);
      kit.add(steel, cyl(barRadius, barRadius, openingWidth, 8, true), { p: [x, top - t * openingHeight, -0.026], r: [0, 0, Math.PI / 2] });
    }

    // Closed sash behind the bars.
    const z = -depth + 0.012;
    const t = 0.022;
    const glassWidth = openingWidth - stile * 2;
    for (const s of [-1, 1]) {
      kit.add(sashMaterial, box(stile, openingHeight, t), { p: [x + s * (openingWidth - stile) / 2, 0, z] });
    }
    const glassTop = top - paneTop * openingHeight;
    const glassBottom = top - paneBottom * openingHeight;
    const railH = rail * openingHeight;
    const paneH = (glassTop - glassBottom - railH * (panes - 1)) / panes;
    const cross = (yTop, yBottom) => kit.add(sashMaterial, turnGrain(box(glassWidth, yTop - yBottom, t)), { p: [x, (yTop + yBottom) / 2, z] });
    cross(top, glassTop);
    cross(glassBottom, -top);
    for (let k = 0; k < panes; k++) {
      const yTop = glassTop - k * (paneH + railH);
      kit.add(glass, new THREE.PlaneGeometry(glassWidth, paneH), { p: [x, yTop - paneH / 2, z] });
      if (k < panes - 1) cross(yTop - paneH, yTop - paneH - railH);
    }

    // Stay hook resting on the bottom of the frame.
    const hx = x - openingWidth * 0.28;
    kit.add(steel, rod([[hx, -top + 0.02, -0.05], [hx - 0.03, -top + 0.008, -0.02], [hx - 0.05, -top + 0.005, 0.004], [hx - 0.056, -top - 0.009, 0.006]], 0.0022, 6, 4));
  }

  if (sill) kit.add(sill, box(width + 0.006, 0.02, 0.1), { p: [0, -height / 2 - 0.01, -0.02] });
  return kit.build();
}
