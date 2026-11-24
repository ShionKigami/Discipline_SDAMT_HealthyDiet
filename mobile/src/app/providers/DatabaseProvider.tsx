import React from 'react';
import { DatabaseProvider as WatermelonProvider } from '@nozbe/watermelondb/react';
import { database } from '../../database';

interface Props {
  children: React.ReactNode;
}

export const DatabaseProvider: React.FC<Props> = ({ children }) => {
  return <WatermelonProvider database={database}>{children}</WatermelonProvider>;
};
