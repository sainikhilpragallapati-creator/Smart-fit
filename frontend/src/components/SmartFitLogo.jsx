export default function SmartFitLogo({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="url(#smartfit-grad)" />
      <path
        d="M14.5 11.5L20 15L25.5 11.5L31 15.5L28.5 21L26 19.5V29.5H14V19.5L11.5 21L9 15.5L14.5 11.5Z"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 23.5H23.5M18 21.5V25.5M22 21.5V25.5"
        stroke="#99F6E4"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="smartfit-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F46E5" />
          <stop offset="1" stopColor="#0D9488" />
        </linearGradient>
      </defs>
    </svg>
  );
}
