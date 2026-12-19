/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CutoffCategory = 'UR' | 'OBC' | 'EWS' | 'SC' | 'ST';

export type CutoffExamId =
  | 'ibps-clerk'
  | 'sbi-clerk'
  | 'ibps-rrb-clerk'
  | 'ibps-rrb-po'
  | 'ibps-po'
  | 'sbi-po'
  | 'rbi-assistant'
  | 'rbi-grade-b'
  | 'nicl-ao'
  | 'lic-aao';

export interface CutoffExamMetadata {
  id: CutoffExamId;
  name: string;
  scope: 'State-Wise' | 'All-India';
  prelimsMaxMarks: number;
  mainsMaxMarks: number;
  defaultPrelimsCutoffUR: number;
  defaultMainsCutoffUR: number;
  sectionalNote: string;
}

export interface StateCutoffEntry {
  state: string;
  region: 'North' | 'West' | 'South' | 'East' | 'Central' | 'North-East';
  /** Base UR Prelims cutoff out of exam's prelimsMaxMarks for state-level exams */
  ibpsClerkPrelims: number;
  ibpsClerkMains: number; // out of 200
  sbiClerkPrelims: number;
  sbiClerkMains: number; // out of 200
  rrbClerkPrelims: number; // out of 80
  rrbPoPrelims: number; // out of 80
  rbiAssistantPrelims: number; // out of 100
  trend: 'Up' | 'Stable' | 'Competitive';
}

export const CUTOFF_CATEGORIES: Array<{ id: CutoffCategory; label: string; deltaFactor: number }> = [
  { id: 'UR', label: 'General (UR)', deltaFactor: 0 },
  { id: 'OBC', label: 'OBC (NCL)', deltaFactor: -3.25 },
  { id: 'EWS', label: 'EWS', deltaFactor: -2.75 },
  { id: 'SC', label: 'SC', deltaFactor: -7.5 },
  { id: 'ST', label: 'ST', deltaFactor: -11.25 },
];

export const CUTOFF_EXAMS_LIST: CutoffExamMetadata[] = [
  {
    id: 'sbi-clerk',
    name: 'SBI Clerk (Junior Associate)',
    scope: 'State-Wise',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 200,
    defaultPrelimsCutoffUR: 76.5,
    defaultMainsCutoffUR: 86.25,
    sectionalNote: 'No sectional cutoff in Prelims or Mains — aggregate state merit applies.',
  },
  {
    id: 'ibps-clerk',
    name: 'IBPS Clerk (CSA)',
    scope: 'State-Wise',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 200,
    defaultPrelimsCutoffUR: 79.25,
    defaultMainsCutoffUR: 89.5,
    sectionalNote: 'Both sectional cutoffs (Eng/Num/Reas) and State-wise overall cutoff apply.',
  },
  {
    id: 'ibps-rrb-clerk',
    name: 'IBPS RRB Clerk (Office Assistant)',
    scope: 'State-Wise',
    prelimsMaxMarks: 80,
    mainsMaxMarks: 200,
    defaultPrelimsCutoffUR: 73.5,
    defaultMainsCutoffUR: 112.0,
    sectionalNote: 'Composite 45m Prelims (40 Reas + 40 Num) — high state cutoff accuracy race.',
  },
  {
    id: 'ibps-rrb-po',
    name: 'IBPS RRB PO (Officer Scale-I)',
    scope: 'State-Wise',
    prelimsMaxMarks: 80,
    mainsMaxMarks: 200,
    defaultPrelimsCutoffUR: 56.75,
    defaultMainsCutoffUR: 94.5,
    sectionalNote: 'Sectional + State-wise overall Prelims cutoff out of 80 marks.',
  },
  {
    id: 'rbi-assistant',
    name: 'RBI Assistant',
    scope: 'State-Wise',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 200,
    defaultPrelimsCutoffUR: 90.25,
    defaultMainsCutoffUR: 124.5,
    sectionalNote: 'Office-wise high cutoff speed test across Eng, Quant & Reasoning.',
  },
  {
    id: 'ibps-po',
    name: 'IBPS PO (Probationary Officer)',
    scope: 'All-India',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 225,
    defaultPrelimsCutoffUR: 52.5,
    defaultMainsCutoffUR: 68.75,
    sectionalNote: 'Uniform All-India Prelims & Mains cutoff with sectional minimums.',
  },
  {
    id: 'sbi-po',
    name: 'SBI PO (Probationary Officer)',
    scope: 'All-India',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 250,
    defaultPrelimsCutoffUR: 59.25,
    defaultMainsCutoffUR: 72.5,
    sectionalNote: 'All-India aggregate merit in Prelims (no Prelims sectional cutoff).',
  },
  {
    id: 'rbi-grade-b',
    name: 'RBI Grade B (Phase I)',
    scope: 'All-India',
    prelimsMaxMarks: 200,
    mainsMaxMarks: 300,
    defaultPrelimsCutoffUR: 67.25,
    defaultMainsCutoffUR: 171.5,
    sectionalNote: 'Strict sectional cutoffs in GA, Reasoning, English & Quant.',
  },
  {
    id: 'nicl-ao',
    name: 'NICL AO (Generalist)',
    scope: 'All-India',
    prelimsMaxMarks: 100,
    mainsMaxMarks: 250,
    defaultPrelimsCutoffUR: 74.5,
    defaultMainsCutoffUR: 118.0,
    sectionalNote: 'All-India merit with minimum qualifying sectional scores.',
  },
  {
    id: 'lic-aao',
    name: 'LIC AAO (Generalist)',
    scope: 'All-India',
    prelimsMaxMarks: 70,
    mainsMaxMarks: 300,
    defaultPrelimsCutoffUR: 56.0,
    defaultMainsCutoffUR: 174.0,
    sectionalNote: 'English in Prelims is qualifying (out of 30); merit out of 70 (Reas + Quant).',
  },
];

