import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import GameArena from './pages/GameArena';
import AITutor from './pages/AITutor';
import Progress from './pages/Progress';
import Lab from './pages/Lab';
import { Page, UserStats, Topic } from './types';

const INITIAL_STATS: UserStats = {
  xp: 0,
  level: 1,
  streak: 0,
  coins: 0,
  gamesPlayed: 0,
  correctAnswers: 0,
  topicPerformance: {
    [Topic.ADDITION]: { correct: 0, total: 0 },
    [Topic.SUBTRACTION]: { correct: 0, total: 0 },
    [Topic.MULTIPLICATION]: { correct: 0, total: 0 },
    [Topic.DIVISION]: { correct: 0, total: 0 },
    [Topic.FRACTIONS]: { correct: 0, total: 0 },
  }
};

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  
  // Load stats from local storage or use initial empty stats
  // Changed key to 'misparia_stats_v2' to force reset for existing users
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('misparia_stats_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_STATS;
      }
    }
    return INITIAL_STATS;
  });

  // Save to local storage whenever stats change
  useEffect(() => {
    localStorage.setItem('misparia_stats_v2', JSON.stringify(userStats));
  }, [userStats]);

  const updateStats = (newStats: Partial<UserStats>) => {
    setUserStats(prev => ({ ...prev, ...newStats }));
  };

  const resetProgress = () => {
    if (window.confirm('האם אתה בטוח שברצונך לאפס את כל ההתקדמות? אי אפשר לשחזר את זה!')) {
      setUserStats(INITIAL_STATS);
      localStorage.removeItem('misparia_stats_v2');
      alert('הנתונים אופסו בהצלחה!');
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home setPage={setCurrentPage} />;
      case 'game':
        return <GameArena userStats={userStats} updateStats={updateStats} />;
      case 'tutor':
        return <AITutor />;
      case 'progress':
        return <Progress stats={userStats} onReset={resetProgress} />;
      case 'lab':
        return <Lab />;
      default:
        return <Home setPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar setPage={setCurrentPage} currentPage={currentPage} userStats={userStats} />
      <main className="flex-grow bg-gray-50">
        {renderPage()}
      </main>
      <footer className="bg-white border-t border-gray-100 py-6 text-center text-gray-400 text-sm">
        <p>© 2024 מספרייה - לומדים בחיוך</p>
      </footer>
    </div>
  );
};

export default App;
