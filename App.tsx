import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Home from './pages/Home';
import ScenarioFlow from './pages/ScenarioFlow';
import CommunityReports from './pages/CommunityReports';
import BreathingGuide from './components/BreathingGuide';
import RecordTool from './components/RecordTool';
import { LEGAL_DETAILS, STATE_LAWS, US_STATES, DE_ESCALATION_TECHNIQUES, PHILOSOPHY_QUOTES, WHISTLE_SIGNALS, DOOR_SCENARIO, STREET_SCENARIO, TRAFFIC_SCENARIO, WORKPLACE_SCENARIO, PROTEST_SCENARIO, BORDER_SCENARIO, RIGHT_TO_FOLLOW_INFO } from './data/content';
import { playWhistleSynthesis, announceWhistleSignal } from './services/audioService';

const QuoteFooter = ({ onInstallClick, isStandalone }: { onInstallClick: () => void, isStandalone: boolean }) => {
  const [quote, setQuote] = useState({ text: '', author: '' });

  useEffect(() => {
    const randomQuote = PHILOSOPHY_QUOTES[Math.floor(Math.random() * PHILOSOPHY_QUOTES.length)];
    setQuote(randomQuote);
  }, []);

  return (
    <div className="mt-16 pb-32">
      <div className="pt-8 border-t border-slate-900 text-center px-4 opacity-40 hover:opacity-100 transition-opacity duration-500 mb-12">
        <p className="text-slate-400 italic text-sm leading-relaxed mb-1">"{quote.text}"</p>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">— {quote.author}</p>
      </div>
      
      <div className="px-6 py-12 text-center border-t border-slate-900/40">
        <div className="max-w-md mx-auto space-y-4">
          <h4 className="text-slate-500 font-black text-[10px] uppercase tracking-[0.25em] flex items-center justify-center gap-2">
            <span>⚠️</span> Disclaimer
          </h4>
          <p className="text-slate-600 text-[11px] leading-relaxed font-medium">
            This app shares general info on your rights — not legal advice.<br />
            I’m not a lawyer, and accuracy isn’t guaranteed.<br />
            For legal help, talk to a licensed attorney.<br />
            Use this info at your own discretion.
          </p>
          
          {!isStandalone && (
            <div className="pt-4">
              <button 
                onClick={onInstallClick}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-900/10 border border-blue-900/30 text-blue-400 hover:text-blue-300 hover:bg-blue-900/20 transition-all active:scale-95 group shadow-sm"
              >
                <span className="text-xs font-black uppercase tracking-widest">📲 Install Browserless App</span>
              </button>
              <p className="text-[9px] text-slate-700 mt-2 font-bold uppercase tracking-tighter">Recommended for offline & secure use</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScenarioButton = ({ icon, title, desc, onClick }: { icon: string, title: string, desc: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:bg-slate-800 transition-all text-left group flex items-center gap-6"
  >
    <span className="text-4xl group-hover:scale-110 transition-transform shrink-0">{icon}</span>
    <div className="flex-1">
      <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
      <p className="text-slate-400 text-sm">{desc}</p>
    </div>
    <span className="ml-auto text-slate-600 group-hover:text-blue-400 transition-colors">→</span>
  </button>
);

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [selectedAmendment, setSelectedAmendment] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [selectedState, setSelectedState] = useState<string>("California");

  // PWA States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    // Detect Standalone
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(!!standalone);

    // Detect iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(ios);

    // Handle Install Prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallNow = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallModal(false);
    }
  };

  // Robust Centralized Scroll Management
  useEffect(() => {
    const mainContainer = document.querySelector('main');
    if (mainContainer) {
      // 1. Immediate scroll attempt
      mainContainer.scrollTop = 0;
      
      // 2. Next-frame attempt to catch DOM reflows
      requestAnimationFrame(() => {
        if (mainContainer) mainContainer.scrollTop = 0;
      });

      // 3. Fallback for slower mobile renders
      const timeoutId = setTimeout(() => {
        if (mainContainer) mainContainer.scrollTop = 0;
      }, 50);

      return () => clearTimeout(timeoutId);
    }
  }, [activeTab, isEmergencyActive, selectedAmendment]);

  const handlePlaySignal = async (idx: number, sig: any) => {
    setPlayingId(idx);
    playWhistleSynthesis(sig.pattern);
    await announceWhistleSignal(sig.title, sig.pattern);
    setPlayingId(null);
  };

  const renderContent = () => {
    if (isEmergencyActive) {
      return (
        <div className="space-y-6">
          <div className="bg-red-950/40 border-2 border-red-500/30 p-6 rounded-3xl shadow-2xl">
            <h2 className="text-red-400 font-extrabold text-2xl mb-4 flex items-center gap-2">
              <span>🚨</span> EMERGENCY MODE ACTIVE
            </h2>
            <p className="text-slate-200 font-medium mb-6 leading-relaxed">Remain calm. Take a breath. Choose your situation below for immediate guidance:</p>
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => { setActiveTab('scenario-door'); setIsEmergencyActive(false); }}
                className="bg-red-700 text-white p-6 rounded-2xl font-bold text-xl shadow-lg hover:bg-red-600 transition-all active:scale-95 border border-red-400/20"
              >
                🏠 ICE is at my door
              </button>
              <button 
                onClick={() => { setActiveTab('scenario-street'); setIsEmergencyActive(false); }}
                className="bg-red-700 text-white p-6 rounded-2xl font-bold text-xl shadow-lg hover:bg-red-600 transition-all active:scale-95 border border-red-400/20"
              >
                🚶 I am stopped in public
              </button>
              <button 
                onClick={() => { setActiveTab('scenario-traffic'); setIsEmergencyActive(false); }}
                className="bg-red-700 text-white p-6 rounded-2xl font-bold text-xl shadow-lg hover:bg-red-600 transition-all active:scale-95 border border-red-400/20"
              >
                🚗 Pulled over in a vehicle
              </button>
              <button 
                onClick={() => { setActiveTab('scenario-border'); setIsEmergencyActive(false); }}
                className="bg-red-700 text-white p-6 rounded-2xl font-bold text-xl shadow-lg hover:bg-red-600 transition-all active:scale-95 border border-red-400/20"
              >
                🛂 At a Border / Checkpoint
              </button>
              <button 
                onClick={() => setIsEmergencyActive(false)}
                className="mt-4 text-slate-500 font-bold hover:text-slate-300 hover:underline transition-colors text-sm uppercase tracking-widest text-center w-full"
              >
                Dismiss Emergency
              </button>
            </div>
          </div>
          <BreathingGuide />
          <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <>
            <Home onNavigate={setActiveTab} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'de-escalation':
        const headerQuote = PHILOSOPHY_QUOTES[0];
        const footerQuote = PHILOSOPHY_QUOTES[1];
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => setActiveTab('home')}
              className="text-slate-400 flex items-center gap-1 font-bold hover:text-slate-100"
            >
              ← Back to Home
            </button>

            <section className="text-center space-y-4">
              <h2 className="text-4xl font-black text-slate-100 uppercase tracking-tight">De-escalation</h2>
              <div className="max-w-md mx-auto p-6 bg-blue-900/10 border border-blue-800 rounded-3xl italic">
                <p className="text-blue-300 text-sm mb-2">"{headerQuote.text}"</p>
                <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest">— {headerQuote.author}</p>
              </div>
              <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed">
                When faced with authority, the goal is not to win an argument, but to safely survive the encounter and preserve your legal rights.
              </p>
            </section>

            <div className="grid grid-cols-1 gap-6">
              {DE_ESCALATION_TECHNIQUES.map((tech, idx) => (
                <div key={idx} className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-xl group hover:border-blue-900/50 transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-3xl p-3 bg-slate-950 rounded-2xl border border-slate-800 group-hover:scale-110 transition-transform">
                      {['🗣️', '👐', '🧠', '📐', '🤝'][idx % 5]}
                    </span>
                    <h3 className="text-2xl font-bold text-white">{tech.title}</h3>
                  </div>
                  <p className="text-slate-300 mb-6 leading-relaxed font-medium">{tech.desc}</p>
                  <div className="bg-blue-900/20 p-5 rounded-2xl border border-blue-900/30">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2">Stoic Action</p>
                    <p className="text-blue-100 font-bold">{tech.action}</p>
                  </div>
                </div>
              ))}
            </div>

            <BreathingGuide />

            <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 text-center space-y-4">
              <h4 className="text-slate-500 font-black text-[10px] uppercase tracking-widest">A Final Stoic Principle</h4>
              <p className="text-slate-300 font-medium italic">"{footerQuote.text}"</p>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">— {footerQuote.author}</p>
            </div>

            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      case 'reports':
        return (
          <>
            <CommunityReports />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'follow':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => setActiveTab('home')}
              className="text-slate-400 flex items-center gap-1 font-bold hover:text-slate-100"
            >
              ← Back to Home
            </button>
            
            <section className="bg-blue-900/10 p-8 rounded-3xl border border-blue-800 shadow-xl">
              <h2 className="text-3xl font-extrabold text-white mb-4 text-center">{RIGHT_TO_FOLLOW_INFO.title}</h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-8 text-center max-w-2xl mx-auto">{RIGHT_TO_FOLLOW_INFO.summary}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-green-400 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
                    <span className="text-xl">✅</span> THE DO'S
                  </h3>
                  {RIGHT_TO_FOLLOW_INFO.dos.map((item, idx) => (
                    <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      <p className="text-white font-bold mb-1">{item.title}</p>
                      <p className="text-slate-400 text-sm">{item.text}</p>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-red-400 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
                    <span className="text-xl">❌</span> THE DON'TS
                  </h3>
                  {RIGHT_TO_FOLLOW_INFO.donts.map((item, idx) => (
                    <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      <p className="text-white font-bold mb-1">{item.title}</p>
                      <p className="text-slate-400 text-sm">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 p-6 bg-slate-900 rounded-2xl border border-slate-800">
                <h3 className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-4">Best Practices for Observers</h3>
                <ul className="space-y-3">
                  {RIGHT_TO_FOLLOW_INFO.bestPractices.map((bp, i) => (
                    <li key={i} className="text-slate-200 text-sm flex gap-3">
                      <span className="text-blue-500">•</span>
                      {bp}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-800">
                <h3 className="text-white font-bold mb-4">Legal Precedent & Proof</h3>
                <div className="grid grid-cols-1 gap-4">
                  {/* Since RECORDING_COURT_CASES is not imported here, we'll just show the header or remove the section if it's handled in record. */}
                  <p className="text-slate-500 text-sm italic">Refer to the 'Record' tab for comprehensive legal precedents on documenting law enforcement.</p>
                </div>
              </div>
            </section>
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      case 'scenarios':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <section className="text-center">
              <h2 className="text-3xl font-extrabold text-slate-100 mb-2">Interactive Scenarios</h2>
              <p className="text-slate-400">Practice your response or get immediate help for active encounters.</p>
            </section>
            <div className="grid grid-cols-1 gap-4">
              <ScenarioButton icon="🏠" title="ICE at My Door" desc="Scripts for judicial vs administrative warrants." onClick={() => setActiveTab('scenario-door')} />
              <ScenarioButton icon="🚶" title="Stopped in Public" desc="Exercising silence and asking if you are free to go." onClick={() => setActiveTab('scenario-street')} />
              <ScenarioButton icon="🚗" title="Traffic Stop" desc="Handling stops while driving a vehicle." onClick={() => setActiveTab('scenario-traffic')} />
              <ScenarioButton icon="🛂" title="Border Crossing" desc="Rights at ports of entry and internal checkpoints." onClick={() => setActiveTab('scenario-border')} />
              <ScenarioButton icon="🏭" title="Workplace Inquiry" desc="Protecting your space and coworkers." onClick={() => setActiveTab('scenario-workplace')} />
              <ScenarioButton icon="📣" title="Protesting Rights" desc="Best practices and legal boundaries for peaceful assembly." onClick={() => setActiveTab('scenario-protest')} />
            </div>
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      case 'scenario-door':
        return (
          <>
            <ScenarioFlow scenarioData={DOOR_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'scenario-street':
        return (
          <>
            <ScenarioFlow scenarioData={STREET_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'scenario-traffic':
        return (
          <>
            <ScenarioFlow scenarioData={TRAFFIC_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'scenario-border':
        return (
          <>
            <ScenarioFlow scenarioData={BORDER_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'scenario-workplace':
        return (
          <>
            <ScenarioFlow scenarioData={WORKPLACE_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'scenario-protest':
        return (
          <>
            <ScenarioFlow scenarioData={PROTEST_SCENARIO} onBack={() => setActiveTab('home')} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
      case 'whistle':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="text-center">
              <h2 className="text-3xl font-extrabold mb-2 text-slate-100">Whistle Signal Guide</h2>
              <p className="text-slate-400 max-w-lg mx-auto">Community alert signals for safe neighbor coordination. Use these patterns to communicate without shouting.</p>
            </section>
            
            <div className="grid grid-cols-1 gap-4">
              {WHISTLE_SIGNALS.map((sig, idx) => (
                <div key={idx} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                    <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 flex items-center justify-center shrink-0 min-w-[140px]">
                      <span className="text-blue-400 font-mono font-black text-lg whitespace-nowrap">{sig.pattern}</span>
                    </div>
                    <div className="flex-1 flex items-center justify-between border-l-0 md:border-l border-slate-800 md:pl-4">
                      <h3 className="text-xl font-bold text-white leading-tight">{sig.title}</h3>
                      <button 
                        onClick={() => handlePlaySignal(idx, sig)}
                        disabled={playingId !== null}
                        className={`p-3 rounded-full transition-all active:scale-90 ${playingId === idx ? 'bg-blue-600 animate-pulse text-white' : 'bg-slate-800 hover:bg-slate-700 text-blue-400'}`}
                        aria-label="Play signal audio reference"
                      >
                        {playingId === idx ? '⏳' : '🔊'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-slate-300 leading-relaxed font-medium">{sig.meaning}</p>
                    <div className="bg-blue-900/10 p-4 rounded-xl border border-blue-900/20">
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">Neighbor Response</p>
                      <p className="text-slate-100 text-sm font-semibold">{sig.action}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-900/50 p-6 rounded-2xl border border-dashed border-slate-800">
              <h4 className="font-bold text-slate-100 mb-3 flex items-center gap-2">
                <span className="text-blue-400">💡</span> Whistle Best Practices
              </h4>
              <ul className="text-slate-400 text-sm space-y-3 pl-1">
                <li className="flex gap-2">
                  <span className="text-blue-500 shrink-0">•</span>
                  Keep a high-quality metal whistle on your keychain at all times.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-500 shrink-0">•</span>
                  Practice signals with neighbors during community meetings.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-500 shrink-0">•</span>
                  If you hear a signal, repeat it twice to confirm receipt and relay it through the neighborhood.
                </li>
              </ul>
            </div>

            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      case 'legal':
        if (selectedAmendment) {
          const amendment = LEGAL_DETAILS.amendments.find(a => a.id === selectedAmendment);
          if (!amendment) return null;
          return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <button 
                onClick={() => setSelectedAmendment(null)}
                className="text-slate-400 flex items-center gap-1 font-bold hover:text-slate-100 mb-4"
              >
                ← Back to Legal Overview
              </button>
              
              <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
                <div className="mb-8">
                  <h2 className="text-4xl font-extrabold text-white mb-2">{amendment.title}</h2>
                  <p className="text-blue-400 font-bold text-xl">{amendment.short}</p>
                  <p className="text-slate-300 mt-4 leading-relaxed text-lg italic">"{amendment.long}"</p>
                </div>

                <div className="space-y-10">
                  {amendment.details.map((detail, idx) => (
                    <div key={idx} className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                      <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        {detail.subtitle}
                      </h3>
                      <p className="text-slate-400 leading-relaxed mb-4">{detail.content}</p>
                      {detail.examples && detail.examples.length > 0 && (
                        <div className="bg-slate-900 p-4 rounded-xl">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Examples / Citations (Click to view):</p>
                          <ul className="space-y-2">
                            {detail.examples.map((ex, i) => (
                              <li key={i} className="text-sm font-sans font-medium">
                                {ex.url ? (
                                  <a 
                                    href={ex.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-300 hover:text-blue-100 hover:underline flex items-center gap-1.5 transition-colors group/link"
                                  >
                                    <span className="text-blue-500 shrink-0 group-hover/link:text-blue-400">•</span>
                                    {ex.text}
                                    <span className="text-[10px] opacity-50 group-hover/link:opacity-100">↗</span>
                                  </a>
                                ) : (
                                  <span className="text-slate-400 flex items-center gap-1.5 italic">
                                    <span className="text-slate-600 shrink-0">•</span>
                                    {ex.text}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-12 pt-8 border-t border-slate-800">
                  <h4 className="text-sm font-bold text-slate-500 uppercase mb-4">Official Resources</h4>
                  <div className="flex flex-wrap gap-3">
                    {amendment.resources.map((res, i) => (
                      <a 
                        key={i} 
                        href={res.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-700 transition-colors border border-slate-700"
                      >
                        {res.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
            </div>
          );
        }
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <section>
              <h2 className="text-3xl font-extrabold mb-2 text-slate-100">Constitutional Rights</h2>
              <p className="text-slate-400">Click an amendment to explore detailed protections and court cases.</p>
            </section>
            
            <div className="grid grid-cols-1 gap-4">
              {LEGAL_DETAILS.amendments.map((amendment) => (
                <button 
                  key={amendment.id}
                  onClick={() => setSelectedAmendment(amendment.id)}
                  className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-blue-900/50 hover:bg-slate-900/50 transition-all text-left flex justify-between items-center group shadow-sm"
                >
                  <div>
                    <h3 className="font-bold text-xl mb-1 text-blue-400 group-hover:text-blue-300 transition-colors">{amendment.title}</h3>
                    <p className="text-slate-100 font-medium">{amendment.short}</p>
                  </div>
                  <span className="text-slate-500 group-hover:translate-x-1 transition-transform">→</span>
                </button>
              ))}
            </div>

            <section className="mt-12 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-slate-100">State-Specific Guides</h3>
                  <p className="text-slate-400 text-sm">Select your state to view recording and consent laws.</p>
                </div>
                <div className="w-full md:w-64">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Select State</label>
                  <select 
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-3 focus:border-blue-500 outline-none shadow-lg"
                  >
                    {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {selectedState && STATE_LAWS[selectedState] && (
                <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-6 mb-6">
                    <div>
                      <h4 className="text-3xl font-black text-white">{selectedState}</h4>
                      <div className="mt-2 flex items-center gap-2">
                         <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${STATE_LAWS[selectedState].consentType.includes('Two') ? 'bg-red-900/40 text-red-400 border border-red-800' : 'bg-green-900/40 text-green-400 border-green-800'}`}>
                           {STATE_LAWS[selectedState].consentType}
                         </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest block mb-1">Relevant Statutes</span>
                      {STATE_LAWS[selectedState].laws.map((law, i) => (
                        <span key={i} className="block text-slate-300 text-xs font-mono">{law}</span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h5 className="text-blue-400 font-bold uppercase tracking-widest text-xs">Public Recording Rights</h5>
                      <ul className="space-y-2">
                        {STATE_LAWS[selectedState].publicRecording.map((rule, i) => (
                          <li key={i} className="text-slate-300 text-sm leading-relaxed flex gap-2">
                            <span className="text-blue-500">→</span>
                            {rule}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-4">
                      <h5 className="text-blue-400 font-bold uppercase tracking-widest text-xs">Conversation Rules</h5>
                      <ul className="space-y-2">
                        {STATE_LAWS[selectedState].conversationRules.map((rule, i) => (
                          <li key={i} className="text-slate-300 text-sm leading-relaxed flex gap-2">
                            <span className="text-blue-500">→</span>
                            {rule}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 p-6 bg-slate-950 rounded-2xl border border-slate-800">
                    <h5 className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-2">Critical Awareness</h5>
                    <p className="text-slate-100 text-sm leading-relaxed italic">"{STATE_LAWS[selectedState].specialNotes}"</p>
                  </div>
                </div>
              )}
            </section>
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      case 'record':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <section>
               <h2 className="text-2xl font-bold mb-2 text-slate-100">Record & Document</h2>
               <p className="text-slate-400 leading-relaxed">Recording is your First Amendment right. Properly documenting an encounter can provide critical evidence for your legal defense.</p>
             </section>

             <RecordTool />

             <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </div>
        );
      default:
        return (
          <>
            <Home onNavigate={setActiveTab} />
            <QuoteFooter onInstallClick={() => setShowInstallModal(true)} isStandalone={isStandalone} />
          </>
        );
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={(tab) => { 
        setActiveTab(tab); 
        setIsEmergencyActive(false); 
        setSelectedAmendment(null);
      }}
      onEmergencyClick={() => setIsEmergencyActive(true)}
    >
      {renderContent()}

      {/* PWA Install Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-sm rounded-[2.5rem] border-2 border-blue-500/30 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div className="text-5xl bg-blue-500/20 p-4 rounded-3xl shadow-inner">📲</div>
                <button onClick={() => setShowInstallModal(false)} className="text-slate-500 hover:text-white p-2">✕</button>
              </div>
              
              <div>
                <h3 className="text-white font-black text-2xl mb-2 uppercase tracking-tight leading-none">Open Without Browsers</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Install SafeNeighbor to your home screen for full offline capability and a clean, app-like interface.
                </p>
              </div>

              {deferredPrompt ? (
                /* Chrome/Android Native Button */
                <button 
                  onClick={handleInstallNow}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-500 transition-all shadow-lg flex items-center justify-center gap-3 active:scale-95"
                >
                  📥 INSTALL NOW
                </button>
              ) : isIOS ? (
                /* iOS Safari Instructions */
                <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-800 space-y-4">
                  <p className="text-blue-400 font-black text-xs uppercase tracking-widest border-b border-blue-900/30 pb-2">iPhone & iPad Steps</p>
                  <ol className="space-y-3 text-slate-300 text-sm">
                    <li className="flex gap-3">
                      <span className="font-black text-blue-500">1.</span>
                      <span>Tap the <span className="text-white font-bold">Share</span> button (the square with arrow)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-black text-blue-500">2.</span>
                      <span>Scroll and select <span className="text-white font-bold">"Add to Home Screen"</span></span>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 text-center">
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                    Available in your browser's menu as "Install App" or "Add to Home Screen".
                  </p>
                </div>
              )}
              
              <button 
                onClick={() => setShowInstallModal(false)}
                className="w-full py-2 text-slate-500 font-bold hover:text-slate-300 text-xs uppercase tracking-widest transition-colors"
              >
                Close Instruction
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;