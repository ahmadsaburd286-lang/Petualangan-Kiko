
import React from 'react';

interface MascotProps {
  expression: 'happy' | 'thinking' | 'sad' | 'wave';
  message?: string;
}

const Mascot: React.FC<MascotProps> = ({ expression, message }) => {
  const getIcon = () => {
    switch (expression) {
      case 'happy': return '😊';
      case 'thinking': return '🤔';
      case 'sad': return '😟';
      case 'wave': return '👋';
      default: return '🤖';
    }
  };

  const getBgColor = () => {
    switch (expression) {
      case 'happy': return 'bg-yellow-400';
      case 'thinking': return 'bg-blue-400';
      case 'sad': return 'bg-orange-300';
      default: return 'bg-purple-400';
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 animate-bounce-slow">
      <div className={`${getBgColor()} w-32 h-32 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-6xl transition-all duration-500`}>
        {getIcon()}
      </div>
      {message && (
        <div className="relative bg-white p-4 rounded-2xl shadow-md border-2 border-blue-200 max-w-xs text-center">
          <p className="text-blue-800 font-bold text-lg">{message}</p>
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l-2 border-t-2 border-blue-200 rotate-45"></div>
        </div>
      )}
    </div>
  );
};

export default Mascot;
