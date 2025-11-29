import React from 'react';
import './TopNav.css';

interface TopNavProps {
  deviceInfo: {
    isMobileDevice: boolean;
    screenSize: string;
  };
}

const TopNav: React.FC<TopNavProps> = ({ deviceInfo }) => {
  return (
    <div className={`top-nav ${deviceInfo.isMobileDevice ? 'mobile' : 'desktop'}`}>
      <div className="nav-content">
        <div className="nav-brand">Premium Circuit</div>
        <nav className="nav-links">
          {!deviceInfo.isMobileDevice && (
            <>
              <a href="#learn">Learn</a>
              <a href="#money">Money</a>
              <a href="#deals">Deals</a>
              <a href="#community">Community</a>
            </>
          )}
          {deviceInfo.isMobileDevice && (
            <button className="menu-button">☰</button>
          )}
        </nav>
      </div>
    </div>
  );
};

export default TopNav;