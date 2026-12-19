/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext.tsx';

export type ExamSectorCategory =
  | 'psu-bank'
  | 'rrb'
  | 'regulatory'
  | 'insurance'
  | 'private-coop';

export const EXAM_CATEGORIES: Array<{
  id: ExamSectorCategory;
  label: string;
  shortLabel: string;
}> = [
  { id: 'psu-bank', label: 'Public Sector Banks', shortLabel: 'PSU Banks' },
  { id: 'rrb', label: 'Regional Rural Banks', shortLabel: 'RRB' },
  { id: 'regulatory', label: 'Regulatory & Development Banks', shortLabel: 'Regulatory' },
  { id: 'insurance', label: 'Insurance Exams', shortLabel: 'Insurance' },
  { id: 'private-coop', label: 'Private & Cooperative Banks', shortLabel: 'Private & Co-op' },
];

export interface ExamDefinition {
  id: string;
  name: string;
  code: string;
  authority: string;
  cadre: string;
  category: ExamSectorCategory;
  shortDescription: string;
}

export const AVAILABLE_EXAMS: ExamDefinition[] = [
  // 1. Public Sector Banks
  {
    id: 'ibps-po',
    name: 'IBPS PO',
    code: 'IBPS PO',
    authority: 'Institute of Banking Personnel Selection',
    cadre: 'Probationary Officer (Scale I)',
    category: 'psu-bank',
    shortDescription: 'National public sector banks officer recruitment consisting of Prelims, Mains, and Interview.',
  },
  {
    id: 'ibps-clerk',
    name: 'IBPS Clerk',
    code: 'IBPS Clerk',
    authority: 'Institute of Banking Personnel Selection',
    cadre: 'Clerical Cadre (Customer Service)',
    category: 'psu-bank',
    shortDescription: 'Clerical appointments across participating public sector banks through Prelims and Mains.',
  },
  {
    id: 'ibps-so',
    name: 'IBPS SO',
    code: 'IBPS SO',
    authority: 'Institute of Banking Personnel Selection',
    cadre: 'Specialist Officer (IT, Agri, Law, HR, Mktg)',
    category: 'psu-bank',
    shortDescription: 'Specialist cadre recruitment covering Prelims, Professional Knowledge Mains, and Interview.',
  },
  {
    id: 'sbi-po',
    name: 'SBI PO',
    code: 'SBI PO',
    authority: 'State Bank of India',
    cadre: 'Probationary Officer',
    category: 'psu-bank',
    shortDescription: 'Flagship SBI officer recruitment with Phase I Prelims, Phase II Mains & Descriptive, and Interview.',
  },
  {
    id: 'sbi-clerk',
    name: 'SBI Clerk',
    code: 'SBI Clerk',
    authority: 'State Bank of India',
    cadre: 'Junior Associates (Customer Support & Sales)',
    category: 'psu-bank',
    shortDescription: 'Recruitment for customer service associates across SBI branches through Prelims and Mains.',
  },
  {
    id: 'sbi-so',
    name: 'SBI SO',
    code: 'SBI SO',
    authority: 'State Bank of India',
    cadre: 'Specialist Cadre Officer',
    category: 'psu-bank',
    shortDescription: 'Specialist technology, risk, credit, and advisory officer posts at State Bank of India.',
  },
  {
    id: 'sbi-cbo',
    name: 'SBI CBO',
    code: 'SBI CBO',
    authority: 'State Bank of India',
    cadre: 'Circle Based Officer',
    category: 'psu-bank',
    shortDescription: 'Lateral officer recruitment for experienced banking professionals across SBI Circles.',
  },
  {
    id: 'pnb-so',
    name: 'PNB SO',
    code: 'PNB SO',
    authority: 'Punjab National Bank',
    cadre: 'Specialist Officer (Credit / Forex / Cyber / Manager)',
    category: 'psu-bank',
    shortDescription: 'Direct PNB recruitment testing Reasoning, Quant, English, and Professional Knowledge.',
  },
  {
    id: 'bob-so',
    name: 'Bank of Baroda SO/LBO',
    code: 'BoB SO/LBO',
    authority: 'Bank of Baroda',
    cadre: 'Specialist Officer & Local Bank Officer',
    category: 'psu-bank',
    shortDescription: 'Bank of Baroda officer recruitment covering Aptitude, Banking Knowledge, and Language Proficiency.',
  },
  {
    id: 'canara-po',
    name: 'Canara Bank PO/SO',
    code: 'Canara PO/SO',
    authority: 'Canara Bank',
    cadre: 'Probationary & Specialist Officer',
    category: 'psu-bank',
    shortDescription: 'Canara Bank PGDBF PO and Specialist Officer tests covering Reasoning, Quant, English & GA.',
  },
  {
    id: 'other-psu-banks',
    name: 'Indian Bank / BoI / CBI / UCO / IOB / PSB / BoM',
    code: 'PSU Banks (BoI/BoM/IOB)',
    authority: 'Public Sector Banks Direct / LBO',
    cadre: 'PO, Apprentice, Credit Officer & LBO',
    category: 'psu-bank',
    shortDescription: 'Dedicated Bank of India, Bank of Maharashtra, Indian Bank, Central Bank, UCO, IOB & PSB exams.',
  },

  // 2. Regional Rural Banks
  {
    id: 'ibps-rrb-po',
    name: 'IBPS RRB PO (Scale I)',
    code: 'RRB PO',
    authority: 'IBPS Regional Rural Banks',
    cadre: 'Officer Scale I',
    category: 'rrb',
    shortDescription: 'Officer selection for Regional Rural Banks featuring bilingual Quant & Reasoning speed rounds.',
  },
  {
    id: 'ibps-rrb-clerk',
    name: 'RRB Clerk (Office Assistant)',
    code: 'RRB Clerk',
    authority: 'IBPS Regional Rural Banks',
    cadre: 'Office Assistant (Multipurpose)',
    category: 'rrb',
    shortDescription: 'High-accuracy clerical selection for Regional Rural Banks with 45-minute Prelims.',
  },
  {
    id: 'ibps-rrb-scale2-3',
    name: 'RRB Scale II & III',
    code: 'RRB Scale II & III',
    authority: 'IBPS Regional Rural Banks',
    cadre: 'Senior Manager & Specialist Officer (GBO / Treasury / Agri)',
    category: 'rrb',
    shortDescription: 'Single-level Mains exam for experienced officers covering Financial Awareness, Computer & Aptitude.',
  },

  // 3. Regulatory & Development Banks
  {
    id: 'rbi-grade-a',
    name: 'RBI Grade A',
    code: 'RBI Grade A',
    authority: 'Reserve Bank of India',
    cadre: 'Assistant Manager in Grade A',
    category: 'regulatory',
    shortDescription: 'Specialist, Legal, Protocol & Rajbhasha officer recruitment by Reserve Bank of India.',
  },
  {
    id: 'rbi-grade-b',
    name: 'RBI Grade B (General/DEPR/DSIM)',
    code: 'RBI Grade B',
    authority: 'Reserve Bank of India',
    cadre: 'Officer in Grade B (General / DEPR / DSIM)',
    category: 'regulatory',
    shortDescription: 'Premier central bank officer exam with Phase I Aptitude & Phase II ESI, Finance & Management.',
  },
  {
    id: 'rbi-assistant',
    name: 'RBI Assistant',
    code: 'RBI Assistant',
    authority: 'Reserve Bank of India',
    cadre: 'Assistant Cadre',
    category: 'regulatory',
    shortDescription: 'High-speed Prelims and Mains selection for RBI regional offices plus Language Proficiency Test.',
  },
  {
    id: 'nabard-grade-a',
    name: 'NABARD Grade A',
    code: 'NABARD Grade A',
    authority: 'NABARD',
    cadre: 'Assistant Manager (RDBS / Legal / Rajbhasha)',
    category: 'regulatory',
    shortDescription: 'Rural & agricultural development banking officer exam covering Decision Making, ESI & ARD.',
  },
  {
    id: 'nabard-grade-b',
    name: 'NABARD Grade B',
    code: 'NABARD Grade B',
    authority: 'NABARD',
    cadre: 'Manager (Rural Development Banking Service)',
    category: 'regulatory',
    shortDescription: 'Managerial selection at NABARD evaluating Economic & Social Issues, Agriculture & Development.',
  },
  {
    id: 'nabard-dev-assistant',
    name: 'NABARD Development Assistant',
    code: 'NABARD DA',
    authority: 'NABARD',
    cadre: 'Development Assistant (General / Hindi)',
    category: 'regulatory',
    shortDescription: 'Prelims and Mains examination testing Numerical Ability, Reasoning, English, GA & Computer.',
  },
  {
    id: 'sebi-grade-a',
    name: 'SEBI Grade A',
    code: 'SEBI Grade A',
    authority: 'Securities & Exchange Board of India',
    cadre: 'Assistant Manager (General & Specialist)',
    category: 'regulatory',
    shortDescription: 'Capital market regulator exam testing Commerce, Accountancy, Management, Finance, Costing & Companies Act.',
  },
  {
    id: 'sidbi-grade-a',
    name: 'SIDBI Grade A/B',
    code: 'SIDBI Grade A/B',
    authority: 'Small Industries Development Bank of India',
    cadre: 'Assistant Manager & Manager',
    category: 'regulatory',
    shortDescription: 'MSME development banking recruitment testing aptitude, MSME finance, banking & descriptive skills.',
  },
  {
    id: 'exim-mt',
    name: 'EXIM Bank MT',
    code: 'EXIM Bank MT',
    authority: 'Export-Import Bank of India',
    cadre: 'Management Trainee',
    category: 'regulatory',
    shortDescription: 'Trade finance & international banking recruitment evaluating reasoning, trade finance & English.',
  },
  {
    id: 'nhb-am',
    name: 'NHB Assistant Manager',
    code: 'NHB AM',
    authority: 'National Housing Bank',
    cadre: 'Assistant Manager (Scale I)',
    category: 'regulatory',
    shortDescription: 'Housing finance regulator recruitment covering Reasoning, Computer, GA, English & Quant.',
  },
  {
    id: 'irdai-am',
    name: 'IRDAI Assistant Manager',
    code: 'IRDAI AM',
    authority: 'Insurance Regulatory and Development Authority of India',
    cadre: 'Assistant Manager',
    category: 'regulatory',
    shortDescription: 'Insurance regulator exam featuring Phase I Aptitude and Phase II Insurance, Management & ESI.',
  },
  {
    id: 'pfrda-grade-a',
    name: 'PFRDA Grade A',
    code: 'PFRDA Grade A',
    authority: 'Pension Fund Regulatory & Development Authority',
    cadre: 'Officer Grade A (Assistant Manager)',
    category: 'regulatory',
    shortDescription: 'Pension sector regulator recruitment covering General Aptitude, Finance, Commerce & Economy.',
  },

  // 4. Insurance Exams
  {
    id: 'nicl-ao',
    name: 'NICL AO',
    code: 'NICL AO',
    authority: 'National Insurance Company Ltd.',
    cadre: 'Administrative Officer (Scale I)',
    category: 'insurance',
    shortDescription: 'Generalist & Specialist Administrative Officer exam with Prelims, Mains & Interview.',
  },
  {
    id: 'nicl-assistant',
    name: 'NICL Assistant',
    code: 'NICL Assistant',
    authority: 'National Insurance Company Ltd.',
    cadre: 'Assistant Cadre',
    category: 'insurance',
    shortDescription: 'National Insurance Assistant selection through Prelims, Mains & Regional Language Test.',
  },
  {
    id: 'niacl-ao',
    name: 'NIACL AO',
    code: 'NIACL AO',
    authority: 'New India Assurance Co. Ltd.',
    cadre: 'Administrative Officer (Scale I)',
    category: 'insurance',
    shortDescription: 'Administrative Officer exam across India’s largest general insurer covering Prelims & Mains.',
  },
  {
    id: 'niacl-assistant',
    name: 'NIACL Assistant',
    code: 'NIACL Assistant',
    authority: 'New India Assurance Co. Ltd.',
    cadre: 'Assistant (Class III)',
    category: 'insurance',
    shortDescription: 'State-wise Assistant recruitment testing speed Reasoning, Numerical Ability, English & GA.',
  },
  {
    id: 'lic-aao',
    name: 'LIC AAO',
    code: 'LIC AAO',
    authority: 'Life Insurance Corporation of India',
    cadre: 'Assistant Administrative Officer',
    category: 'insurance',
    shortDescription: 'Flagship Life Insurance officer exam with Prelims, Mains (Insurance & Financial Awareness) & Interview.',
  },
  {
    id: 'lic-ado',
    name: 'LIC ADO',
    code: 'LIC ADO',
    authority: 'Life Insurance Corporation of India',
    cadre: 'Apprentice Development Officer',
    category: 'insurance',
    shortDescription: 'Development officer selection testing Reasoning, Quant, English, GK & Insurance Marketing.',
  },
  {
    id: 'lic-assistant',
    name: 'LIC Assistant',
    code: 'LIC Assistant',
    authority: 'Life Insurance Corporation of India',
    cadre: 'Clerical / Assistant',
    category: 'insurance',
    shortDescription: 'Division-wise clerical selection across LIC offices with Prelims and Mains exams.',
  },
  {
    id: 'uiic-ao',
    name: 'UIIC AO',
    code: 'UIIC AO',
    authority: 'United India Insurance Co. Ltd.',
    cadre: 'Administrative Officer (Scale I)',
    category: 'insurance',
    shortDescription: 'Officer recruitment covering Quant, Reasoning, English, Computer & Insurance Awareness.',
  },
  {
    id: 'uiic-assistant',
    name: 'UIIC Assistant',
    code: 'UIIC Assistant',
    authority: 'United India Insurance Co. Ltd.',
    cadre: 'Assistant Cadre',
    category: 'insurance',
    shortDescription: 'State-wise Assistant selection for UIIC regional offices plus Regional Language Test.',
  },
  {
    id: 'oicl-ao',
    name: 'OICL AO/Assistant',
    code: 'OICL AO/Asst',
    authority: 'Oriental Insurance Company Ltd.',
    cadre: 'Administrative Officer & Assistant',
    category: 'insurance',
    shortDescription: 'Oriental Insurance recruitment covering Prelims, Mains, Descriptive English & Interview.',
  },
  {
    id: 'gic-scale-1',
    name: 'GIC Re AM',
    code: 'GIC Re AM',
    authority: 'General Insurance Corporation of India',
    cadre: 'Assistant Manager (Scale I)',
    category: 'insurance',
    shortDescription: 'National Reinsurer officer exam testing Higher-Order Reasoning, Critical Thinking, GA & Essay.',
  },
  {
    id: 'esic-sso',
    name: 'ESIC SSO/UDC/MTS',
    code: 'ESIC SSO/UDC',
    authority: 'Employees’ State Insurance Corporation',
    cadre: 'Social Security Officer, UDC & MTS',
    category: 'insurance',
    shortDescription: 'ESIC multi-cadre exam following banking Prelims & Mains aptitude patterns plus Computer Test.',
  },
  {
    id: 'ecgc-po',
    name: 'ECGC PO',
    code: 'ECGC PO',
    authority: 'Export Credit Guarantee Corporation of India',
    cadre: 'Probationary Officer',
    category: 'insurance',
    shortDescription: 'Single-day online objective + descriptive test for India’s export credit insurer.',
  },
  {
    id: 'aic-mt',
    name: 'AIC MT',
    code: 'AIC MT',
    authority: 'Agriculture Insurance Company of India',
    cadre: 'Management Trainee (Scale I)',
    category: 'insurance',
    shortDescription: 'Crop & agricultural insurance officer recruitment covering Objective & Descriptive papers.',
  },

  // 5. Private & Cooperative Banks
  {
    id: 'idbi-jam',
    name: 'IDBI JAM/Executive',
    code: 'IDBI JAM/Exec',
    authority: 'IDBI Bank Limited',
    cadre: 'Junior Assistant Manager (Grade O) & Executive',
    category: 'private-coop',
    shortDescription: 'IDBI Bank JAM & Executive recruitment evaluating Logical Reasoning, Quant, English & GA.',
  },
  {
    id: 'private-bank-po',
    name: 'South Indian / Federal / Karnataka Bank PO',
    code: 'SIB / Federal / KBL',
    authority: 'Private Sector Scheduled Banks',
    cadre: 'Probationary Officer & Clerk',
    category: 'private-coop',
    shortDescription: 'South Indian Bank, Federal Bank & Karnataka Bank aptitude tests, GD, and personal interviews.',
  },
  {
    id: 'state-coop-banks',
    name: 'State Cooperative Banks',
    code: 'State Co-op Banks',
    authority: 'Apex State & District Cooperative Banks',
    cadre: 'Assistant Manager, Banking Assistant & Clerk',
    category: 'private-coop',
    shortDescription: 'State Co-operative Bank recruitment (RSCB, MSCB, HARCO, Bihar, UP & more) with banking aptitude.',
  },
];

