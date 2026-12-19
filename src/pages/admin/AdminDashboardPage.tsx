/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';
import {
  AdminQuestion,
  AdminOverviewStats,
  AdminReviewItem,
  AdminExamConfig,
  AdminUserRecord,
  AdminAuditLog,
  ImportValidationSummary,
  QuestionSubject,
  QuestionDifficulty,
  QuestionType,
} from '../../types/admin.ts';
import { validateAdminQuestion } from '../../utils/adminQuestionValidation.ts';
import { Logo } from '../../components/Logo.tsx';
import {
  LayoutDashboard,
  Database,
  PlusCircle,
  AlertTriangle,
  GraduationCap,
  Newspaper,
  Upload,
  Download,
  Users,
  ScrollText,
  Settings,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Edit3,
  Trash2,
  RefreshCw,
  LogOut,
  ArrowLeft,
  ChevronRight,
  Shield,
  Layers,
  Sparkles,
  HelpCircle,
  Check,
  X,
  FileSpreadsheet,
  FileCode,
  AlertCircle,
  Clock,
  ArrowUpDown,
  BookOpen,
  MessageSquare,
  Star,
} from 'lucide-react';

interface AdminFeedbackEntry {
  id: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  category: string;
  targetExam?: string;
  rating: number;
  comment: string;
  language: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
  updatedAt?: string;
}

type AdminTab =
  | 'overview'
  | 'questions'
  | 'add-question'
  | 'reviews'
  | 'feedback'
  | 'exams'
  | 'current-affairs'
  | 'import-export'
  | 'users'
  | 'audit-logs'
  | 'settings';

const SUBJECT_OPTIONS: QuestionSubject[] = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'General Awareness',
  'Banking Awareness',
  'Computer Knowledge',
];

const DIFFICULTY_OPTIONS: QuestionDifficulty[] = ['Easy', 'Moderate', 'Difficult'];

const QUESTION_TYPE_OPTIONS: QuestionType[] = [
  'Multiple Choice Single Answer',
  'Multiple Choice Multiple',
  'Data Interpretation',
  'Reading Comprehension',
  'Puzzle',
  'Fill in the Blanks',
];

