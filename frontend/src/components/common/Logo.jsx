import React from 'react';
import fullLogoLight from '../../assets/branding/dhevia-logo-horizontal.png';
import fullLogoDark from '../../assets/branding/dhevia-logo-darkmode.png';
import iconLogo from '../../assets/branding/dhevia-icon-clean.png';
import appDarkIcon from '../../assets/branding/dhevia-app-dark.png';
import appLightIcon from '../../assets/branding/dhevia-app-light.png';

/**
 * Reusable Dhevia Brand Logo Component
 * 
 * @param {'full'|'compact'|'icon'|'app-dark'|'app-light'} variant - Logo layout variant
 * @param {'light'|'dark'} theme - Background theme contrast
 * @param {string} className - Optional styling classes
 * @param {number|string} height - Pixel height or CSS height value
 * @param {string} alt - Accessibility alt text
 */
export const Logo = ({
  variant = 'compact',
  theme = 'light',
  className = '',
  height = 36,
  alt = 'Dhevia — Discover. Book. Experience.'
}) => {
  // Use official uncropped horizontal brand mark with proper breathing room
  let src = theme === 'dark' ? fullLogoDark : fullLogoLight;

  if (variant === 'icon') {
    src = iconLogo;
  } else if (variant === 'app-dark') {
    src = appDarkIcon;
  } else if (variant === 'app-light') {
    src = appLightIcon;
  } else {
    // 'full' or 'compact' - always choose theme-appropriate full wordmark
    src = theme === 'dark' ? fullLogoDark : fullLogoLight;
  }

  const heightVal = typeof height === 'number' ? `${height}px` : height;

  return (
    <span
      className={`inline-flex items-center select-none ${className}`}
      style={{
        height: heightVal,
        maxWidth: '100%',
        display: 'inline-flex',
        alignItems: 'center'
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          height: '100%',
          width: 'auto',
          maxHeight: '100%',
          objectFit: 'contain'
        }}
        className="block"
        loading="eager"
      />
    </span>
  );
};

export default Logo;
