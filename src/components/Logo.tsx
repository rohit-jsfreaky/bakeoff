/** The Bakeoff mark: three bars, one ahead. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0f172a" />
      <rect x="5" y="6.5" width="14" height="2.6" rx="1.3" fill="#4ade80" />
      <rect x="5" y="10.7" width="9" height="2.6" rx="1.3" fill="#ffffff" />
      <rect x="5" y="14.9" width="11" height="2.6" rx="1.3" fill="#ffffff" />
    </svg>
  );
}
