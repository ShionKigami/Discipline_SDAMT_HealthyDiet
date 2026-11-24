import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { syncDatabase } from '../../database/sync/sync';

interface Props {
  children: React.ReactNode;
}

export const SyncProvider: React.FC<Props> = ({ children }) => {
  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'active') {
        void syncDatabase();
      }
    };

    const sub = AppState.addEventListener('change', onChange);
    void syncDatabase();

    return () => sub.remove();
  }, []);

  return <>{children}</>;
};
