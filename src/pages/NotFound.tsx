import { useLocation } from "react-router-dom";
import { useEffect } from "react";

import glassHeroBg from '@/assets/glass-hero-bg.jpg';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-gradient-backdrop relative overflow-hidden"
      style={{
        backgroundImage: `url(${glassHeroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Overlay for better glass effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-blue-100/20 backdrop-blur-[1px]" />
      
      <div className="glass-panel max-w-md w-full p-8 text-center animate-fade-in relative z-10">
        <h1 className="text-4xl font-bold text-glass mb-4">404</h1>
        <p className="text-xl text-glass-muted mb-6">Oops! Page not found</p>
        <a 
          href="/" 
          className="inline-flex items-center justify-center glass-button px-6 py-3 rounded-xl text-glass font-medium hover:shadow-glass-hover transition-all duration-300"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
