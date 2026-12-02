import { CircleHelp } from 'lucide-react';
import React from 'react';

import { icons, type IconName } from '@/icons';
import { findFontAwesomeIcon } from '@/lib/fontAwesome';

type Props = {
  /** The name picked in the CMS: a built-in icon (icons.ts) or a free Font Awesome icon */
  name: string | null | undefined;
  size: number;
  /** Line width of the built-in icons; Font Awesome icons are filled */
  strokeWidth?: number;
  className?: string;
};

/**
 * An icon picked in the CMS. The built-in names keep their own icons; any other name is looked up
 * among the free Font Awesome icons and drawn as an inline SVG. Unknown names get a question mark.
 */
export function CmsIcon({ name, size, strokeWidth, className }: Props) {
  const BuiltIn = icons[name as IconName]?.icon;
  if (BuiltIn) {
    return <BuiltIn className={className} size={size} strokeWidth={strokeWidth} />;
  }

  const definition = name ? findFontAwesomeIcon(name) : undefined;
  if (!definition) {
    return <CircleHelp className={className} size={size} strokeWidth={strokeWidth} />;
  }

  const [width, height, , , path] = definition.icon;
  // Font Awesome fills its whole box, the built-in icons leave a margin; add one so both look the same size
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
