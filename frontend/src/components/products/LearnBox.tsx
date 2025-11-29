import React, { useState } from 'react';
import './LearnBox.css';

interface LearnBoxProps {
  dimensions: {
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
  };
  deviceInfo: any;
}

const LearnBox: React.FC<LearnBoxProps> = ({ dimensions, deviceInfo }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Learning Hub",
      content: "Access comprehensive learning resources and tutorials.",
      primaryBtn: "Start Learning",
      secondaryBtn: "Browse Courses"
    },
    {
      title: "Skill Development",
      content: "Enhance your skills with interactive exercises and projects.",
      primaryBtn: "Practice Now",
      secondaryBtn: "View Progress"
    },
    {
      title: "Certification",
      content: "Get certified and showcase your achievements.",
      primaryBtn: "Get Certified",
      secondaryBtn: "See Benefits"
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
      className={`learn-box ${isOpen ? 'learn-box-open' : ''}`}
      style={{
        width: dimensions.width,
        height: dimensions.width, // 1:1 ratio
        padding: dimensions.padding * 0.1, // Minimal padding for morph effect
        borderRadius: dimensions.borderRadius
      }}
    >
      {!isOpen ? (
        // Default State
        <div className="learn-box-default">
          <h2 className="learn-title">Learn</h2>
          <p className="learn-description">Expand your knowledge with our learning resources</p>
          <div className="button-container">
            <button className="btn-primary learn-primary" onClick={handleOpen}>
              Explore Learning
            </button>
            <button className="btn-secondary learn-secondary">
              More Info
            </button>
          </div>
        </div>
      ) : (
        // Carousel State
        <div className="learn-carousel">
          <div className="slide-container">
            <div className="slide-content">
              <h2 className="slide-title">{slides[currentSlide].title}</h2>
              <p className="slide-description">{slides[currentSlide].content}</p>
              <div className="slide-buttons">
                <button className="btn-slide-primary learn-slide-primary">
                  {slides[currentSlide].primaryBtn}
                </button>
                <button className="btn-slide-secondary learn-slide-secondary">
                  {slides[currentSlide].secondaryBtn}
                </button>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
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

export default LearnBox;