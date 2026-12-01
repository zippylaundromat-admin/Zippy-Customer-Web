export function BrandMark() {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-brand">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-7"
        aria-hidden="true"
      >
        <rect x="4" y="2.5" width="16" height="19" rx="3" />
        <path d="M4 7.5h16M7.5 5h.01M10.5 5h.01" />
        <circle cx="12" cy="14" r="4.5" />
        <path d="M8 14c1.3-1 2.3 1 4 0s2.7 1 4 0" />
      </svg>
    </span>
  )
}
