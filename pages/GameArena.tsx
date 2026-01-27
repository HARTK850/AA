import React, { useState, useEffect } from 'react';
import { Difficulty, Topic, MathProblem, UserStats, GameMode } from '../types';
import { generateMathProblem } from '../services/geminiService';
import { Loader2, CheckCircle2, XCircle, Timer, Zap, Cuboid, HelpCircle, Trophy, ArrowRight } from 'lucide-react';

interface GameArenaProps {
  userStats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

const GameArena: React.FC<GameArenaProps> = ({ userStats, updateStats }) => {
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  
  // Game State
  const [isPlaying, setIsPlaying] = useState(false);
  const [topic, setTopic] = useState<Topic>(Topic.ADDITION);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [timer, setTimer] = useState(0);
  
  // Specific Game Stats
  const [score, setScore] = useState(0);
  const [towerHeight, setTowerHeight] = useState(0);

  // --- Logic for AI Challenge ---
  const checkWeakness = (): Topic | null => {
    // Determine which topic has the lowest success rate (must have at least 3 attempts)
    let weakest: Topic | null = null;
    let minRate = 1.0;

    (Object.keys(userStats.topicPerformance) as Topic[]).forEach(t => {
      const stats = userStats.topicPerformance[t];
      if (stats.total > 2) {
        const rate = stats.correct / stats.total;
        if (rate < 0.6 && rate < minRate) {
          minRate = rate;
          weakest = t;
        }
      }
    });
    return weakest;
  };

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setIsPlaying(true);
    setScore(0);
    setTowerHeight(0);
    setTimer(mode === 'speed' ? 60 : 0); // 60 seconds for speed run
    fetchProblem(mode);
  };

