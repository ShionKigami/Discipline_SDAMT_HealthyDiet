import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { syncDatabase } from '../../database/sync/sync';
import { useAuthVM } from '../../viewmodels/useAuthVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';

interface Props {
  children: React.ReactNode;
}

export const SyncProvider: React.FC<Props> = ({ children }) => {
  const user = useAuthVM((s) => s.user);

  const syncAndLoadNorms = async () => {
    await syncDatabase();
    await useCalculatorVM.getState().loadFromProfile();
  };

  // 1. Синк при возврате в приложение (AppState = active)
  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'active' && user) {
        void syncAndLoadNorms();
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [user]);

  // 2. Синк и подтягивание норм после логина (когда user появился)
  useEffect(() => {
    if (user) {
      void syncAndLoadNorms();
    }
  }, [user?.id]);

  return <>{children}</>;
};
