// Decorative wherever it appears: the catch and loading say it in words.
const PokeBall = ({
  className,
  size,
}: {
  className?: string;
  size?: number;
}) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    aria-hidden="true"
    className={className}
  >
    <circle cx="32" cy="32" r="28" fill="#fff" />
    <path d="M4 32a28 28 0 0 1 56 0z" fill="#ef4444" />
    <circle
      cx="32"
      cy="32"
      r="28"
      fill="none"
      stroke="#1b2440"
      strokeWidth="4"
    />
    <path d="M4 32h56" stroke="#1b2440" strokeWidth="4" />
    <circle
      cx="32"
      cy="32"
      r="8"
      fill="#fff"
      stroke="#1b2440"
      strokeWidth="4"
    />
  </svg>
);

export default PokeBall;
