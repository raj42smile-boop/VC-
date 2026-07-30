"use client";

import { OMRSet, Attempt } from '../lib/types';
import { PlusCircle, Play, Trash2, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  sets: OMRSet[];
  attempts: Attempt[];
  onCreateNew: () => void;
  onTakeTest: (set: OMRSet) => void;
  onViewResult: (attempt: Attempt, set: OMRSet) => void;
  onDeleteSet: (id: string) => void;
  onDeleteAttempt: (id: string) => void;
}

export default function Dashboard({
  sets,
  attempts,
  onCreateNew,
  onTakeTest,
  onViewResult,
  onDeleteSet,
  onDeleteAttempt
}: DashboardProps) {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-indigo-900 drop-shadow-sm">My Mock Tests</h2>
          <button
            onClick={onCreateNew}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Test
          </button>
        </div>

        {sets.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-12 text-center border border-indigo-100 shadow-xl">
            <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <PlusCircle className="w-10 h-10 text-indigo-400" />
            </div>
            <p className="text-gray-500 text-xl font-medium">No tests created yet. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sets.map((set) => (
              <div key={set.id} className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-indigo-50 hover:shadow-2xl transition-all group overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-200 to-purple-200 rounded-bl-full -mr-16 -mt-16 opacity-50 z-0 transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 truncate">{set.title}</h3>
                  <p className="text-indigo-600 font-semibold mb-6 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {set.numberOfQuestions} Questions
                  </p>

                  <div className="flex justify-between gap-3">
                    <button
                      onClick={() => onTakeTest(set)}
                      className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-3 px-4 rounded-2xl transition-colors"
                    >
                      <Play className="w-5 h-5" /> Take Test
                    </button>
                    <button
                      onClick={() => onDeleteSet(set.id)}
                      className="p-3 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-colors"
                      title="Delete Test"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-3xl font-bold text-indigo-900 mb-6 drop-shadow-sm flex items-center gap-3">
          <Clock className="w-8 h-8 text-indigo-500" /> Recent Attempts
        </h2>
        {attempts.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-8 text-center border border-indigo-100 shadow-sm">
            <p className="text-gray-500 font-medium">No attempts recorded yet. Take a test to see results here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {attempts.sort((a, b) => b.date - a.date).map((attempt) => {
              const set = sets.find(s => s.id === attempt.setId);
              const percentage = Math.round((attempt.score / attempt.total) * 100) || 0;
              return (
                <div key={attempt.id} className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-indigo-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-transform hover:-translate-y-1">
                  <div>
                    <h4 className="text-xl font-bold text-gray-800 mb-1">
                      {set ? set.title : 'Deleted Test'}
                    </h4>
                    <p className="text-sm text-gray-500 font-medium">
                      {new Date(attempt.date).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Score</p>
                      <p className={`text-2xl font-black ${percentage >= 80 ? 'text-green-500' : percentage >= 50 ? 'text-orange-500' : 'text-red-500'}`}>
                        {attempt.score} <span className="text-lg text-gray-400 font-bold">/ {attempt.total}</span>
                      </p>
                    </div>

                    {set && (
                       <button
                         onClick={() => onViewResult(attempt, set)}
                         className="bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold py-2 px-4 rounded-xl transition-colors whitespace-nowrap"
                       >
                         View Details
                       </button>
                    )}

                    <button
                      onClick={() => onDeleteAttempt(attempt.id)}
                      className="text-red-300 hover:text-red-500 transition-colors p-2"
                      title="Delete Attempt"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
