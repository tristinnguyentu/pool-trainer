// Photos for the Basics articles, one at the top of an article where a photo shows something the drawings in ./figures
// do not. The files live in the repo (no hotlinking) and come from Wikimedia Commons under licenses that allow
// redistribution with attribution; the credit line for each photo is rendered under it and links back to the Commons
// file page.

import stanceImg from '../assets/basics/stance.jpg';

export interface BasicsHero {
  src: string;
  alt: string;
  /** Attribution line: author · license · source. */
  credit: string;
  /** Link to the source file page (license details live there). */
  href: string;
}

export const BASICS_HEROES: Record<string, BasicsHero> = {
  'stance-posture': {
    src: stanceImg,
    alt: 'A professional down on a shot: chin low over the cue, eyes level, bridge arm reaching forward',
    credit: 'Christian Werner · CC BY 3.0 · Wikimedia Commons',
    href: 'https://commons.wikimedia.org/wiki/File:MC2008_M10_015_-_Shane_van_Boening.JPG',
  },
};
