import React from "react";

export type IconName =
  | "speaker"
  | "mute"
  | "sparkles"
  | "scissors"
  | "crop"
  | "text"
  | "wand"
  | "wrench"
  | "download"
  | "send"
  | "shield"
  | "music"
  | "cat"
  | "heart"
  | "heartBreak"
  | "rain"
  | "code"
  | "play"
  | "check"
  | "bolt"
  | "skull"
  | "lock";

/**
 * Crisp inline vector SVG icons so Remotion scenes never depend on OS-dependent emoji bitmaps.
 */
export const SvgIcon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({ name, size = 32, color = "currentColor", strokeWidth = 2.2, style }) => {
  const common: React.SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: { display: "block", flexShrink: 0, ...style },
  };

  switch (name) {
    case "speaker":
      return (
        <svg {...common}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill={color} fillOpacity={0.2} />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      );
    case "mute":
      return (
        <svg {...common}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...common}>
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" fill={color} fillOpacity={0.2} />
          <path d="M19 3v4M21 5h-4M5 17v4M7 19H3" />
        </svg>
      );
    case "scissors":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      );
    case "crop":
      return (
        <svg {...common}>
          <path d="M6 2v14a2 2 0 0 0 2 2h14" />
          <path d="M18 22V8a2 2 0 0 0-2-2H2" />
        </svg>
      );
    case "text":
      return (
        <svg {...common}>
          <polyline points="4 7 4 4 20 4 20 7" />
          <line x1="9" y1="20" x2="15" y2="20" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
      );
    case "wand":
      return (
        <svg {...common}>
          <path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5" />
        </svg>
      );
    case "wrench":
      return (
        <svg {...common}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" fill={color} fillOpacity={0.2} />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill={color} fillOpacity={0.2} />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "music":
      return (
        <svg {...common}>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" fill={color} fillOpacity={0.25} />
          <circle cx="18" cy="16" r="3" fill={color} fillOpacity={0.25} />
        </svg>
      );
    case "cat":
      return (
        <svg {...common}>
          <path d="M12 20c4.5 0 7-2.6 7-6.5V7l-3.2 2.4a8.2 8.2 0 0 0-7.6 0L5 7v6.5C5 17.4 7.5 20 12 20z" fill={color} fillOpacity={0.18} />
          <circle cx="9.5" cy="13.5" r="0.9" fill={color} />
          <circle cx="14.5" cy="13.5" r="0.9" fill={color} />
          <path d="M11 15.8l1 1 1-1" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill={color} fillOpacity={0.35} />
        </svg>
      );
    case "heartBreak":
      return (
        <svg {...common}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill={color} fillOpacity={0.25} />
          <path d="M12 5l-1.8 4.2 2.8 2.6-2 4.4" />
        </svg>
      );
    case "rain":
      return (
        <svg {...common}>
          <path d="M17.5 16a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 8.4 4 4 0 0 0 6.5 16h11z" fill={color} fillOpacity={0.18} />
          <line x1="8" y1="19" x2="7" y2="22" />
          <line x1="12" y1="19" x2="11" y2="22" />
          <line x1="16" y1="19" x2="15" y2="22" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "play":
      return (
        <svg {...common}>
          <polygon points="6 4 20 12 6 20 6 4" fill={color} fillOpacity={0.3} />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill={color} fillOpacity={0.3} />
        </svg>
      );
    case "skull":
      return (
        <svg {...common}>
          <path d="M12 3a7 7 0 0 0-7 7c0 2.7 1.4 4.8 3 5.8V19a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-3.2c1.6-1 3-3.1 3-5.8a7 7 0 0 0-7-7z" fill={color} fillOpacity={0.22} />
          <circle cx="9.2" cy="11" r="1.3" fill={color} />
          <circle cx="14.8" cy="11" r="1.3" fill={color} />
          <path d="M10 17v3M14 17v3" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2" fill={color} fillOpacity={0.2} />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
  }
};