  const fetchProblem = async (mode: GameMode = 'quiz') => {
    setLoading(true);
    setFeedback(null);
    setSelectedAnswer(null);

    // AI Logic: Should we challenge the user?
    let selectedTopic = topic;
    let isChallenge = false;
    
    if (mode === 'quiz') {
      const weakTopic = checkWeakness();
      // 30% chance to force a weak topic if one exists
      if (weakTopic && Math.random() < 0.3) {
        selectedTopic = weakTopic;
        isChallenge = true;
      }
    }

    // For Speed mode, randomize topics slightly
    if (mode === 'speed') {
       const topics = Object.values(Topic);
       selectedTopic = topics[Math.floor(Math.random() * topics.length)];
    }

    const problem = await generateMathProblem(selectedTopic, difficulty);
    
    if (problem) {
        // Inject challenge flag if applicable
        problem.isChallenge = isChallenge; 
        setCurrentProblem(problem);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && !loading && !feedback) {
      interval = setInterval(() => {
        if (gameMode === 'speed') {
            setTimer(prev => {
                if (prev <= 1) {
                    endGame();
                    return 0;
                }
                return prev - 1;
            });
        } else {
            setTimer(prev => prev + 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, loading, feedback, gameMode]);

  const endGame = () => {
      setFeedback('correct'); // Just to stop input
      // Show summary or just reset (simplified for now)
      alert(`המשחק נגמר! הניקוד שלך: ${score}`);
      setIsPlaying(false);
      setGameMode(null);
  };

  const handleAnswer = (answer: string) => {
    if (feedback) return;
    if (!currentProblem) return;

    setSelectedAnswer(answer);
    const isCorrect = answer === currentProblem.correctAnswer;
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    // Update Stats
    const currentTopicStats = userStats.topicPerformance[currentProblem.topic] || { correct: 0, total: 0 };
    const newTopicStats = {
        total: currentTopicStats.total + 1,
        correct: currentTopicStats.correct + (isCorrect ? 1 : 0)
    };

    const xpGain = isCorrect ? (currentProblem.isChallenge ? 20 : 10) : 0;
    
    updateStats({
        xp: userStats.xp + xpGain,
        coins: userStats.coins + (isCorrect ? 5 : 0),
        correctAnswers: userStats.correctAnswers + (isCorrect ? 1 : 0),
        gamesPlayed: userStats.gamesPlayed + 1,
        streak: isCorrect ? userStats.streak + 1 : 0,
        topicPerformance: {
            ...userStats.topicPerformance,
            [currentProblem.topic]: newTopicStats
        }
    });

    if (isCorrect) {
        setScore(prev => prev + (currentProblem.isChallenge ? 20 : 10));
        if (gameMode === 'tower') setTowerHeight(prev => prev + 1);
        
        // Auto advance
        setTimeout(() => fetchProblem(gameMode!), 1500);
    } else {
        if (gameMode === 'tower') setTowerHeight(prev => Math.max(0, prev - 1));
        if (gameMode === 'speed') {
            // No penalty in speed, just next
             setTimeout(() => fetchProblem(gameMode!), 1000);
        }
    }
  };

  // --- Screen 1: Game Menu ---
  if (!isPlaying) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-2">אזור המשחקים</h1>
        <p className="text-center text-gray-500 mb-8">בחר את האתגר שלך והתחל לצבור נקודות!</p>

        {/* Configuration (Topic/Difficulty) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mb-8 border border-gray-100">
             <div className="grid md:grid-cols-2 gap-6">
                <div>
                   <label className="font-bold text-gray-700 block mb-2">בחר רמה:</label>
                   <div className="flex space-x-2 space-x-reverse">
                     {Object.values(Difficulty).map(d => (
                         <button key={d} onClick={() => setDifficulty(d)} className={`px-4 py-2 rounded-xl border ${difficulty === d ? 'bg-indigo-100 border-indigo-500 text-indigo-700' : 'bg-gray-50'}`}>{d}</button>
                     ))}
                   </div>
                </div>
                <div>
                   <label className="font-bold text-gray-700 block mb-2">נושא מועדף (לחידון):</label>
                   <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)} className="w-full p-2 rounded-xl border bg-gray-50">
                       {Object.values(Topic).map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                </div>
             </div>
        </div>

        {/* Game Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Mode 1: Classic Quiz */}
            <div onClick={() => startGame('quiz')} className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-xl cursor-pointer hover:scale-105 transition-transform relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10"><HelpCircle size={100} /></div>
                <div className="relative z-10">
                    <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4"><HelpCircle size={28} /></div>
                    <h3 className="text-2xl font-bold mb-2">חידון חכם</h3>
                    <p className="text-blue-100 mb-4">ה-AI יאתגר אתכם בשאלות מותאמות אישית. קבלו בונוסים על שאלות קשות!</p>
                    <button className="bg-white text-blue-600 px-4 py-2 rounded-full font-bold text-sm">התחל לשחק</button>
                </div>
            </div>

            {/* Mode 2: Speed Math */}
            <div onClick={() => startGame('speed')} className="bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl p-6 text-white shadow-xl cursor-pointer hover:scale-105 transition-transform relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={100} /></div>
                <div className="relative z-10">
                    <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4"><Zap size={28} /></div>
                    <h3 className="text-2xl font-bold mb-2">מרוץ חשבון</h3>
                    <p className="text-red-100 mb-4">60 שניות. כמה שאלות תצליחו לפתור? מבחן מהירות אולטימטיבי.</p>
                    <button className="bg-white text-red-600 px-4 py-2 rounded-full font-bold text-sm">התחל מרוץ</button>
                </div>
            </div>

            {/* Mode 3: Tower Builder */}
            <div onClick={() => startGame('tower')} className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 text-white shadow-xl cursor-pointer hover:scale-105 transition-transform relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Cuboid size={100} /></div>
                <div className="relative z-10">
                    <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4"><Cuboid size={28} /></div>
                    <h3 className="text-2xl font-bold mb-2">בונה המגדלים</h3>
                    <p className="text-green-100 mb-4">כל תשובה נכונה בונה קומה. תשובה שגויה הורסת. כמה גבוה תגיעו?</p>
                    <button className="bg-white text-green-600 px-4 py-2 rounded-full font-bold text-sm">בנה מגדל</button>
                </div>
            </div>
        </div>
      </div>
    );
  }

  // --- Screen 2: Active Game ---
  
  // Loading
  if (loading || !currentProblem) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 size={64} className="text-primary animate-spin mb-4" />
        <p className="text-xl text-gray-600 font-medium animate-pulse">
            {gameMode === 'speed' ? 'מכין את הסטופר...' : 'הרובוט מחשב תרגיל...'}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      
      {/* HUD */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={() => { setIsPlaying(false); setGameMode(null); }} className="text-gray-500 hover:bg-gray-100 p-2 rounded-lg">
           <ArrowRight />
        </button>
        
        <div className="flex space-x-6 space-x-reverse">
            {/* Timer */}
            <div className={`flex items-center space-x-2 space-x-reverse font-mono text-xl font-bold ${gameMode === 'speed' && timer < 10 ? 'text-red-500 animate-pulse' : 'text-gray-600'}`}>
                <Timer size={24} />
                <span>{gameMode === 'speed' ? timer : Math.floor(timer / 60) + ':' + (timer % 60).toString().padStart(2, '0')}</span>
            </div>

            {/* Score */}
            <div className="flex items-center space-x-2 space-x-reverse text-indigo-600 font-bold text-xl">
                <Trophy size={24} />
                <span>{score}</span>
            </div>
        </div>
      </div>

      {/* Tower Visual (Only for Tower Mode) */}
      {gameMode === 'tower' && (
          <div className="flex justify-center mb-8 h-40 items-end space-x-1">
             <div className="w-full max-w-xs flex flex-col-reverse items-center">
                 <div className="w-full bg-gray-300 h-2 rounded-full"></div> {/* Base */}
                 {Array.from({length: towerHeight}).map((_, i) => (
                     <div key={i} className="w-3/4 h-8 bg-gradient-to-r from-green-400 to-emerald-500 border-b border-green-600 rounded-sm shadow-sm animate-fade-in-up"></div>
                 ))}
             </div>
             <div className="text-sm font-bold text-green-700">קומה: {towerHeight}</div>
          </div>
      )}

      {/* Challenge Banner */}
      {currentProblem.isChallenge && (
          <div className="bg-yellow-100 border-2 border-yellow-400 text-yellow-800 p-3 rounded-xl mb-4 text-center font-bold animate-pulse flex items-center justify-center">
              <Zap className="ml-2" fill="currentColor" />
              אתגר בונוס! ניקוד כפול על השאלה הזו!
          </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8 border-b-8 border-indigo-100 relative">
        <div className="bg-indigo-50 p-10 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-indigo-900 dir-rtl tracking-wide">
            {currentProblem.question}
          </h2>
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentProblem.options.map((option, idx) => {
            let btnClass = "bg-white border-b-4 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 text-gray-700 hover:-translate-y-1";
            
            if (selectedAnswer === option) {
                if (feedback === 'correct') btnClass = "bg-green-100 border-green-500 text-green-800 ring-2 ring-green-200";
                if (feedback === 'incorrect') btnClass = "bg-red-100 border-red-500 text-red-800 ring-2 ring-red-200";
            } else if (feedback === 'incorrect' && option === currentProblem.correctAnswer) {
                btnClass = "bg-green-50 border-green-300 text-green-600 border-dashed";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={feedback !== null}
                className={`p-6 rounded-2xl text-2xl font-bold transition-all duration-100 transform active:scale-95 shadow-sm ${btnClass}`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {/* Feedback Section */}
      {feedback && gameMode !== 'speed' && (
        <div className={`rounded-2xl p-6 text-white shadow-lg animate-fade-in-up transform transition-all ${feedback === 'correct' ? 'bg-green-500' : 'bg-red-500'}`}>
          <div className="flex items-start">
             <div className="flex-shrink-0 ml-4">
                {feedback === 'correct' ? <CheckCircle2 size={40} /> : <XCircle size={40} />}
             </div>
             <div>
               <h3 className="text-2xl font-bold mb-2">
                 {feedback === 'correct' ? 'כל הכבוד! 🎉' : 'אופס! לא נורא.'}
               </h3>
               <p className="text-lg opacity-90">
                 {currentProblem.explanation}
               </p>
               {feedback === 'incorrect' && (
                 <button 
                   onClick={() => fetchProblem(gameMode!)}
                   className="mt-4 bg-white text-red-600 px-6 py-2 rounded-full font-bold hover:bg-red-50 transition"
                 >
                   המשך לשאלה הבאה
                 </button>
               )}
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default GameArena;