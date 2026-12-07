/**
 * The dashboard's only icon set: four 24px outline glyphs drawn at one stroke
 * weight (paths from Lucide, ISC licence). Decorative, so hidden from
 * assistive tech; the adjacent text carries the meaning.
 */
const PATHS = {
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  spinner: <path d="M21 12a9 9 0 1 1-6.219-8.56" />,
  chevron: <path d="m6 9 6 6 6-6" />,
} as const;

interface IconProps {
  name: keyof typeof PATHS;
  className?: string;
}

export default function Icon({ name, className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}
