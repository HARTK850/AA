import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import GameArena from './pages/GameArena';
import AITutor from './pages/AITutor';
import Progress from './pages/Progress';
import Lab from './pages/Lab';
import { Page, UserStats } from './types';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  
  // Simulated User Data State
  const [userStats, setUserStats] = useState<UserStats>({
    xp: 1250,
    level: 5,
    streak: 3,
    coins: 450,
    gamesPlayed: 12,
    correctAnswers: 89
  });

  const updateStats = (newStats: Partial<UserStats>) => {
    setUserStats(prev => ({ ...prev, ...newStats }));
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
        return <Progress stats={userStats} />;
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