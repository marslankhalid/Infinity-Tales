import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import GameArea from './components/GameArea';
import ChatBot from './components/ChatBot';
import StartScreen from './components/StartScreen';
import { generateStorySegment, generateSceneImage } from './services/gemini';
import { GameState, ImageSize, StoryNode } from './types';

const INITIAL_STATE: GameState = {
  history: [],
  inventory: [],
  currentQuest: '',
  currentImage: null,
  isLoading: false,
  isGeneratingImage: false,
  gameOver: false,
  theme: '',
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [lastNode, setLastNode] = useState<StoryNode | null>(null);
  const [storyText, setStoryText] = useState<string>('');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [gameStarted, setGameStarted] = useState(false);

  // Helper to append text to history and state
  const appendStory = useCallback((text: string) => {
    setStoryText((prev) => prev + "\n\n" + text);
    setGameState(prev => ({
        ...prev,
        history: [...prev.history, { role: 'model', text }]
    }));
  }, []);

  const processTurn = async (
    action: string, 
    currentInventory: string[], 
    currentQuest: string, 
    theme: string,
    history: {role: 'user' | 'model', text: string}[]
  ) => {
    try {
        setGameState(prev => ({ ...prev, isLoading: true }));
        
        // 1. Generate Story
        const node = await generateStorySegment(history, action, currentInventory, currentQuest, theme);
        
        setLastNode(node);
        appendStory(node.narrative);

        // 2. Update State (Inventory/Quest)
        setGameState(prev => {
            let newInv = [...prev.inventory];
            if (node.inventoryUpdate) {
                if (node.inventoryUpdate.add) {
                    newInv = [...newInv, ...node.inventoryUpdate.add];
                }
                if (node.inventoryUpdate.remove) {
                    newInv = newInv.filter(i => !node.inventoryUpdate?.remove.includes(i));
                }
            }
            
            const newQuest = (node.questUpdate && node.questUpdate !== 'NO_CHANGE') ? node.questUpdate : prev.currentQuest;

            return {
                ...prev,
                inventory: newInv,
                currentQuest: newQuest,
                isLoading: false, // Text is done
                isGeneratingImage: true // Image starts now
            };
        });

        // 3. Generate Image (Parallel-ish: Text updates first, image updates when ready)
        // We use the prompt returned by the story generation
        generateSceneImage(node.imagePrompt, imageSize, theme).then((base64) => {
            if (base64) {
                setGameState(prev => ({ ...prev, currentImage: base64, isGeneratingImage: false }));
            } else {
                setGameState(prev => ({ ...prev, isGeneratingImage: false }));
            }
        });

    } catch (error) {
        console.error(error);
        setGameState(prev => ({ ...prev, isLoading: false, isGeneratingImage: false }));
        appendStory("[System Error: The simulation faltered. Please try again.]");
    }
  };

  const handleStart = async (theme: string) => {
    setGameState({ ...INITIAL_STATE, theme, isLoading: true });
    setGameStarted(true);
    
    // Initial Prompt
    const startAction = "Begin the adventure.";
    setGameState(prev => ({
        ...prev,
        history: [{ role: 'user', text: startAction }]
    }));

    await processTurn(startAction, [], '', theme, []);
  };

  // Wrapper to ensure we pass the LATEST history including the user's new choice
  const onChoiceWrapper = (choice: string) => {
      // Optimistic update for UI
      setStoryText(prev => prev + "\n\n> " + choice);
      
      // Explicitly type newHistory to avoid unwanted widening to string
      const newHistory: { role: 'user' | 'model'; text: string }[] = [...gameState.history, { role: 'user', text: choice }];
      setGameState(prev => ({...prev, history: newHistory}));
      
      processTurn(choice, gameState.inventory, gameState.currentQuest, gameState.theme, newHistory);
  };

  if (!gameStarted) {
      return <StartScreen onStart={handleStart} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950">
      {/* Sidebar - Hidden on mobile, toggleable? For now, hidden on small, visible on md+ */}
      <div className="hidden md:block h-full">
        <Sidebar 
            inventory={gameState.inventory} 
            currentQuest={gameState.currentQuest} 
            theme={gameState.theme}
        />
      </div>

      <GameArea 
        storyText={storyText}
        lastNode={lastNode}
        currentImage={gameState.currentImage}
        isGeneratingImage={gameState.isGeneratingImage}
        isLoading={gameState.isLoading}
        onChoice={onChoiceWrapper}
        imageSize={imageSize}
        onImageSizeChange={setImageSize}
      />
      
      <ChatBot theme={gameState.theme} currentQuest={gameState.currentQuest} />
    </div>
  );
};

export default App;