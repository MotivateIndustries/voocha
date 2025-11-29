import React, { useState } from 'react';
import './MoneyBox.css';

interface MoneyBoxProps {
  dimensions: {
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
  };
  deviceInfo: any;
}

const MoneyBox: React.FC<MoneyBoxProps> = ({ dimensions, deviceInfo }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Financial Tools",
      content: "Manage your finances with powerful budgeting tools.",
      primaryBtn: "Start Budgeting",
      secondaryBtn: "View Tools"
    },
    {
      title: "Investment Guide",
      content: "Learn smart investment strategies for growth.",
      primaryBtn: "Invest Now",
      secondaryBtn: "Learn More"
    },
    {
      title: "Savings Plan",
      content: "Create personalized savings plans for your goals.",
      primaryBtn: "Create Plan",
      secondaryBtn: "See Options"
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
      className={`money-box ${isOpen ? 'money-box-open' : ''}`}
      style={{
        width: dimensions.width,
        height: dimensions.width,
        padding: dimensions.padding * 0.1,
        borderRadius: dimensions.borderRadius
      }}
    >
      {!isOpen ? (
        <div className="money-box-default">
          <h2 className="money-title">Money</h2>
          <p className="money-description">Manage your finances and grow wealth</p>
          <div className="button-container">
            <button className="btn-primary money-primary" onClick={handleOpen}>
              Explore Tools
            </button>
            <button className="btn-secondary money-secondary">
              More Info
            </button>
          </div>
        </div>
      ) : (
        <div className="money-carousel">
          <div className="slide-container">
            <div className="slide-content">
              <h2 className="slide-title">{slides[currentSlide].title}</h2>
              <p className="slide-description">{slides[currentSlide].content}</p>
              <div className="slide-buttons">
                <button className="btn-slide-primary money-slide-primary">
                  {slides[currentSlide].primaryBtn}
                </button>
                <button className="btn-slide-secondary money-slide-secondary">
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

export default MoneyBox;