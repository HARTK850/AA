import React from 'react';
import { UserStats } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Award, TrendingUp, Calendar } from 'lucide-react';

interface ProgressProps {
  stats: UserStats;
}

const Progress: React.FC<ProgressProps> = ({ stats }) => {
  // Mock data for the chart - in a real app this would come from history
  const data = [
    { name: 'א', score: 40 },
    { name: 'ב', score: 30 },
    { name: 'ג', score: 60 },
    { name: 'ד', score: stats.correctAnswers * 2 }, // Dynamic based on current
    { name: 'ה', score: 50 },
    { name: 'ו', score: 80 },
    { name: 'ש', score: 90 },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">ההתקדמות שלי</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-2xl shadow-lg border-b-4 border-yellow-400 flex items-center">
            <div className="p-4 bg-yellow-100 rounded-full ml-4 text-yellow-600">
                <Award size={32} />
            </div>
            <div>
                <p className="text-gray-500 text-sm">סה"כ XP</p>
                <p className="text-3xl font-bold text-gray-800">{stats.xp}</p>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border-b-4 border-green-400 flex items-center">
            <div className="p-4 bg-green-100 rounded-full ml-4 text-green-600">
                <TrendingUp size={32} />
            </div>
            <div>
                <p className="text-gray-500 text-sm">תשובות נכונות</p>
                <p className="text-3xl font-bold text-gray-800">{stats.correctAnswers}</p>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border-b-4 border-red-400 flex items-center">
            <div className="p-4 bg-red-100 rounded-full ml-4 text-red-600">
                <Calendar size={32} />
            </div>
            <div>
                <p className="text-gray-500 text-sm">רצף ימים</p>
                <p className="text-3xl font-bold text-gray-800">{stats.streak}</p>
            </div>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="bg-white p-8 rounded-3xl shadow-xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-700">פעילות שבועית</h2>
        <div className="h-[300px] w-full dir-ltr">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{fill: '#f3f4f6'}}
                />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                    {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 3 ? '#6366f1' : '#cbd5e1'} />
                    ))}
                </Bar>
            </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Level Visualizer */}
      <div className="mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between">
              <div>
                  <h2 className="text-3xl font-bold mb-2">דרגה: חוקר מספרים</h2>
                  <p className="opacity-90">עוד {100 - (stats.xp % 100)} נקודות לדרגה הבאה!</p>
              </div>
              <div className="mt-6 md:mt-0 w-full md:w-1/2">
                  <div className="w-full bg-black/20 rounded-full h-6 backdrop-blur-sm">
                      <div 
                        className="bg-yellow-400 h-6 rounded-full transition-all duration-1000 ease-out relative"
                        style={{ width: `${stats.xp % 100}%` }}
                      >
                          <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse rounded-full"></div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

    </div>
  );
};

export default Progress;