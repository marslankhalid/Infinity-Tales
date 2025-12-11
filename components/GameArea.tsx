import React, { useEffect, useRef } from 'react';
import { ImageSize, StoryNode } from '../types';
import { Play, Sparkles } from 'lucide-react';

interface GameAreaProps {
  storyText: string; // The accumulated story text
  lastNode: StoryNode | null;
  currentImage: string | null;
  isGeneratingImage: boolean;
  isLoading: boolean;
  onChoice: (choice: string) => void;
  imageSize: ImageSize;
  onImageSizeChange: (size: ImageSize) => void;
}

const GameArea: React.FC<GameAreaProps> = ({
  storyText,
  lastNode,
  currentImage,
  isGeneratingImage,
  isLoading,
  onChoice,
  imageSize,
  onImageSizeChange,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [storyText, lastNode]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 relative overflow-hidden">
      
      {/* Top Bar: Settings */}
      <div className="absolute top-4 right-4 z-20 flex gap-2">
         <div className="bg-black/60 backdrop-blur-md rounded-lg p-1 border border-slate-700 flex items-center gap-2 px-3">
             <span className="text-xs text-slate-400 uppercase font-bold flex items-center gap-1">
                 <Sparkles size={12}/> Img Quality
             </span>
             <select 
                value={imageSize}
                onChange={(e) => onImageSizeChange(e.target.value as ImageSize)}
                className="bg-transparent text-xs text-amber-400 font-bold outline-none cursor-pointer"
             >
                 <option value="1K">1K</option>
                 <option value="2K">2K</option>
                 <option value="4K">4K</option>
             </select>
         </div>
      </div>

      {/* Main Content Scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative" ref={scrollRef}>
        
        {/* Visuals Area */}
        <div className="w-full aspect-video max-h-[50vh] bg-black relative flex items-center justify-center border-b border-slate-800">
          {currentImage ? (
            <img 
              src={currentImage} 
              alt="Scene" 
              className={`w-full h-full object-cover transition-opacity duration-700 ${isGeneratingImage ? 'opacity-80' : 'opacity-100'}`}
            />
          ) : (
             <div className="text-slate-600 flex flex-col items-center">
                 <div className="w-16 h-16 rounded-full border-2 border-slate-700 border-t-amber-500 animate-spin mb-4"></div>
                 <p className="text-sm tracking-widest uppercase">Visualizing World...</p>
             </div>
          )}
          
          {/* Loading Overlay for Image */}
          {isGeneratingImage && currentImage && (
             <div className="absolute bottom-4 right-4 bg-black/70 px-3 py-1 rounded-full text-xs text-amber-300 backdrop-blur-sm border border-amber-900/30">
                 Updating Visuals...
             </div>
          )}
        </div>

        {/* Text Area */}
        <div className="max-w-4xl mx-auto p-6 md:p-12 space-y-6">
             <div className="prose prose-invert prose-lg max-w-none text-slate-300 font-serif leading-relaxed whitespace-pre-line">
                 {storyText}
             </div>
             
             {/* Loading Indicator for Text */}
             {isLoading && (
                 <div className="flex items-center gap-2 text-amber-500 animate-pulse mt-4">
                     <span className="h-2 w-2 bg-amber-500 rounded-full"></span>
                     <span className="h-2 w-2 bg-amber-500 rounded-full animation-delay-200"></span>
                     <span className="h-2 w-2 bg-amber-500 rounded-full animation-delay-400"></span>
                 </div>
             )}
        </div>
        
        {/* Spacer for sticky bottom */}
        <div className="h-48"></div>
      </div>

      {/* Choice Area (Sticky Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/95 to-transparent pt-12">
        <div className="max-w-4xl mx-auto">
            {lastNode && !isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {lastNode.choices.map((choice, idx) => (
                        <button
                            key={idx}
                            onClick={() => onChoice(choice)}
                            className="group relative overflow-hidden bg-slate-800/80 hover:bg-slate-700 border border-slate-600 hover:border-amber-500 text-left p-4 rounded-lg transition-all duration-200"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/0 to-amber-500/0 group-hover:via-amber-500/5 group-hover:to-amber-500/10 transition-all duration-500" />
                            <div className="flex items-center gap-3">
                                <span className="bg-slate-900 text-slate-400 group-hover:text-amber-400 w-6 h-6 flex items-center justify-center rounded-full text-xs border border-slate-700 group-hover:border-amber-500/50 transition-colors">
                                    {idx + 1}
                                </span>
                                <span className="text-slate-200 font-medium group-hover:text-white">{choice}</span>
                            </div>
                        </button>
                    ))}
                    
                    {/* Custom Input */}
                    <div className="md:col-span-2 relative mt-2">
                        <input
                            type="text"
                            placeholder="...or type your own unique action"
                            className="w-full bg-slate-900/50 border border-slate-600 text-slate-200 rounded-lg py-3 px-4 pl-12 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder:text-slate-600"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                    onChoice(e.currentTarget.value.trim());
                                    e.currentTarget.value = '';
                                }
                            }}
                        />
                        <Play className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    </div>
                </div>
            ) : null}
        </div>
      </div>
    </div>
  );
};

export default GameArea;