const EXAM_OPTIONS = [
  'All Banking Exams',
  'IBPS PO',
  'SBI PO',
  'IBPS Clerk',
  'SBI Clerk',
  'IBPS RRB PO',
  'IBPS RRB Clerk',
  'RBI Grade B',
  'RBI Grade A',
  'RBI Assistant',
  'NABARD Grade A',
  'SEBI Grade A',
  'SIDBI Grade A',
  'IBPS SO',
  'SBI CBO',
  'NICL AO',
  'NICL Assistant',
  'NIACL AO',
  'NIACL Assistant',
  'LIC AAO',
  'LIC ADO',
  'OICL AO',
  'UIIC AO',
  'GIC Scale I',
];

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { navigate } = useNavigation();

  // Active view tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Data States
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [exams, setExams] = useState<AdminExamConfig[]>([]);
  const [currentAffairs, setCurrentAffairs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [feedbackList, setFeedbackList] = useState<AdminFeedbackEntry[]>([]);

  // Loading & Feedback
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Question Filters
  const [qSearch, setQSearch] = useState('');
  const [qSubjectFilter, setQSubjectFilter] = useState<string>('All');
  const [qDifficultyFilter, setQDifficultyFilter] = useState<string>('All');
  const [qExamFilter, setQExamFilter] = useState<string>('All');
  const [qStatusFilter, setQStatusFilter] = useState<string>('All');

  // Preview & Edit Modals
  const [previewQuestion, setPreviewQuestion] = useState<AdminQuestion | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Question Form State (for Add / Edit)
  const [formData, setFormData] = useState<Partial<AdminQuestion>>({
    questionText: '',
    passageContext: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    explanation: '',
    subject: 'Quantitative Aptitude',
    topic: 'Simplification & Approximation',
    subtopic: '',
    difficulty: 'Moderate',
    questionType: 'Multiple Choice Single Answer',
    examCategory: 'All Banking Exams',
    sourceReference: 'Bankora Faculty Standard',
    isActive: true,
    isVerified: true,
  });

  // Import / Export State
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('json');
  const [validationSummary, setValidationSummary] = useState<ImportValidationSummary | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Current Affairs Form Modal
  const [caModalOpen, setCaModalOpen] = useState(false);
  const [caFormData, setCaFormData] = useState<any>({
    headline: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Banking & Economy',
    summary: '',
    keyTakeaways: [''],
    source: 'RBI / PIB Official',
    status: 'Published',
  });

  // Auth Header for all admin requests
  const adminHeaders = useMemo(() => {
    return {
      'Content-Type': 'application/json',
      'x-admin-email': user?.email || '',
    };
  }, [user?.email]);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ type, text });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 4500);
  };

  // Fetch all core admin datasets
  const fetchAdminData = async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      // 1. Overview stats
      const statsRes = await fetch('/api/admin/overview', { headers: adminHeaders });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data.stats);
      }

      // 2. Questions list
      const qRes = await fetch('/api/admin/questions?limit=500', { headers: adminHeaders });
      if (qRes.ok) {
        const data = await qRes.json();
        setQuestions(data.questions || []);
      }

      // 3. Reviews list
      const revRes = await fetch('/api/admin/reviews', { headers: adminHeaders });
      if (revRes.ok) {
        const data = await revRes.json();
        setReviews(data.reviews || []);
      }

      // 4. Exams list
      const exRes = await fetch('/api/admin/exams', { headers: adminHeaders });
      if (exRes.ok) {
        const data = await exRes.json();
        setExams(data.exams || []);
      }

      // 5. Current affairs
      const caRes = await fetch('/api/admin/current-affairs', { headers: adminHeaders });
      if (caRes.ok) {
        const data = await caRes.json();
        setCurrentAffairs(data.items || []);
      }

      // 6. Users list
      const usrRes = await fetch('/api/admin/users', { headers: adminHeaders });
      if (usrRes.ok) {
        const data = await usrRes.json();
        setUsersList(data.users || []);
      }

      // 7. Audit logs
      const logRes = await fetch('/api/admin/audit-logs', { headers: adminHeaders });
      if (logRes.ok) {
        const data = await logRes.json();
        setAuditLogs(data.logs || []);
      }

      // 8. Student Feedback Inbox
      const fbRes = await fetch('/api/admin/feedback', { headers: adminHeaders });
      if (fbRes.ok) {
        const data = await fbRes.json();
        setFeedbackList(data.feedback || []);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
      showFeedback('Could not synchronize all administrative records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [user?.email]);

  // Handle Question Form Change
  const handleOptionChange = (index: number, val: string) => {
    const newOptions = [...(formData.options || [])];
    newOptions[index] = val;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    if ((formData.options || []).length < 5) {
      setFormData({
        ...formData,
        options: [...(formData.options || []), ''],
      });
    }
  };

  const removeOption = (idx: number) => {
    if ((formData.options || []).length > 4) {
      const newOptions = (formData.options || []).filter((_, i) => i !== idx);
      let newCorrect = formData.correctOptionIndex || 0;
      if (newCorrect >= newOptions.length) {
        newCorrect = newOptions.length - 1;
      }
      setFormData({
        ...formData,
        options: newOptions,
        correctOptionIndex: newCorrect,
      });
    }
  };

  // Save or Update Question
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAdminQuestion(formData);
    if (!validation.isValid) {
      showFeedback(`Validation Error: ${validation.errors[0]}`, 'error');
      return;
    }

    setActionLoading(true);
    try {
      if (editingQuestionId) {
        // Update
        const res = await fetch(`/api/admin/questions/${editingQuestionId}`, {
          method: 'PUT',
          headers: adminHeaders,
          body: JSON.stringify(formData),
        });
        const resData = await res.json();
        if (res.ok) {
          showFeedback('Question successfully updated and synchronized.');
          setEditingQuestionId(null);
          resetQuestionForm();
          setActiveTab('questions');
          fetchAdminData();
        } else {
          showFeedback(resData.error || 'Failed to update question.', 'error');
        }
      } else {
        // Create
        const res = await fetch('/api/admin/questions', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify(formData),
        });
        const resData = await res.json();
        if (res.ok) {
          showFeedback('New question successfully added to question bank.');
          resetQuestionForm();
          setActiveTab('questions');
          fetchAdminData();
        } else {
          showFeedback(resData.error || 'Failed to create question.', 'error');
        }
      }
    } catch {
      showFeedback('Network error while saving question.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const resetQuestionForm = () => {
    setFormData({
      questionText: '',
      passageContext: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      explanation: '',
      subject: 'Quantitative Aptitude',
      topic: 'Simplification & Approximation',
      subtopic: '',
      difficulty: 'Moderate',
      questionType: 'Multiple Choice Single Answer',
      examCategory: 'All Banking Exams',
      sourceReference: 'Bankora Faculty Standard',
      isActive: true,
      isVerified: true,
    });
    setEditingQuestionId(null);
  };

  const handleEditClick = (q: AdminQuestion) => {
    setEditingQuestionId(q.id);
    setFormData({
      questionText: q.questionText,
      passageContext: q.passageContext || '',
      options: [...q.options],
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
      subject: q.subject,
      topic: q.topic,
      subtopic: q.subtopic || '',
      difficulty: q.difficulty,
      questionType: q.questionType,
      examCategory: q.examCategory,
      sourceReference: q.sourceReference || '',
      isActive: q.isActive,
      isVerified: q.isVerified,
    });
    setActiveTab('add-question');
  };

  const handleDeleteQuestion = async (id: string, text: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete question "${id}"? (${text.substring(0, 40)}...)`)) {
      return;
    }
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: 'DELETE',
        headers: adminHeaders,
      });
      if (res.ok) {
        showFeedback(`Question ${id} has been deleted.`);
        fetchAdminData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to delete question.', 'error');
      }
    } catch {
      showFeedback('Network error while deleting question.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Review Queue Actions
  const handleReviewAction = async (
    reviewId: string,
    action: 'Approve' | 'Reject' | 'Archive',
    notes?: string
  ) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}/action`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ action, notes }),
      });
      if (res.ok) {
        showFeedback(`Review item marked as ${action}.`);
        fetchAdminData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to update review item.', 'error');
      }
    } catch {
      showFeedback('Network error during review action.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // User Role Management
  const handleRoleToggle = async (userId: string, currentRole: string, userEmail: string) => {
    const newRole = currentRole === 'admin' ? 'student' : 'admin';
    const confirmMsg =
      newRole === 'admin'
        ? `Promote ${userEmail} to Administrator? They will receive full access to questions and database.`
        : `Demote ${userEmail} to Student role? They will lose access to admin controls.`;

    if (!window.confirm(confirmMsg)) return;

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        showFeedback(`User ${userEmail} is now ${newRole}.`);
        fetchAdminData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to modify role.', 'error');
      }
    } catch {
      showFeedback('Network error modifying role.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Import Validation & Execution
  const handleValidateImport = async () => {
    if (!importText.trim()) {
      showFeedback('Please paste CSV or JSON content or upload a file first.', 'error');
      return;
    }
    setImporting(true);
    try {
      const res = await fetch('/api/admin/import/validate', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ rawData: importText, format: importFormat }),
      });
      const data = await res.json();
      if (res.ok) {
        setValidationSummary(data.summary);
        showFeedback(
          `Parsed ${data.summary.totalProcessed} records: ${data.summary.validCount} valid, ${data.summary.duplicateCount} duplicates, ${data.summary.errorCount} errors.`
        );
      } else {
        showFeedback(data.error || 'Import parse validation failed.', 'error');
      }
    } catch {
      showFeedback('Network error while validating import data.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!validationSummary || validationSummary.validCount === 0) {
      showFeedback('No valid records to commit.', 'error');
      return;
    }
    if (!window.confirm(`Commit ${validationSummary.validCount} valid questions into the database?`)) {
      return;
    }

    setImporting(true);
    try {
      const res = await fetch('/api/admin/import/execute', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ summary: validationSummary }),
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(`Successfully imported ${data.importedCount} questions.`);
        setValidationSummary(null);
        setImportText('');
        fetchAdminData();
      } else {
        showFeedback(data.error || 'Failed to execute import.', 'error');
      }
    } catch {
      showFeedback('Network error while importing.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isJson = file.name.endsWith('.json');
    setImportFormat(isJson ? 'json' : 'csv');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content);
      showFeedback(`File "${file.name}" loaded (${(file.size / 1024).toFixed(1)} KB). Click Validate Data to check.`);
    };
    reader.readAsText(file);
  };

  // Export Data Download
  const handleExport = (format: 'json' | 'csv') => {
    const url = `/api/admin/export?format=${format}&adminEmail=${encodeURIComponent(user?.email || '')}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = `bankora_questions_export_${new Date().toISOString().split('T')[0]}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFeedback(`Exported question bank as ${format.toUpperCase()}.`);
  };

  // Filtered Questions Memo
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      // Search
      if (qSearch.trim()) {
        const s = qSearch.toLowerCase();
        const matchesText = q.questionText.toLowerCase().includes(s);
        const matchesId = q.id.toLowerCase().includes(s);
        const matchesTopic = q.topic.toLowerCase().includes(s);
        if (!matchesText && !matchesId && !matchesTopic) return false;
      }
      // Subject
      if (qSubjectFilter !== 'All' && q.subject !== qSubjectFilter) return false;
      // Difficulty
      if (qDifficultyFilter !== 'All' && q.difficulty !== qDifficultyFilter) return false;
      // Exam
      if (qExamFilter !== 'All' && q.examCategory !== qExamFilter && q.examCategory !== 'All Banking Exams') {
        return false;
      }
      // Status
      if (qStatusFilter === 'Active' && !q.isActive) return false;
      if (qStatusFilter === 'Inactive' && q.isActive) return false;
      if (qStatusFilter === 'Unverified' && q.isVerified) return false;
      if (qStatusFilter === 'AI-Draft' && !q.isAiGeneratedDraft) return false;

      return true;
    });
  }, [questions, qSearch, qSubjectFilter, qDifficultyFilter, qExamFilter, qStatusFilter]);

  // Current Validation preview for Question Form
  const formValidation = useMemo(() => {
    return validateAdminQuestion(formData);
  }, [formData]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col antialiased">
      {/* Top Admin Bar with Dark Navy Identity */}
      <header className="bg-[#0c1a30] text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div onClick={() => navigate('/dashboard')} className="cursor-pointer">
              <Logo showTagline={false} />
            </div>
            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-slate-700">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-300 text-[11px] font-bold tracking-wider uppercase flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-blue-400" />
                Admin Console
              </span>
              <span className="text-xs text-slate-400">Bankora Question Engine</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer border border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Student View</span>
            </button>

            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-slate-300 text-[11px] truncate max-w-[160px]">
                {user?.email}
              </span>
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              type="button"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto scrollbar-none flex gap-1 border-t border-slate-800/80 pt-1 pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'questions', label: `Question Bank (${questions.length})`, icon: Database },
            { id: 'add-question', label: editingQuestionId ? 'Edit Question' : 'Add Question', icon: PlusCircle },
            { id: 'reviews', label: `Review Queue (${reviews.filter((r) => r.status === 'Pending').length})`, icon: AlertTriangle },
            { id: 'feedback', label: `Feedback (${feedbackList.filter((f) => f.status === 'new').length})`, icon: MessageSquare },
            { id: 'exams', label: 'Exam Config', icon: GraduationCap },
            { id: 'current-affairs', label: 'Current Affairs', icon: Newspaper },
            { id: 'import-export', label: 'Bulk Import / Export', icon: Upload },
            { id: 'users', label: `User Roles (${usersList.length})`, icon: Users },
            { id: 'audit-logs', label: 'Audit Logs', icon: ScrollText },
            { id: 'settings', label: 'Integrity', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                type="button"
                className={`flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Real-time Feedback Banner */}
      {feedbackMsg && (
        <div
          className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-xs transition-all ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-rose-600 text-white'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2 w-full">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="flex-1">{feedbackMsg.text}</span>
            <button
              onClick={() => setFeedbackMsg(null)}
              type="button"
              className="p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center hover:bg-white/20 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex-1">
        {loading && !stats ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-10 h-10 border-3 border-blue-200 dark:border-blue-900 border-t-[#1D4ED8] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Synchronizing live database records...</p>
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Admin Dashboard & Database Pulse
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Actual figures originating from verified JSON database stores in <code className="font-mono text-slate-700 dark:text-slate-200 font-bold">data/admin_store/</code>.
                    </p>
                  </div>
                  <button
                    onClick={fetchAdminData}
                    type="button"
                    className="self-start sm:self-auto px-3.5 py-2 min-h-[38px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>Refresh Stats</span>
                  </button>
                </div>

                {/* Metric Cards Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between gap-1">
                      <span>Total Questions</span>
                      <Database className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white">
                      {stats.totalQuestions}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>100% Verified Answer Keys</span>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between gap-1">
                      <span>Registered Aspirants</span>
                      <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white">
                      {stats.totalRegisteredUsers}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {stats.totalAdmins} authorized administrator accounts
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between gap-1">
                      <span>Review Queue</span>
                      <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white">
                      {stats.questionsAwaitingReview}
                    </div>
                    <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                      Student reports & pending flags
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between gap-1">
                      <span>Current Affairs</span>
                      <Newspaper className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white">
                      {stats.currentAffairsEntries}
                    </div>
                    <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                      Verified banking updates
                    </div>
                  </div>
                </div>

                {/* Breakdown by Subject & Difficulty */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Subject Breakdown */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Questions by Subject</span>
                    </h3>
                    <div className="space-y-3">
                      {Object.entries(stats.questionsBySubject).map(([sub, count]) => {
                        const pct = stats.totalQuestions > 0 ? (count / stats.totalQuestions) * 100 : 0;
                        return (
                          <div key={sub} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                              <span>{sub}</span>
                              <span className="font-mono text-slate-500 dark:text-slate-400">
                                {count} ({pct.toFixed(0)}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-[#1D4ED8] h-full rounded-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Breakdown */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <span>Questions by Difficulty Tier</span>
                    </h3>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2">
                      <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 text-center">
                        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Easy</div>
                        <div className="text-2xl font-black text-emerald-900 dark:text-emerald-200 mt-1">
                          {stats.questionsByDifficulty['Easy'] || 0}
                        </div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">Prelims Baseline</div>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl p-3 text-center">
                        <div className="text-xs font-bold text-blue-800 dark:text-blue-300">Moderate</div>
                        <div className="text-2xl font-black text-blue-900 dark:text-blue-200 mt-1">
                          {stats.questionsByDifficulty['Moderate'] || 0}
                        </div>
                        <div className="text-[10px] text-blue-600 dark:text-blue-400 mt-0.5">PO / Clerk Standard</div>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 rounded-xl p-3 text-center">
                        <div className="text-xs font-bold text-purple-800 dark:text-purple-300">Difficult</div>
                        <div className="text-2xl font-black text-purple-900 dark:text-purple-200 mt-1">
                          {stats.questionsByDifficulty['Difficult'] || 0}
                        </div>
                        <div className="text-[10px] text-purple-600 dark:text-purple-400 mt-0.5">PO Mains / Caselets</div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                        Supported Exam Profiles ({exams.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {exams.map((ex) => (
                          <span
                            key={ex.id}
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold"
                          >
                            {ex.code}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recently Added or Updated Table */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Recently Added or Modified Questions</span>
                    </h3>
                    <button
                      onClick={() => setActiveTab('questions')}
                      className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer shrink-0"
                    >
                      View All Questions →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">ID</th>
                          <th className="py-3 px-4">Subject</th>
                          <th className="py-3 px-4">Topic</th>
                          <th className="py-3 px-4">Question Preview</th>
                          <th className="py-3 px-4">Difficulty</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {stats.recentlyAddedOrUpdated.slice(0, 6).map((q) => (
                          <tr key={q.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                              {q.id}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#0c1a30] dark:text-white">
                              {q.subject}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{q.topic}</td>
                            <td className="py-3 px-4 max-w-xs truncate text-slate-700 dark:text-slate-200">
                              {q.questionText}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  q.difficulty === 'Easy'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                    : q.difficulty === 'Difficult'
                                    ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                                    : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  q.isActive
                                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {q.isActive ? 'Active' : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setPreviewQuestion(q)}
                                  className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Preview Question"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleEditClick(q)}
                                  className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Edit Question"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. QUESTION BANK LIST TAB */}
            {activeTab === 'questions' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Question Bank Repository
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Showing {filteredQuestions.length} of {questions.length} total questions
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => {
                        resetQuestionForm();
                        setActiveTab('add-question');
                      }}
                      type="button"
                      className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Add New Question</span>
                    </button>
                    <button
                      onClick={() => handleExport('json')}
                      type="button"
                      className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {/* Search input */}
                  <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search question statement, ID, or topic..."
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800"
                    />
                  </div>

                  {/* Subject filter */}
                  <div>
                    <select
                      value={qSubjectFilter}
                      onChange={(e) => setQSubjectFilter(e.target.value)}
                      aria-label="Filter questions by subject"
                      className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="All">All Subjects</option>
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Difficulty filter */}
                  <div>
                    <select
                      value={qDifficultyFilter}
                      onChange={(e) => setQDifficultyFilter(e.target.value)}
                      aria-label="Filter questions by difficulty"
                      className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="All">All Difficulties</option>
                      {DIFFICULTY_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status filter */}
                  <div>
                    <select
                      value={qStatusFilter}
                      onChange={(e) => setQStatusFilter(e.target.value)}
                      aria-label="Filter questions by status"
                      className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active Only</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Unverified">Unverified Only</option>
                      <option value="AI-Draft">AI Drafts Only</option>
                    </select>
                  </div>
                </div>

                {/* Questions Table */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">ID</th>
                          <th className="py-3 px-4">Subject & Topic</th>
                          <th className="py-3 px-4">Question Statement</th>
                          <th className="py-3 px-4">Correct Option</th>
                          <th className="py-3 px-4">Difficulty</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredQuestions.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-500">
                              No questions matching selected filters.
                            </td>
                          </tr>
                        ) : (
                          filteredQuestions.map((q) => (
                            <tr key={q.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                                {q.id}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-[#0c1a30] dark:text-white">{q.subject}</div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">{q.topic}</div>
                              </td>
                              <td className="py-3 px-4 max-w-sm">
                                <p className="line-clamp-2 text-slate-700 dark:text-slate-200">{q.questionText}</p>
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 whitespace-nowrap">
                                  Option {String.fromCharCode(65 + q.correctOptionIndex)}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    q.difficulty === 'Easy'
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                      : q.difficulty === 'Difficult'
                                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                                      : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                  }`}
                                >
                                  {q.difficulty}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex flex-col gap-1 items-start">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      q.isActive
                                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    {q.isActive ? 'Active' : 'Inactive'}
                                  </span>
                                  {q.isAiGeneratedDraft && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 font-semibold">
                                      AI Draft
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => setPreviewQuestion(q)}
                                    className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                    title="Student Preview"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleEditClick(q)}
                                    className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                    title="Edit Question"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteQuestion(q.id, q.questionText)}
                                    className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer"
                                    title="Delete Question"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ADD / EDIT QUESTION FORM TAB */}
            {activeTab === 'add-question' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      {editingQuestionId ? `Edit Question (${editingQuestionId})` : 'Add New Question to Question Bank'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Strict validation ensures options are non-empty, distinct, and accompanied by a detailed solution explanation.
                    </p>
                  </div>
                  {editingQuestionId && (
                    <button
                      onClick={() => {
                        resetQuestionForm();
                        setActiveTab('questions');
                      }}
                      type="button"
                      className="self-start sm:self-auto px-3.5 py-2 min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Form: Inputs */}
                  <form
                    onSubmit={handleSaveQuestion}
                    className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4"
                  >
                    {/* Validation Errors Callout */}
                    {!formValidation.isValid && (
                      <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl space-y-1">
                        <div className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>Validation requirements pending before save:</span>
                        </div>
                        <ul className="list-disc list-inside text-[11px] text-rose-700 dark:text-rose-300 space-y-0.5">
                          {formValidation.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Subject, Topic, Difficulty row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Subject <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={formData.subject}
                          onChange={(e) =>
                            setFormData({ ...formData, subject: e.target.value as QuestionSubject })
                          }
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        >
                          {SUBJECT_OPTIONS.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Topic Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.topic || ''}
                          onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                          placeholder="e.g. Syllogism, Profit & Loss"
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Difficulty Tier <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={formData.difficulty}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              difficulty: e.target.value as QuestionDifficulty,
                            })
                          }
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        >
                          {DIFFICULTY_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Exam Category & Question Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Exam Scope
                        </label>
                        <select
                          value={formData.examCategory}
                          onChange={(e) => setFormData({ ...formData, examCategory: e.target.value })}
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        >
                          {EXAM_OPTIONS.map((ex) => (
                            <option key={ex} value={ex}>
                              {ex}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Question Type
                        </label>
                        <select
                          value={formData.questionType}
                          onChange={(e) =>
                            setFormData({ ...formData, questionType: e.target.value as QuestionType })
                          }
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        >
                          {QUESTION_TYPE_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Passage Context (Optional for RC/DI/Puzzles) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Passage / Table / Direction Context (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.passageContext || ''}
                        onChange={(e) => setFormData({ ...formData, passageContext: e.target.value })}
                        placeholder="Context text, puzzle conditions, or reading comprehension passage..."
                        className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Question Statement */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Question Statement <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={formData.questionText || ''}
                        onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                        placeholder="Write or paste the exact question text here..."
                        className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Options list with designated radio */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Options & Correct Answer Key <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Click radio button to mark correct answer
                        </span>
                      </div>

                      {(formData.options || []).map((opt, i) => {
                        const isCorrect = formData.correctOptionIndex === i;
                        const charLabel = String.fromCharCode(65 + i);
                        return (
                          <div
                            key={i}
                            className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${
                              isCorrect
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-400 dark:ring-emerald-600'
                                : 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <label className="flex items-center cursor-pointer pl-1">
                              <input
                                type="radio"
                                name="correctOption"
                                checked={isCorrect}
                                onChange={() => setFormData({ ...formData, correctOptionIndex: i })}
                                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                              />
                            </label>
                            <span
                              className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                                isCorrect
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {charLabel}
                            </span>
                            <input
                              type="text"
                              required
                              value={opt}
                              onChange={(e) => handleOptionChange(i, e.target.value)}
                              placeholder={`Option ${charLabel} text`}
                              className="flex-1 min-h-[36px] py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {(formData.options || []).length > 4 && (
                              <button
                                type="button"
                                onClick={() => removeOption(i)}
                                className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                                title="Remove Option"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}

                      {(formData.options || []).length < 5 && (
                        <button
                          type="button"
                          onClick={addOption}
                          className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1 pt-1 min-h-[36px]"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Add Option E (Standard 5-Option Format for Banking)</span>
                        </button>
                      )}
                    </div>

                    {/* Detailed Explanation */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Detailed Solution Explanation & Formula Steps <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.explanation || ''}
                        onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                        placeholder="Provide clear step-by-step mathematical derivation, syllogism Venn diagram explanation, or grammatical reasoning..."
                        className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Source reference & toggles */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                          Source Reference
                        </label>
                        <input
                          type="text"
                          value={formData.sourceReference || ''}
                          onChange={(e) => setFormData({ ...formData, sourceReference: e.target.value })}
                          placeholder="e.g. IBPS PO 2024 Memory Based"
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-2 sm:pt-5">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                          <input
                            type="checkbox"
                            checked={formData.isActive}
                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                            className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                          />
                          <span>Active (Live in student drills)</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                          <input
                            type="checkbox"
                            checked={formData.isVerified}
                            onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                            className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                          />
                          <span>Verified Answer Key</span>
                        </label>
                      </div>
                    </div>

                    {/* Form Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={resetQuestionForm}
                        className="px-4 py-2.5 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Reset Form
                      </button>
                      <button
                        type="submit"
                        disabled={actionLoading || !formValidation.isValid}
                        className={`px-5 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer transition-colors ${
                          !formValidation.isValid
                            ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                            : 'bg-[#1D4ED8] hover:bg-blue-800 text-white'
                        }`}
                      >
                        {actionLoading ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        <span>{editingQuestionId ? 'Update & Save Changes' : 'Save Question to Bank'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Right: Live Student Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <span className="text-xs font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span>Student Practice Live Preview</span>
                        </span>
                        <span className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-bold shrink-0">
                          {formData.subject}
                        </span>
                      </div>

                      {formData.passageContext && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-200 leading-relaxed font-serif">
                          {formData.passageContext}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500">QUESTION:</div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                          {formData.questionText || '(Question text will appear here)'}
                        </p>
                      </div>

                      {/* Options Preview */}
                      <div className="space-y-2 pt-1">
                        {(formData.options || []).map((opt, i) => {
                          const isCorrect = formData.correctOptionIndex === i;
                          const charLabel = String.fromCharCode(65 + i);
                          return (
                            <div
                              key={i}
                              className={`p-2.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                                isCorrect
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 font-semibold text-emerald-900 dark:text-emerald-200'
                                  : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                  isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {charLabel}
                              </span>
                              <span>{opt || `[Option ${charLabel} blank]`}</span>
                              {isCorrect && (
                                <span className="ml-auto text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase shrink-0">
                                  ✓ Correct Key
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation Preview */}
                      {formData.explanation && (
                        <div className="mt-4 p-3 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl space-y-1">
                          <div className="text-[10px] font-bold text-blue-900 dark:text-blue-200 uppercase">
                            Solution & Formula Explanation:
                          </div>
                          <div className="text-xs text-blue-950 dark:text-blue-100 whitespace-pre-wrap leading-relaxed">
                            {formData.explanation}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. REVIEW QUEUE TAB */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Question Review Queue & Dispute Resolution
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Review student error reports, unverified AI drafts, and ambiguous question keys.
                    </p>
                  </div>
                  <span className="self-start sm:self-auto text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
                    {reviews.filter((r) => r.status === 'Pending').length} Pending Audits
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Review ID</th>
                          <th className="py-3 px-4">Question</th>
                          <th className="py-3 px-4">Report Reason</th>
                          <th className="py-3 px-4">Reported By</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {reviews.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500">
                              Review queue is clean! No outstanding student reports.
                            </td>
                          </tr>
                        ) : (
                          reviews.map((rev) => (
                            <tr key={rev.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                                {rev.id}
                              </td>
                              <td className="py-3 px-4 max-w-xs">
                                <div className="font-bold text-[#0c1a30] dark:text-white font-mono text-[11px]">
                                  {rev.questionId}
                                </div>
                                <div className="text-slate-600 dark:text-slate-300 truncate">{rev.questionText}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded text-[11px] border border-rose-200 dark:border-rose-800">
                                  {rev.reason}
                                </span>
                                {rev.studentComment && (
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">
                                    "{rev.studentComment}"
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                                {rev.reportedBy}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    rev.status === 'Pending'
                                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                      : rev.status === 'Approved'
                                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {rev.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                {rev.status === 'Pending' ? (
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => handleReviewAction(rev.id, 'Approve', 'Verified correct by admin')}
                                      className="px-2.5 py-1.5 min-h-[32px] bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold cursor-pointer"
                                      title="Confirm Verified"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => {
                                        const qMatch = questions.find((q) => q.id === rev.questionId);
                                        if (qMatch) {
                                          handleEditClick(qMatch);
                                        } else {
                                          showFeedback('Question record not found in loaded memory.', 'error');
                                        }
                                      }}
                                      className="px-2.5 py-1.5 min-h-[32px] bg-[#1D4ED8] hover:bg-blue-800 text-white rounded text-[10px] font-bold cursor-pointer"
                                      title="Edit Question"
                                    >
                                      Correct
                                    </button>
                                    <button
                                      onClick={() => handleReviewAction(rev.id, 'Reject', 'Dismissed after review')}
                                      className="px-2.5 py-1.5 min-h-[32px] bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded text-[10px] font-bold cursor-pointer"
                                      title="Dismiss"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400 dark:text-slate-500">Resolved</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 5. EXAM & TOPIC CONFIG TAB */}
            {activeTab === 'exams' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Banking Exam Tracks & Syllabus Configuration
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Configure exam stages, active status, and syllabus topic taxonomies without disrupting student test sessions.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {exams.map((ex) => (
                    <div
                      key={ex.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-black text-[#0c1a30] dark:text-white">{ex.name}</span>
                          <div className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-400">{ex.code}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            ex.isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {ex.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">Active Stages:</div>
                        <div className="flex flex-wrap gap-1">
                          {ex.stages.map((stg) => (
                            <span key={stg} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px]">
                              {stg}
                            </span>
                          ))}
                        </div>

                        <div className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold pt-2">Subjects Covered:</div>
                        <div className="flex flex-wrap gap-1">
                          {ex.subjects.map((sub) => (
                            <span key={sub} className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-semibold">
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. CURRENT AFFAIRS TAB */}
            {activeTab === 'current-affairs' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Current Affairs & Banking Awareness Hub
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Manage verified current affairs entries with source citations for GA/GK tests and flashcards.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCaFormData({
                        headline: '',
                        date: new Date().toISOString().split('T')[0],
                        category: 'Banking & Economy',
                        summary: '',
                        keyTakeaways: [''],
                        source: 'RBI / PIB Official',
                        status: 'Published',
                      });
                      setCaModalOpen(true);
                    }}
                    type="button"
                    className="self-start sm:self-auto px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add News Entry</span>
                  </button>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Headline</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Source Citation</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {currentAffairs.map((ca) => (
                          <tr key={ca.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">{ca.date}</td>
                            <td className="py-3 px-4 font-bold text-[#0c1a30] dark:text-white max-w-sm truncate">
                              {ca.headline}
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 whitespace-nowrap">
                                {ca.category}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                              {ca.source || 'Official'}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  ca.status === 'Published'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {ca.status || 'Published'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={async () => {
                                  if (!window.confirm(`Delete entry "${ca.headline}"?`)) return;
                                  await fetch(`/api/admin/current-affairs/${ca.id}`, {
                                    method: 'DELETE',
                                    headers: adminHeaders,
                                  });
                                  fetchAdminData();
                                }}
                                className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer"
                                title="Delete News"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 7. IMPORT & EXPORT TAB */}
            {activeTab === 'import-export' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                    Batch Question Import & Export Suite
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Pre-import validation engine checks every row for required fields, minimum length, duplicate options, and out-of-bounds answer keys before committing.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Upload & Input */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Upload or Paste Question Batch</span>
                      </span>

                      <div className="flex items-center gap-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setImportFormat('json')}
                          className={`px-3 py-1.5 min-h-[34px] rounded font-semibold text-xs cursor-pointer ${
                            importFormat === 'json'
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportFormat('csv')}
                          className={`px-3 py-1.5 min-h-[34px] rounded font-semibold text-xs cursor-pointer ${
                            importFormat === 'csv'
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          CSV
                        </button>
                      </div>
                    </div>

                    {/* File upload dropzone */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50/20 dark:hover:bg-blue-950/30 rounded-xl p-5 text-center cursor-pointer transition-all"
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept=".json,.csv"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <FileSpreadsheet className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        Click to select CSV or JSON file from computer
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Accepts standardized Bankora question export format
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Or Paste Raw Content:
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setImportFormat('json');
                            setImportText(
                              JSON.stringify(
                                [
                                  {
                                    questionText:
                                      'A sum of money doubles itself in 5 years at simple interest. In how many years will it become 4 times itself?',
                                    options: ['10 years', '15 years', '20 years', '25 years'],
                                    correctOptionIndex: 1,
                                    explanation:
                                      'If sum doubles in 5 years, interest = P in 5 years. For 4 times, interest needed = 3P. Time required = 3 * 5 = 15 years.',
                                    subject: 'Quantitative Aptitude',
                                    topic: 'Simple Interest',
                                    difficulty: 'Easy',
                                    examCategory: 'All Banking Exams',
                                  },
                                ],
                                null,
                                2
                              )
                            );
                          }}
                          className="text-[11px] text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Load Sample JSON Template
                        </button>
                      </div>
                      <textarea
                        rows={7}
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder={`Paste ${importFormat.toUpperCase()} data here...`}
                        className="w-full p-3 font-mono text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleValidateImport}
                        disabled={importing || !importText.trim()}
                        className="px-4 py-2.5 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400"
                      >
                        {importing ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Validate Data Batch</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Export Options */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-5">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Download Clean Question Bank Exports</span>
                    </span>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Generate snapshot exports for backups, offline printing, or sharing with external curriculum reviewers.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => handleExport('json')}
                        type="button"
                        className="p-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100/60 dark:hover:bg-blue-950/70 text-left transition-all cursor-pointer space-y-1"
                      >
                        <FileCode className="w-6 h-6 text-blue-700 dark:text-blue-400" />
                        <div className="font-bold text-xs text-[#0c1a30] dark:text-white">Complete JSON Export</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Includes all solution keys & tags</div>
                      </button>

                      <button
                        onClick={() => handleExport('csv')}
                        type="button"
                        className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/40 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/70 text-left transition-all cursor-pointer space-y-1"
                      >
                        <FileSpreadsheet className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                        <div className="font-bold text-xs text-[#0c1a30] dark:text-white">Excel / CSV Export</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Comma-delimited spreadsheet</div>
                      </button>
                    </div>

                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                      <div className="font-bold text-slate-800 dark:text-slate-100">Export Specifications:</div>
                      <div>• Output contains all {questions.length} active questions in database.</div>
                      <div>• Format matches import specification for zero-friction re-import.</div>
                    </div>
                  </div>
                </div>

                {/* Pre-Import Validation Summary Table */}
                {validationSummary && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white">
                          Pre-Import Integrity Inspection Report
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Inspect records before committing them to the live database.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                          <span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                            {validationSummary.validCount} Valid
                          </span>
                          <span className="text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                            {validationSummary.duplicateCount} Duplicates
                          </span>
                          <span className="text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                            {validationSummary.errorCount} Errors
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleExecuteImport}
                          disabled={importing || validationSummary.validCount === 0}
                          className="px-4 py-2 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Commit {validationSummary.validCount} Valid Records</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-80 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px] sticky top-0">
                            <th className="py-2.5 px-3">Row #</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3">Subject / Topic</th>
                            <th className="py-2.5 px-3">Question Statement Preview</th>
                            <th className="py-2.5 px-3">Errors / Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {validationSummary.records.map((rec, i) => (
                            <tr
                              key={i}
                              className={
                                rec.status === 'Error'
                                  ? 'bg-rose-50/40 dark:bg-rose-950/30'
                                  : rec.status === 'Duplicate'
                                  ? 'bg-amber-50/40 dark:bg-amber-950/30'
                                  : ''
                              }
                            >
                              <td className="py-2 px-3 font-mono font-bold text-slate-500 dark:text-slate-400">
                                {rec.rowNumber}
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    rec.status === 'Valid'
                                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                      : rec.status === 'Duplicate'
                                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                      : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                                  }`}
                                >
                                  {rec.status}
                                </span>
                              </td>
                              <td className="py-2 px-3 font-medium text-slate-700 dark:text-slate-200">
                                {rec.question?.subject || '—'} / {rec.question?.topic || '—'}
                              </td>
                              <td className="py-2 px-3 max-w-sm truncate text-slate-800 dark:text-slate-100">
                                {rec.question?.questionText || '—'}
                              </td>
                              <td className="py-2 px-3 text-rose-700 dark:text-rose-300 text-[11px]">
                                {rec.errors.length > 0 ? rec.errors.join('; ') : '✓ Ready for import'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 8. USER MANAGEMENT & RBAC TAB */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      User Management & Role-Based Access Control
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Server-enforced RBAC. Initial authorized root administrator accounts (<code className="font-mono text-slate-700 dark:text-slate-200 font-bold">jpranjali1904@gmail.com</code> and <code className="font-mono text-slate-700 dark:text-slate-200 font-bold">admin@bankora.ai</code>) are permanently protected.
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 rounded-lg self-start sm:self-auto shrink-0">
                    {usersList.length} Total Registered Users
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Name</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Joined Date</th>
                          <th className="py-3 px-4 text-right">Role Controls</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {usersList.map((usr) => {
                          const isAdmin = usr.role === 'admin';
                          const isProtected = usr.isProtected;
                          return (
                            <tr key={usr.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="py-3 px-4 font-bold text-[#0c1a30] dark:text-white whitespace-nowrap">
                                {usr.name || 'Bank Aspirant'}
                              </td>
                              <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                                {usr.email}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                    isAdmin
                                      ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700'
                                  }`}
                                >
                                  {isAdmin ? 'Administrator' : 'Student'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {new Date(usr.createdAt).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4 text-right">
                                {isProtected ? (
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500 italic whitespace-nowrap">
                                    Protected Root Admin
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleRoleToggle(usr.id, usr.role, usr.email)}
                                    type="button"
                                    className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                                      isAdmin
                                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800'
                                        : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800'
                                    }`}
                                  >
                                    {isAdmin ? 'Demote to Student' : 'Promote to Admin'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 9. AUDIT LOGS TAB */}
            {activeTab === 'audit-logs' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Administrative Audit Trail & Activity Logs
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Immutable record of every question addition, edit, deletion, review action, and role assignment.
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 rounded-lg self-start sm:self-auto shrink-0">
                    {auditLogs.length} Logged Entries
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px] sticky top-0 z-10">
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4">Admin</th>
                          <th className="py-3 px-4">Entity</th>
                          <th className="py-3 px-4">Action</th>
                          <th className="py-3 px-4">Record ID</th>
                          <th className="py-3 px-4">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {auditLogs.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500">
                              No audit logs found.
                            </td>
                          </tr>
                        ) : (
                          auditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {new Date(log.timestamp).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                                {log.adminEmail}
                              </td>
                              <td className="py-2.5 px-4">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 capitalize whitespace-nowrap">
                                  {log.entityType}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 font-semibold text-[#0c1a30] dark:text-white whitespace-nowrap">
                                {log.action}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {log.recordId}
                              </td>
                              <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 text-[11px] max-w-sm">
                                {log.details}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 10. SETTINGS & INTEGRITY TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                    Question Bank Integrity & System Diagnostics
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Platform specifications, database paths, and data governance controls.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                    <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Persistent Storage Engine</span>
                    </h3>
                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Storage Location:</span>
                        <code className="font-mono text-slate-800 dark:text-slate-100">data/admin_store/*.json</code>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Total Questions Loaded:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-white">{questions.length}</span>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Audit Logs Recorded:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-white">{auditLogs.length}</span>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">RBAC Enforcement:</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">Server-side middleware active</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                    <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                      <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Root Administrator Accounts</span>
                    </h3>
                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      <p>
                        The following pre-configured emails possess immutable root administrator privileges:
                      </p>
                      <div className="space-y-1 font-mono text-xs text-[#0c1a30] dark:text-slate-100 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div>• jpranjali1904@gmail.com</div>
                        <div>• admin@bankora.ai</div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Promotions and demotions made to other user accounts are logged to the audit log.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 11. STUDENT FEEDBACK INBOX TAB */}
            {activeTab === 'feedback' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                      Student Feedback &amp; Community Ratings
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Review student feedback across exams, languages, mock tests, and community requests.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg">
                      {feedbackList.length} Total Entries
                    </span>
                    <span className="text-xs font-semibold px-3 py-1 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg">
                      {feedbackList.filter((f) => f.status === 'new').length} Unread
                    </span>
                  </div>
                </div>

                {feedbackList.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-xs text-slate-400 dark:text-slate-500">
                    No student feedback has been submitted yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {feedbackList.map((fb) => (
                      <div
                        key={fb.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-[#0c1a30] dark:text-white">{fb.userName}</span>
                            {fb.userEmail && (
                              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 break-all">({fb.userEmail})</span>
                            )}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {fb.category}
                            </span>
                            {fb.targetExam && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                {fb.targetExam}
                              </span>
                            )}
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase">
                              Lang: {fb.language}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                fb.status === 'resolved'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : fb.status === 'reviewed'
                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                              }`}
                            >
                              {fb.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= fb.rating ? 'text-amber-500 fill-amber-400' : 'text-slate-200 dark:text-slate-700'
                                }`}
                              />
                            ))}
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 ml-1">
                              {fb.rating}/5
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-2">
                              {new Date(fb.createdAt).toLocaleString()}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {fb.comment}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {fb.status !== 'reviewed' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`/api/admin/feedback/${fb.id}`, {
                                  method: 'PATCH',
                                  headers: adminHeaders,
                                  body: JSON.stringify({ status: 'reviewed' }),
                                });
                                if (res.ok) {
                                  showFeedback('Feedback marked as reviewed.');
                                  fetchAdminData();
                                } else {
                                  showFeedback('Failed to update feedback status.', 'error');
                                }
                              }}
                              className="px-3 py-1.5 min-h-[38px] rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          {fb.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`/api/admin/feedback/${fb.id}`, {
                                  method: 'PATCH',
                                  headers: adminHeaders,
                                  body: JSON.stringify({ status: 'resolved' }),
                                });
                                if (res.ok) {
                                  showFeedback('Feedback marked as resolved.');
                                  fetchAdminData();
                                } else {
                                  showFeedback('Failed to update feedback status.', 'error');
                                }
                              }}
                              className="px-3 py-1.5 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* QUESTION PREVIEW MODAL */}
      {previewQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0c1a30]/60 dark:bg-black/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="min-w-0">
                <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">{previewQuestion.id}</span>
                <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white">
                  {previewQuestion.subject} · {previewQuestion.topic}
                </h3>
              </div>
              <button
                onClick={() => setPreviewQuestion(null)}
                className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer shrink-0"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {previewQuestion.passageContext && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-serif">
                {previewQuestion.passageContext}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                {previewQuestion.questionText}
              </div>

              <div className="space-y-2 pt-2">
                {previewQuestion.options.map((opt, i) => {
                  const isCorrect = previewQuestion.correctOptionIndex === i;
                  return (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                        isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 font-bold text-emerald-900 dark:text-emerald-200'
                          : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200'
                          }`}
                        >
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isCorrect && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase shrink-0">
                          ✓ Correct Key
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-blue-900 dark:text-blue-300 uppercase">
                  Solution & Formula Explanation:
                </div>
                <div className="text-xs text-blue-950 dark:text-blue-100 whitespace-pre-wrap leading-relaxed">
                  {previewQuestion.explanation}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                Source: {previewQuestion.sourceReference || 'Standard'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleEditClick(previewQuestion);
                    setPreviewQuestion(null);
                  }}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Edit Question
                </button>
                <button
                  onClick={() => setPreviewQuestion(null)}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CURRENT AFFAIRS MODAL */}
      {caModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0c1a30]/60 dark:bg-black/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white">
                Add Current Affairs & Banking Awareness Entry
              </h3>
              <button
                onClick={() => setCaModalOpen(false)}
                className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={caFormData.headline}
                  onChange={(e) => setCaFormData({ ...caFormData, headline: e.target.value })}
                  placeholder="e.g. RBI Keeps Repo Rate Unchanged at 6.50% in MPC Meeting"
                  className="w-full py-2.5 px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={caFormData.date}
                    onChange={(e) => setCaFormData({ ...caFormData, date: e.target.value })}
                    className="w-full py-2.5 px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={caFormData.category}
                    onChange={(e) => setCaFormData({ ...caFormData, category: e.target.value })}
                    className="w-full py-2.5 px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Banking & Economy">Banking & Economy</option>
                    <option value="Regulatory & RBI">Regulatory & RBI</option>
                    <option value="National">National</option>
                    <option value="International">International</option>
                    <option value="Schemes & Initiatives">Schemes & Initiatives</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={caFormData.summary}
                  onChange={(e) => setCaFormData({ ...caFormData, summary: e.target.value })}
                  placeholder="Brief synopsis of the regulatory or economic event..."
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Source Citation</label>
                <input
                  type="text"
                  value={caFormData.source}
                  onChange={(e) => setCaFormData({ ...caFormData, source: e.target.value })}
                  placeholder="e.g. Reserve Bank of India Official Bulletin"
                  className="w-full py-2.5 px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCaModalOpen(false)}
                className="px-3.5 py-2 min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!caFormData.headline.trim()) {
                    showFeedback('Headline is required.', 'error');
                    return;
                  }
                  await fetch('/api/admin/current-affairs', {
                    method: 'POST',
                    headers: adminHeaders,
                    body: JSON.stringify(caFormData),
                  });
                  setCaModalOpen(false);
                  showFeedback('Current affairs entry published.');
                  fetchAdminData();
                }}
                className="px-4 py-2 min-h-[38px] rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Publish Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
