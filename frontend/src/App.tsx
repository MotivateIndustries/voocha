import React, { useState, useEffect, useMemo } from 'react';
import Frame from './components/Frame';
import ContentBox from './components/ContentBox';
import WelcomePopup from './components/WelcomePopup';
import './App.css';

// Detection interfaces
interface DeviceInfo {
  isMobileDevice: boolean;
  isInAppBrowser: boolean;
  operatingSystem: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
  browserType: 'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'whatsapp' | 'snapchat' | 'messenger' | 'tiktok' | 'line' | 'webview' | 'safari' | 'chrome' | 'firefox' | 'edge' | 'other';
  screenSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

interface ContentBoxDimensions {
  width: number;
  height: number;
  padding: number;
  borderRadius: number;
}

const App: React.FC = () => {
  const [dimensions, setDimensions] = useState<ContentBoxDimensions>({
    width: 0,
    height: 0,
    padding: 0,
    borderRadius: 0
  });

  // NEW: Popup state management
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);

  // Comprehensive Device Detection
  const deviceInfo: DeviceInfo = useMemo(() => {
    const ua = navigator.userAgent.toLowerCase();
    const platform = navigator.platform.toLowerCase();

    // 1. Mobile Device Detection
    const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);

    // 2. Operating System Detection
    let operatingSystem: DeviceInfo['operatingSystem'] = 'unknown';
    if (/iphone|ipad|ipod/.test(platform)) operatingSystem = 'ios';
    else if (/android/.test(ua)) operatingSystem = 'android';
    else if (/win/.test(platform)) operatingSystem = 'windows';
    else if (/mac/.test(platform)) operatingSystem = 'macos';
    else if (/linux/.test(platform)) operatingSystem = 'linux';

    // 3. In-App Browser Detection
    let browserType: DeviceInfo['browserType'] = 'other';
    
    if (ua.includes('fb_iab') || ua.includes('fban') || ua.includes('fbav') || (ua.includes('fba') && !ua.includes('firefox'))) {
      browserType = 'facebook';
    } else if (ua.includes('instagram')) {
      browserType = 'instagram';
    } else if (ua.includes('twitter')) {
      browserType = 'twitter';
    } else if (ua.includes('linkedin')) {
      browserType = 'linkedin';
    } else if (ua.includes('whatsapp')) {
      browserType = 'whatsapp';
    } else if (ua.includes('snapchat')) {
      browserType = 'snapchat';
    } else if (ua.includes('messenger')) {
      browserType = 'messenger';
    } else if (ua.includes('tiktok')) {
      browserType = 'tiktok';
    } else if (ua.includes('line/')) {
      browserType = 'line';
    } else if (ua.includes('wv') || (isMobileDevice && !/chrome|safari|firefox|opera|edge/.test(ua))) {
      browserType = 'webview';
    } else if (ua.includes('chrome')) {
      browserType = 'chrome';
    } else if (ua.includes('safari') && !ua.includes('chrome')) {
      browserType = 'safari';
    } else if (ua.includes('firefox')) {
      browserType = 'firefox';
    } else if (ua.includes('edge')) {
      browserType = 'edge';
    }

    const isInAppBrowser = browserType !== 'other' && browserType !== 'chrome' && browserType !== 'safari' && browserType !== 'firefox' && browserType !== 'edge';

    // 4. Screen Size Detection
    const width = window.innerWidth;
    let screenSize: DeviceInfo['screenSize'] = 'xl';
    if (width < 480) screenSize = 'xs';
    else if (width < 768) screenSize = 'sm';
    else if (width < 1024) screenSize = 'md';
    else if (width < 1200) screenSize = 'lg';

    return {
      isMobileDevice,
      isInAppBrowser,
      operatingSystem,
      browserType,
      screenSize
    };
  }, []);

  // NEW: Show popup after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcomePopup(true);
    }, 3000); // 3 seconds delay

    return () => clearTimeout(timer);
  }, []);

  // UPDATED: Maximized ContentBox Dimensions (ONLY THIS FUNCTION CHANGED)
  const calculateContentBoxDimensions = (deviceInfo: DeviceInfo): ContentBoxDimensions => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // MAXIMIZED: Use 90% of screen width for maximum content space
    const baseWidth = viewportWidth * 0.90;
    
    // Calculate proportional height based on 3:2 aspect ratio
    const baseHeight = (baseWidth * 2) / 3; // 3:2 aspect ratio
    
    // Ensure height doesn't exceed 90% of viewport height
    const maxHeight = viewportHeight * 0.90;
    const finalHeight = Math.min(baseHeight, maxHeight);
    
    // Adjust width if height was constrained
    const finalWidth = finalHeight * 1.5; // Maintain 3:2 ratio

    // Responsive padding based on screen size (keeping your existing padding logic)
    let basePadding, baseBorderRadius;

    switch (deviceInfo.screenSize) {
      case 'xs': // Mobile phones
        basePadding = 20;
        baseBorderRadius = 12;
        break;
      
      case 'sm': // Small tablets / large phones
        basePadding = 24;
        baseBorderRadius = 16;
        break;
      
      case 'md': // Tablets
        basePadding = 28;
        baseBorderRadius = 20;
        break;
      
      case 'lg': // Small desktops
        basePadding = 32;
        baseBorderRadius = 22;
        break;
      
      case 'xl': // Large desktops
      default:
        basePadding = 36;
        baseBorderRadius = 25;
        break;
    }

    // Adjust for in-app browsers (more conservative sizing) - keeping your existing logic
    if (deviceInfo.isInAppBrowser) {
      basePadding *= 0.9;
    }

    return {
      width: finalWidth,
      height: finalHeight,
      padding: basePadding,
      borderRadius: baseBorderRadius
    };
  };

  useEffect(() => {
    const updateDimensions = () => {
      const newDimensions = calculateContentBoxDimensions(deviceInfo);
      setDimensions(newDimensions);
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, [deviceInfo]);

  // Debug logging (remove in production)
  useEffect(() => {
    console.log('Device Detection Results:', deviceInfo);
    console.log('ContentBox Dimensions:', dimensions);
  }, [deviceInfo, dimensions]);

  return (
    <div className="app">
      {/* Frame covers entire screen as background */}
      <Frame />
      
      {/* ContentBox with device-aware dimensions */}
      <ContentBox 
  dimensions={dimensions}
  deviceInfo={deviceInfo}
/>

      {/* NEW: Welcome Popup */}
      <WelcomePopup 
        isOpen={showWelcomePopup}
        onClose={() => setShowWelcomePopup(false)}
      />
    </div>
  );
};

export default App;