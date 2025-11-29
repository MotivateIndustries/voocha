import React, { useState } from 'react';
import './CommunityBox.css';

interface CommunityBoxProps {
  dimensions: {
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
  };
  deviceInfo: any;
}

const CommunityBox: React.FC<CommunityBoxProps> = ({ dimensions, deviceInfo }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Community Hub",
      content: "Connect with like-minded people and share experiences.",
      primaryBtn: "Join Community",
      secondaryBtn: "View Groups"
    },
    {
      title: "Events & Meetups",
      content: "Participate in community events and virtual meetups.",
      primaryBtn: "See Events",
      secondaryBtn: "Host Event"
    },
    {
      title: "Discussion Forums",
      content: "Engage in meaningful discussions and get support.",
      primaryBtn: "Start Discussion",
      secondaryBtn: "Browse Topics"
    }
  ];

  const handleOpen = () => {
    setIsOpen(true);
    setCurrentSlide(0);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div 
      className={`community-box ${isOpen ? 'community-box-open' : ''}`}
      style={{
        width: dimensions.width,
        height: dimensions.width,
        padding: dimensions.padding * 0.1,
        borderRadius: dimensions.borderRadius
      }}
    >
      {!isOpen ? (
        <div className="community-box-default">
          <h2 className="community-title">Community</h2>
          <p className="community-description">Connect and engage with our growing community</p>
          <div className="button-container">
            <button className="btn-primary community-primary" onClick={handleOpen}>
              Join Now
            </button>
            <button className="btn-secondary community-secondary">
              More Info
            </button>
          </div>
        </div>
      ) : (
        <div className="community-carousel">
          <div className="slide-container">
            <div className="slide-content">
              <h2 className="slide-title">{slides[currentSlide].title}</h2>
              <p className="slide-description">{slides[currentSlide].content}</p>
              <div className="slide-buttons">
                <button className="btn-slide-primary community-slide-primary">
                  {slides[currentSlide].primaryBtn}
                </button>
                <button className="btn-slide-secondary community-slide-secondary">
                  {slides[currentSlide].secondaryBtn}
                </button>
              </div>
            </div>
          </div>
          
          <div className="carousel-nav">
            <button className="nav-arrow prev" onClick={prevSlide}>‹</button>
            <div className="dot-indicators">
              {slides.map((_, index) => (
                <button
                  key={index}
                  className={`dot ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
            <button className="nav-arrow next" onClick={nextSlide}>›</button>
          </div>

          <button className="close-btn" onClick={handleClose}>×</button>
        </div>
      )}
    </div>
  );
};

export default CommunityBox;