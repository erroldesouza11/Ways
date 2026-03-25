// Inline Lucide-style SVG icons used in course highlight rows.
// Shared by edit.js and save.js so the editor preview matches the frontend.

const svgProps = {
    width: '16',
    height: '16',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
};

export const IconClock = () => (
    <svg { ...svgProps }>
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
    </svg>
);

export const IconBookOpen = () => (
    <svg { ...svgProps }>
        <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/>
        <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
    </svg>
);

export const IconCar = () => (
    <svg { ...svgProps }>
        <path d="M14 16H9m10 0h3v-3.15a1 1 0 00-.84-.99L16 11l-2.7-3.6a1 1 0 00-.8-.4H5.24a2 2 0 00-1.8 1.1l-.8 1.6A6 6 0 002 12.42V16h2"/>
        <circle cx="6.5" cy="16.5" r="2.5"/>
        <circle cx="16.5" cy="16.5" r="2.5"/>
    </svg>
);

export const IconCalendar = () => (
    <svg { ...svgProps }>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
);

export const IconCheck = () => (
    <svg { ...svgProps }>
        <polyline points="20 6 9 17 4 12"/>
    </svg>
);

export const IconShield = () => (
    <svg { ...svgProps }>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
);

export const IconUsers = () => (
    <svg { ...svgProps }>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87"/>
        <path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
);

export const ICON_MAP = {
    clock:     IconClock,
    'book-open': IconBookOpen,
    car:       IconCar,
    calendar:  IconCalendar,
    check:     IconCheck,
    shield:    IconShield,
    users:     IconUsers,
};

export const ICON_OPTIONS = [
    { label: 'Clock',       value: 'clock' },
    { label: 'Book / Sessions', value: 'book-open' },
    { label: 'Car',         value: 'car' },
    { label: 'Calendar',    value: 'calendar' },
    { label: 'Checkmark',   value: 'check' },
    { label: 'Shield',      value: 'shield' },
    { label: 'Users',       value: 'users' },
];
