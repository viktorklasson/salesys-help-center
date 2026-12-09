import React from 'react';

import { FALLBACK_ICON } from '@/lib/constants';
import { findFontAwesomeIcon } from '@/lib/fontAwesome';
import type { CmsIconProps } from '@/types/components';

export function CmsIcon({ name, size, className }: CmsIconProps) {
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
