interface BrandLogoProps {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export default function BrandLogo({ className = 'h-8 w-auto' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 644 517"
      fill="none"
      role="img"
      aria-label="Bro"
      className={`text-[var(--ink)] ${className}`}
    >
      {/* Speech bubble */}
      <path
        d="M214 140H436C485.7 140 526 180.3 526 230V314C526 363.7 485.7 404 436 404H262L180 468C171.8 474.4 160 468.5 160 458.1V394.6C137.4 378.4 124 351.8 124 322V230C124 180.3 164.3 140 214 140Z"
        stroke="currentColor"
        strokeWidth="28"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* "b" */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M180 198C180 190.3 186.3 184 194 184C201.7 184 208 190.3 208 198V254C216.2 246 227.6 241 240.5 241C269.5 241 292 264.2 292 294C292 323.8 269.5 347 240.5 347C226.4 347 214.2 341.2 206 332V334C206 341.2 200.2 347 193 347C185.8 347 180 341.2 180 334V198ZM236 267C219.4 267 207 279 207 294C207 309 219.4 321 236 321C252.6 321 264 309 264 294C264 279 252.6 267 236 267Z"
        fill="currentColor"
      />

      {/* "r" */}
      <path
        d="M312 256C312 248.3 318.3 242 326 242C333.7 242 340 248.3 340 256V261C346.6 248.8 358.8 242 372.5 242C380.5 242 387 248.3 387 256C387 263.5 381.1 269.4 373.5 269.8C354.5 270.8 340 282.5 340 303V333C340 340.7 333.7 347 326 347C318.3 347 312 340.7 312 333V256Z"
        fill="currentColor"
      />

      {/* "o" */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M442 241C472.4 241 496 264.2 496 294C496 323.8 472.4 347 442 347C411.6 347 388 323.8 388 294C388 264.2 411.6 241 442 241ZM442 267C426.5 267 415 279 415 294C415 309 426.5 321 442 321C457.5 321 469 309 469 294C469 279 457.5 267 442 267Z"
        fill="currentColor"
      />

      {/* Sparkles */}
      <path
        d="M128 6C133.5 54 147 73 194 81.5C147 90 133.5 109 128 157C122.5 109 109 90 62 81.5C109 73 122.5 54 128 6Z"
        fill="#FFCA28"
        stroke="#F5B700"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M53 130C57 163 66 176 98 182C66 188 57 201 53 234C49 201 40 188 8 182C40 176 49 163 53 130Z"
        fill="#FFCA28"
        stroke="#F5B700"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M582.5 323C587 364 597 381 630 388.5C597 396 587 413 582.5 454C578 413 568 396 535 388.5C568 381 578 364 582.5 323Z"
        fill="#FFCA28"
        stroke="#F5B700"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M509 427C512 454 519 465 544 470.5C519 476 512 487 509 514C506 487 499 476 474 470.5C499 465 506 454 509 427Z"
        fill="#FFCA28"
        stroke="#F5B700"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