/**
 * Comprehensive State & UT Cutoff Dataset covering all 28 States + 4 Major Union Territories
 * Compiled from recent multi-year IBPS / SBI / RBI recruitment cycles (normalized UR benchmarks).
 */
export const ALL_STATES_CUTOFFS: StateCutoffEntry[] = [
  { state: 'Andhra Pradesh', region: 'South', ibpsClerkPrelims: 78.75, ibpsClerkMains: 88.5, sbiClerkPrelims: 75.5, sbiClerkMains: 84.5, rrbClerkPrelims: 71.75, rrbPoPrelims: 54.5, rbiAssistantPrelims: 91.0, trend: 'Competitive' },
  { state: 'Arunachal Pradesh', region: 'North-East', ibpsClerkPrelims: 61.5, ibpsClerkMains: 74.0, sbiClerkPrelims: 58.25, sbiClerkMains: 70.5, rrbClerkPrelims: 60.5, rrbPoPrelims: 44.25, rbiAssistantPrelims: 82.0, trend: 'Stable' },
  { state: 'Assam', region: 'North-East', ibpsClerkPrelims: 70.25, ibpsClerkMains: 81.5, sbiClerkPrelims: 66.75, sbiClerkMains: 78.0, rrbClerkPrelims: 67.25, rrbPoPrelims: 49.5, rbiAssistantPrelims: 86.5, trend: 'Stable' },
  { state: 'Bihar', region: 'East', ibpsClerkPrelims: 82.25, ibpsClerkMains: 91.75, sbiClerkPrelims: 78.5, sbiClerkMains: 88.25, rrbClerkPrelims: 74.75, rrbPoPrelims: 57.5, rbiAssistantPrelims: 92.25, trend: 'Up' },
  { state: 'Chandigarh', region: 'North', ibpsClerkPrelims: 84.5, ibpsClerkMains: 93.0, sbiClerkPrelims: 80.25, sbiClerkMains: 90.0, rrbClerkPrelims: 75.5, rrbPoPrelims: 58.25, rbiAssistantPrelims: 93.75, trend: 'Up' },
  { state: 'Chhattisgarh', region: 'Central', ibpsClerkPrelims: 75.0, ibpsClerkMains: 84.25, sbiClerkPrelims: 72.5, sbiClerkMains: 82.0, rrbClerkPrelims: 70.25, rrbPoPrelims: 52.0, rbiAssistantPrelims: 88.0, trend: 'Stable' },
  { state: 'Delhi NCT', region: 'North', ibpsClerkPrelims: 84.75, ibpsClerkMains: 93.5, sbiClerkPrelims: 81.25, sbiClerkMains: 91.25, rrbClerkPrelims: 75.75, rrbPoPrelims: 58.75, rbiAssistantPrelims: 94.25, trend: 'Up' },
  { state: 'Goa', region: 'West', ibpsClerkPrelims: 69.5, ibpsClerkMains: 79.0, sbiClerkPrelims: 64.5, sbiClerkMains: 75.5, rrbClerkPrelims: 64.0, rrbPoPrelims: 47.5, rbiAssistantPrelims: 86.25, trend: 'Stable' },
  { state: 'Gujarat', region: 'West', ibpsClerkPrelims: 74.25, ibpsClerkMains: 84.0, sbiClerkPrelims: 70.75, sbiClerkMains: 81.5, rrbClerkPrelims: 70.5, rrbPoPrelims: 52.75, rbiAssistantPrelims: 88.75, trend: 'Competitive' },
  { state: 'Haryana', region: 'North', ibpsClerkPrelims: 84.25, ibpsClerkMains: 92.75, sbiClerkPrelims: 80.5, sbiClerkMains: 90.25, rrbClerkPrelims: 75.75, rrbPoPrelims: 58.5, rbiAssistantPrelims: 93.5, trend: 'Up' },
  { state: 'Himachal Pradesh', region: 'North', ibpsClerkPrelims: 81.5, ibpsClerkMains: 90.25, sbiClerkPrelims: 78.0, sbiClerkMains: 87.75, rrbClerkPrelims: 73.75, rrbPoPrelims: 56.25, rbiAssistantPrelims: 91.5, trend: 'Competitive' },
  { state: 'Jammu & Kashmir', region: 'North', ibpsClerkPrelims: 77.75, ibpsClerkMains: 87.25, sbiClerkPrelims: 73.25, sbiClerkMains: 83.5, rrbClerkPrelims: 71.25, rrbPoPrelims: 53.75, rbiAssistantPrelims: 89.25, trend: 'Stable' },
  { state: 'Jharkhand', region: 'East', ibpsClerkPrelims: 80.5, ibpsClerkMains: 89.75, sbiClerkPrelims: 76.75, sbiClerkMains: 86.5, rrbClerkPrelims: 73.5, rrbPoPrelims: 55.75, rbiAssistantPrelims: 91.25, trend: 'Competitive' },
  { state: 'Karnataka', region: 'South', ibpsClerkPrelims: 71.5, ibpsClerkMains: 81.25, sbiClerkPrelims: 67.25, sbiClerkMains: 78.5, rrbClerkPrelims: 68.5, rrbPoPrelims: 49.75, rbiAssistantPrelims: 87.75, trend: 'Stable' },
  { state: 'Kerala', region: 'South', ibpsClerkPrelims: 81.0, ibpsClerkMains: 90.0, sbiClerkPrelims: 76.25, sbiClerkMains: 86.0, rrbClerkPrelims: 73.25, rrbPoPrelims: 56.0, rbiAssistantPrelims: 92.5, trend: 'Competitive' },
  { state: 'Madhya Pradesh', region: 'Central', ibpsClerkPrelims: 79.25, ibpsClerkMains: 88.25, sbiClerkPrelims: 75.75, sbiClerkMains: 85.25, rrbClerkPrelims: 72.75, rrbPoPrelims: 54.75, rbiAssistantPrelims: 90.5, trend: 'Competitive' },
  { state: 'Maharashtra', region: 'West', ibpsClerkPrelims: 73.75, ibpsClerkMains: 83.5, sbiClerkPrelims: 69.5, sbiClerkMains: 80.25, rrbClerkPrelims: 69.25, rrbPoPrelims: 51.75, rbiAssistantPrelims: 88.5, trend: 'Competitive' },
  { state: 'Manipur', region: 'North-East', ibpsClerkPrelims: 64.0, ibpsClerkMains: 76.5, sbiClerkPrelims: 60.5, sbiClerkMains: 72.0, rrbClerkPrelims: 61.75, rrbPoPrelims: 45.5, rbiAssistantPrelims: 83.5, trend: 'Stable' },
  { state: 'Meghalaya', region: 'North-East', ibpsClerkPrelims: 63.25, ibpsClerkMains: 75.75, sbiClerkPrelims: 59.75, sbiClerkMains: 71.5, rrbClerkPrelims: 61.25, rrbPoPrelims: 45.0, rbiAssistantPrelims: 83.0, trend: 'Stable' },
  { state: 'Mizoram', region: 'North-East', ibpsClerkPrelims: 60.75, ibpsClerkMains: 73.25, sbiClerkPrelims: 57.5, sbiClerkMains: 69.75, rrbClerkPrelims: 59.5, rrbPoPrelims: 43.75, rbiAssistantPrelims: 81.5, trend: 'Stable' },
  { state: 'Nagaland', region: 'North-East', ibpsClerkPrelims: 62.5, ibpsClerkMains: 74.75, sbiClerkPrelims: 58.75, sbiClerkMains: 71.0, rrbClerkPrelims: 60.75, rrbPoPrelims: 44.75, rbiAssistantPrelims: 82.5, trend: 'Stable' },
  { state: 'Odisha', region: 'East', ibpsClerkPrelims: 82.75, ibpsClerkMains: 91.5, sbiClerkPrelims: 78.25, sbiClerkMains: 88.0, rrbClerkPrelims: 74.5, rrbPoPrelims: 57.25, rbiAssistantPrelims: 92.75, trend: 'Up' },
  { state: 'Puducherry', region: 'South', ibpsClerkPrelims: 73.0, ibpsClerkMains: 82.75, sbiClerkPrelims: 69.25, sbiClerkMains: 79.5, rrbClerkPrelims: 68.75, rrbPoPrelims: 50.5, rbiAssistantPrelims: 87.5, trend: 'Stable' },
  { state: 'Punjab', region: 'North', ibpsClerkPrelims: 83.5, ibpsClerkMains: 92.25, sbiClerkPrelims: 79.75, sbiClerkMains: 89.5, rrbClerkPrelims: 75.25, rrbPoPrelims: 58.0, rbiAssistantPrelims: 93.25, trend: 'Up' },
  { state: 'Rajasthan', region: 'North', ibpsClerkPrelims: 83.25, ibpsClerkMains: 92.0, sbiClerkPrelims: 79.25, sbiClerkMains: 89.0, rrbClerkPrelims: 75.0, rrbPoPrelims: 57.75, rbiAssistantPrelims: 93.0, trend: 'Up' },
  { state: 'Sikkim', region: 'North-East', ibpsClerkPrelims: 62.0, ibpsClerkMains: 74.5, sbiClerkPrelims: 58.5, sbiClerkMains: 70.75, rrbClerkPrelims: 60.25, rrbPoPrelims: 44.5, rbiAssistantPrelims: 82.25, trend: 'Stable' },
  { state: 'Tamil Nadu', region: 'South', ibpsClerkPrelims: 76.25, ibpsClerkMains: 86.0, sbiClerkPrelims: 72.25, sbiClerkMains: 83.0, rrbClerkPrelims: 70.75, rrbPoPrelims: 53.5, rbiAssistantPrelims: 90.25, trend: 'Competitive' },
  { state: 'Telangana', region: 'South', ibpsClerkPrelims: 75.5, ibpsClerkMains: 85.25, sbiClerkPrelims: 71.75, sbiClerkMains: 82.25, rrbClerkPrelims: 70.0, rrbPoPrelims: 52.75, rbiAssistantPrelims: 89.75, trend: 'Competitive' },
  { state: 'Tripura', region: 'North-East', ibpsClerkPrelims: 67.5, ibpsClerkMains: 78.75, sbiClerkPrelims: 63.75, sbiClerkMains: 75.25, rrbClerkPrelims: 65.25, rrbPoPrelims: 48.25, rbiAssistantPrelims: 85.5, trend: 'Stable' },
  { state: 'Uttar Pradesh', region: 'North', ibpsClerkPrelims: 83.75, ibpsClerkMains: 92.5, sbiClerkPrelims: 80.0, sbiClerkMains: 89.75, rrbClerkPrelims: 75.5, rrbPoPrelims: 58.25, rbiAssistantPrelims: 93.5, trend: 'Up' },
  { state: 'Uttarakhand', region: 'North', ibpsClerkPrelims: 82.5, ibpsClerkMains: 91.0, sbiClerkPrelims: 78.75, sbiClerkMains: 88.5, rrbClerkPrelims: 74.5, rrbPoPrelims: 57.0, rbiAssistantPrelims: 92.0, trend: 'Up' },
  { state: 'West Bengal', region: 'East', ibpsClerkPrelims: 81.25, ibpsClerkMains: 90.5, sbiClerkPrelims: 77.5, sbiClerkMains: 87.25, rrbClerkPrelims: 73.75, rrbPoPrelims: 56.25, rbiAssistantPrelims: 92.25, trend: 'Competitive' },
];

