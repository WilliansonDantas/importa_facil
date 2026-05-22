import { create } from 'zustand';
import { CalculationResult } from '../types';

interface CalculationState {
  lastResult: CalculationResult | null;
  setResult: (result: CalculationResult) => void;
  clearResult: () => void;
}

export const useCalculationStore = create<CalculationState>((set) => ({
  lastResult: null,
  setResult: (result) => set({ lastResult: result }),
  clearResult: () => set({ lastResult: null }),
}));
