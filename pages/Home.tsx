import React from 'react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <section className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-100 mb-2">Know Your Rights</h2>
        <p className="text-slate-400">Empowerment through calm assertion and constitutional wisdom.</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScenarioCard 
          icon="🏠" 
          title="ICE at My Door" 
          desc="Step-by-step scripts to speak through the door without opening it." 
          onClick={() => onNavigate('scenario-door')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="🚶" 
          title="Stopped on the Street" 
          desc="Are you free to leave? How to exercise silence in public." 
          onClick={() => onNavigate('scenario-street')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="🚗" 
          title="Vehicle Stops" 
          desc="Rights during ICE traffic stops. Warrant vs consent." 
          onClick={() => onNavigate('scenario-traffic')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="🛂" 
          title="Border Crossing" 
          desc="Rights at ports of entry and internal checkpoints." 
          onClick={() => onNavigate('scenario-border')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="🧘" 
          title="De-escalation Techniques" 
          desc="Psychological tools to maintain calm and reduce conflict." 
          onClick={() => onNavigate('de-escalation')}
          color="bg-slate-900 border-blue-900/30"
        />
        <ScenarioCard 
          icon="📍" 
          title="Community Reports" 
          desc="Anonymously document and alert neighbors to active encounters." 
          onClick={() => onNavigate('reports')}
          color="bg-red-900/20 border-red-900/40"
        />
        <ScenarioCard 
          icon="📣" 
          title="Protesting Rights" 
          desc="Best practices and legal boundaries for peaceful assembly." 
          onClick={() => onNavigate('scenario-protest')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="📸" 
          title="Your Right to Follow ICE" 
          desc="Learn your rights and best practices for legal observation." 
          onClick={() => onNavigate('follow')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="🏭" 
          title="Workplace Inquiry" 
          desc="ICE visits to employment sites. Don't run, stay silent." 
          onClick={() => onNavigate('scenario-workplace')}
          color="bg-slate-900"
        />
        <ScenarioCard 
          icon="📹" 
          title="Recording Rights" 
          desc="Learn when and how you can legally document ICE activity." 
          onClick={() => onNavigate('record')}
          color="bg-slate-900"
        />
      </div>

      <div className="bg-slate-800 text-white p-6 rounded-2xl shadow-xl border border-slate-700">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span>🛡️</span> Constitutional Foundation
        </h3>
        <p className="text-slate-300 text-sm mb-4 leading-relaxed">
          The 4th Amendment protects you against unreasonable searches. ICE needs a <strong>Judicial Warrant</strong> signed by a judge to enter your home or private workplace areas.
        </p>
        <button 
          onClick={() => onNavigate('legal')}
          className="bg-red-700 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all w-full md:w-auto shadow-lg"
        >
          Explore State & Federal Rights
        </button>
      </div>
    </div>
  );
};

const ScenarioCard = ({ icon, title, desc, onClick, color }: { icon: string, title: string, desc: string, onClick: () => void, color: string }) => (
  <button 
    onClick={onClick}
    aria-label={`Guide: ${title}. ${desc}`}
    className={`${color} border border-slate-800 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-700 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all text-left group flex flex-col gap-3 h-full`}
  >
    <span className="text-4xl group-hover:scale-110 transition-transform w-fit" aria-hidden="true">{icon}</span>
    <div>
      <h3 className="font-bold text-xl mb-1 text-slate-100">{title}</h3>
      <p className="text-slate-400 text-sm">{desc}</p>
    </div>
    <div className="mt-auto pt-4 text-red-400 font-bold text-sm" aria-hidden="true">Open Guide →</div>
  </button>
);

export default Home;