export type PreparationStage = 'prelims' | 'mains' | 'both';
export type PreparationLevel = 'beginner' | 'intermediate' | 'advanced';

export interface StudentPreferences {
  selectedExamIds: string[];
  stage: PreparationStage;
  level: PreparationLevel;
  targetDate: string; // YYYY-MM-DD or empty
  dailyHours?: number;
  updatedAt: string;
}

const DEFAULT_PREFERENCES: StudentPreferences = {
  selectedExamIds: ['sbi-po', 'ibps-po', 'rbi-grade-b', 'nicl-ao'],
  stage: 'both',
  level: 'intermediate',
  targetDate: '',
  dailyHours: 4,
  updatedAt: new Date().toISOString(),
};

interface PreferencesContextType {
  preferences: StudentPreferences;
  selectedExams: ExamDefinition[];
  primaryExam: ExamDefinition;
  savePreferences: (
    newPrefs: Omit<StudentPreferences, 'updatedAt'>
  ) => Promise<{ success: boolean; error?: string }>;
  isSavedLocally: boolean;
  isLoading: boolean;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

const PREFS_STORAGE_PREFIX = 'bankora_student_preferences_';

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<StudentPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const storageKey = user ? `${PREFS_STORAGE_PREFIX}${user.id}` : `${PREFS_STORAGE_PREFIX}default`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.selectedExamIds && parsed.selectedExamIds.length > 0) {
          setPreferences({
            ...DEFAULT_PREFERENCES,
            ...parsed,
          });
        }
      } else {
        setPreferences(DEFAULT_PREFERENCES);
      }
    } catch {
      setPreferences(DEFAULT_PREFERENCES);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const savePreferences = async (
    newPrefs: Omit<StudentPreferences, 'updatedAt'>
  ): Promise<{ success: boolean; error?: string }> => {
    if (!newPrefs.selectedExamIds || newPrefs.selectedExamIds.length === 0) {
      return { success: false, error: 'Please select at least one target examination.' };
    }

    try {
      const fullPrefs: StudentPreferences = {
        ...newPrefs,
        dailyHours: newPrefs.dailyHours ?? preferences.dailyHours ?? 4,
        updatedAt: new Date().toISOString(),
      };

      const storageKey = user ? `${PREFS_STORAGE_PREFIX}${user.id}` : `${PREFS_STORAGE_PREFIX}default`;
      localStorage.setItem(storageKey, JSON.stringify(fullPrefs));
      setPreferences(fullPrefs);

      return { success: true };
    } catch {
      return { success: false, error: 'Failed to save preferences to local storage.' };
    }
  };

  const selectedExams = AVAILABLE_EXAMS.filter((exam) =>
    preferences.selectedExamIds.includes(exam.id)
  );

  const primaryExam = selectedExams[0] || AVAILABLE_EXAMS[0];

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        selectedExams: selectedExams.length > 0 ? selectedExams : [AVAILABLE_EXAMS[0]],
        primaryExam,
        savePreferences,
        isSavedLocally: true,
        isLoading,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = (): PreferencesContextType => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
};
