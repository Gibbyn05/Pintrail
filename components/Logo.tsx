// Pintrail-merket: en blå pille bak og en svart «P» foran. Tegnet som SVG, så det er skarpt i alle størrelser.
export function PinIcon() {
  return (
    <svg viewBox="508 264 517 517" aria-hidden="true">
      <defs>
        <mask id="ptm" maskUnits="userSpaceOnUse" x="508" y="264" width="517" height="517">
          <rect x="508" y="264" width="517" height="517" fill="#fff" />
          <path d="M654.5 446V697A63.75 63.75 0 0 1 527 697V499.5A103.5 103.5 0 0 1 630.5 396H759.5A103.5 103.5 0 0 1 759.5 603H654.5Z" fill="#000" stroke="#000" strokeWidth="19" />
        </mask>
      </defs>
      <path d="M779.5 284H880A125 125 0 0 1 880 534H779.5A125 125 0 0 1 779.5 284Z" fill="none" className="pt-b" stroke="#0032D7" strokeWidth="19" mask="url(#ptm)" />
      <path d="M654.5 446V697A63.75 63.75 0 0 1 527 697V499.5A103.5 103.5 0 0 1 630.5 396H759.5A103.5 103.5 0 0 1 759.5 603H654.5" fill="none" stroke="currentColor" strokeWidth="19" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <a className="logo" href={href} aria-label="Pintrail">
      <PinIcon />
      <span>Pintrail</span>
    </a>
  );
}
