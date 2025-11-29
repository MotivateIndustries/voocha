import React, { useState, useRef } from 'react';
import './HighlightBox.css';

interface HighlightBoxProps {
  deviceInfo: {
    isMobileDevice: boolean;
    screenSize: string;
  };
}

const HighlightBox: React.FC<HighlightBoxProps> = ({ deviceInfo }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Sample highlight items - you can replace with real data
  const highlightItems = [
    {
      id: 1,
      badge: "New",
      title: "Advanced Processing Nodes",
      description: "High-density data flow with enhanced capabilities"
    },
    {
      id: 2,
      badge: "Update",
      title: "System Optimization",
      description: "Performance improvements deployed"
    },
    {
      id: 3, 
      badge: "Alert",
      title: "Maintenance Window",
      description: "Scheduled for next Tuesday 2AM-4AM"
    }
  ];

  const scrollToItem = (index: number) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const itemWidth = container.offsetWidth;
      container.scrollTo({ left: index * itemWidth, behavior: 'smooth' });
    }
    setCurrentIndex(index);
  };

  const nextItem = () => {
    if (currentIndex < highlightItems.length - 1) {
      scrollToItem(currentIndex + 1);
    }
  };

  const prevItem = () => {
    if (currentIndex > 0) {
      scrollToItem(currentIndex - 1);
    }
  };

  const canScrollLeft = currentIndex > 0;
  const canScrollRight = currentIndex < highlightItems.length - 1;

  return (
    <div className={`highlight-box ${deviceInfo.isMobileDevice ? 'mobile' : 'desktop'}`}>
      {/* Left Arrow */}
      {canScrollLeft && (
        <button 
          className="highlight-arrow highlight-arrow-left"
          onClick={prevItem}
          aria-label="Previous highlight"
        >
          ‹
        </button>
      )}
      
      {/* Scrollable Content */}
      <div 
        className="highlight-scroll-container"
        ref={scrollContainerRef}
      >
        <div className="highlight-track">
          {highlightItems.map((item, index) => (
            <div 
              key={item.id}
              className={`highlight-item ${index === currentIndex ? 'active' : ''}`}
            >
              <span className="highlight-badge">{item.badge}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Arrow */}
      {canScrollRight && (
        <button 
          className="highlight-arrow highlight-arrow-right"
          onClick={nextItem}
          aria-label="Next highlight"
        >
          ›
        </button>
      )}
    </div>
  );
};

export default HighlightBox;