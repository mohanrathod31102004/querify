import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { QueryInput } from './components/QueryInput';
import { HistorySection } from './components/HistorySection';
import { getGeminiResponse } from './services/geminiService';
import { QueryHistoryItem } from './types';

interface QuerifyAppProps {
  onLogout: () => void;
}

export const QuerifyApp: React.FC<QuerifyAppProps> = ({ onLogout }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Effect to manage theme state and apply it to the document
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  // Effect to manage query history state with localStorage
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('queryHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('queryHistory', JSON.stringify(history));
  }, [history]);
  
  // Form submission handler
  const handleSubmit = async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const answer = await getGeminiResponse(query);
      const newItem: QueryHistoryItem = {
        id: new Date().toISOString(),
        query,
        answer,
        timestamp: new Date().toLocaleString(),
      };
      setHistory(prevHistory => [newItem, ...prevHistory]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to get response: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleDownloadAnswer = (answer: string, query: string) => {
    const content = `Query:\n${query}\n\nAnswer:\n${answer}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `querify-answer-${query.slice(0, 20).replace(/\s/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className={`min-h-screen bg-slate-100 dark:bg-zinc-900 text-slate-800 dark:text-slate-200 transition-colors duration-300`}>
      <Header theme={theme} toggleTheme={toggleTheme} onLogout={onLogout} />
      <main className="container mx-auto p-4 sm:p-6 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-3xl mt-8 mb-12">
          <QueryInput onSubmit={handleSubmit} isLoading={isLoading} />
          {error && <div className="mt-4 text-center text-red-500 bg-red-100 dark:bg-red-900/40 p-3 rounded-lg">{error}</div>}
        </div>
        <HistorySection 
          history={history} 
          onClearHistory={handleClearHistory} 
          onDownloadAnswer={handleDownloadAnswer}
          theme={theme}
        />
      </main>
    </div>
  );
};
