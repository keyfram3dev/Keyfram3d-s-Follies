
import React, { useState } from 'react';
import { ScenarioStep, StepType, ScenarioMode } from '../types';
import BreathingGuide from '../components/BreathingGuide';

interface ScenarioFlowProps {
  onBack: () => void;
  scenarioData: Record<string, ScenarioStep>;
}

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 border ${
        copied 
          ? 'bg-green-600/20 border-green-500 text-green-400' 
          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
      }`}
      aria-label="Copy script to clipboard"
    >
      {copied ? (
        <>
          <span>✓</span>
          <span>COPIED</span>
        </>
      ) : (
        <>
          <span>📋</span>
          <span>COPY SCRIPT</span>
        </>
      )}
    </button>
  );
};

const ScenarioFlow: React.FC<ScenarioFlowProps> = ({ onBack, scenarioData }) => {
  const [currentStepId, setCurrentStepId] = useState<string>('start');
  const [mode, setMode] = useState<ScenarioMode>(ScenarioMode.STUDY);
  const [history, setHistory] = useState<string[]>([]);
  const [showFullScript, setShowFullScript] = useState(false);

  const step = scenarioData[currentStepId];

  const handleNext = (nextId: string, newMode?: ScenarioMode) => {
    setHistory([...history, currentStepId]);
    if (newMode) setMode(newMode);
    setCurrentStepId(nextId);
  };

  const handleBack = () => {
    if (history.length === 0) {
      onBack();
      return;
    }
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setCurrentStepId(prev);
  };

  if (!step) return <div className="p-8 text-center text-slate-400">Step not found</div>;

  const allScripts = Object.values(scenarioData)
    .filter((s: ScenarioStep) => s.type === StepType.SCRIPT)
    .map((s: ScenarioStep) => ({ title: s.title, script: s.script || '' }));

  return (
    <div className="max-w-xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-6">
        <button onClick={handleBack} className="text-slate-400 flex items-center gap-1 font-medium hover:text-slate-100 transition-colors">
          <span>←</span> Back
        </button>
        {mode === ScenarioMode.EMERGENCY && (
          <span className="bg-red-900/40 text-red-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-red-700 animate-pulse">
            Active Encounter Track
          </span>
        )}
      </div>

      <div className="bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-800">
        <div className={`p-6 ${mode === ScenarioMode.EMERGENCY ? 'bg-red-950/50 border-b border-red-900/30' : 'bg-blue-950/30 border-b border-blue-900/30'}`}>
          <h2 className="text-2xl font-extrabold text-slate-100">{step.title}</h2>
        </div>

        <div className="p-8">
          {step.type === StepType.CHOICE && (
            <div className="space-y-6">
              <p className="text-xl font-medium text-slate-200">{step.question}</p>
              <div className="flex flex-col gap-3">
                {step.choices?.map((choice, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleNext(choice.next, choice.mode)}
                    className={`p-4 rounded-xl font-bold text-lg transition-all border-2 text-left
                      ${choice.mode === ScenarioMode.EMERGENCY 
                        ? 'bg-red-700 text-white border-red-500 hover:bg-red-600 shadow-lg' 
                        : 'bg-slate-800 text-blue-400 border-blue-900 hover:bg-slate-700 hover:border-blue-700'
                      }`}
                  >
                    {choice.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step.type === StepType.ACTION && (
            <div className="space-y-6">
              <p className="text-slate-300 leading-relaxed font-medium">{step.body}</p>
              <BreathingGuide />
              <button 
                onClick={() => handleNext(step.next || '')}
                className="w-full bg-slate-100 text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-white transition-colors shadow-lg"
              >
                Continue →
              </button>
            </div>
          )}

          {step.type === StepType.INSTRUCTION && (
            <div className="space-y-6">
              <div className={`p-6 rounded-2xl ${step.emphasis === 'critical' ? 'bg-red-950/60 border-2 border-red-800 shadow-inner' : 'bg-slate-800'}`}>
                <p className="text-slate-100 font-bold text-lg mb-2 leading-relaxed">{step.body}</p>
              </div>
              <button 
                onClick={() => handleNext(step.next || '')}
                className="w-full bg-slate-100 text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-white transition-colors shadow-lg"
              >
                Got it. Next step →
              </button>
            </div>
          )}

          {step.type === StepType.SCRIPT && (
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <p className="text-slate-500 font-medium uppercase tracking-wider text-xs">Say this clearly (Selectable):</p>
                <CopyButton text={step.script || ''} />
              </div>
              <div className="relative group/script">
                <div className="bg-slate-950 text-slate-100 p-8 rounded-2xl font-sans font-bold text-2xl md:text-3xl shadow-inner border border-slate-800 italic leading-loose md:leading-[1.8] text-center select-text cursor-text focus:ring-2 focus:ring-blue-500/50 outline-none transition-all group-hover/script:border-slate-700">
                  {step.script}
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover/script:opacity-50 transition-opacity pointer-events-none">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Double tap to select</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => handleNext(step.next || '')}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg"
                >
                  I said it. Next →
                </button>
                <button 
                  onClick={() => setShowFullScript(true)}
                  className="text-slate-500 text-sm font-bold hover:text-slate-300 py-2 flex items-center justify-center gap-2"
                >
                  📜 View Full Scenario Script
                </button>
              </div>
            </div>
          )}

          {step.type === StepType.SUMMARY && (
            <div className="space-y-6 text-center">
              <div className="text-6xl mb-4">✅</div>
              <p className="text-slate-200 text-xl font-bold">{step.body}</p>
              <button 
                onClick={onBack}
                className="w-full bg-slate-100 text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-white transition-colors"
              >
                Return Home
              </button>
            </div>
          )}
        </div>
      </div>

      {showFullScript && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="bg-slate-900 w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl border border-slate-700 shadow-2xl p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-extrabold text-slate-100">Full Assertion Script</h3>
              <button onClick={() => setShowFullScript(false)} className="text-slate-400 hover:text-white p-2">
                ✕ Close
              </button>
            </div>
            <div className="space-y-8">
              {allScripts.map((item, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{idx + 1}. {item.title}</span>
                    <CopyButton text={item.script} />
                  </div>
                  <div className="text-slate-100 font-sans font-bold text-xl md:text-2xl bg-slate-950 p-6 rounded-xl border border-slate-800 leading-relaxed md:leading-loose select-text cursor-text hover:border-slate-700 transition-colors">
                    {item.script}
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setShowFullScript(false)}
              className="w-full mt-8 bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700"
            >
              Back to Guidance
            </button>
          </div>
        </div>
      )}
      
      <p className="mt-8 text-center text-slate-500 text-sm">
        Information is for educational purposes only. Calmly asserting rights can prevent escalation.
      </p>
    </div>
  );
};

export default ScenarioFlow;
