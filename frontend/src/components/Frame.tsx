import React from 'react';
import './frame.css';

const Frame: React.FC = () => {
  return (
    <div className="homepage">
      <div className="outer-section">
        {/* Circuit Frame patterns only - no ContentBox */}
        <div className="circuit-frame">
          <div className="vertical-pattern v-type-1" style={{ left: '3%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ left: '6%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ left: '9%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ left: '12%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ left: '15%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ left: '18%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ left: '21%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ left: '24%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ left: '27%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ left: '30%' }}></div>

          {/* Right Side - Dense Cluster */}
          <div className="vertical-pattern v-type-1" style={{ right: '3%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ right: '6%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ right: '9%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ right: '12%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ right: '15%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ right: '18%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ right: '21%' }}></div>
          <div className="vertical-pattern v-type-2" style={{ right: '24%' }}></div>
          <div className="vertical-pattern v-type-3" style={{ right: '27%' }}></div>
          <div className="vertical-pattern v-type-1" style={{ right: '30%' }}></div>

          {/* HORIZONTAL PATTERNS - Increased Density */}
          {/* Top Section - Dense Cluster */}
          <div className="horizontal-pattern h-type-1" style={{ top: '5%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ top: '8%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ top: '11%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ top: '14%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ top: '17%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ top: '20%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ top: '23%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ top: '26%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ top: '29%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ top: '32%' }}></div>

          {/* Bottom Section - Dense Cluster */}
          <div className="horizontal-pattern h-type-1" style={{ bottom: '5%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ bottom: '8%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ bottom: '11%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ bottom: '14%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ bottom: '17%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ bottom: '20%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ bottom: '23%' }}></div>
          <div className="horizontal-pattern h-type-2" style={{ bottom: '26%' }}></div>
          <div className="horizontal-pattern h-type-3" style={{ bottom: '29%' }}></div>
          <div className="horizontal-pattern h-type-1" style={{ bottom: '32%' }}></div>

          {/* DIAGONAL CRISS-CROSS PATTERNS - Increased Density */}
          <div className="diagonal-pattern diagonal-1"></div>
          <div className="diagonal-pattern diagonal-2"></div>
          <div className="diagonal-pattern diagonal-3"></div>
          <div className="diagonal-pattern diagonal-4"></div>
          <div className="diagonal-pattern diagonal-5"></div>
          <div className="diagonal-pattern diagonal-6"></div>
          <div className="diagonal-pattern diagonal-7"></div>
          <div className="diagonal-pattern diagonal-8"></div>

          {/* DENSE CONNECTION NODES - Premium Cluster */}
          <div className="circuit-node node-1"></div>
          <div className="circuit-node node-2"></div>
          <div className="circuit-node node-3"></div>
          <div className="circuit-node node-4"></div>
          <div className="circuit-node node-5"></div>
          <div className="circuit-node node-6"></div>
          <div className="circuit-node node-7"></div>
          <div className="circuit-node node-8"></div>
          <div className="circuit-node node-9"></div>
          <div className="circuit-node node-10"></div>
          <div className="circuit-node node-11"></div>
          <div className="circuit-node node-12"></div>
          <div className="circuit-node node-13"></div>
          <div className="circuit-node node-14"></div>
          <div className="circuit-node node-15"></div>
          <div className="circuit-node node-16"></div>
          <div className="circuit-node node-17"></div>
          <div className="circuit-node node-18"></div>
          <div className="circuit-node node-19"></div>
          <div className="circuit-node node-20"></div>
             </div>
      </div>
    </div>
  );
};

export default Frame;