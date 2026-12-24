// Shared by the two heading color effects: HeadingLetters (mouse) and
// HeadingSweep (touch). Color is painted with the CSS Custom Highlight API over
// ranges of the existing text, so the headings themselves are never changed.
export const HEADINGS = "main h1, main h2";
export const MIN_SIZE = 28; // px: page titles and big section headings only
export const STEPS = 4; // color steps between the heading's color and the accent

// Which way a letter fades: ordinary letters on light or dark sections turn
// orange, and letters already orange turn ink or paper. The names match the
// ::highlight rules in effects.css.
export type Tone = "light" | "dark" | "ink" | "paper";
const TONES: Tone[] = ["light", "dark", "ink", "paper"];

export type Paint = { add: (r: Range) => void; clear: () => void };
export type Glyph = { range: Range; tone: Tone };

const isAccent = (rgb: number[]) => rgb[0] > 200 && rgb[1] > 60 && rgb[1] < 130 && rgb[2] < 80;
const rgbOf = (el: Element) => (getComputedStyle(el).color.match(/\d+/g) ?? []).map(Number);

// Every visible letter of a heading, in reading order.
export function glyphs(heading: Element): Glyph[] {
  const own = rgbOf(heading);
  const light = own[0] + own[1] + own[2] > 450; // a heading on a dark section
  const found: Glyph[] = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const orange = isAccent(rgbOf(node.parentElement!));
    const tone: Tone = orange ? (light ? "paper" : "ink") : light ? "dark" : "light";
    let at = 0;
    for (const char of Array.from(node.textContent ?? "")) {
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, (at += char.length));
      if (char.trim()) found.push({ range, tone });
    }
  }
  return found;
}

// Registers one highlight per tone and step, keyed "letters-<tone>-<step>".
// Null where the browser has no Highlight API: headings stay ordinary.
export function openPaints(): { paints: Map<string, Paint>; close: () => void } | null {
  const registry = (window.CSS as unknown as { highlights?: Map<string, Paint> })?.highlights;
  const Highlight = (window as unknown as { Highlight?: new () => Paint }).Highlight;
  if (!registry || !Highlight) return null;
  const paints = new Map<string, Paint>();
  TONES.forEach((tone) => {
    for (let step = 1; step <= STEPS; step++) {
      const paint = new Highlight();
      paints.set(`letters-${tone}-${step}`, paint);
      registry.set(`letters-${tone}-${step}`, paint);
    }
  });
  return { paints, close: () => paints.forEach((_, name) => registry.delete(name)) };
}
