// Which pop-up belongs to which project, and what its pull-tab says before each pull.
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import Kivora from './Kivora.astro';
import Cepalco from './Cepalco.astro';
import Brownout from './Brownout.astro';
import Portfolio from './Portfolio.astro';
import TaoPo from './TaoPo.astro';
import Tugnaw from './Tugnaw.astro';
import Sampay from './Sampay.astro';
import LongRide from './LongRide.astro';
import Habi from './Habi.astro';
import Rain from './Rain.astro';

export interface Scene {
  Art: AstroComponentFactory;
  /** Height of the back page and depth of the floor, in hundredths of the stage's width. */
  back?: number;
  floor?: number;
  pull?: string[];
  steps?: number;
}

const SCENES: Record<string, Scene> = {
  kivora: { Art: Kivora, back: 44, floor: 34, pull: ['Sell out a dish', 'Bring it back'] },
  cepalco: { Art: Cepalco, back: 35, floor: 32, pull: ['Send a ticket', 'Take it back'] },
  brownout: { Art: Brownout, back: 41, floor: 32, pull: ['Cut the power', 'Turn it back on'] },
  portfolio: { Art: Portfolio, back: 45, floor: 34, pull: ['Pull the layers apart', 'Put them back'] },
  'tao-po': { Art: TaoPo, back: 38, floor: 36, pull: ['Open the gate', 'Close the gate'] },
  tugnaw: { Art: Tugnaw, back: 42, floor: 30, pull: ['Zip up', 'Unzip'] },
  sampay: { Art: Sampay, back: 43, floor: 30, pull: ['Make it rain', 'Bring back the sun'] },
  'the-long-ride': { Art: LongRide, back: 39, floor: 34, pull: ['Ride up the road', 'Ride back'] },
  habi: { Art: Habi, back: 42, floor: 30, pull: ['Next cloth', 'Next cloth', 'Next cloth'], steps: 3 },
  'cagayan-basin-corridor': { Art: Rain, back: 40, floor: 32, pull: ['Follow a drop', 'Start again'] },
};

export const sceneFor = (id: string): Scene | undefined => SCENES[id];
