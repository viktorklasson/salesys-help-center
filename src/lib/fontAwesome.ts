import type { IconDefinition, IconPack } from '@fortawesome/fontawesome-common-types';
import { fab } from '@fortawesome/free-brands-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fas } from '@fortawesome/free-solid-svg-icons';

/**
 * The free Font Awesome icons (fontawesome.com), looked up by the name shown on the site. Only used on
 * the server: the site renders the icon's SVG directly, so visitors never download the icon packs.
 */

type Style = 'solid' | 'regular' | 'brands';

// How the style can be written, e.g. "fa-solid fa-house" or the older "fas fa-house"
const STYLE_WORDS: Record<string, Style> = {
  'fa-solid': 'solid',
  fas: 'solid',
  solid: 'solid',
  'fa-regular': 'regular',
  far: 'regular',
  regular: 'regular',
  'fa-brands': 'brands',
  fab: 'brands',
  brands: 'brands',
};

/** Every icon in a pack by its name, and by its older names (e.g. "home" for "house") */
function indexPack(pack: IconPack) {
  const byName = new Map<string, IconDefinition>();
  for (const definition of Object.values(pack)) {
    byName.set(definition.iconName, definition);
  }
  for (const definition of Object.values(pack)) {
    for (const alias of definition.icon[2]) {
      if (typeof alias === 'string' && !byName.has(alias)) {
        byName.set(alias, definition);
      }
    }
  }
  return byName;
}

const iconsByStyle: Record<Style, Map<string, IconDefinition>> = {
  solid: indexPack(fas),
  regular: indexPack(far),
  brands: indexPack(fab),
};

/**
 * A free Font Awesome icon by name, written as on fontawesome.com: "house", "fa-house",
 * "fa-solid fa-house", "fa-regular fa-bell" or "fa-brands fa-github". Without a style, solid is
 * tried first, then regular, then brands.
 */
export function findFontAwesomeIcon(input: string): IconDefinition | undefined {
  const words = input.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const style = words.map((word) => STYLE_WORDS[word]).find(Boolean);
  const name = words.find((word) => !STYLE_WORDS[word])?.replace(/^fa-/, '');
  if (!name) {
    return undefined;
  }
  if (style) {
    return iconsByStyle[style].get(name);
  }
  return (
    iconsByStyle.solid.get(name) ?? iconsByStyle.regular.get(name) ?? iconsByStyle.brands.get(name)
  );
}