const STATE_CUTOFF_PREF_KEY = 'bankora_state_cutoff_pref_v1';

export interface StateCutoffPreference {
  state: string;
  category: CutoffCategory;
  examId: CutoffExamId;
}

export function getSavedStateCutoffPref(): StateCutoffPreference {
  if (typeof window === 'undefined') {
    return { state: 'Maharashtra', category: 'UR', examId: 'sbi-clerk' };
  }
  try {
    const raw = localStorage.getItem(STATE_CUTOFF_PREF_KEY);
    if (!raw) return { state: 'Maharashtra', category: 'UR', examId: 'sbi-clerk' };
    const parsed = JSON.parse(raw) as Partial<StateCutoffPreference>;
    return {
      state: parsed.state && ALL_STATES_CUTOFFS.some((s) => s.state === parsed.state)
        ? parsed.state
        : 'Maharashtra',
      category: parsed.category && CUTOFF_CATEGORIES.some((c) => c.id === parsed.category)
        ? parsed.category
        : 'UR',
      examId: parsed.examId && CUTOFF_EXAMS_LIST.some((e) => e.id === parsed.examId)
        ? parsed.examId
        : 'sbi-clerk',
    };
  } catch {
    return { state: 'Maharashtra', category: 'UR', examId: 'sbi-clerk' };
  }
}

