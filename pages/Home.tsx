import React from 'react';
import { Page } from '../types';
import { Play, Brain, Trophy, ChevronLeft } from 'lucide-react';

interface HomeProps {
  setPage: (page: Page) => void;
}

const Home: React.FC<HomeProps> = ({ setPage }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary via-indigo-600 to-secondary rounded-3xl p-8 md:p-12 text-white shadow-2xl relative overflow-hidden mb-12">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             {/* Abstract Numbers Background Pattern */}
             <div className="absolute top-10 right-10 text-9xl font-bold rotate-12">5</div>
             <div className="absolute bottom-10 left-10 text-9xl font-bold -rotate-12">÷</div>
             <div className="absolute top-1/2 left-1/2 text-9xl font-bold rotate-45">+</div>
        </div>

        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
            המקום שבו מספרים <br/> נהיים חוויה.
          </h1>
          <p className="text-xl md:text-2xl opacity-90 mb-8 font-light">
            הצטרפו למסע בעולם המתמטיקה עם משחקים, אתגרים ובינה מלאכותית שתעזור לכם להצליח!
          </p>
          <button 
            onClick={() => setPage('game')}
            className="group bg-accent text-indigo-900 font-bold py-4 px-8 rounded-2xl text-lg shadow-lg hover:bg-yellow-300 hover:scale-105 transition-all duration-300 flex items-center"
          >
            התחל לשחק
            <Play className="mr-2 group-hover:translate-x-[-4px] transition-transform" fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Card 1: Game */}
        <div onClick={() => setPage('game')} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mb-6 text-red-600 group-hover:scale-110 transition-transform">
            <Play size={32} fill="currentColor" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">אזור המשחקים</h3>
          <p className="text-gray-500 mb-4">אתגרי חשבון מהירים, מרוצים נגד הזמן וצבירת מטבעות.</p>
          <div className="text-red-500 font-semibold flex items-center">
            שחק עכשיו <ChevronLeft size={20} />
          </div>
        </div>

        {/* Card 2: AI Tutor */}
        <div onClick={() => setPage('tutor')} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 text-purple-600 group-hover:scale-110 transition-transform">
            <Brain size={32} />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">מאמן אישי חכם</h3>
          <p className="text-gray-500 mb-4">נתקעתם בתרגיל? "מספרי" הבוט כאן כדי להסביר ולעזור לכם להבין.</p>
          <div className="text-purple-500 font-semibold flex items-center">
            דבר עם מספרי <ChevronLeft size={20} />
          </div>
        </div>

         {/* Card 3: Lab */}
         <div onClick={() => setPage('lab')} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6 text-green-600 group-hover:scale-110 transition-transform">
             <Trophy size={32} />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">מעבדת מספרים</h3>
          <p className="text-gray-500 mb-4">ניסויים ויזואליים להבנת כפל, שברים וצורות גיאומטריות.</p>
          <div className="text-green-500 font-semibold flex items-center">
            כנס למעבדה <ChevronLeft size={20} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;