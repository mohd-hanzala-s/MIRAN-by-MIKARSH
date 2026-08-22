import React from 'react';
import { MIRAN_ASSETS } from '../config/miranLogoAssets';
import { MIRAN_BRAND } from '../config/miranBrand';

interface MiranLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'horizontal' | 'stacked' | 'mark' | 'monogram' | 'banner';
  theme?: 'dark' | 'white' | 'mono';
  showTagline?: boolean;
  showDescriptor?: boolean;
  className?: string;
}

/**
 * Exact Authentic Vector & Raster Master Emblem for MIRAN by MIKARSH
 */
export const MiranMark: React.FC<{
  size?: number;
  className?: string;
  theme?: 'dark' | 'white' | 'mono';
}> = ({ size = 42, className = '', theme = 'dark' }) => {
  const isDark = theme === 'white' || theme === 'dark';
  // In light theme, use markLight; in dark or white on dark, use markDark
  const src = theme === 'white' ? MIRAN_ASSETS.markDark : MIRAN_ASSETS.markLight;

  return (
    <img
      src={src}
      alt="MIRAN Emblem"
      width={size}
      height={size}
      style={{ width: `${size}px`, height: 'auto', maxHeight: `${size * 1.1}px` }}
      className={`shrink-0 object-contain select-none ${className}`}
      draggable={false}
    />
  );
};

export const NayarMark = MiranMark;

/**
 * Exact Authentic Horizontal Brand Lockup from Master Image
 */
export const MiranBrandLockup: React.FC<{
  height?: number | string;
  className?: string;
  theme?: 'dark' | 'white' | 'mono';
}> = ({ height = 48, className = '', theme = 'dark' }) => {
  const numHeight = typeof height === 'number' ? height : parseInt(String(height), 10) || 48;
  const src = theme === 'white' ? MIRAN_ASSETS.logoDark : MIRAN_ASSETS.logoLight;

  return (
    <div
      style={{ height: numHeight }}
      className={`flex items-center select-none ${className}`}
    >
      <img
        src={src}
        alt="MIRAN by MIKARSH — Mapping Intelligence for Role Architecture and Needs"
        style={{ height: `${numHeight}px`, width: 'auto', objectFit: 'contain' }}
        className="select-none"
        draggable={false}
      />
    </div>
  );
};

export const NayarBrandLockup = MiranBrandLockup;

/**
 * Exact Tagline Lockup from Master Image:
 * (🧭) See Your Roles. Shape Your Organization by MIKARSH.
 */
export const MiranTaglineLockup: React.FC<{
  className?: string;
  height?: number;
  theme?: 'dark' | 'white' | 'mono';
}> = ({ className = '', height = 28, theme = 'dark' }) => {
  const src = theme === 'white' ? MIRAN_ASSETS.taglineDark : MIRAN_ASSETS.taglineLight;

  return (
    <div className={`flex items-center select-none ${className}`}>
      <img
        src={src}
        alt="See Your Roles. Shape Your Organization by MIKARSH."
        style={{ height: `${height}px`, width: 'auto', objectFit: 'contain' }}
        className="select-none"
        draggable={false}
      />
    </div>
  );
};

/**
 * Unified MIRAN Logo Export (Directly renders exact user artwork)
 */
export const MiranLogo: React.FC<MiranLogoProps> = ({
  size = 'md',
  variant = 'horizontal',
  theme = 'dark',
  showTagline = false,
  className = ''
}) => {
  const heightMap = {
    sm: 36,
    md: 48,
    lg: 64,
    xl: 82
  };

  const currentHeight = heightMap[size];

  if (variant === 'mark') {
    return <MiranMark size={currentHeight} theme={theme} className={className} />;
  }

  const src = theme === 'white' ? MIRAN_ASSETS.logoDark : MIRAN_ASSETS.logoLight;

  return (
    <div className={`flex flex-col select-none ${className}`}>
      <img
        src={src}
        alt="MIRAN by MIKARSH"
        style={{ height: `${currentHeight}px`, width: 'auto', objectFit: 'contain' }}
        className="select-none"
        draggable={false}
      />
      {showTagline && (
        <MiranTaglineLockup theme={theme} height={Math.round(currentHeight * 0.55)} className="mt-1" />
      )}
    </div>
  );
};

export const NayarLogo = MiranLogo;

export default MiranLogo;
