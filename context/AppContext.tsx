import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface SIPPlan {
  id: string;
  name: string;
  monthlyAmount: number;
  expectedReturn: number;
  tenureYears: number;
  startDate: string;
  createdAt: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: "home" | "education" | "travel" | "emergency" | "vehicle" | "retirement" | "other";
  createdAt: string;
}

export interface RetirementPlan {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyExpenses: number;
  inflationRate: number;
  expectedReturn: number;
  postRetirementReturn: number;
}

export interface TaxProfile {
  annualIncome: number;
  section80C: number;
  section80D: number;
  nps: number;
  hra: number;
  homeLoanInterest: number;
}

const DEFAULT_RETIREMENT: RetirementPlan = {
  currentAge: 30,
  retirementAge: 60,
  currentSavings: 0,
  monthlyExpenses: 50000,
  inflationRate: 6,
  expectedReturn: 12,
  postRetirementReturn: 7,
};

const DEFAULT_TAX: TaxProfile = {
  annualIncome: 1000000,
  section80C: 0,
  section80D: 0,
  nps: 0,
  hra: 0,
  homeLoanInterest: 0,
};

interface AppContextType {
  sipPlans: SIPPlan[];
  goals: FinancialGoal[];
  retirementPlan: RetirementPlan;
  taxProfile: TaxProfile;
  isLoaded: boolean;
  addSIPPlan: (plan: Omit<SIPPlan, "id" | "createdAt">) => void;
  updateSIPPlan: (id: string, plan: Partial<SIPPlan>) => void;
  deleteSIPPlan: (id: string) => void;
  addGoal: (goal: Omit<FinancialGoal, "id" | "createdAt">) => void;
  updateGoal: (id: string, goal: Partial<FinancialGoal>) => void;
  deleteGoal: (id: string) => void;
  updateRetirementPlan: (plan: RetirementPlan) => void;
  updateTaxProfile: (profile: TaxProfile) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const KEYS = {
  sipPlans: "@sip_plans",
  goals: "@goals",
  retirement: "@retirement_plan",
  tax: "@tax_profile",
};

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [sipPlans, setSipPlans] = useState<SIPPlan[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [retirementPlan, setRetirementPlan] = useState<RetirementPlan>(DEFAULT_RETIREMENT);
  const [taxProfile, setTaxProfile] = useState<TaxProfile>(DEFAULT_TAX);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [s, g, r, t] = await Promise.all([
          AsyncStorage.getItem(KEYS.sipPlans),
          AsyncStorage.getItem(KEYS.goals),
          AsyncStorage.getItem(KEYS.retirement),
          AsyncStorage.getItem(KEYS.tax),
        ]);
        if (s) setSipPlans(JSON.parse(s));
        if (g) setGoals(JSON.parse(g));
        if (r) setRetirementPlan(JSON.parse(r));
        if (t) setTaxProfile(JSON.parse(t));
      } catch {}
      setIsLoaded(true);
    }
    load();
  }, []);

  const addSIPPlan = useCallback((plan: Omit<SIPPlan, "id" | "createdAt">) => {
    const newPlan: SIPPlan = { ...plan, id: generateId(), createdAt: new Date().toISOString() };
    setSipPlans((prev) => {
      const next = [newPlan, ...prev];
      AsyncStorage.setItem(KEYS.sipPlans, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateSIPPlan = useCallback((id: string, plan: Partial<SIPPlan>) => {
    setSipPlans((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...plan } : p));
      AsyncStorage.setItem(KEYS.sipPlans, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteSIPPlan = useCallback((id: string) => {
    setSipPlans((prev) => {
      const next = prev.filter((p) => p.id !== id);
      AsyncStorage.setItem(KEYS.sipPlans, JSON.stringify(next));
      return next;
    });
  }, []);

  const addGoal = useCallback((goal: Omit<FinancialGoal, "id" | "createdAt">) => {
    const newGoal: FinancialGoal = { ...goal, id: generateId(), createdAt: new Date().toISOString() };
    setGoals((prev) => {
      const next = [newGoal, ...prev];
      AsyncStorage.setItem(KEYS.goals, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateGoal = useCallback((id: string, goal: Partial<FinancialGoal>) => {
    setGoals((prev) => {
      const next = prev.map((g) => (g.id === id ? { ...g, ...goal } : g));
      AsyncStorage.setItem(KEYS.goals, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals((prev) => {
      const next = prev.filter((g) => g.id !== id);
      AsyncStorage.setItem(KEYS.goals, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateRetirementPlan = useCallback((plan: RetirementPlan) => {
    setRetirementPlan(plan);
    AsyncStorage.setItem(KEYS.retirement, JSON.stringify(plan));
  }, []);

  const updateTaxProfile = useCallback((profile: TaxProfile) => {
    setTaxProfile(profile);
    AsyncStorage.setItem(KEYS.tax, JSON.stringify(profile));
  }, []);

  return (
    <AppContext.Provider
      value={{
        sipPlans, goals, retirementPlan, taxProfile, isLoaded,
        addSIPPlan, updateSIPPlan, deleteSIPPlan,
        addGoal, updateGoal, deleteGoal,
        updateRetirementPlan, updateTaxProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
