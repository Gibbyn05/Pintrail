export function PinIcon() {
  return (
    <svg viewBox="0 0 24 30" aria-hidden="true">
      <path d="M12 1C5.9 1 1 5.7 1 11.7 1 19.4 12 29 12 29s11-9.6 11-17.3C23 5.7 18.1 1 12 1z" />
      <circle cx="12" cy="11.5" r="4" />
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
