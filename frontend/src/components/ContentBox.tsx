import React from 'react';
import './ContentBox.css';
import TopNav from './TopNav';
import HighlightBox from './HighlightBox';
import ContentLayout from './ContentLayout';
import BottomNav from './BottomNav';

interface DeviceInfo {
  isMobileDevice: boolean;
  isInAppBrowser: boolean;
  operatingSystem: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
  browserType: string;
  screenSize: string;
}

interface ContentBoxDimensions {
  width: number;
  height: number;
  padding: number;
  borderRadius: number;
}

interface ContentBoxProps {
  dimensions: ContentBoxDimensions;
  deviceInfo: DeviceInfo;
}

const ContentBox: React.FC<ContentBoxProps> = ({ dimensions, deviceInfo }) => {
  // 1. Font Size Decisions
  const getFontSizeMultiplier = (): number => {
    if (deviceInfo.isMobileDevice) {
      switch (deviceInfo.screenSize) {
        case 'xs': return 0.8;  // Smallest phones
        case 'sm': return 0.9;  // Large phones
        default: return 0.85;   // Tablets
      }
    }
    // Desktop
    switch (deviceInfo.screenSize) {
      case 'lg': return 1.0;    // Small desktops
      case 'xl': return 1.1;    // Large desktops
      default: return 1.0;
    }
  };

  // 2. Padding & Spacing Decisions
  const getSpacingMultiplier = (): number => {
    if (deviceInfo.isMobileDevice) {
      switch (deviceInfo.screenSize) {
        case 'xs': return 0.7;  // Tighter spacing on small phones
        case 'sm': return 0.8;  // Moderate spacing on large phones
        default: return 0.75;   // Tablets
      }
    }
    // Desktop - generous spacing
    return 1.0;
  };

  // 3. Layout Orientation (for future components)
  const getLayoutClass = (): string => {
    if (deviceInfo.isMobileDevice) {
      return 'mobile-layout'; // Single column
    }
    return 'desktop-layout'; // Multi-column (2 per row)
  };

  // 4. Touch Target Decisions
  const getTouchTargetSize = (): string => {
    return deviceInfo.isMobileDevice ? 'large-touch' : 'normal-touch';
  };

  // 5. Animation Decisions
  const getAnimationLevel = (): string => {
    if (deviceInfo.isMobileDevice) {
      // Reduce animations on mobile for performance
      return 'reduced-animation';
    }
    return 'full-animation';
  };

  // 6. Hover Effect Decisions
  const shouldEnableHover = (): boolean => {
    return !deviceInfo.isMobileDevice; // Disable hover on touch devices
  };

  const fontSizeMultiplier = getFontSizeMultiplier();
  const spacingMultiplier = getSpacingMultiplier();
  const layoutClass = getLayoutClass();
  const touchTargetClass = getTouchTargetSize();
  const animationClass = getAnimationLevel();

  const contentBoxStyle: React.CSSProperties = {
    // Core dimensions from App.tsx
    width: `${dimensions.width}px`,
    height: `${dimensions.height}px`,
    padding: `${dimensions.padding * spacingMultiplier}px`,
    borderRadius: `${dimensions.borderRadius}px`,
    
    // Positioning
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',

    // Device-aware font scaling
    fontSize: `calc(1rem * ${fontSizeMultiplier})`,
    
    // Disable hover effects on mobile
    pointerEvents: 'auto',

    // Flex layout for sticky components
    display: 'flex',
    flexDirection: 'column',
  };

  // Apply hover styles only to non-touch devices
  const hoverStyles: React.CSSProperties = shouldEnableHover() ? {
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  } : {};

  const combinedStyles = { ...contentBoxStyle, ...hoverStyles };

  return (
    <div 
      className={`content-box ${layoutClass} ${touchTargetClass} ${animationClass}`}
      style={combinedStyles}
    >
      {/* Top Navigation - Sticky */}
      <TopNav deviceInfo={deviceInfo} />
      
      {/* Highlight Box - Always single row */}
      <HighlightBox deviceInfo={deviceInfo} />
      
      {/* Main Content Layout - Now contains product components */}
      <ContentLayout 
        deviceInfo={deviceInfo} 
        dimensions={dimensions}
      />
      
      {/* Bottom Navigation - Sticky */}
      <BottomNav deviceInfo={deviceInfo} />
    </div>
  );
};

export default ContentBox;