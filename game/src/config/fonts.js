// Font stacks: a bookish serif for headings, a clean sans for readouts. All are local system fonts.

export const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
export const SANS = '"Trebuchet MS", "DejaVu Sans", "Liberation Sans", Arial, sans-serif';
export const MONO = '"DejaVu Sans Mono", "Liberation Mono", Menlo, monospace';

export function font(size, family = SANS, weight = '') {
  return `${weight ? weight + ' ' : ''}${Math.round(size)}px ${family}`;
}
