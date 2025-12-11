import React from 'react';
import { Backpack, Map, ScrollText } from 'lucide-react';

interface SidebarProps {
  inventory: string[];
  currentQuest: string;
  theme: string;
}

const Sidebar: React.FC<SidebarProps> = ({ inventory, currentQuest, theme }) => {
  return (
    <div className="w-full md:w-80 bg-slate-900 border-r border-slate-700 flex flex-col h-full text-slate-200">
      <div className="p-6 border-b border-slate-700 bg-slate-950">
        <h1 className="text-2xl font-bold cinzel text-amber-500 tracking-wider">Infinity Tales</h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">{theme} Edition</p>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-8">
        {/* Quest Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Map className="w-5 h-5" />
            <h2 className="font-semibold text-sm uppercase tracking-wider">Current Quest</h2>
          </div>
          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50 shadow-sm">
            <p className="text-sm leading-relaxed text-slate-300 italic">
              {currentQuest || "Your journey begins..."}
            </p>
          </div>
        </div>

        {/* Inventory Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <Backpack className="w-5 h-5" />
            <h2 className="font-semibold text-sm uppercase tracking-wider">Inventory</h2>
          </div>
          
          {inventory.length === 0 ? (
            <div className="text-sm text-slate-600 italic pl-2">Your pockets are empty.</div>
          ) : (
            <ul className="space-y-2">
              {inventory.map((item, index) => (
                <li key={index} className="flex items-center gap-3 bg-slate-800 p-3 rounded-md border border-slate-700 hover:border-emerald-500/30 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-950 text-xs text-slate-500 text-center">
        Powered by Gemini 2.5 & 3 Pro
      </div>
    </div>
  );
};

export default Sidebar;