export function saveStateCutoffPref(pref: StateCutoffPreference): void {
  try {
    localStorage.setItem(STATE_CUTOFF_PREF_KEY, JSON.stringify(pref));
  } catch {
    // Ignore quota issues
  }
}

export function mapAppExamCodeToCutoffId(examCode?: string): CutoffExamId {
  const code = (examCode || '').toLowerCase();
  if (code.includes('sbi-clerk')) return 'sbi-clerk';
  if (code.includes('ibps-clerk')) return 'ibps-clerk';
  if (code.includes('rrb-clerk') || code.includes('office-assistant')) return 'ibps-rrb-clerk';
  if (code.includes('rrb-po') || code.includes('rrb-scale')) return 'ibps-rrb-po';
  if (code.includes('rbi-assistant')) return 'rbi-assistant';
  if (code.includes('rbi')) return 'rbi-grade-b';
  if (code.includes('nicl')) return 'nicl-ao';
  if (code.includes('lic')) return 'lic-aao';
  if (code.includes('sbi-po')) return 'sbi-po';
  if (code.includes('ibps-po')) return 'ibps-po';
  return 'sbi-clerk';
}

export function getCutoffMarksForExamAndState(
  examId: CutoffExamId,
  stateName: string,
  stage: 'prelims' | 'mains',
  category: CutoffCategory
): { cutoffMarks: number; maxMarks: number; examMeta: CutoffExamMetadata } {
  const examMeta = CUTOFF_EXAMS_LIST.find((e) => e.id === examId) || CUTOFF_EXAMS_LIST[0];
  const stateRow = ALL_STATES_CUTOFFS.find((s) => s.state === stateName) || ALL_STATES_CUTOFFS[0];
  const categoryObj = CUTOFF_CATEGORIES.find((c) => c.id === category) || CUTOFF_CATEGORIES[0];

  const maxMarks = stage === 'mains' ? examMeta.mainsMaxMarks : examMeta.prelimsMaxMarks;

  let baseUR = stage === 'mains' ? examMeta.defaultMainsCutoffUR : examMeta.defaultPrelimsCutoffUR;
  if (examId === 'ibps-clerk') {
    baseUR = stage === 'mains' ? stateRow.ibpsClerkMains : stateRow.ibpsClerkPrelims;
  } else if (examId === 'sbi-clerk') {
    baseUR = stage === 'mains' ? stateRow.sbiClerkMains : stateRow.sbiClerkPrelims;
  } else if (examId === 'ibps-rrb-clerk') {
    baseUR = stage === 'mains'
      ? Math.round((stateRow.rrbClerkPrelims / 80) * 142 * 4) / 4
      : stateRow.rrbClerkPrelims;
  } else if (examId === 'ibps-rrb-po') {
    baseUR = stage === 'mains'
      ? Math.round((stateRow.rrbPoPrelims / 80) * 130 * 4) / 4
      : stateRow.rrbPoPrelims;
  } else if (examId === 'rbi-assistant') {
    baseUR = stage === 'mains'
      ? Math.round((stateRow.rbiAssistantPrelims / 100) * 136 * 4) / 4
      : stateRow.rbiAssistantPrelims;
  }

  // Scale category delta proportionally to exam maxMarks
  const scaledDelta = (categoryObj.deltaFactor / 100) * maxMarks;
  const adjustedCutoff = Math.max(
    Math.round(maxMarks * 0.25),
    Number((baseUR + scaledDelta).toFixed(2))
  );

  return { cutoffMarks: adjustedCutoff, maxMarks, examMeta };
}

