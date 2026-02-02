import React, { useMemo, useState } from 'react';
import { generateTableFromPrompt } from '../services/geminiService';
import { TableData } from '../types';
import { Sparkles, Copy, Wand2, ArrowUpRight, Table2 } from 'lucide-react';

interface HomeProps {
  hasApiKey: boolean;
  onOpenSettings: () => void;
}

const examplePrompts = [
  'טבלת השוואה בין ספקי ענן בישראל: מחיר, SLA, יתרונות.',
  'לוח זמנים שבועי לצוות סטארט-אפ כולל משימות, בעלים ודדליין.',
  'רשימת KPI למוצר SaaS עם יעדים חודשיים ומדדי הצלחה.',
  'תכנית אימונים ל-4 שבועות: יום, סוג אימון, מטרה.'
];

const Home: React.FC<HomeProps> = ({ hasApiKey, onOpenSettings }) => {
  const [prompt, setPrompt] = useState('');
  const [rowCount, setRowCount] = useState(6);
  const [columnCount, setColumnCount] = useState(4);
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const canSubmit = useMemo(() => prompt.trim().length > 0 && !isLoading, [prompt, isLoading]);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setCopied(false);

    if (!prompt.trim()) {
      setErrorMessage('כתבו בקשה כדי להתחיל ליצור טבלה.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await generateTableFromPrompt(prompt, { rowCount, columnCount });
      setTableData(data);
    } catch (error) {
      console.error(error);
      setErrorMessage('לא הצלחנו ליצור טבלה כרגע. נסו שוב.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!tableData) return;
    const csvRows = [
      tableData.columns.join(','),
      ...tableData.rows.map((row) => row.join(','))
    ];
    try {
      await navigator.clipboard.writeText(csvRows.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error(error);
      setErrorMessage('לא הצלחנו להעתיק ללוח. נסו שוב.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 text-white space-y-12">
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-900 rounded-3xl p-8 md:p-14 shadow-[0_0_50px_rgba(59,130,246,0.25)] border border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="relative z-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 text-cyan-200 px-4 py-1 rounded-full text-sm font-semibold border border-cyan-500/30">
              <Sparkles size={16} />
              AI מחולל טבלאות לפי בקשה
            </div>
            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              בנו טבלאות חכמות
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400">
                תוך שניות, בעברית.
              </span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed">
              TableMind AI ממיר בקשות כתובות לטבלאות עשירות ומסודרות.
              הציגו צרכים עסקיים, תכניות עבודה או נתוני השוואה — וקבלו טבלה מוכנה לשימוש.
            </p>
            {!hasApiKey && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-200 rounded-2xl p-4 text-sm flex items-start gap-3">
                <Wand2 size={18} className="mt-0.5" />
                <div>
                  <p className="font-semibold">אין מפתח API פעיל.</p>
                  <p>אפשר להמשיך במצב דמו, או להפעיל מפתח כדי לקבל טבלאות מדויקות יותר.</p>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="mt-2 inline-flex items-center gap-2 text-yellow-200 underline underline-offset-4"
                  >
                    פתח הגדרות מפתח <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="bg-slate-900/70 border border-slate-700 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-cyan-300">
              <Table2 size={22} />
              <h3 className="text-xl font-bold">תבניות השראה</h3>
            </div>
            <div className="grid gap-3 text-sm text-slate-200">
              {examplePrompts.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setPrompt(example)}
                  className="text-right bg-slate-800/70 hover:bg-slate-700/70 border border-slate-700 rounded-2xl px-4 py-3 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleGenerate} className="bg-slate-900/80 border border-slate-700 rounded-3xl p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">מה תרצו לראות בטבלה?</label>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="לדוגמה: טבלת יעדים רבעונית למחלקת שיווק עם KPI, יעד, סטטוס."
              className="w-full min-h-[140px] bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-slate-100 focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-300 flex flex-col gap-2">
              מספר עמודות
              <input
                type="number"
                min={2}
                max={10}
                value={columnCount}
                onChange={(event) => setColumnCount(Number(event.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </label>
            <label className="text-sm font-semibold text-slate-300 flex flex-col gap-2">
              מספר שורות
              <input
                type="number"
                min={3}
                max={20}
                value={rowCount}
                onChange={(event) => setRowCount(Number(event.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </label>
          </div>

          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-200 rounded-2xl p-3 text-sm">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all
              ${canSubmit ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-900' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}`}
          >
            {isLoading ? 'מייצרים טבלה...' : 'צור טבלה חכמה'}
            <Sparkles size={18} />
          </button>
        </form>

        <div className="bg-slate-900/80 border border-slate-700 rounded-3xl p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-100">הטבלה שלכם</h2>
          {!tableData && (
            <div className="text-slate-400 text-sm">
              לאחר יצירה, הטבלה תופיע כאן עם תקציר קצר וכפתור העתקה ל-CSV.
            </div>
          )}
          {tableData && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white">{tableData.title}</h3>
                  <p className="text-sm text-slate-400">{tableData.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs border border-slate-700"
                >
                  <Copy size={14} />
                  {copied ? 'הועתק!' : 'העתק CSV'}
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-700">
                <table className="w-full text-right text-sm text-slate-200">
                  <thead className="bg-slate-800 text-slate-100">
                    <tr>
                      {tableData.columns.map((column) => (
                        <th key={column} className="px-4 py-3 font-semibold border-b border-slate-700">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.rows.map((row, rowIndex) => (
                      <tr key={`${rowIndex}-${row[0]}`} className="odd:bg-slate-900 even:bg-slate-800/60">
                        {row.map((cell, cellIndex) => (
                          <td key={`${rowIndex}-${cellIndex}`} className="px-4 py-3 border-b border-slate-800">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
