import React from 'react';
import { Page, UserStats } from '../types';
import { Home, Gamepad2, Bot, LayoutDashboard, FlaskConical, Award, Coins } from 'lucide-react';

interface NavbarProps {
  setPage: (page: Page) => void;
  currentPage: Page;
  userStats: UserStats;
}

const Navbar: React.FC<NavbarProps> = ({ setPage, currentPage, userStats }) => {
  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'בית', icon: <Home size={20} /> },
    { id: 'game', label: 'משחקים', icon: <Gamepad2 size={20} /> },
    { id: 'tutor', label: 'מאמן AI', icon: <Bot size={20} /> },
    { id: 'lab', label: 'מעבדה', icon: <FlaskConical size={20} /> },
    { id: 'progress', label: 'התקדמות', icon: <LayoutDashboard size={20} /> },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => setPage('home')}>
            <span className="text-3xl mr-2">🧮</span>
            <span className="font-bold text-2xl text-primary tracking-tight">מספרייה</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-1 space-x-reverse">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200
                  ${currentPage === item.id 
                    ? 'text-primary bg-indigo-50' 
                    : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}
              >
                <span className="ml-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          {/* User Stats Mini */}
          <div className="flex items-center bg-gray-100 rounded-full px-4 py-1.5 space-x-4 space-x-reverse shadow-inner">
            <div className="flex items-center text-accent font-bold">
               <Coins size={16} className="ml-1 text-yellow-500 fill-current" />
               <span className="text-yellow-600">{userStats.coins}</span>
            </div>
            <div className="flex items-center text-blue-600 font-bold">
               <span className="text-xs ml-1 text-gray-500">רמה</span>
               <span>{userStats.level}</span>
            </div>
            <div className="flex items-center text-purple-600 font-bold">
              <Award size={16} className="ml-1" />
              <span>{userStats.xp} XP</span>
            </div>
          </div>

        </div>
      </div>
      
      {/* Mobile Menu (simplified for this demo as a horizontal scroll) */}
      <div className="md:hidden overflow-x-auto whitespace-nowrap px-4 py-2 bg-gray-50 flex space-x-2 space-x-reverse no-scrollbar">
          {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors
                  ${currentPage === item.id 
                    ? 'text-white bg-primary shadow-md' 
                    : 'text-gray-600 bg-white border border-gray-200'}`}
              >
                <span className="ml-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
      </div>
    </nav>
  );
};

export default Navbar;