import React from 'react';
import LearnBox from './products/LearnBox';
import MoneyBox from './products/MoneyBox';
import DealBox from './products/DealBox';
import CommunityBox from './products/CommunityBox';
import './ContentLayout.css';

interface ContentLayoutProps {
  deviceInfo: {
    isMobileDevice: boolean;
    isInAppBrowser: boolean;
    operatingSystem: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
    browserType: string;
    screenSize: string;
  };
  dimensions: {
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
  };
}

const ContentLayout: React.FC<ContentLayoutProps> = ({ deviceInfo, dimensions }) => {
  // Calculate product box dimensions based on available space in ContentLayout
  const getProductBoxDimensions = () => {
    // Estimate available space within ContentLayout section
    const availableWidth = dimensions.width * 0.9; // 90% of content box width
    const availableHeight = dimensions.height * 0.4; // 40% of content box height for this section
    
    if (!deviceInfo.isMobileDevice) {
      // Desktop: 2x2 grid - calculate individual box size
      const gridGap = 15;
      const boxSize = (availableWidth - gridGap) / 2;
      return {
        width: boxSize,
        height: boxSize,
        padding: dimensions.padding * 0.08, // Even less padding for product boxes
        borderRadius: dimensions.borderRadius * 0.8 // Slightly smaller border radius
      };
    }
    
    // Mobile: single column - maintain 1:1 ratio
    const boxSize = Math.min(availableWidth, availableHeight / 2);
    return {
      width: boxSize,
      height: boxSize,
      padding: dimensions.padding * 0.08,
      borderRadius: dimensions.borderRadius * 0.8
    };
  };

  const productDimensions = getProductBoxDimensions();

  return (
    <div className={`content-layout ${deviceInfo.isMobileDevice ? 'mobile-layout' : 'desktop-layout'}`}>
      <LearnBox dimensions={productDimensions} deviceInfo={deviceInfo} />
      <MoneyBox dimensions={productDimensions} deviceInfo={deviceInfo} />
      <DealBox dimensions={productDimensions} deviceInfo={deviceInfo} />
      <CommunityBox dimensions={productDimensions} deviceInfo={deviceInfo} />
    </div>
  );
};

export default ContentLayout;