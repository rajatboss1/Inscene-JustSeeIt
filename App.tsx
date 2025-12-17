
import React, { useState, useEffect, useRef } from 'react';
import { CharacterType, GameState, Episode, Message } from './types';
import { EPISODES, CONVERSATION_LIMIT, TRANSITION_MESSAGE } from './constants';
import { geminiService } from './services/geminiService';
import { Heart, User, ChevronRight, MessageSquare, Send, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [view, setView] = useState<'home' | 'character_select' | 'chat'>('home');
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [inputText, setInputText] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [gameState?.messages, gameState?.isTyping]);

  const handleStartGame = (episode: Episode) => {
    setSelectedEpisode(episode);
    setView('character_select');
  };

  const initChat = (userChar: CharacterType) => {
    if (!selectedEpisode) return;
    
    const aiChar = userChar === 'Priyank' ? 'Arzoo' : 'Priyank';
    
    setGameState({
      currentEpisode: selectedEpisode.id,
      userCharacter: userChar,
      aiCharacter: aiChar,
      messages: [{
        role: 'model',
        text: selectedEpisode.openingMessage,
        timestamp: new Date()
      }],
      isConversationEnded: false,
      isTyping: false
    });
    setView('chat');
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !gameState || gameState.isTyping || gameState.isConversationEnded) return;

    const userMessage: Message = {
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    const newMessages = [...gameState.messages, userMessage];
    setGameState(prev => prev ? ({ ...prev, messages: newMessages, isTyping: true }) : null);
    setInputText('');

    // Check message limit
    if (newMessages.length >= CONVERSATION_LIMIT) {
      setTimeout(() => {
        setGameState(prev => prev ? ({
          ...prev,
          messages: [...newMessages, { role: 'model', text: TRANSITION_MESSAGE, timestamp: new Date() }],
          isConversationEnded: true,
          isTyping: false
        }) : null);
      }, 1500);
      return;
    }

    const aiResponseText = await geminiService.getResponse(
      selectedEpisode!,
      gameState.userCharacter,
      gameState.aiCharacter,
      newMessages
    );

    const aiMessage: Message = {
      role: 'model',
      text: aiResponseText,
      timestamp: new Date()
    };

    setGameState(prev => prev ? ({
      ...prev,
      messages: [...newMessages, aiMessage],
      isTyping: false
    }) : null);
  };

  const handleNextEpisode = () => {
    const nextId = (selectedEpisode?.id || 0) + 1;
    const nextEp = EPISODES.find(e => e.id === nextId);
    if (nextEp) {
      handleStartGame(nextEp);
    } else {
      setView('home');
    }
  };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-pink-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-8">
          <header className="space-y-2">
            <h1 className="text-5xl font-bold serif text-pink-600">Heart Beats</h1>
            <p className="text-gray-500 font-medium">An Interactive Romantic Story</p>
          </header>

          <div className="grid gap-4">
            {EPISODES.map((ep) => (
              <button
                key={ep.id}
                onClick={() => handleStartGame(ep)}
                className="group relative overflow-hidden rounded-2xl bg-white shadow-xl transition-all hover:scale-[1.02] hover:shadow-2xl active:scale-95"
              >
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                <img src={ep.backgroundImage} alt={ep.title} className="h-32 w-full object-cover" />
                <div className="absolute inset-0 p-4 flex flex-col justify-end text-left">
                  <span className="text-pink-300 text-xs font-bold uppercase tracking-widest">Episode {ep.id}</span>
                  <h3 className="text-white text-xl font-bold">{ep.title}</h3>
                </div>
              </button>
            ))}
          </div>

          <footer className="pt-8 text-xs text-pink-400">
            Delhi vibes • Pure emotions • Your choices
          </footer>
        </div>
      </div>
    );
  }

  if (view === 'character_select') {
    return (
      <div className="min-h-screen bg-pink-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl shadow-xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold serif text-pink-600">Choose Your Role</h2>
            <p className="text-gray-500 mt-2">Who would you like to play in this scene?</p>
          </div>

          <div className="grid gap-4">
            <button
              onClick={() => initChat('Priyank')}
              className="flex items-center p-4 rounded-xl border-2 border-pink-100 hover:border-pink-500 hover:bg-pink-50 transition-all group"
            >
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 group-hover:bg-pink-500 group-hover:text-white transition-colors">
                <User size={24} />
              </div>
              <div className="ml-4 text-left">
                <h4 className="font-bold text-gray-800">Play as Priyank</h4>
                <p className="text-sm text-gray-500">Sincere, dramatic, Delhi boy</p>
              </div>
            </button>

            <button
              onClick={() => initChat('Arzoo')}
              className="flex items-center p-4 rounded-xl border-2 border-pink-100 hover:border-pink-500 hover:bg-pink-50 transition-all group"
            >
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 group-hover:bg-pink-500 group-hover:text-white transition-colors">
                <User size={24} />
              </div>
              <div className="ml-4 text-left">
                <h4 className="font-bold text-gray-800">Play as Arzoo</h4>
                <p className="text-sm text-gray-500">Calm, dry wit, emotionally guarded</p>
              </div>
            </button>
          </div>
          
          <button onClick={() => setView('home')} className="w-full py-2 text-pink-400 font-medium hover:text-pink-600">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-pink-50 flex flex-col max-w-lg mx-auto shadow-2xl overflow-hidden relative">
      {/* Background with Blur for atmosphere */}
      {selectedEpisode && (
        <div 
          className="absolute inset-0 z-0 opacity-10 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${selectedEpisode.backgroundImage})` }}
        />
      )}

      {/* Header */}
      <header className="z-10 bg-white/80 backdrop-blur-md border-b border-pink-100 px-6 py-4 flex items-center justify-between sticky top-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold border border-pink-200">
            {gameState?.aiCharacter[0]}
          </div>
          <div>
            <h2 className="font-bold text-gray-800">{gameState?.aiCharacter}</h2>
            <p className="text-[10px] text-green-500 flex items-center uppercase tracking-tighter">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1 animate-pulse" />
              In the moment
            </p>
          </div>
        </div>
        <button onClick={() => setView('home')} className="text-pink-400 hover:text-pink-600">
          <Heart size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-4 z-10 scroll-smooth"
      >
        <div className="text-center py-4 mb-4">
          <span className="bg-pink-100/50 text-pink-600 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest">
            {selectedEpisode?.title}
          </span>
          <p className="text-xs text-gray-400 mt-1 italic">{selectedEpisode?.setting}</p>
        </div>

        {gameState?.messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div 
              className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-pink-500 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-pink-50'
              }`}
            >
              {msg.text.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <span className="text-[10px] text-gray-400 mt-1 px-1">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {gameState?.isTyping && (
          <div className="flex items-start">
            <div className="bg-white border border-pink-50 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex space-x-1 items-center">
              <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        {gameState?.isConversationEnded && (
          <div className="pt-8 pb-12 animate-in fade-in zoom-in duration-500">
            <div className="bg-white p-6 rounded-3xl shadow-xl border border-pink-100 text-center space-y-4">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 mx-auto">
                <Sparkles size={24} />
              </div>
              <h3 className="text-xl font-bold serif text-gray-800">Something is changing...</h3>
              <p className="text-sm text-gray-500">That was intense. Ready to see what happens next in their story?</p>
              <button
                onClick={handleNextEpisode}
                className="w-full bg-pink-600 text-white py-3 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-pink-700 transition-colors shadow-lg"
              >
                <span>Unlock Next Episode</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!gameState?.isConversationEnded && (
        <div className="z-10 bg-white p-4 border-t border-pink-100 safe-bottom">
          <div className="flex items-end space-x-2">
            <div className="flex-1 bg-gray-50 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-pink-200 transition-all flex items-end">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your reply..."
                className="w-full bg-transparent border-none focus:ring-0 text-sm resize-none max-h-24 py-0"
                rows={1}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || gameState?.isTyping}
              className={`p-3 rounded-full flex items-center justify-center transition-all ${
                !inputText.trim() || gameState?.isTyping
                  ? 'bg-gray-200 text-gray-400'
                  : 'bg-pink-500 text-white hover:bg-pink-600 shadow-md active:scale-95'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
