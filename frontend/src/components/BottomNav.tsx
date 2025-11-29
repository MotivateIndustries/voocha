import React from 'react';
import './BottomNav.css';

interface BottomNavProps {
  deviceInfo: {
    isMobileDevice: boolean;
    screenSize: string;
  };
}

const BottomNav: React.FC<BottomNavProps> = ({ deviceInfo }) => {
  return (
    <div className={`bottom-nav ${deviceInfo.isMobileDevice ? 'mobile' : 'desktop'}`}>
      <div className="nav-content">
        <div className="nav-status">System Online</div>
        <div className="nav-actions">
          {deviceInfo.isMobileDevice ? (
            <div className="mobile-bottom-links">
              <button>🏠</button>
              <button>💼</button>
              <button>🤝</button>
              <button>👥</button>
            </div>
          ) : (
            <div className="desktop-links">
              <span>© 2024 Premium Circuit</span>
              <a href="#help">Help</a>
              <a href="#settings">Settings</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BottomNav;