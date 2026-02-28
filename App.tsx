
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronRight, History, Moon, RefreshCw, Send, X, Sparkles, Star, Wand2, AlertCircle, ChevronLeft } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import TarotCard from './components/TarotCard';
import StarField from './components/StarField';
import { getTarotInterpretation } from './services/apiService';
import { ALL_TAROT_CARDS } from './services/tarotData';
import { AppStage, CardOrientation, HistoryEntry, SelectedCard } from './types';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('input');
  const [question, setQuestion] = useState('');
  const [selectedCards, setSelectedCards] = useState<SelectedCard[]>([]);
  const [preSelectedIdx, setPreSelectedIdx] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize deck and shuffle
  const deck = useMemo(() => [...ALL_TAROT_CARDS].sort(() => Math.random() - 0.5), [stage === 'input']);

  useEffect(() => {
    const saved = localStorage.getItem('starwhisper_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = (entry: HistoryEntry) => {
    const updated = [entry, ...history].slice(0, 20);
    setHistory(updated);
    localStorage.setItem('starwhisper_history', JSON.stringify(updated));
  };

  const handleStartShuffle = () => {
    if (!question.trim()) return;
    setStage('shuffling');
    setTimeout(() => setStage('selecting'), 2500);
  };

  const handleDrawCard = () => {
    if (preSelectedIdx === null || selectedCards.length >= 3) return;
    
    const cardData = deck[preSelectedIdx];
    const orientation = Math.random() > 0.5 ? CardOrientation.UPRIGHT : CardOrientation.REVERSED;
    
    const newSelection = [...selectedCards, { card: cardData, orientation, isRevealed: false }];
    setSelectedCards(newSelection);
    setPreSelectedIdx(null);

    if (newSelection.length === 3) {
      setTimeout(() => setStage('reading'), 800);
    }
  };

  const handleRevealCards = async () => {
    setError(null);
    setInterpretation(null); 
    setSelectedCards(prev => prev.map(c => ({ ...c, isRevealed: true })));
    setIsLoading(true);
    
    try {
      const answer = await getTarotInterpretation(question, selectedCards);
      setInterpretation(answer);
      saveToHistory({
        id: Date.now().toString(),
        question,
        cards: selectedCards.map(c => ({ ...c, isRevealed: true })),
        answer,
        timestamp: Date.now()
      });
    } catch (err: any) {
      setError(err.message || "UNKNOWN_ERROR");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewHistory = (entry: HistoryEntry) => {
    setQuestion(entry.question);
    setSelectedCards(entry.cards);
    setInterpretation(entry.answer);
    setError(null);
    setIsLoading(false);
    setStage('reading');
    setIsHistoryOpen(false);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setStage('input');
    setQuestion('');
    setSelectedCards([]);
    setPreSelectedIdx(null);
    setInterpretation(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden text-[#fdf0d5]">
      <StarField />

      <header className="relative z-20 w-full p-6 flex justify-between items-center max-w-6xl">
        <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
          <div className="w-10 h-10 bg-gradient-to-tr from-[#d4af37] to-[#f9f0d1] rounded-full flex items-center justify-center shadow-lg">
            <Moon className="text-[#0d0221] w-6 h-6" />
          </div>
          <h1 className="text-2xl font-cinzel font-bold tracking-widest text-[#d4af37]">灵境塔罗</h1>
        </div>
        <button onClick={() => setIsHistoryOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4af37]/30 hover:bg-[#d4af37]/10 transition-colors">
          <History className="w-5 h-5" />
          <span className="hidden sm:inline text-sm">历史问牌</span>
        </button>
      </header>

      <main className="relative z-10 flex-grow w-full max-w-6xl px-4 flex flex-col items-center justify-center pb-24">
        <AnimatePresence mode="wait">
          {stage === 'input' && (
            <motion.div key="input" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full text-center space-y-8 max-w-xl">
              <div className="space-y-4">
                <h2 className="text-4xl font-cinzel font-bold">寻求星辰的指引</h2>
                <p className="text-[#d4af37]/80 italic">命运之轮悄然转动，宇宙的低语等待被倾听</p>
              </div>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="请在心中默念你的问题，并在此输入..."
                className="w-full bg-[#1a0b3a]/60 border-2 border-[#d4af37]/20 rounded-2xl p-6 text-xl focus:outline-none focus:border-[#d4af37] transition-all min-h-[150px] shadow-2xl resize-none"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!question.trim()}
                onClick={handleStartShuffle}
                className="bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-[#0d0221] px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 flex items-center gap-2 mx-auto shadow-xl"
              >
                🔮 开始洗牌
              </motion.button>
            </motion.div>
          )}

          {stage === 'shuffling' && (
            <motion.div key="shuffling" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-12">
              <div className="relative h-64 w-40">
                {Array.from({ length: 15 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 bg-[#1a0b3a] border-2 border-[#d4af37] rounded-xl shadow-2xl"
                    animate={{
                      x: [0, (i % 2 === 0 ? 120 : -120), 0],
                      y: [0, i * 2, 0],
                      rotate: [0, (i % 2 === 0 ? 10 : -10), 0],
                      zIndex: [i, 20-i, i]
                    }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.05 }}
                  />
                ))}
              </div>
              <p className="text-2xl font-cinzel animate-pulse text-[#d4af37]">静候，能量正在交汇...</p>
            </motion.div>
          )}

          {stage === 'selecting' && (
            <motion.div key="selecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
              <h3 className="text-xl font-cinzel text-[#d4af37] mb-6 tracking-widest">请依次选出三张卡牌</h3>

              {/* Selected Cards Spread - Top */}
              <div className="flex items-center gap-6 bg-[#0d0221]/80 backdrop-blur-md px-10 py-4 rounded-3xl border border-[#d4af37]/30 shadow-[0_0_30px_rgba(212,175,55,0.1)] mb-6 scale-[0.9] md:scale-100 transition-all">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-[54px] h-[94px] border border-dashed border-[#d4af37]/40 rounded-xl flex items-center justify-center overflow-hidden bg-black/20">
                      {selectedCards[i] ? (
                        <motion.div layoutId={`drawn-${selectedCards[i].card.id}`} initial={{ scale: 1.5, y: 100 }} animate={{ scale: 1, y: 0 }}>
                           <TarotCard 
                             cardData={selectedCards[i].card} 
                             orientation={selectedCards[i].orientation} 
                             isRevealed={false}
                             className="scale-[0.45] origin-top"
                           />
                        </motion.div>
                      ) : (
                        <div className="flex flex-col items-center opacity-30">
                           <Star className="w-4 h-4 text-[#d4af37] mb-1" />
                           <span className="text-[8px] text-[#d4af37] uppercase tracking-widest font-bold">
                             {i === 0 ? '过去' : i === 1 ? '现状' : '未来'}
                           </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Receding Deck with horizontal scroll */}
              <div className="relative w-full overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#0d0221] to-transparent z-20 pointer-events-none" />
                <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#0d0221] to-transparent z-20 pointer-events-none" />
                
                <div className="w-full overflow-x-auto no-scrollbar py-16 scroll-smooth">
                  <div className="flex flex-col gap-10 min-w-max px-20">
                    {[0, 1].map(rowIdx => (
                      <div key={rowIdx} className="flex gap-[-60px] ml-[-60px]">
                        {deck.slice(rowIdx * 39, (rowIdx + 1) * 39).map((card, idx) => {
                          const actualIdx = rowIdx * 39 + idx;
                          const isPreSelected = preSelectedIdx === actualIdx;
                          const isAlreadyDrawn = selectedCards.some(sc => sc.card.id === card.id);
                          
                          // Subtle receding scale based on position in row
                          const recedingScale = Math.max(0.7, 1 - (idx * 0.004));
                          const recedingOpacity = Math.max(0.3, 1 - (idx * 0.012));

                          return (
                            <motion.div
                              key={actualIdx}
                              className={`relative transition-all duration-300 ${isAlreadyDrawn ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                              style={{ 
                                marginLeft: '-85px', 
                                zIndex: isPreSelected ? 500 : idx,
                                scale: recedingScale,
                                opacity: recedingOpacity
                              }}
                              animate={{ 
                                y: isPreSelected ? -45 : 0, // Only click causes movement
                                scale: isPreSelected ? 1.1 : recedingScale,
                                opacity: isPreSelected ? 1 : recedingOpacity
                              }}
                              // Removed vertical hover movement to prevent "jumping"
                              whileHover={{ 
                                scale: isPreSelected ? 1.1 : Math.min(recedingScale * 1.05, 1.05),
                                opacity: 1,
                                zIndex: isPreSelected ? 500 : 450
                              }}
                              onClick={() => !isAlreadyDrawn && setPreSelectedIdx(isPreSelected ? null : actualIdx)}
                            >
                              <TarotCard 
                                cardData={card} 
                                orientation={CardOrientation.UPRIGHT} 
                                isRevealed={false}
                                className={isPreSelected ? "shadow-[0_0_35px_rgba(212,175,55,1)]" : "shadow-[0_4px_10px_rgba(0,0,0,0.3)]"}
                              />
                              {isPreSelected && (
                                <motion.div 
                                  layoutId="selection-glow"
                                  className="absolute inset-0 rounded-xl border-2 border-[#d4af37] blur-[8px] pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 0.8 }}
                                />
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Horizontal Scroll Hint */}
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 pointer-events-none z-30"
                >
                  <div className="flex items-center gap-1 text-[#d4af37] text-[10px] font-cinzel tracking-widest uppercase opacity-40 animate-pulse bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm">
                    滑动探索更多 <ChevronRight className="w-4 h-4" />
                  </div>
                </motion.div>
              </div>

              {/* Draw Button: Fixed at viewport bottom, highest z-index */}
              <div className="fixed bottom-12 left-0 right-0 flex justify-center z-[1000] pointer-events-none">
                <AnimatePresence>
                  {preSelectedIdx !== null && (
                    <motion.button
                      initial={{ scale: 0.8, opacity: 0, y: 30 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.8, opacity: 0, y: 30 }}
                      onClick={handleDrawCard}
                      className="pointer-events-auto bg-gradient-to-tr from-[#d4af37] to-[#f9f0d1] text-[#0d0221] px-16 py-4 rounded-full font-bold text-xl shadow-[0_0_50px_rgba(212,175,55,0.9)] flex items-center gap-3 active:scale-95 transition-transform border border-white/30 backdrop-blur-sm"
                    >
                      🔮 点击抽出此牌
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {stage === 'reading' && (
            <motion.div key="reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center gap-10">
              <div className="flex flex-col md:flex-row gap-12 items-center justify-center">
                {selectedCards.map((selected, idx) => (
                  <motion.div key={idx} initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4">
                     <TarotCard cardData={selected.card} orientation={selected.orientation} isRevealed={selected.isRevealed} />
                     <p className="text-xs uppercase tracking-[0.2em] text-[#d4af37]/60 font-cinzel">
                        {idx === 0 ? 'Past · 过去' : idx === 1 ? 'Present · 现状' : 'Future · 未来'}
                     </p>
                  </motion.div>
                ))}
              </div>

              <div className="fixed bottom-12 left-0 right-0 flex justify-center z-[1000] pointer-events-none">
                <AnimatePresence>
                  {!interpretation && !isLoading && !error && (
                    <motion.button 
                      initial={{ scale: 0.8, opacity: 0, y: 30 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.8, opacity: 0, y: 30 }}
                      onClick={handleRevealCards} 
                      className="pointer-events-auto bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-[#0d0221] px-16 py-4 rounded-full font-bold text-xl shadow-[0_0_50px_rgba(212,175,55,0.9)] flex items-center gap-3 active:scale-95 transition-transform border border-white/30 backdrop-blur-sm"
                    >
                      <Moon className="w-6 h-6" /> 开启神谕之窗
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {error && !isLoading && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4">
                  <div className="flex items-center gap-2 text-[#ff4d4d] bg-[#ff4d4d]/10 px-6 py-3 rounded-full border border-[#ff4d4d]/30">
                    <AlertCircle className="w-5 h-5" />
                    <span>神谕连接中断</span>
                  </div>
                  <button 
                    onClick={handleRevealCards} 
                    className="bg-[#d4af37] text-[#0d0221] px-10 py-3 rounded-full font-bold shadow-lg hover:brightness-110 transition-all flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> 点击重试解读
                  </button>
                </motion.div>
              )}

              {isLoading && (
                <div className="text-center space-y-4 py-10">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                    <Star className="w-12 h-12 text-[#d4af37]" />
                  </motion.div>
                  <p className="text-xl font-cinzel italic text-[#d4af37]">灵境正在破译星辰的低语...</p>
                </div>
              )}

              {interpretation && (
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-3xl bg-[#1a0b3a]/90 border border-[#d4af37]/30 rounded-[2rem] p-10 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center gap-3 mb-6 border-b border-[#d4af37]/20 pb-4">
                    <BookOpen className="w-6 h-6 text-[#d4af37]" />
                    <h4 className="text-xl font-cinzel font-bold text-[#d4af37] tracking-wider text-center w-full">星灵解语</h4>
                  </div>
                  <div className="text-lg leading-relaxed text-[#f9f0d1] whitespace-pre-wrap font-light">
                    {interpretation}
                  </div>
                  <div className="mt-10 pt-6 border-t border-[#d4af37]/10 text-center">
                    <button onClick={reset} className="text-[#d4af37] hover:text-white transition-colors flex items-center gap-2 mx-auto uppercase tracking-widest text-sm">
                      再次请示星辰 <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsHistoryOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-md z-[2000]" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0d0221] border-l border-[#d4af37]/20 z-[2001] p-8 overflow-y-auto">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-cinzel text-[#d4af37] flex items-center gap-3"><History className="w-6 h-6" /> 历史印记</h2>
                <button onClick={() => setIsHistoryOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6 rotate-180" />
                </button>
              </div>
              <div className="space-y-6 pb-12">
                {history.length === 0 ? (
                  <div className="text-center py-20 opacity-40 italic">暂无星辰留下的足迹</div>
                ) : (
                  history.map(entry => (
                    <motion.div 
                      key={entry.id} 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleViewHistory(entry)}
                      className="p-5 bg-[#1a0b3a]/50 border border-[#d4af37]/10 rounded-2xl group hover:border-[#d4af37]/50 hover:bg-[#1a0b3a]/80 transition-all cursor-pointer relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p className="text-[10px] text-[#d4af37]/50">{new Date(entry.timestamp).toLocaleString()}</p>
                        <div className="flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                          {entry.cards.map((c, i) => (
                            <div key={i} className="w-1.5 h-2.5 bg-[#d4af37] rounded-[1px]" title={c.card.name} />
                          ))}
                        </div>
                      </div>
                      <p className="font-bold mb-3 line-clamp-1 text-[#d4af37] group-hover:text-white transition-colors">
                         {entry.question}
                      </p>
                      <p className="text-sm opacity-60 line-clamp-2 italic mb-4 leading-relaxed group-hover:opacity-80 transition-opacity">
                        "{entry.answer}"
                      </p>
                      <button 
                        className="w-full py-2.5 bg-[#d4af37]/5 border border-[#d4af37]/20 rounded-xl text-xs font-bold text-[#d4af37] group-hover:bg-[#d4af37] group-hover:text-[#0d0221] transition-all flex items-center justify-center gap-2"
                      >
                       🔮复现此牌阵
                      </button>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      
      <footer className="fixed bottom-4 right-6 opacity-30 text-[10px] tracking-widest uppercase pointer-events-none">
        © 2026 StarWhisper Tarot
      </footer>
    </div>
  );
};

export default App;
