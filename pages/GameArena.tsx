import React, { useState, useEffect } from 'react';
import { Difficulty, Topic, MathProblem, UserStats } from '../types';
import { generateMathProblem } from '../services/geminiService';
import { Loader2, CheckCircle2, XCircle, Timer } from 'lucide-react';

interface GameArenaProps {
  userStats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

const GameArena: React.FC<GameArenaProps> = ({ userStats, updateStats }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [topic, setTopic] = useState<Topic>(Topic.ADDITION);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [timer, setTimer] = useState(0);

  const startGame = () => {
    setIsPlaying(true);
    fetchProblem();
  };

  const fetchProblem = async () => {
    setLoading(true);
    setFeedback(null);
    setSelectedAnswer(null);
    const problem = await generateMathProblem(topic, difficulty);
    setCurrentProblem(problem);
    setLoading(false);
    setTimer(0);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && !loading && !feedback) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, loading, feedback]);

  const handleAnswer = (answer: string) => {
    if (feedback) return; // Prevent double clicking
    setSelectedAnswer(answer);
    
    const isCorrect = answer === currentProblem?.correctAnswer;
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
      updateStats({
        xp: userStats.xp + 10,
        coins: userStats.coins + 5,
        correctAnswers: userStats.correctAnswers + 1,
        gamesPlayed: userStats.gamesPlayed + 1,
        streak: userStats.streak + 1
      });
      // Auto advance after short delay
      setTimeout(fetchProblem, 2000);
    } else {
       updateStats({
        gamesPlayed: userStats.gamesPlayed + 1,
        streak: 0
      });
    }
  };

  // Config Screen
  if (!isPlaying) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
          <h2 className="text-3xl font-bold mb-8 text-gray-800">בחר את האתגר שלך</h2>
          
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-600">נושא</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.values(Topic).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      topic === t 
                        ? 'border-primary bg-indigo-50 text-primary font-bold' 
                        : 'border-gray-200 text-gray-500 hover:border-indigo-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-600">רמה</h3>
              <div className="grid grid-cols-1 gap-3">
                {Object.values(Difficulty).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      difficulty === d 
                        ? 'border-secondary bg-purple-50 text-secondary font-bold' 
                        : 'border-gray-200 text-gray-500 hover:border-purple-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full md:w-1/2 bg-gradient-to-r from-primary to-secondary text-white text-xl font-bold py-4 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all"
          >
            התחל משחק 🚀
          </button>
        </div>
      </div>
    );
  }

  // Loading State
  if (loading || !currentProblem) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 size={64} className="text-primary animate-spin mb-4" />
        <p className="text-xl text-gray-600 font-medium animate-pulse">הרובוט מכין שאלה...</p>
      </div>
    );
  }

  // Game Play State
  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      
      {/* HUD */}
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm">
        <button onClick={() => setIsPlaying(false)} className="text-sm text-gray-500 hover:text-gray-800 font-medium">
          יציאה
        </button>
        <div className="flex items-center space-x-2 space-x-reverse text-gray-600 font-mono text-xl">
           <Timer size={24} />
           <span>{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
        </div>
        <div className="bg-yellow-100 text-yellow-700 px-4 py-1 rounded-full font-bold">
           {difficulty} / {topic}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8 border-b-8 border-indigo-100">
        <div className="bg-indigo-50 p-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-indigo-900 dir-rtl">
            {currentProblem.question}
          </h2>
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentProblem.options.map((option, idx) => {
            let btnClass = "bg-white border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 text-gray-700";
            
            if (selectedAnswer === option) {
                if (feedback === 'correct') btnClass = "bg-green-100 border-green-500 text-green-800 ring-2 ring-green-200";
                if (feedback === 'incorrect') btnClass = "bg-red-100 border-red-500 text-red-800 ring-2 ring-red-200";
            } else if (feedback === 'incorrect' && option === currentProblem.correctAnswer) {
                // Show correct answer if wrong
                btnClass = "bg-green-50 border-green-300 text-green-600 border-dashed";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={feedback !== null}
                className={`p-6 rounded-2xl text-2xl font-bold transition-all duration-200 transform active:scale-95 shadow-sm ${btnClass}`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {/* Feedback Section */}
      {feedback && (
        <div className={`rounded-2xl p-6 text-white shadow-lg animate-fade-in-up transform transition-all ${feedback === 'correct' ? 'bg-green-500' : 'bg-red-500'}`}>
          <div className="flex items-start">
             <div className="flex-shrink-0 ml-4">
                {feedback === 'correct' ? <CheckCircle2 size={40} /> : <XCircle size={40} />}
             </div>
             <div>
               <h3 className="text-2xl font-bold mb-2">
                 {feedback === 'correct' ? 'כל הכבוד! 🎉' : 'לא נורא, נלמד מזה! 🤔'}
               </h3>
               <p className="text-lg opacity-90">
                 {currentProblem.explanation}
               </p>
               {feedback === 'incorrect' && (
                 <button 
                   onClick={fetchProblem}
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