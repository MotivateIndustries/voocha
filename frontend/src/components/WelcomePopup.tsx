import React from 'react';
import './WelcomePopup.css';

interface WelcomePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const WelcomePopup: React.FC<WelcomePopupProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="popup-overlay">
      <div className="popup-container">
        {/* Close Button */}
        <button className="popup-close-btn" onClick={onClose}>
          ×
        </button>
        
        {/* Message Content */}
        <div className="popup-content">
          <h2 className="popup-title">ABOUT VOOCHA</h2>
          
          <div className="popup-message">
            <p>Hey fam! 👋 I'm Hasnain. Born in: Mombasa.</p>
            
            <p>Let's keep it simpo. The struggle for Kenyan creators and businesses is real.</p>
            
            <p>Where is our global platform? 🤔 Why are we always using their apps?</p>
            
            <p><span className="highlight">Voocha</span> is here to change the game. 💡</p>
            
            <p>Here's the tea:</p>
            
            <p>Earning online is tough. 😤 We rely on foreign platforms. Getting paid? A whole struggle. 
            <span className="highlight"> Voocha makes it easy. Get your bag!</span> 💰</p>
            
            <p>Their affiliate programs? Too extra. 😮‍💨 Ours is simple and straightforward. No cap.</p>
            
            <p>Payments and delivery? Stress-free. ✅ We built it for us.</p>
            
            <p>Most small businesses don't export. We're here to open that door. 
            <span className="highlight"> Let's take your products global.</span> 🌍</p>
            
            <p>Sell at retail prices, not export! Imagine them buying from us directly. 
            <span className="highlight"> The tables have turned!</span> 🔥</p>
            
            <p>That's the <span className="highlight">Voocha vision</span>.</p>
            
            <p>I'm so glad you're here! 🙏 Let's build this thing together.</p>
            
            <p>Explore the site. See the future. And please, spread the word! 📢</p>
          </div>
          
          {/* Let's Get Started Button */}
          <button className="get-started-btn" onClick={onClose}>
            Let's get Started! 🚀
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomePopup;