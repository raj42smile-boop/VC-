"use client";

import { useState } from 'react';
import { OMRSet, AnswerOption } from '../lib/types';
import { ArrowLeft, Save, HelpCircle } from 'lucide-react';

interface CreateTestProps {
  onSave: (set: OMRSet) => void;
  onCancel: () => void;
}

export default function CreateTest({ onSave, onCancel }: CreateTestProps) {
  const [title, setTitle] = useState('');
  const [numQs, setNumQs] = useState<number>(50);
  const [step, setStep] = useState<1 | 2>(1);
  const [answerKey, setAnswerKey] = useState<Record<number, AnswerOption>>({});

  const handleNext = () => {
    if (title.trim() && numQs > 0) {
      setStep(2);
      // Initialize answer key if empty
      const initialKey: Record<number, AnswerOption> = { ...answerKey };
      for (let i = 1; i <= numQs; i++) {
        if (!(i in initialKey)) {
          initialKey[i] = null;
        }
      }
      setAnswerKey(initialKey);
    }
  };

  const handleSetAnswer = (q: number, opt: AnswerOption) => {
    setAnswerKey(prev => ({ ...prev, [q]: opt }));
  };

  const handleSave = () => {
    const newSet: OMRSet = {
      id: Date.now().toString(),
      title,
      numberOfQuestions: numQs,
      answerKey,
      createdAt: Date.now()
    };
    onSave(newSet);
  };

  const options: AnswerOption[] = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-indigo-100 max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <button onClick={onCancel} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-600 mb-8 font-medium transition-colors">
        <ArrowLeft className="w-5 h-5" /> Back to Dashboard
      </button>

      {step === 1 ? (
        <div className="space-y-6 max-w-xl">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Create New Test</h2>
            <p className="text-gray-500">First, let&apos;s set up the basic details for your mock test.</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Test Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Biology Final Mock Test"
              className="w-full px-5 py-4 bg-gray-50 border-2 border-indigo-100 rounded-2xl focus:border-indigo-500 focus:ring-0 text-lg transition-colors outline-none text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Number of Questions</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={numQs}
              onChange={(e) => setNumQs(parseInt(e.target.value) || 0)}
              className="w-full px-5 py-4 bg-gray-50 border-2 border-indigo-100 rounded-2xl focus:border-indigo-500 focus:ring-0 text-lg transition-colors outline-none text-black"
            />
            <p className="text-sm text-gray-400 mt-2 flex items-center gap-1">
              <HelpCircle className="w-4 h-4" /> You can add unlimited questions.
            </p>
          </div>

          <button
            onClick={handleNext}
            disabled={!title.trim() || numQs <= 0}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transform transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
          >
            Continue to Answer Key
          </button>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center mb-8 sticky top-0 bg-white/95 pb-4 border-b border-gray-100 z-10 pt-2">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
              <p className="text-indigo-600 font-medium">Set Answer Key ({numQs} questions)</p>
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-bold py-3 px-8 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95"
            >
              <Save className="w-5 h-5" /> Save OMR Set
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
            {Array.from({ length: numQs }, (_, i) => i + 1).map((qNum) => (
              <div key={qNum} className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between group hover:bg-indigo-50 transition-colors">
                <span className="font-bold text-gray-500 w-8 text-right group-hover:text-indigo-500">{qNum}.</span>
                <div className="flex gap-1">
                  {options.map((opt) => {
                    const isSelected = answerKey[qNum] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSetAnswer(qNum, opt)}
                        className={`w-10 h-10 rounded-full font-bold text-sm transition-all flex items-center justify-center
                          ${isSelected
                            ? 'bg-indigo-500 text-white shadow-md scale-110'
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                          }`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
