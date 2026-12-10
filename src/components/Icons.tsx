// Icônes dessinées à la main (traits fins, arrondis).
type P = { size?: number };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function IconInstagram({ size = 20 }: P) {
  return (
    <svg {...base(size)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function IconWhatsApp({ size = 20 }: P) {
  return (
    <svg {...base(size)}>
      <path d="M4 20l1.2-4.1A8 8 0 1 1 8.2 18.9L4 20z" />
      <path d="M9.2 8.8c.2 2.6 2.4 4.9 5 5.2.5.1 1.2-.5 1.3-1l-1.6-.9-.8.6c-1-.4-1.8-1.2-2.2-2.1l.6-.8-.9-1.6c-.5.1-1.1.9-1.4 1.6z" />
    </svg>
  );
}

export function IconFleche({ size = 18 }: P) {
  return (
    <svg {...base(size)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconSac({ size = 22 }: P) {
  return (
    <svg {...base(size)}>
      <path d="M5.5 8.5h13l-1 11h-11z" />
      <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
    </svg>
  );
}
