import React from 'react';
import { Key } from 'lucide-react';

interface NavbarProps {
  onOpenSettings: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center group">
            <span className="text-4xl mr-3">📊</span>
            <div>
                <h1 className="font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500 tracking-tight" style={{textShadow: '0 0 20px rgba(56, 189, 248, 0.4)'}}>
                    TableMind AI
                </h1>
                <span className="text-xs text-slate-400 font-mono">SMART TABLE STUDIO</span>
            </div>
          </div>

          {/* Right Side: Stats + Settings */}
          <div className="flex items-center space-x-3 space-x-reverse">
             {/* Key Button */}
             <button 
                onClick={onOpenSettings}
                className="p-2 rounded-xl bg-slate-800 border-b-4 border-slate-950 text-yellow-500 hover:bg-slate-700 hover:text-yellow-400 transition-all active:translate-y-1 active:border-b-0"
                title="הגדרת מפתח API"
             >
                 <Key size={20} />
             </button>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
