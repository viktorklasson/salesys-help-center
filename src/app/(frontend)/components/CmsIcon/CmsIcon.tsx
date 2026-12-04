import React from 'react';

import { findFontAwesomeIcon } from '@/lib/fontAwesome';

type Props = {
  /** The name picked in the CMS: a free Font Awesome icon */
  name: string | null | undefined;
  size: number;
  className?: string;
};

/** Shown for names that aren't a free Font Awesome icon */
const FALLBACK_ICON = 'circle-question';

/**
 * An icon picked in the CMS, looked up among the free Font Awesome icons and drawn as an inline SVG.
 * Unknown names get a question mark.
 */
export function CmsIcon({ name, size, className }: Props) {
  const definition = (name && findFontAwesomeIcon(name)) || findFontAwesomeIcon(FALLBACK_ICON)!;

  const [width, height, , , path] = definition.icon;
  // Font Awesome fills its whole box; a margin keeps it in proportion with the site's other icons
  const margin = Math.max(width, height) * 0.1;
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      height={size}
      viewBox={`${-margin} ${-margin} ${width + margin * 2} ${height + margin * 2}`}
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {(Array.isArray(path) ? path : [path]).map((d) => (
        <path d={d} key={d} />
      ))}
    </svg>
  );
}
