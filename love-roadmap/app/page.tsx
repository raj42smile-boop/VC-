"use client";

import { useState } from 'react';
import { useOMR } from '../lib/useOMR';
import Dashboard from '../components/Dashboard';
import CreateTest from '../components/CreateTest';
import OMRSheet from '../components/OMRSheet';
import { OMRSet, Attempt } from '../lib/types';
import { BookOpen } from 'lucide-react';

type ViewState = 'dashboard' | 'create' | 'take' | 'result';

export default function Home() {
  const { sets, attempts, saveSet, deleteSet, saveAttempt, deleteAttempt } = useOMR();
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [activeSet, setActiveSet] = useState<OMRSet | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<Attempt | null>(null);

  const handleCreateNew = () => {
    setCurrentView('create');
  };

  const handleSaveSet = (set: OMRSet) => {
    saveSet(set);
    setCurrentView('dashboard');
  };

  const handleTakeTest = (set: OMRSet) => {
    setActiveSet(set);
    setActiveAttempt(null);
    setCurrentView('take');
  };

  const handleViewResult = (attempt: Attempt, set: OMRSet) => {
    setActiveAttempt(attempt);
    setActiveSet(set);
    setCurrentView('result');
  };

  const handleFinishTest = (attempt: Attempt) => {
    saveAttempt(attempt);
    setActiveAttempt(attempt);
    setCurrentView('result');
  };

  return (
    <main className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-200">
      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <header className="mb-12 flex items-center justify-center gap-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-200">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">
            OMR Master
          </h1>
        </header>

        {currentView === 'dashboard' && (
          <Dashboard
            sets={sets}
            attempts={attempts}
            onCreateNew={handleCreateNew}
            onTakeTest={handleTakeTest}
            onViewResult={handleViewResult}
            onDeleteSet={deleteSet}
            onDeleteAttempt={deleteAttempt}
          />
        )}

        {currentView === 'create' && (
          <CreateTest
            onSave={handleSaveSet}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'take' && activeSet && (
          <OMRSheet
            set={activeSet}
            onFinish={handleFinishTest}
            onBack={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'result' && activeSet && activeAttempt && (
          <OMRSheet
            set={activeSet}
            initialAttempt={activeAttempt}
            onFinish={() => {}}
            onBack={() => setCurrentView('dashboard')}
          />
        )}

      </div>
    </main>
  );
}
