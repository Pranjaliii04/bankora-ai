/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QUANT_TOPICS_LIST } from '../data/quantQuestions.ts';
import { REASONING_TOPICS_LIST } from '../data/reasoningQuestions.ts';
import { ENGLISH_TOPICS_LIST } from '../data/englishQuestions.ts';

export interface SyllabusTopicDefinition {
  id: string;
  name: string;
  subject: 'quant' | 'reasoning' | 'english' | 'generalAwareness';
  subjectTitle: string;
  stage: 'prelims' | 'mains' | 'both';
  weightage: string;
}

export const GA_MAINS_TOPICS_LIST: SyllabusTopicDefinition[] = [
  { id: 'ga-monetary-policy', name: 'Monetary Policy & RBI Regulations', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (4-6 Qs in Mains)' },
  { id: 'ga-banking-terms', name: 'Banking Terms, CRR, SLR, Repo Rate', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (3-5 Qs in Mains)' },
  { id: 'ga-union-budget', name: 'Union Budget & Economic Survey', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (3-4 Qs in Mains)' },
  { id: 'ga-govt-schemes', name: 'Government Schemes & Financial Inclusion', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (4-5 Qs in Mains)' },
  { id: 'ga-inflation-gdp', name: 'Inflation, GDP & National Income', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Moderate (2-3 Qs in Mains)' },
  { id: 'ga-capital-market', name: 'Capital Market, SEBI & Stock Exchanges', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Moderate (2-3 Qs in Mains)' },
  { id: 'ga-international-banking', name: 'International Banking & Bretton Woods (IMF, World Bank)', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Moderate (2 Qs in Mains)' },
  { id: 'ga-payment-systems', name: 'Payment Systems (NEFT, RTGS, UPI, NPCI)', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (3 Qs in Mains)' },
  { id: 'ga-psl-nabard', name: 'Priority Sector Lending (PSL) & NABARD', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'High (3-4 Qs in Mains)' },
  { id: 'ga-financial-current-affairs', name: 'Financial Current Affairs (Last 6 Months)', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Very High (10-15 Qs in Mains)' },
  { id: 'ga-hq-taglines', name: 'Headquarters, Taglines & Bank Chiefs', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Moderate (2-3 Qs in Mains)' },
  { id: 'ga-awards-summits', name: 'Awards, Summits & Sports Affairs', subject: 'generalAwareness', subjectTitle: 'General & Banking Awareness', stage: 'mains', weightage: 'Moderate (3-5 Qs in Mains)' },
];

export const REGULATORY_EXTRA_TOPICS_LIST: SyllabusTopicDefinition[] = [
  { id: 'reg-rbi-esi', name: 'RBI Phase II: Economic & Social Issues (ESI)', subject: 'generalAwareness', subjectTitle: 'Regulatory & Financial Awareness', stage: 'mains', weightage: 'Very High (RBI/NABARD)' },
  { id: 'reg-rbi-fm', name: 'Finance & Management (Basel III, Bonds, Corporate Governance)', subject: 'generalAwareness', subjectTitle: 'Regulatory & Financial Awareness', stage: 'mains', weightage: 'Very High (RBI/SEBI)' },
  { id: 'reg-nabard-ard', name: 'Agriculture & Rural Development (ARD)', subject: 'generalAwareness', subjectTitle: 'Regulatory & Financial Awareness', stage: 'mains', weightage: 'High (NABARD)' },
];

export const INSURANCE_EXTRA_TOPICS_LIST: SyllabusTopicDefinition[] = [
  { id: 'ins-irdai-principles', name: 'Insurance Principles, IRDAI Act & Underwriting', subject: 'generalAwareness', subjectTitle: 'Insurance & Financial Awareness', stage: 'mains', weightage: 'Very High (NICL/LIC/NIACL)' },
  { id: 'ins-life-general', name: 'Life vs General Insurance (Marine, Fire, Health, Motor)', subject: 'generalAwareness', subjectTitle: 'Insurance & Financial Awareness', stage: 'mains', weightage: 'High (NICL/NIACL/OICL)' },
  { id: 'ins-history-schemes', name: 'Public Sector Insurers, Ombudsman & PMJJBY/PMSBY', subject: 'generalAwareness', subjectTitle: 'Insurance & Financial Awareness', stage: 'mains', weightage: 'High (LIC AAO/ADO & UIIC)' },
];

/**
 * Returns the valid, authentic syllabus catalog for any supported Bank, Regulatory (RBI/NABARD/SEBI/SIDBI), or Insurance (NICL/NIACL/LIC/OICL/UIIC/GIC) exam.
 */
export function getValidSyllabusCatalog(
  examCodeOrName: string = 'sbi-po',
  stage: 'prelims' | 'mains' | 'both' = 'prelims'
): SyllabusTopicDefinition[] | null {
  const normExam = examCodeOrName.toLowerCase().replace(/\s+/g, '-');

  const isSupported =
    normExam.includes('sbi') ||
    normExam.includes('ibps') ||
    normExam.includes('rrb') ||
    normExam.includes('idbi') ||
    normExam.includes('rbi') ||
    normExam.includes('nabard') ||
    normExam.includes('sebi') ||
    normExam.includes('sidbi') ||
    normExam.includes('nicl') ||
    normExam.includes('niacl') ||
    normExam.includes('lic') ||
    normExam.includes('oicl') ||
    normExam.includes('uiic') ||
    normExam.includes('gic');

  if (!isSupported) {
    return null;
  }

  const isRRB = normExam.includes('rrb');
  const isRegulatory =
    normExam.includes('rbi') ||
    normExam.includes('nabard') ||
    normExam.includes('sebi') ||
    normExam.includes('sidbi');
  const isInsurance =
    normExam.includes('nicl') ||
    normExam.includes('niacl') ||
    normExam.includes('lic') ||
    normExam.includes('oicl') ||
    normExam.includes('uiic') ||
    normExam.includes('gic');

  const quantTopics: SyllabusTopicDefinition[] = QUANT_TOPICS_LIST.map((t) => ({
    id: `quant-${t.id}`,
    name: t.name,
    subject: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    stage: 'both',
    weightage: t.weightage,
  }));

  const reasoningTopics: SyllabusTopicDefinition[] = REASONING_TOPICS_LIST.map((t) => ({
    id: `reasoning-${t.id}`,
    name: t.name,
    subject: 'reasoning',
    subjectTitle: 'Reasoning Ability',
    stage: 'both',
    weightage: t.weightage,
  }));

  const englishTopics: SyllabusTopicDefinition[] = ENGLISH_TOPICS_LIST.map((t) => ({
    id: `english-${t.id}`,
    name: t.name,
    subject: 'english',
    subjectTitle: 'English Language',
    stage: 'both',
    weightage: t.weightage,
  }));

  // In RRB Prelims, English is NOT part of the exam pattern (only Quant and Reasoning)
  if (isRRB && stage === 'prelims') {
    return [...quantTopics, ...reasoningTopics];
  }

  // Standard Prelims (Bank, RBI Phase I except RBI Grade B which includes GA in Phase I)
  if (stage === 'prelims') {
    if (normExam.includes('rbi-grade')) {
      return [...quantTopics, ...reasoningTopics, ...englishTopics, ...GA_MAINS_TOPICS_LIST];
    }
    return [...quantTopics, ...reasoningTopics, ...englishTopics];
  }

  // Mains or Both
  const extraTopics = isRegulatory
    ? REGULATORY_EXTRA_TOPICS_LIST
    : isInsurance
      ? INSURANCE_EXTRA_TOPICS_LIST
      : [];

  return [...quantTopics, ...reasoningTopics, ...englishTopics, ...GA_MAINS_TOPICS_LIST, ...extraTopics];
}
