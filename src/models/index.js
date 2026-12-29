// Registry of the house item models.
//
//   import { createItem } from './models/index.js';
//   const lamp = createItem('light1', { scale: 'metres' });
//   lamp.object.position.set(...);   // the origin is the mounting point
//   scene.add(lamp.object);
//   lamp.setOn(false);               // lights only
//
// Common options:
//   scale       'unit' (longest side is 1, default), 'metres' (estimated real size), or a number of metres
//   on          lights: starting state. Default is meta.defaultOn, which is true.
//   glow        lights: soft glow on the wall behind wall lights. Default true, and very cheap.
//   pointLight  lights: adds one real PointLight. Default false. Keep the total in view small on phones.
//
// Every size is an estimate. meta.realSizeMetres stays null until the owner measures the item.
import * as light1 from './light1.js';
import * as light2 from './light2.js';
import * as light3 from './light3.js';
import * as light4 from './light4.js';
import * as light5 from './light5.js';
import * as light6 from './light6.js';
import * as object1 from './object1.js';
import * as window1 from './window1.js';
import * as window2 from './window2.js';
import * as bathroomWindow from './bathroomWindow.js';
import * as cupboard from './cupboard.js';
import * as balconyGrill from './balconyGrill.js';
import { bathroomModels } from './bathroom.js';
import * as washCounter from './washCounter.js';
import { kitchenModels } from './kitchen.js';
import * as workSink from './workSink.js';

const modules = [
  light1, light2, light3, light4, light5, light6,
  object1, window1, window2, bathroomWindow, cupboard, balconyGrill, washCounter, workSink, ...bathroomModels, ...kitchenModels,
];

/** id -> { meta, create } */
export const items = Object.fromEntries(modules.map((m) => [m.meta.id, { meta: m.meta, create: m.create }]));

export function createItem(id, options) {
  // Accepts 'Light1' as well as 'light1', because the floor data uses the folder names.
  const item = items[id] || modules.find((m) => m.meta.folder === id);
  if (!item) throw new Error(`Unknown house item: ${id}`);
  return item.create(options);
}

export { countTriangles } from './_shared.js';
