'use client';

interface BroBurstProps {
  active: boolean;
  double?: boolean;
}

const particles = [
  { dx: '-28px', dy: '-26px', delay: '0ms', size: 12 },
  { dx: '26px', dy: '-24px', delay: '35ms', size: 10 },
  { dx: '-34px', dy: '4px', delay: '50ms', size: 8 },
  { dx: '34px', dy: '2px', delay: '20ms', size: 9 },
  { dx: '0px', dy: '-34px', delay: '15ms', size: 11 },
];

export default function BroBurst({ active, double }: BroBurstProps) {
  if (!active) return null;

  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-visible ${double ? "double-bro" : ""}`}
    >
      <span className="sparkle-pop absolute -top-6 whitespace-nowrap rounded-full bg-[var(--accent)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--accent-ink)] shadow-sm">
        {double ? "Double Bro!" : "+1 Bro"}
      </span>

      {particles.map((p, idx) => (
        <svg
          key={idx}
          width={p.size}
          height={p.size}
          viewBox="0 0 24 24"
          fill="none"
          style={
            {
              '--burst-x': p.dx,
              '--burst-y': p.dy,
              animationDelay: p.delay,
            } as React.CSSProperties
          }
          className="bro-spark-particle absolute"
        >
          <path
            d="M12 1C13 8.5 15.5 11 23 12C15.5 13 13 15.5 12 23C11 15.5 8.5 13 1 12C8.5 11 11 8.5 12 1Z"
            fill="#FFCA28"
            stroke="#F5B700"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </span>
  );
}
