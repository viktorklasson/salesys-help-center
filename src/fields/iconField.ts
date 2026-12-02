import type { TextField } from 'payload';

import { icons } from '../icons';
import { findFontAwesomeIcon } from '../lib/fontAwesome';

/**
 * The icon of a guide or API category: the name of any free Font Awesome icon, as written on
 * fontawesome.com, or one of the site's own icons (icons.ts). Drawn on the site by components/CmsIcon.
 */
export function iconField(defaultValue: string): TextField {
  return {
    name: 'icon',
    label: 'Ikon',
    type: 'text',
    defaultValue,
    admin: {
      position: 'sidebar',
      placeholder: 'fa-solid fa-house',
      description: `Namnet på en gratisikon från fontawesome.com, t.ex. house, fa-regular fa-bell eller fa-brands fa-github. Sajtens egna ikoner fungerar också: ${Object.keys(icons).join(', ')}.`,
    },
    // Runs on the server, so the icon packs never reach the admin panel's browser code
    validate: (value: string | null | undefined) => {
      if (!value?.trim() || value in icons || findFontAwesomeIcon(value)) {
        return true;
      }
      return `Hittar ingen ikon som heter "${value}". Kontrollera namnet på fontawesome.com och att ikonen är gratis (inte Pro).`;
    },
  };
}
