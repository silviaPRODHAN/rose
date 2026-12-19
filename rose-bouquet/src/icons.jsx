// Minimal line icons.
const Svg = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const PlayIcon = () => <Svg><path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor" stroke="none" /></Svg>
export const PauseIcon = () => <Svg><path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="2.2" /></Svg>
export const ReplayIcon = () => <Svg><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4.5v4h4" /></Svg>
export const ExpandIcon = () => <Svg><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>
export const ArrowIcon = () => <Svg size={16}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
