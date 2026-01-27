import React, { useState } from 'react';

const Lab: React.FC = () => {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(4);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">מעבדת כפל ויזואלית</h1>
      <p className="text-gray-500 mb-8">גרור את המחוונים כדי לראות איך כפל עובד בשטח.</p>

      <div className="grid md:grid-cols-2 gap-12">
        
        {/* Controls */}
        <div className="bg-white p-8 rounded-3xl shadow-lg space-y-8">
           <div>
             <label className="block text-lg font-bold text-primary mb-2">שורות (Rows): {rows}</label>
             <input 
                type="range" 
                min="1" 
                max="10" 
                value={rows} 
                onChange={(e) => setRows(parseInt(e.target.value))}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
             />
           </div>

           <div>
             <label className="block text-lg font-bold text-secondary mb-2">עמודות (Cols): {cols}</label>
             <input 
                type="range" 
                min="1" 
                max="10" 
                value={cols} 
                onChange={(e) => setCols(parseInt(e.target.value))}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-secondary"
             />
           </div>

           <div className="bg-gray-50 p-6 rounded-2xl text-center">
             <div className="text-lg text-gray-500 mb-2">התוצאה היא:</div>
             <div className="text-6xl font-black text-gray-800 tracking-wider">
                <span className="text-primary">{rows}</span>
                <span className="text-gray-300 mx-2">×</span>
                <span className="text-secondary">{cols}</span>
                <span className="text-gray-300 mx-2">=</span>
                <span className="text-accent drop-shadow-sm">{rows * cols}</span>
             </div>
           </div>
        </div>

        {/* Visualization */}
        <div className="bg-gray-900 rounded-3xl p-8 flex items-center justify-center shadow-inner relative overflow-hidden">
            <div className="grid gap-2 transition-all duration-300" 
                 style={{ 
                     gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                     maxWidth: '100%',
                     maxHeight: '100%'
                 }}>
                {Array.from({ length: rows * cols }).map((_, i) => (
                    <div 
                        key={i} 
                        className="w-8 h-8 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg border-2 border-yellow-200 animate-bounce"
                        style={{ animationDelay: `${i * 50}ms`, animationDuration: '3s' }}
                    ></div>
                ))}
            </div>
            
            {/* Dimensions Label */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-mono opacity-50 -rotate-90 origin-left whitespace-nowrap">
                {rows} שורות
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white font-mono opacity-50 whitespace-nowrap">
                {cols} עמודות
            </div>
        </div>

      </div>
    </div>
  );
};

export default Lab;