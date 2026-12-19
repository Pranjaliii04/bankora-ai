/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ExamInfo {
  id: string;
  name: string;
  code: string;
  authority: string;
  cadre: string;
}

export const DEFAULT_EXAM: ExamInfo = {
  id: 'sbi-po',
  name: 'SBI PO 2026',
  code: 'SBI PO',
  authority: 'State Bank of India',
  cadre: 'Probationary Officer',
};

interface NavigationContextType {
  currentPath: string;
  navigate: (path: string) => void;
  selectedExam: ExamInfo;
  setSelectedExam: (exam: ExamInfo) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      return path && path !== '' ? path : '/';
    }
    return '/';
  });

  const [selectedExam, setSelectedExam] = useState<ExamInfo>(DEFAULT_EXAM);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname || '/';
      setCurrentPath(path);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    if (path.startsWith('#')) {
      // Anchor link
      if (currentPath !== '/') {
        window.history.pushState(null, '', `/${path}`);
        setCurrentPath('/');
        setTimeout(() => {
          const el = document.getElementById(path.replace('#', ''));
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        const el = document.getElementById(path.replace('#', ''));
        el?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (path !== currentPath) {
      window.history.pushState(null, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <NavigationContext.Provider
      value={{
        currentPath,
        navigate,
        selectedExam,
        setSelectedExam,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
