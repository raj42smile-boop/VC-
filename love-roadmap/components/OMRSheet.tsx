"use client";

import { useState } from 'react';
import { OMRSet, Attempt, AnswerOption } from '../lib/types';
import { ArrowLeft, CheckCircle2, XCircle, Trophy } from 'lucide-react';

interface OMRSheetProps {
  set: OMRSet;
  initialAttempt?: Attempt;
  onFinish: (attempt: Attempt) => void;
  onBack: () => void;
}

export default function OMRSheet({ set, initialAttempt, onFinish, onBack }: OMRSheetProps) {
  const [answers, setAnswers] = useState<Record<number, AnswerOption>>(initialAttempt?.answers || {});
  const [isFinished, setIsFinished] = useState(!!initialAttempt);

  const handleSelect = (q: number, opt: AnswerOption) => {
    if (isFinished) return;
    setAnswers(prev => ({ ...prev, [q]: opt }));
  };

  const handleFinish = () => {
    let score = 0;
    for (let i = 1; i <= set.numberOfQuestions; i++) {
      if (answers[i] && answers[i] === set.answerKey[i]) {
        score++;
      }
    }

    const attempt: Attempt = {
      id: Date.now().toString(),
      setId: set.id,
      answers,
      score,
      total: set.numberOfQuestions,
      date: Date.now()
    };
    setIsFinished(true);
    onFinish(attempt);
  };

  const options: AnswerOption[] = ['A', 'B', 'C', 'D'];

  const score = initialAttempt ? initialAttempt.score : (Object.keys(answers).reduce((acc, curr) => {
    const qNum = parseInt(curr);
    return acc + (answers[qNum] === set.answerKey[qNum] ? 1 : 0);
  }, 0));

  const percentage = Math.round((score / set.numberOfQuestions) * 100);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-indigo-100 max-w-5xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100 sticky top-0 bg-white/95 z-20 pt-2">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-600 mb-2 font-medium transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          <h2 className="text-3xl font-bold text-gray-800">{set.title}</h2>
        </div>

        {!isFinished ? (
          <button
            onClick={handleFinish}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" /> Submit Test
          </button>
        ) : (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 px-6 py-3 rounded-2xl border border-indigo-100 flex items-center gap-4">
            <Trophy className={`w-8 h-8 ${percentage >= 80 ? 'text-yellow-500' : percentage >= 50 ? 'text-orange-400' : 'text-red-400'}`} />
            <div className="text-right">
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Score</p>
              <p className="text-2xl font-black text-indigo-900">
                {score} <span className="text-lg text-indigo-300 font-bold">/ {set.numberOfQuestions}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pr-4 custom-scrollbar">
        {Array.from({ length: set.numberOfQuestions }, (_, i) => i + 1).map((qNum) => {
          const selected = answers[qNum];
          const correct = set.answerKey[qNum];

          let statusClass = "border-gray-100 bg-gray-50";
          if (isFinished) {
            if (selected === correct) {
              statusClass = "border-green-200 bg-green-50/50";
            } else if (selected && selected !== correct) {
              statusClass = "border-red-200 bg-red-50/50";
            } else {
              statusClass = "border-orange-200 bg-orange-50/50"; // unattempted
            }
          }

          return (
            <div key={qNum} className={`rounded-2xl p-5 border-2 flex items-center justify-between transition-colors ${statusClass}`}>
              <div className="flex items-center gap-2">
                 <span className="font-bold text-lg text-gray-500 w-8 text-right">{qNum}.</span>
                 {isFinished && (
                   selected === correct ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />
                 )}
              </div>

              <div className="flex gap-1.5">
                {options.map((opt) => {
                  const isSelected = selected === opt;
                  const isCorrect = correct === opt;

                  let btnClass = "bg-white text-gray-500 border-2 border-gray-200 hover:border-indigo-300 hover:text-indigo-600";

                  if (!isFinished) {
                    if (isSelected) btnClass = "bg-indigo-500 text-white border-indigo-500 shadow-md scale-110";
                  } else {
                    if (isCorrect) {
                      btnClass = "bg-green-500 text-white border-green-500 shadow-md scale-110 ring-2 ring-green-200 ring-offset-1";
                    } else if (isSelected && !isCorrect) {
                      btnClass = "bg-red-500 text-white border-red-500 opacity-80";
                    } else {
                      btnClass = "bg-gray-100 text-gray-400 border-gray-200 opacity-50";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelect(qNum, opt)}
                      disabled={isFinished}
                      className={`w-11 h-11 rounded-full font-bold text-sm transition-all flex items-center justify-center ${btnClass} ${!isFinished && 'active:scale-95'}`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
