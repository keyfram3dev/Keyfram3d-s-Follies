
import React, { useState, useEffect } from 'react';

const BreathingGuide: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'ready'>('ready');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval: any;
    if (phase !== 'ready') {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (seconds === 4 && phase === 'inhale') {
      setPhase('hold');
      setSeconds(0);
    } else if (seconds === 2 && phase === 'hold') {
      setPhase('exhale');
      setSeconds(0);
    } else if (seconds === 6 && phase === 'exhale') {
      setPhase('inhale');
      setSeconds(0);
    }
  }, [seconds, phase]);

  const start = () => {
    setPhase('inhale');
    setSeconds(0);
  };

  const getPhaseText = () => {
    switch(phase) {
      case 'inhale': return 'Breathe In Slowly';
      case 'hold': return 'Hold your breath';
      case 'exhale': return 'Breathe Out Slowly';
      default: return 'Press to Start';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-blue-950/20 rounded-2xl border-2 border-blue-900/50">
      <div 
        className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-[4000ms] ease-in-out border-4 border-blue-500/50
          ${phase === 'inhale' ? 'scale-125 bg-blue-900/40' : ''}
          ${phase === 'exhale' ? 'scale-100 bg-blue-900/20' : ''}
          ${phase === 'hold' ? 'scale-125 bg-blue-800/40' : ''}
          ${phase === 'ready' ? 'bg-slate-900' : ''}
        `}
      >
        <span className="text-blue-200 font-bold text-xl text-center px-4">
          {getPhaseText()}
        </span>
      </div>
      
      {phase === 'ready' ? (
        <button 
          onClick={start}
          className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-blue-700 transition-colors"
        >
          Begin Breathing
        </button>
      ) : (
        <button 
          onClick={() => setPhase('ready')}
          className="mt-8 text-blue-400 font-medium hover:underline"
        >
          Reset Guide
        </button>
      )}
      
      <p className="mt-4 text-sm text-slate-400 text-center max-w-xs">
        Breathing reduces cortisol and allows your prefrontal cortex to regain control during high-stress encounters.
      </p>
    </div>
  );
};

export default BreathingGuide;
