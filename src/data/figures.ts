// The Lab's projects as single paper cut-outs, for the home page and the Lab's hillside.
// Each line says what the project is for, in words the project or its summary already uses.
import type { ImageMetadata } from 'astro';
import tarsier from '../assets/scenes/tao-po/tarsier.webp';
import coat from '../assets/scenes/tugnaw/4.webp';
import sheet from '../assets/scenes/sampay/yes.webp';
import rider from '../assets/scenes/ride/rider.webp';
import cloth from '../assets/scenes/habi/hablon.webp';
import land from '../assets/scenes/rain/land.webp';
import isle from '../assets/scenes/brownout/lit.webp';

export interface Figure {
  id: string;
  name: string;
  line: string;
  src: ImageMetadata;
  /** Height next to the others, so nothing looks out of scale. */
  tall: number;
}

export const FIGURES: Figure[] = [
  { id: 'tao-po', name: 'Tao Po', line: 'Keeps knocking until your app answers', src: tarsier, tall: 1.12 },
  { id: 'tugnaw', name: 'Tugnaw', line: 'How cold is it up there?', src: coat, tall: 1.02 },
  { id: 'sampay', name: 'Sampay', line: 'Can I hang my laundry today?', src: sheet, tall: 0.9 },
  { id: 'the-long-ride', name: 'The Long Ride', line: 'Pass your LTO exam on the road', src: rider, tall: 1.04 },
  { id: 'habi', name: 'Habi', line: 'Weave a Filipino cloth', src: cloth, tall: 1 },
  { id: 'cagayan-basin-corridor', name: 'Where the rain goes', line: 'Why Cagayan de Oro floods', src: land, tall: 1.02 },
  { id: 'brownout', name: 'Brownout', line: 'Keep an island city lit', src: isle, tall: 0.84 },
];
