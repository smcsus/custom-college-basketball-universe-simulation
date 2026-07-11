import { createContext, useContext } from 'react';

export const DataContext = createContext(null);

export function useSiteData() {
  return useContext(DataContext);
}
