import React, { useState } from 'react';
import './DealBox.css';

interface DealBoxProps {
  dimensions: {
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
  };
  deviceInfo: any;
}

const DealBox: React.FC<DealBoxProps> = ({ dimensions, deviceInfo }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Exclusive Deals",
      content: "Access limited-time offers and special discounts.",
      primaryBtn: "View Deals",
      secondaryBtn: "See All"
    },
    {
      title: "Premium Offers",
      content: "Get exclusive premium deals for members only.",
      primaryBtn: "Join Now",
      secondaryBtn: "Learn Benefits"
    },
    {
      title: "Flash Sales",
      content: "Don't miss out on time-limited flash sales.",
      primaryBtn: "Shop Now",
      secondaryBtn: "Set Alert"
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
      className={`deal-box ${isOpen ? 'deal-box-open' : ''}`}
      style={{
        width: dimensions.width,
        height: dimensions.width,
        padding: dimensions.padding * 0.1,
        borderRadius: dimensions.borderRadius
      }}
    >
      {!isOpen ? (
        <div className="deal-box-default">
          <h2 className="deal-title">Deals</h2>
          <p className="deal-description">Exclusive offers and limited-time discounts</p>
          <div className="button-container">
            <button className="btn-primary deal-primary" onClick={handleOpen}>
              View Offers
            </button>
            <button className="btn-secondary deal-secondary">
              More Info
            </button>
          </div>
        </div>
      ) : (
        <div className="deal-carousel">
          <div className="slide-container">
            <div className="slide-content">
              <h2 className="slide-title">{slides[currentSlide].title}</h2>
              <p className="slide-description">{slides[currentSlide].content}</p>
              <div className="slide-buttons">
                <button className="btn-slide-primary deal-slide-primary">
                  {slides[currentSlide].primaryBtn}
                </button>
                <button className="btn-slide-secondary deal-slide-secondary">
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

export default DealBox;