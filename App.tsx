
import React, { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full min-h-screen text-white bg-black">
      {showSplash ? (
        <SplashScreen />
      ) : (
        <Dashboard />
      )}
    </div>
  );
};

export default App;
