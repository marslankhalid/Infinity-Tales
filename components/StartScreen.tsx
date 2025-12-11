import React, { useState, useEffect } from 'react';
import { checkApiKeySelection, promptApiKeySelection } from '../services/gemini';
import { Shield, Wand2, Rocket, Skull } from 'lucide-react';

interface StartScreenProps {
  onStart: (theme: string) => void;
}

const THEMES = [
  { id: 'High Fantasy', icon: Wand2, desc: "Dragons, magic, and ancient ruins." },
  { id: 'Cyberpunk', icon: Rocket, desc: "Neon lights, high tech, and low life." },
  { id: 'Eldritch Horror', icon: Skull, desc: "Madness, cosmic entities, and fear." },
  { id: 'Space Opera', icon: Rocket, desc: "Starships, alien diplomacy, and lasers." },
];

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const [hasKey, setHasKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0].id);

  useEffect(() => {
    checkApiKeySelection().then((valid) => {
      setHasKey(valid);
      setLoading(false);
    });
  }, []);

  const handleKeySelect = async () => {
    try {
      await promptApiKeySelection();
      // Assume success if no error, but ideally we check again.
      // Race condition mitigation: just set true after a successful return
      setHasKey(true); 
    } catch (e) {
      console.error("Key selection failed", e);
      alert("Failed to select API key. Please try again.");
    }
  };

  if (loading) return <div className="h-screen bg-slate-950 flex items-center justify-center text-slate-500">Initializing...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold cinzel text-amber-500 tracking-wider">Infinity Tales</h1>
          <p className="text-lg text-slate-400">An AI-driven infinite adventure engine.</p>
        </div>

        {!hasKey ? (
          <div className="bg-slate-900 p-8 rounded-2xl border border-red-900/50 text-center space-y-6 shadow-2xl">
            <Shield className="w-16 h-16 text-red-500 mx-auto" />
            <h2 className="text-2xl font-bold text-white">API Access Required</h2>
            <p className="text-slate-400">
              To experience the high-quality <b>Nano Banana Pro</b> visualizations and <b>Veo-class</b> image generation, 
              you must connect a paid Google Cloud Project API key.
            </p>
            <button 
              onClick={handleKeySelect}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105"
            >
              Select API Key
            </button>
            <p className="text-xs text-slate-600">
              Read the billing documentation at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-amber-500 underline">ai.google.dev</a>
            </p>
          </div>
        ) : (
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 shadow-2xl space-y-8">
            <h2 className="text-xl font-semibold text-center uppercase tracking-widest text-slate-500">Select Your World</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTheme(t.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedTheme === t.id 
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/80 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <t.icon size={20} />
                    <span className="font-bold">{t.id}</span>
                  </div>
                  <p className="text-xs opacity-70">{t.desc}</p>
                </button>
              ))}
            </div>

            <button 
              onClick={() => onStart(selectedTheme)}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold py-4 rounded-xl text-xl tracking-widest uppercase transition-all shadow-lg shadow-amber-900/20"
            >
              Begin Adventure
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StartScreen;
