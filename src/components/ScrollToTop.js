"use client";
import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-24 right-6 z-50 p-3 rounded-full bg-gradient-to-r from-[#0084FF] to-[#006EE6] hover:from-[#0073E6] hover:to-[#041E42] text-white shadow-lg shadow-[#0084FF]/30 hover:shadow-[#0084FF]/45 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer border border-white/15 ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-75 pointer-events-none'
      }`}
      aria-label="Scroll to Top"
    >
      <ArrowUp size={20} className="transition-transform duration-300 group-hover:-translate-y-1" />
    </button>
  );
};

export default ScrollToTop;
