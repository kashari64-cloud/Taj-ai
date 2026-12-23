interface TajLogoProps {
  size?: number;
  className?: string;
}

export function TajLogo({ size = 24, className = '' }: TajLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5.5 22.5L4 11l6.8 5.2L16 6.5l5.2 9.7L28 11l-1.5 11.5H5.5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M6.5 26h19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="18.2" r="1.6" fill="currentColor" />
    </svg>
  );
}
