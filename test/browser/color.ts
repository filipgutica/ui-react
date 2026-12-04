/** Rendered colours for contrast checks: the browser resolves tokens, color-mix(), and alpha; a canvas composites them. */
type Rgb = [number, number, number];

const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;

/** Paints the layers bottom first and reads the resulting pixel. */
const composite = (layers: string[]): Rgb => {
  context.clearRect(0, 0, 1, 1);
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
};

const isTransparent = (color: string) => color === 'rgba(0, 0, 0, 0)' || color === 'transparent';

/** The backgrounds behind an element, page first, ending with its own. */
const backdrop = (element: Element): string[] => {
  const layers: string[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const background = getComputedStyle(node).backgroundColor;
    if (!isTransparent(background)) layers.unshift(background);
  }
  return layers;
};

const luminance = (rgb: Rgb) =>
  rgb
    .map((channel) => channel / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, index) => sum + c * [0.2126, 0.7152, 0.0722][index]!, 0);

const ratio = (a: Rgb, b: Rgb) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

/** WCAG contrast of an element's text (or the given property, such as SVG fill) over everything painted behind it. */
export const contrastOf = (element: Element, property: 'color' | 'fill' | 'stroke' | 'border-top-color' = 'color'): number => {
  const layers = backdrop(element);
  const behind = composite(layers);
  const ink = composite([...layers, getComputedStyle(element).getPropertyValue(property)]);
  return Math.round(ratio(ink, behind) * 100) / 100;
};
