// Inline SVG renderings of the Apple and Google brand marks. Lucide
// deliberately omits trademarked brand glyphs, so the canonical public paths
// live here as small reusable components.

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface AppleLogoProps {
  size?:  number;
  color?: string;
}

export function AppleLogo({ size = 18, color = '#000' }: AppleLogoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M16.365 1.43c0 1.14-.43 2.215-1.115 3.005-.835.96-2.205 1.715-3.31 1.625-.135-1.135.435-2.305 1.105-3.06.745-.86 2.085-1.495 3.32-1.57zM21.61 17.18c-.595 1.385-.875 2.005-1.64 3.23-1.075 1.715-2.59 3.855-4.465 3.87-1.665.015-2.09-1.085-4.345-1.075-2.255.015-2.725 1.095-4.395 1.075-1.875-.015-3.31-1.95-4.385-3.665-3.005-4.81-3.32-10.46-1.465-13.47.32-.52.69-.92 1.105-1.245C3.585 4.69 4.945 4.23 6.27 4.23c1.355 0 2.205.665 3.32.665 1.085 0 1.745-.665 3.31-.665.875 0 2.245.165 3.59 1.155-.295.165-2.785 1.39-2.755 4.49.035 3.695 3.245 4.93 3.275 4.94-.025.08-.515 1.755-1.4 3.365z"
      />
    </Svg>
  );
}

interface GoogleLogoProps {
  size?: number;
}

// Google brand guidelines forbid recolouring the G — fills are hard-coded.
export function GoogleLogo({ size = 18 }: GoogleLogoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M21.35 11.1H12v3.2h5.35c-.23 1.55-.95 2.85-2.05 3.7v3.05h3.3c1.95-1.8 3.05-4.45 3.05-7.55 0-.7-.05-1.4-.15-2.05z" />
      <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.65-2.45l-3.3-2.55c-.9.6-2.05.95-3.35.95-2.6 0-4.8-1.75-5.6-4.1H3v2.65C4.6 19.65 8.05 22 12 22z" />
      <Path fill="#FBBC05" d="M6.4 13.85c-.2-.6-.3-1.25-.3-1.85s.1-1.25.3-1.85V7.5H3c-.65 1.3-1 2.85-1 4.5s.35 3.2 1 4.5l3.4-2.65z" />
      <Path fill="#EA4335" d="M12 5.95c1.45 0 2.75.5 3.8 1.45L18.7 4.5C17 2.9 14.7 2 12 2 8.05 2 4.6 4.35 3 7.5l3.4 2.65C7.2 7.7 9.4 5.95 12 5.95z" />
    </Svg>
  );
}
