export const BrandMark = ({ size = 'md' }) => {
  const dims = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-9 h-9 rounded-lg',
    lg: 'w-12 h-12 rounded-xl',
  }[size];

  const iconDims = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }[size];

  return (
    <div
      className={`${dims} bg-[#D4121B] flex items-center justify-center shrink-0 shadow-xs ring-1 ring-black/10`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`${iconDims} text-[#FDD103]`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3.5 17.5L9.8 6.8C10.2 6.1 11.2 6.1 11.6 6.8L14.5 11.8L16.4 8.9C16.8 8.3 17.7 8.3 18.1 8.9L21 17.5H3.5Z"
          fill="currentColor"
        />
        <rect
          x="3"
          y="19"
          width="18"
          height="2.2"
          rx="1.1"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};