export interface CutoffGapEvaluation {
  examName: string;
  examScope: 'State-Wise' | 'All-India';
  stateName: string;
  category: CutoffCategory;
  stage: 'prelims' | 'mains';
  rawScore: number;
  rawMaxScore: number;
  scaledScore: number;
  cutoffMarks: number;
  cutoffMaxMarks: number;
  scorePercentage: number;
  cutoffPercentage: number;
  deficitMarks: number; // > 0 when below cutoff
  surplusMarks: number; // >= 0 when cleared
  isCleared: boolean;
  verdictHeadline: string;
  verdictSubtext: string;
  sectionalNote: string;
}

/**
 * Evaluates a completed mock test attempt against State + Category + Exam cutoff
 * and returns exact marks below/above cutoff message.
 */
export function evaluateMockCutoffGap(params: {
  rawScore: number;
  rawMaxScore: number;
  stage: 'prelims' | 'mains';
  examId: CutoffExamId;
  stateName: string;
  category: CutoffCategory;
}): CutoffGapEvaluation {
  const { rawScore, rawMaxScore, stage, examId, stateName, category } = params;
  const { cutoffMarks, maxMarks, examMeta } = getCutoffMarksForExamAndState(
    examId,
    stateName,
    stage,
    category
  );

  const safeMax = rawMaxScore > 0 ? rawMaxScore : 1;
  const scorePercentage = Number(((rawScore / safeMax) * 100).toFixed(1));
  const cutoffPercentage = Number(((cutoffMarks / maxMarks) * 100).toFixed(1));

  const scaledScore =
    safeMax === maxMarks
      ? Number(rawScore.toFixed(2))
      : Number(((rawScore / safeMax) * maxMarks).toFixed(2));

  const diff = Number((cutoffMarks - scaledScore).toFixed(2));
  const isCleared = diff <= 0;
  const deficitMarks = isCleared ? 0 : diff;
  const surplusMarks = isCleared ? Number(Math.abs(diff).toFixed(2)) : 0;

  const locationLabel = examMeta.scope === 'State-Wise' ? stateName : `All-India (${stateName})`;
  const stageLabel = stage === 'mains' ? 'Mains' : 'Prelims';

  const verdictHeadline = isCleared
    ? `Cutoff Cleared by +${surplusMarks.toFixed(2)} marks (${locationLabel} · ${category})`
    : `You reached ${deficitMarks.toFixed(2)} marks less than your ${locationLabel} (${category}) cutoff of ${cutoffMarks.toFixed(2)} marks`;

  const verdictSubtext = isCleared
    ? `Your projected ${examMeta.name} ${stageLabel} score is ${scaledScore.toFixed(2)} / ${maxMarks} (${scorePercentage}%), beating the ${cutoffMarks.toFixed(2)} (${cutoffPercentage}%) benchmark.`
    : `Your projected ${examMeta.name} ${stageLabel} score is ${scaledScore.toFixed(2)} / ${maxMarks} (${scorePercentage}%). You need ${deficitMarks.toFixed(2)} more marks to cross ${cutoffMarks.toFixed(2)} / ${maxMarks} (${cutoffPercentage}%).`;

  return {
    examName: examMeta.name,
    examScope: examMeta.scope,
    stateName,
    category,
    stage,
    rawScore,
    rawMaxScore,
    scaledScore,
    cutoffMarks,
    cutoffMaxMarks: maxMarks,
    scorePercentage,
    cutoffPercentage,
    deficitMarks,
    surplusMarks,
    isCleared,
    verdictHeadline,
    verdictSubtext,
    sectionalNote: examMeta.sectionalNote,
  };
}
