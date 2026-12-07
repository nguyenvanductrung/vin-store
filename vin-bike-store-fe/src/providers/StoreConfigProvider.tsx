"use client";
import { createContext, useContext, ReactNode } from 'react';
import { resolveStoreConfig, type StoreConfig } from '@/config/shop';

const StoreConfigContext = createContext<StoreConfig>(resolveStoreConfig());

export function StoreConfigProvider({ children, config }: { children: ReactNode; config: Partial<StoreConfig> }) {
  const mergedConfig: StoreConfig = resolveStoreConfig(config);

  return (
    <StoreConfigContext.Provider value={mergedConfig}>
      {children}
    </StoreConfigContext.Provider>
  );
}

export function useStoreConfig() {
  return useContext(StoreConfigContext);
}
