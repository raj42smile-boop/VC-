"use client";
import { useState, useEffect } from 'react';
import { OMRSet, Attempt } from './types';

export function useOMR() {
  const [sets, setSets] = useState<OMRSet[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    const savedSets = localStorage.getItem('omr-sets');
    if (savedSets) {
      setSets(JSON.parse(savedSets));
    }
    const savedAttempts = localStorage.getItem('omr-attempts');
    if (savedAttempts) {
      setAttempts(JSON.parse(savedAttempts));
    }
  }, []);

  const saveSet = (set: OMRSet) => {
    const newSets = [...sets, set];
    setSets(newSets);
    localStorage.setItem('omr-sets', JSON.stringify(newSets));
  };

  const deleteSet = (id: string) => {
    const newSets = sets.filter(s => s.id !== id);
    setSets(newSets);
    localStorage.setItem('omr-sets', JSON.stringify(newSets));

    // Also delete attempts for this set
    const newAttempts = attempts.filter(a => a.setId !== id);
    setAttempts(newAttempts);
    localStorage.setItem('omr-attempts', JSON.stringify(newAttempts));
  };

  const saveAttempt = (attempt: Attempt) => {
    const newAttempts = [...attempts, attempt];
    setAttempts(newAttempts);
    localStorage.setItem('omr-attempts', JSON.stringify(newAttempts));
  };

  const deleteAttempt = (id: string) => {
    const newAttempts = attempts.filter(a => a.id !== id);
    setAttempts(newAttempts);
    localStorage.setItem('omr-attempts', JSON.stringify(newAttempts));
  };

  return { sets, attempts, saveSet, deleteSet, saveAttempt, deleteAttempt };
}
