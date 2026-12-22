import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { calculateNorms } from '../services/calculations/MifflinSanJeor';
import { database } from '../database';
import { ProfileModel } from '../database/models/ProfileModel';
import {
  parseRestrictions,
  restrictionsFromExtra,
  serializeRestrictions,
} from '../constants/dietaryRestrictions';
import {
  ActivityLevel,
  Gender,
  Goal,
  ICalcExtraConditions,
  ICalcResult,
  IProfileData,
} from '../types';

const initialForm: IProfileData = {
  gender: Gender.MALE,
  age: 25,
  height: 175,
  weight: 70,
  activityLevel: ActivityLevel.MODERATE,
  goal: Goal.MAINTAIN,
};

interface CalculatorState {
  formData: IProfileData;
  extra: ICalcExtraConditions;
  result: ICalcResult | null;
  isSaving: boolean;

  setField: <K extends keyof IProfileData>(field: K, value: IProfileData[K]) => void;
  setExtra: <K extends keyof ICalcExtraConditions>(field: K, value: ICalcExtraConditions[K]) => void;
  calculate: () => Promise<void>;
  updateManual: (overrides: Partial<ICalcResult>) => Promise<void>;
  loadFromProfile: () => Promise<void>;
  reset: () => void;
}

export const useCalculatorVM = create<CalculatorState>()(
  persist(
    (set, get) => ({
      formData: initialForm,
      extra: { dietTypes: [], allergies: [], customExclusions: [], priorityNutrients: [] },
      result: null,
      isSaving: false,

      setField: (field, value) =>
        set((s) => ({ formData: { ...s.formData, [field]: value } })),

      setExtra: (field, value) =>
        set((s) => ({ extra: { ...s.extra, [field]: value } })),

      calculate: async () => {
        const { formData, extra } = get();
        const result = calculateNorms(formData);
        set({ result, isSaving: true });

        try {
          const collection = database.get<ProfileModel>('profiles');
          const existing = await collection.query().fetch();
          const exclusions = serializeRestrictions(restrictionsFromExtra(extra));

          await database.write(async () => {
            if (existing[0]) {
              await existing[0].update((p: any) => {
                p.gender = formData.gender;
                p.age = formData.age;
                p.height = formData.height;
                p.weight = formData.weight;
                p.activityLevel = Number(formData.activityLevel);
                p.goal = formData.goal;
                p.targetCalories = result.calories;
                p.targetProtein = result.protein;
                p.targetFat = result.fat;
                p.targetCarbs = result.carbs;
                p.targetFiber = result.fiber;
                p.targetVitaminsRaw = JSON.stringify(result.vitamins);
                p.targetMineralsRaw = JSON.stringify(result.minerals);
                p.exclusionsRaw = exclusions;
                p.updatedAt = Date.now();
              });
            } else {
              await collection.create((p: any) => {
                p.gender = formData.gender;
                p.age = formData.age;
                p.height = formData.height;
                p.weight = formData.weight;
                p.activityLevel = Number(formData.activityLevel);
                p.goal = formData.goal;
                p.targetCalories = result.calories;
                p.targetProtein = result.protein;
                p.targetFat = result.fat;
                p.targetCarbs = result.carbs;
                p.targetFiber = result.fiber;
                p.targetVitaminsRaw = JSON.stringify(result.vitamins);
                p.targetMineralsRaw = JSON.stringify(result.minerals);
                p.exclusionsRaw = exclusions;
                p.updatedAt = Date.now();
              });
            }
          });
        } finally {
          set({ isSaving: false });
        }
      },

      updateManual: async (overrides) => {
        const current = get().result;
        if (!current) return;
        const merged: ICalcResult = { ...current, ...overrides };
        set({ result: merged });

        const collection = database.get<ProfileModel>('profiles');
        const all = await collection.query().fetch();
        if (all[0]) {
          await database.write(async () => {
            await all[0].update((p: any) => {
              p.targetCalories = merged.calories;
              p.targetProtein = merged.protein;
              p.targetFat = merged.fat;
              p.targetCarbs = merged.carbs;
              p.updatedAt = Date.now();
            });
          });
        }
      },

      loadFromProfile: async () => {
        const collection = database.get<ProfileModel>('profiles');
        const all = await collection.query().fetch();
        const p = all[0];
        if (!p) return;

        const savedRestrictions = parseRestrictions(p.exclusionsRaw);
        const currentExtra = get().extra;

        set({
          extra: {
            ...currentExtra,
            dietTypes: savedRestrictions.dietTypes,
            allergies: savedRestrictions.allergies,
            customExclusions: savedRestrictions.custom,
          },
          formData: {
            gender: p.gender as Gender,
            age: p.age,
            height: p.height,
            weight: p.weight,
            activityLevel: p.activityLevel as ActivityLevel,
            goal: p.goal as Goal,
          },
          result: p.targetCalories
            ? {
                calories: p.targetCalories,
                protein: p.targetProtein ?? 0,
                fat: p.targetFat ?? 0,
                carbs: p.targetCarbs ?? 0,
                fiber: p.targetFiber ?? 25,
                vitamins: p.targetVitamins
                  ? {
                      A: p.targetVitamins.A ?? 0,
                      C: p.targetVitamins.C ?? 0,
                      D: p.targetVitamins.D ?? 0,
                      B12: p.targetVitamins.B12 ?? 0,
                    }
                  : { A: 0, C: 0, D: 0, B12: 0 },
                minerals: p.targetMinerals
                  ? {
                      iron: p.targetMinerals.iron ?? 0,
                      calcium: p.targetMinerals.calcium ?? 0,
                      potassium: p.targetMinerals.potassium ?? 0,
                    }
                  : { iron: 0, calcium: 0, potassium: 0 },
              }
            : null,
        });
      },

      reset: () =>
        set({
          formData: initialForm,
          result: null,
          extra: { dietTypes: [], allergies: [], customExclusions: [], priorityNutrients: [] },
        }),
    }),
    {
      name: 'sn/calculator',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ formData: s.formData, extra: s.extra, result: s.result }),
    }
  )
);
