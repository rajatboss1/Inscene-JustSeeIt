
import React, { useState, useEffect, useRef } from 'react';
import { CharacterType, GameState, Episode, Message } from './types.ts';
import { EPISODES, CONVERSATION_LIMIT, TRANSITION_MESSAGE } from './constants.ts';
import { geminiService } from './services/geminiService.ts';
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
      <div className="min-h-screen bg-pink-50 flex flex-col items-center justify-center p-6 text-pink-900">
        <div className="max-w-md w-full text-center space-y-8">
          <header className="space-y-2">
            <h1 className="text-6xl font-bold serif text-pink-600 drop-shadow-sm">Heart Beats</h1>
            <p className="text-pink-400 font-medium tracking-wide">An Interactive Romantic Story</p>
          </header>

          <div className="grid gap-4">
            {EPISODES.map((ep) => (
              <button
                key={ep.id}
                onClick={() => handleStartGame(ep)}
                className="group relative overflow-hidden rounded-3xl bg-white shadow-xl transition-all hover:scale-[1.03] hover:shadow-2xl active:scale-95 border-2 border-white hover:border-pink-200"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/50 transition-colors z-10" />
                <img src={ep.backgroundImage} alt={ep.title} className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 p-6 flex flex-col justify-end text-left z-20">
                  <span className="text-pink-300 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Episode {ep.id}</span>
                  <h3 className="text-white text-2xl font-bold serif leading-tight">{ep.title}</h3>
                </div>
              </button>
            ))}
          </div>

          <footer className="pt-8 text-xs text-pink-300 font-medium flex items-center justify-center space-x-2">
            <span>Delhi Vibes</span>
            <span className="w-1 h-1 bg-pink-200 rounded-full" />
            <span>Pure Emotions</span>
            <span className="w-1 h-1 bg-pink-200 rounded-full" />
            <span>Your Choice</span>
          </footer>
        </div>
      </div>
    );
  }

  if (view === 'character_select') {
    return (
      <div className="min-h-screen bg-pink-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-[2.5rem] shadow-2xl border border-pink-100">
          <div className="text-center space-y-3">
            <div className="inline-flex p-3 bg-pink-50 rounded-2xl text-pink-500 mb-2">
              <User size={32} />
            </div>
            <h2 className="text-3xl font-bold serif text-gray-800">Choose Your Role</h2>
            <p className="text-gray-400 text-sm leading-relaxed px-4">The story adapts to who you become. Choose your character for this episode.</p>
          </div>

          <div className="grid gap-5">
            <button
              onClick={() => initChat('Priyank')}
              className="flex items-center p-5 rounded-2xl border-2 border-pink-50 hover:border-pink-500 hover:bg-pink-50 transition-all group relative overflow-hidden"
            >
              <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 group-hover:bg-pink-500 group-hover:text-white transition-all transform group-hover:rotate-3 shadow-sm">
                <User size={28} />
              </div>
              <div className="ml-5 text-left">
                <h4 className="font-bold text-gray-800 text-lg">Priyank</h4>
                <p className="text-xs text-gray-400 font-medium">Sincere, dramatic, overthinker</p>
              </div>
              <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="text-pink-500" size={20} />
              </div>
            </button>

            <button
              onClick={() => initChat('Arzoo')}
              className="flex items-center p-5 rounded-2xl border-2 border-pink-50 hover:border-pink-500 hover:bg-pink-50 transition-all group relative overflow-hidden"
            >
              <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 group-hover:bg-pink-500 group-hover:text-white transition-all transform group-hover:-rotate-3 shadow-sm">
                <User size={28} />
              </div>
              <div className="ml-5 text-left">
                <h4 className="font-bold text-gray-800 text-lg">Arzoo</h4>
                <p className="text-xs text-gray-400 font-medium">Calm, dry wit, guarded heart</p>
              </div>
              <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="text-pink-500" size={20} />
              </div>
            </button>
          </div>
          
          <button onClick={() => setView('home')} className="w-full py-2 text-pink-300 text-sm font-bold hover:text-pink-500 transition-colors uppercase tracking-widest">
            Back to Episodes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col max-w-lg mx-auto shadow-2xl overflow-hidden relative border-x border-pink-50">
      {/* Dynamic Background */}
      {selectedEpisode && (
        <div 
          className="absolute inset-0 z-0 opacity-5 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${selectedEpisode.backgroundImage})` }}
        />
      )}

      {/* Header */}
      <header className="z-20 bg-white/90 backdrop-blur-xl border-b border-pink-50 px-6 py-5 flex items-center justify-between sticky top-0 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-bold text-xl shadow-lg transform -rotate-3 border-2 border-white">
              {gameState?.aiCharacter[0]}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm" />
          </div>
          <div>
            <h2 className="font-extrabold text-gray-900 text-lg serif">{gameState?.aiCharacter}</h2>
            <div className="flex items-center space-x-1">
              <span className="text-[10px] text-green-500 font-bold uppercase tracking-wider">Active Now</span>
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          <button onClick={() => setView('home')} className="p-2 text-pink-300 hover:text-pink-500 transition-colors">
            <Heart size={22} />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 z-10 scroll-smooth pb-12"
      >
        <div className="text-center py-6 mb-2">
          <div className="inline-block px-4 py-1.5 bg-pink-50 rounded-full mb-2">
            <span className="text-pink-600 text-[10px] font-black uppercase tracking-[0.2em]">
              {selectedEpisode?.title}
            </span>
          </div>
          <p className="text-[11px] text-gray-400 font-medium italic">{selectedEpisode?.setting}</p>
        </div>

        {gameState?.messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}
          >
            <div 
              className={`max-w-[85%] px-5 py-3.5 rounded-3xl text-[15px] leading-relaxed shadow-sm transition-all ${
                msg.role === 'user' 
                  ? 'bg-pink-600 text-white rounded-tr-none shadow-pink-100' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-pink-100/50 shadow-pink-50/30'
              }`}
            >
              {msg.text.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <span className="text-[9px] text-gray-300 mt-2 font-bold uppercase tracking-tighter px-1">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {gameState?.isTyping && (
          <div className="flex items-start animate-in fade-in duration-300">
            <div className="bg-white border border-pink-100/50 px-5 py-4 rounded-3xl rounded-tl-none shadow-sm flex space-x-1.5 items-center">
              <div className="w-2 h-2 bg-pink-200 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-pink-200 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-pink-200 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        {gameState?.isConversationEnded && (
          <div className="pt-10 pb-16 animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-pink-100 text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-400 to-pink-600" />
              <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 mx-auto transform rotate-12">
                <Sparkles size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold serif text-gray-800">Something is changing...</h3>
                <p className="text-gray-400 text-sm leading-relaxed">That was just the beginning. The tension is building. Ready to see what happens next?</p>
              </div>
              <button
                onClick={handleNextEpisode}
                className="w-full bg-pink-600 text-white py-4 rounded-2xl font-extrabold flex items-center justify-center space-x-3 hover:bg-pink-700 transition-all shadow-xl shadow-pink-200 active:scale-[0.98]"
              >
                <span>Unlock Next Episode</span>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!gameState?.isConversationEnded && (
        <div className="z-20 bg-white p-6 border-t border-pink-50 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex items-end space-x-3">
            <div className="flex-1 bg-gray-50/80 rounded-[2rem] px-5 py-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all flex items-end border border-transparent focus-within:border-pink-50">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Write your heart out..."
                className="w-full bg-transparent border-none focus:ring-0 text-[15px] resize-none max-h-32 py-0 placeholder-pink-200 text-gray-700"
                rows={1}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || gameState?.isTyping}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all transform active:scale-90 ${
                !inputText.trim() || gameState?.isTyping
                  ? 'bg-gray-100 text-gray-300'
                  : 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg shadow-pink-100'
              }`}
            >
              <Send size={24} className={inputText.trim() ? "translate-x-0.5 -translate-y-0.5" : ""} />
            </button>
          </div>
          <p className="text-[10px] text-center text-pink-200 mt-3 font-medium uppercase tracking-widest">Type in Hinglish</p>
        </div>
      )}
    </div>
  );
};

export default App;
