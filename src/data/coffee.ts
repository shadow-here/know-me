// Photos of my coffees, in the order they appear. The first is shown large.
// To add one, put a 4:5 WebP in src/coffee and describe it here for people who can't see it.
const files = import.meta.glob<string>('../coffee/*.webp', { eager: true, query: '?url', import: 'default' });
const shot = (name: string, alt: string) => ({ src: files[`../coffee/${name}.webp`]!, alt });

export const coffees = [
  shot('pink', 'A double-walled glass on a railing, with a pink layer, dark coffee above it and golden foam on top'),
  shot('amber', 'A glass mug held up to the sky, with dark coffee and foam floating on a clear amber layer'),
  shot('glow', 'A glass of bright orange-red coffee, lit from behind on a dark desk'),
  shot('sunset', 'A glass mug at sunset, its coffee fading from orange to deep red'),
  shot('iced', 'Iced coffee over a golden, fizzing layer in a double-walled glass'),
  shot('ruby', 'A frosted glass mug of dark coffee with a bright red layer at the bottom'),
];
