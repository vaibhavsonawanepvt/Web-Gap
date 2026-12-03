import React from 'react';

const iconProps = (size = 18, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: `wg-icon ${className}`.trim(),
  style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' },
  'aria-hidden': true,
});

export const SearchIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="11" cy="11" r="7.5" fill="currentColor" fillOpacity="0.12" />
    <path d="m20.5 20.5-4.2-4.2" />
  </svg>
);

export const MapPinIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path
      d="M20 10c0 5.5-8 11.5-8 11.5S4 15.5 4 10a8 8 0 1 1 16 0Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <circle cx="12" cy="10" r="3" fill="currentColor" />
  </svg>
);

export const PhoneIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path
      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"
      fill="currentColor"
      fillOpacity="0.14"
    />
  </svg>
);

export const MailIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <rect width="20" height="15" x="2" y="4.5" rx="2.5" fill="currentColor" fillOpacity="0.12" />
    <path d="m21.5 6.5-8.4 5.5a2 2 0 0 1-2.2 0L2.5 6.5" />
  </svg>
);

export const GlobeIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.12" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
    <path d="M2.5 12h19" />
  </svg>
);

export const StarIcon = ({ size, className, filled = false }) => (
  <svg
    {...iconProps(size, className)}
    fill={filled ? 'currentColor' : 'none'}
  >
    <polygon points="12 2.5 14.9 8.4 21.5 9.3 16.7 14 17.8 20.5 12 17.4 6.2 20.5 7.3 14 2.5 9.3 9.1 8.4 12 2.5" />
  </svg>
);

export const PlusIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CheckIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M20 6 9.5 16.5 4.5 11.5" />
  </svg>
);

export const TrashIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M3.5 6h17" />
    <path d="M18.5 6v13a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V6" fill="currentColor" fillOpacity="0.1" />
    <path d="M9 6V4a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4v2" />
  </svg>
);

export const DownloadIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M21 15v3.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5V15" />
    <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
    <path d="M12 15V3.5" />
  </svg>
);

export const BarChartIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <rect x="3" y="13" width="4" height="8" rx="1" fill="currentColor" fillOpacity="0.2" />
    <rect x="10" y="8" width="4" height="13" rx="1" fill="currentColor" fillOpacity="0.2" />
    <rect x="17" y="3" width="4" height="18" rx="1" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const SettingsIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.18" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const MenuIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);

export const CloseIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const SunIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.2" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const MoonIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fillOpacity="0.16" />
  </svg>
);

export const BuildingIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <rect width="14" height="19" x="5" y="2.5" rx="2" fill="currentColor" fillOpacity="0.12" />
    <path d="M9.5 21.5v-4h5v4" />
    <path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01" />
  </svg>
);

export const UsersIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="9" cy="7.5" r="3.5" fill="currentColor" fillOpacity="0.15" />
    <path d="M16 20.5v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <path d="M22 20.5v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.5a3.5 3.5 0 0 1 0 7" />
  </svg>
);

export const ExternalLinkIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

export const CopyIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <rect width="13" height="13" x="8.5" y="8.5" rx="2" fill="currentColor" fillOpacity="0.12" />
    <path d="M4.5 15.5c-1.1 0-2-.9-2-2v-9c0-1.1.9-2 2-2h9c1.1 0 2 .9 2 2" />
  </svg>
);

export const MessageCircleIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path
      d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
  </svg>
);

export const FilterIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <polygon
      points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"
      fill="currentColor"
      fillOpacity="0.14"
    />
  </svg>
);

export const SparklesIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path
      d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
  </svg>
);

export const TargetIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.1" />
    <circle cx="12" cy="12" r="5.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

export const TrendingUpIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);

export const ZapIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fillOpacity="0.18" />
  </svg>
);

export const ShieldCheckIcon = ({ size, className }) => (
  <svg {...iconProps(size, className)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" fill="currentColor" fillOpacity="0.14" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const WebGapLogo = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="webGapLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F46E5" />
        <stop offset="55%" stopColor="#0EA5E9" />
        <stop offset="100%" stopColor="#10B981" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#webGapLogoGrad)" />
    <path
      d="M32 13C23.163 13 16 20.163 16 29C16 39.5 32 52 32 52C32 52 48 39.5 48 29C48 20.163 40.837 13 32 13Z"
      fill="white"
      fillOpacity="0.2"
      stroke="white"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="28" r="6" fill="white" />
    <path d="M46 13L48 18L53 20L48 22L46 27L44 22L39 20L44 18L46 13Z" fill="#A7F3D0" />
  </svg>
);
