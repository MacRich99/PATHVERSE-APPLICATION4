import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  DollarSign,
  TrendingUp,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Award,
  BookOpen,
  Sparkles,
  Download,
  RefreshCw,
  Gift,
  CreditCard,
  Smartphone,
  ChevronRight,
  Eye,
  UserX,
  UserCheck,
  PlusCircle,
  BarChart2,
  PieChart,
  Layers,
  MessageSquare,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { UserProfile, PaymentRecord } from '../types';

interface AdminManagementDashboardProps {
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

// Sample Student Roster for Admin Performance Analysis
interface StudentRecord {
  id: string;
  name: string;
  email: string;
  uniqueKey: string;
  country: string;
  stageLevel: string;
  activePathTitle: string;
  diagnosticScores: {
    analytical: number;
    creative: number;
    technical: number;
    leadership: number;
    empathetic: number;
  };
  verifiedStepsCount: number;
  completedQuizzesCount: number;
  averageQuizScore: number;
  scholarshipGranted: boolean;
  status: 'active' | 'suspended' | 'scholarship';
  createdAt: string;
}

const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'usr_101',
    name: 'Alex Rivera',
    email: 'alex.user@pathnaverse.app',
    uniqueKey: 'PV-KEY-7842-LRN2',
    country: 'Ghana',
    stageLevel: 'Explorer',
    activePathTitle: 'AI & Data Application Builder',
    diagnosticScores: { analytical: 88, creative: 92, technical: 85, leadership: 78, empathetic: 90 },
    verifiedStepsCount: 4,
    completedQuizzesCount: 6,
    averageQuizScore: 94,
    scholarshipGranted: false,
    status: 'active',
    createdAt: '2026-02-10T10:30:00Z',
  },
  {
    id: 'usr_102',
    name: 'Kofi Mensah',
    email: 'kofi.mensah@example.com',
    uniqueKey: 'PV-KEY-9214-KOF3',
    country: 'Ghana',
    stageLevel: 'Learner',
    activePathTitle: 'Full-Stack Software Engineer',
    diagnosticScores: { analytical: 95, creative: 70, technical: 98, leadership: 82, empathetic: 75 },
    verifiedStepsCount: 8,
    completedQuizzesCount: 10,
    averageQuizScore: 98,
    scholarshipGranted: true,
    status: 'scholarship',
    createdAt: '2026-01-15T14:20:00Z',
  },
  {
    id: 'usr_103',
    name: 'Fatima Al-Hassan',
    email: 'fatima.h@example.com',
    uniqueKey: 'PV-KEY-3481-FAT4',
    country: 'Nigeria',
    stageLevel: 'Builder',
    activePathTitle: 'Interactive Product Designer',
    diagnosticScores: { analytical: 76, creative: 96, technical: 80, leadership: 90, empathetic: 94 },
    verifiedStepsCount: 6,
    completedQuizzesCount: 7,
    averageQuizScore: 91,
    scholarshipGranted: false,
    status: 'active',
    createdAt: '2026-02-01T09:15:00Z',
  },
  {
    id: 'usr_104',
    name: 'Amina Bello',
    email: 'amina.bello@example.com',
    uniqueKey: 'PV-KEY-6129-AMN5',
    country: 'Kenya',
    stageLevel: 'Specialist',
    activePathTitle: 'AI & Data Application Builder',
    diagnosticScores: { analytical: 90, creative: 88, technical: 92, leadership: 85, empathetic: 89 },
    verifiedStepsCount: 12,
    completedQuizzesCount: 14,
    averageQuizScore: 96,
    scholarshipGranted: true,
    status: 'scholarship',
    createdAt: '2026-01-08T11:45:00Z',
  },
  {
    id: 'usr_105',
    name: 'Liam Chen',
    email: 'liam.chen@example.com',
    uniqueKey: 'PV-KEY-1108-LIA6',
    country: 'United States',
    stageLevel: 'Explorer',
    activePathTitle: 'Cross-Platform Mobile Dev',
    diagnosticScores: { analytical: 82, creative: 85, technical: 88, leadership: 70, empathetic: 80 },
    verifiedStepsCount: 2,
    completedQuizzesCount: 3,
    averageQuizScore: 88,
    scholarshipGranted: false,
    status: 'active',
    createdAt: '2026-02-12T16:00:00Z',
  },
];

export const AdminManagementDashboard: React.FC<AdminManagementDashboardProps> = ({
  currentUser,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'performance' | 'revenue'>('performance');

  // Student State Management
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Revenue State Management
  const [payments, setPayments] = useState<PaymentRecord[]>([
    {
      id: 'pay_card_201',
      userId: 'usr_101',
      userName: 'Alex Rivera',
      userEmail: 'alex.user@pathnaverse.app',
      pathId: 'path-ai-dev',
      pathTitle: 'AI & Data Application Builder',
      amount: 1.00,
      currency: 'USD',
      paymentMethod: 'card',
      timestamp: new Date().toISOString(),
      status: 'completed',
    },
    {
      id: 'pay_momo_202',
      userId: 'usr_102',
      userName: 'Kofi Mensah',
      userEmail: 'kofi.mensah@example.com',
      pathId: 'path-fullstack',
      pathTitle: 'Full-Stack Software Engineer',
      amount: 1.00,
      currency: 'USD',
      paymentMethod: 'momo',
      momoDetails: { provider: 'MTN MoMo (Ghana)', phone: '0241234567', network: 'MTN Mobile Money', referenceId: 'MOMO-GH-98214' },
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      status: 'completed',
    },
    {
      id: 'pay_free_203',
      userId: 'usr_103',
      userName: 'Fatima Al-Hassan',
      userEmail: 'fatima.h@example.com',
      pathId: 'path-ux-design',
      pathTitle: 'Interactive Product Designer',
      amount: 0.00,
      currency: 'USD',
      paymentMethod: 'free_mode_sponsored',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      status: 'completed',
    },
  ]);

  // Admin Feedback Modal State
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');

  if (!isOpen) return null;

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.uniqueKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.country.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === 'scholarship') return matchesSearch && s.scholarshipGranted;
    if (filterStatus === 'suspended') return matchesSearch && s.status === 'suspended';
    return matchesSearch;
  });

  // Calculate Overall Analytics
  const totalRevenue = payments.reduce((sum, p) => (p.status === 'completed' ? sum + p.amount : sum), 0);
  const cardRevenue = payments.reduce((sum, p) => (p.paymentMethod === 'card' && p.status === 'completed' ? sum + p.amount : sum), 0);
  const momoRevenue = payments.reduce((sum, p) => ((p.paymentMethod === 'momo' || p.paymentMethod === 'data_bundle') && p.status === 'completed' ? sum + p.amount : sum), 0);
  const freeModeCount = payments.filter((p) => p.paymentMethod === 'free_mode_sponsored').length;
  const avgQuizScore = Math.round(students.reduce((sum, s) => sum + s.averageQuizScore, 0) / students.length);

  // Toggle Scholarship Status
  const handleToggleScholarship = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newScholarship = !s.scholarshipGranted;
          return {
            ...s,
            scholarshipGranted: newScholarship,
            status: newScholarship ? 'scholarship' : 'active',
          };
        }
        return s;
      })
    );
  };

  // Toggle Account Suspended Status
  const handleToggleSuspend = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const isSuspended = s.status === 'suspended';
          return {
            ...s,
            status: isSuspended ? (s.scholarshipGranted ? 'scholarship' : 'active') : 'suspended',
          };
        }
        return s;
      })
    );
  };

  // Process Refund
  const handleRefundPayment = (paymentId: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'refunded' } : p))
    );
  };

  // Export CSV Roster
  const handleExportStudentsCSV = () => {
    const headers = ['Student ID', 'Name', 'Email', 'Country', 'Stage Level', 'Active Path', 'Avg Quiz Score (%)', 'Scholarship', 'Status'];
    const rows = students.map((s) => [
      s.id,
      `"${s.name}"`,
      s.email,
      s.country,
      s.stageLevel,
      `"${s.activePathTitle}"`,
      s.averageQuizScore,
      s.scholarshipGranted ? 'YES' : 'NO',
      s.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Pathnaverse_Student_Performance_Roster_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0D17]/95 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-5xl bg-[#1C1F37] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden space-y-6 max-h-[92vh] flex flex-col">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0B0D17] border border-emerald-400/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                  Authorized Admin Session
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Admin: {currentUser.name}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Admin Management & Student Analytics
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="self-start sm:self-center px-4 py-2 rounded-2xl bg-[#0B0D17] border border-white/10 hover:border-white/30 text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Close Dashboard
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 bg-[#0B0D17] p-1.5 rounded-2xl border border-white/10 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('performance')}
            className={`py-2.5 rounded-xl transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'performance'
                ? 'bg-emerald-400 text-[#0B0D17] font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Performance Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`py-2.5 rounded-xl transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'students'
                ? 'bg-emerald-400 text-[#0B0D17] font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Manage Students ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('revenue')}
            className={`py-2.5 rounded-xl transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'revenue'
                ? 'bg-emerald-400 text-[#0B0D17] font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Real Revenue (${totalRevenue.toFixed(2)})</span>
          </button>
        </div>

        {/* TAB 1: STUDENT PERFORMANCE ANALYTICS */}
        {activeTab === 'performance' && (
          <div className="space-y-6 overflow-y-auto pr-1">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Total Active Students
                </span>
                <span className="text-3xl font-black text-white">{students.length}</span>
                <span className="text-[9px] text-emerald-400 block font-bold">100% Active Profiles</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-emerald-500/30 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Avg Quiz Mastery
                </span>
                <span className="text-3xl font-black text-emerald-400">{avgQuizScore}%</span>
                <span className="text-[9px] text-slate-400 block">High Skill Retention</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Junior Scholarships
                </span>
                <span className="text-3xl font-black text-[#F2AF29]">
                  {students.filter((s) => s.scholarshipGranted).length}
                </span>
                <span className="text-[9px] text-slate-400 block">Empowered Youth</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Real Revenue Collected
                </span>
                <span className="text-3xl font-black text-emerald-300">${totalRevenue.toFixed(2)}</span>
                <span className="text-[9px] text-slate-400 block">$1.00 Card & MTN MoMo</span>
              </div>
            </div>

            {/* AI Diagnostic Score Breakdown */}
            <div className="bg-[#0B0D17] p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                    AI Diagnostic Quiz Synthesis
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Overall Student Skill Archetype Comparison
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                  Global Cohort Mean
                </span>
              </div>

              <div className="grid sm:grid-cols-5 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Analytical</span>
                    <span className="text-emerald-400">86%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0B0D17] overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: '86%' }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400">Problem solving & logic</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Creative</span>
                    <span className="text-[#F2AF29]">88%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0B0D17] overflow-hidden">
                    <div className="h-full bg-[#F2AF29] rounded-full" style={{ width: '88%' }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400">Design & innovation</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Technical</span>
                    <span className="text-blue-400">89%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0B0D17] overflow-hidden">
                    <div className="h-full bg-blue-400 rounded-full" style={{ width: '89%' }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400">Coding & architecture</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Leadership</span>
                    <span className="text-purple-400">81%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0B0D17] overflow-hidden">
                    <div className="h-full bg-purple-400 rounded-full" style={{ width: '81%' }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400">Project execution</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Empathetic</span>
                    <span className="text-pink-400">88%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0B0D17] overflow-hidden">
                    <div className="h-full bg-pink-400 rounded-full" style={{ width: '88%' }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400">Community & mentorship</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT MANAGEMENT & ROSTER */}
        {activeTab === 'students' && (
          <div className="space-y-4 overflow-y-auto pr-1">
            {/* Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0B0D17] p-3 rounded-2xl border border-white/10">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search student, email or PV-KEY..."
                  className="w-full pl-10 pr-3 py-2 bg-[#1C1F37] border border-white/10 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 bg-[#1C1F37] border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                >
                  <option value="all">All Account Statuses</option>
                  <option value="scholarship">Scholarship Holders</option>
                  <option value="suspended">Suspended Accounts</option>
                </select>

                <button
                  onClick={handleExportStudentsCSV}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Roster Table */}
            <div className="bg-[#0B0D17] border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#1C1F37] border-b border-white/10 text-slate-400 uppercase text-[9px] font-bold tracking-widest">
                  <tr>
                    <th className="p-3">Student Name & Email</th>
                    <th className="p-3">Country</th>
                    <th className="p-3">Active Life GPS Path</th>
                    <th className="p-3">Avg Quiz Score</th>
                    <th className="p-3">Scholarship</th>
                    <th className="p-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[11px]">
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-sans">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{s.name}</span>
                          {s.status === 'suspended' && (
                            <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[8px] font-bold uppercase">
                              Suspended
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{s.email}</div>
                      </td>

                      <td className="p-3 font-medium text-slate-300">{s.country}</td>

                      <td className="p-3 font-medium text-emerald-300">{s.activePathTitle}</td>

                      <td className="p-3 font-bold font-mono text-white">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {s.averageQuizScore}%
                        </span>
                      </td>

                      <td className="p-3">
                        {s.scholarshipGranted ? (
                          <span className="px-2 py-0.5 rounded bg-[#F2AF29]/20 text-[#F2AF29] border border-[#F2AF29]/40 font-bold text-[9px] uppercase">
                            Granted
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[10px]">Standard</span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Performance Detail */}
                          <button
                            onClick={() => setSelectedStudent(s)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                            title="Inspect Diagnostic Performance"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#F2AF29]" />
                          </button>

                          {/* Grant/Revoke Scholarship */}
                          <button
                            onClick={() => handleToggleScholarship(s.id)}
                            className={`p-1.5 rounded-lg border text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                              s.scholarshipGranted
                                ? 'bg-[#F2AF29]/20 border-[#F2AF29]/50 text-[#F2AF29]'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                            title="Grant/Revoke Scholarship"
                          >
                            <Gift className="w-3.5 h-3.5" />
                          </button>

                          {/* Suspend / Activate */}
                          <button
                            onClick={() => handleToggleSuspend(s.id)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              s.status === 'suspended'
                                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-rose-400'
                            }`}
                            title={s.status === 'suspended' ? 'Activate Student' : 'Suspend Student'}
                          >
                            {s.status === 'suspended' ? (
                              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <UserX className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Detailed Student Modal Drawer */}
            {selectedStudent && (
              <div className="p-5 rounded-2xl bg-[#0B0D17] border border-emerald-500/40 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-base font-bold text-white">{selectedStudent.name} Performance Deep Dive</h4>
                      <p className="text-xs text-slate-400 font-mono">{selectedStudent.email} • {selectedStudent.country}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="text-slate-400 hover:text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    Close Inspection
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                    <span className="text-[10px] font-bold text-[#F2AF29] uppercase tracking-widest block">
                      AI Diagnostic Radar Scores
                    </span>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Analytical Logic:</span>
                        <span className="font-mono text-emerald-400 font-bold">{selectedStudent.diagnosticScores.analytical}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Creative Design:</span>
                        <span className="font-mono text-[#F2AF29] font-bold">{selectedStudent.diagnosticScores.creative}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Technical Code:</span>
                        <span className="font-mono text-blue-400 font-bold">{selectedStudent.diagnosticScores.technical}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Leadership:</span>
                        <span className="font-mono text-purple-400 font-bold">{selectedStudent.diagnosticScores.leadership}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Empathetic Mentorship:</span>
                        <span className="font-mono text-pink-400 font-bold">{selectedStudent.diagnosticScores.empathetic}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#1C1F37] border border-white/5 space-y-2">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                      Send Encouragement Note
                    </span>
                    <textarea
                      rows={3}
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      placeholder="Type mentor feedback or scholarship note..."
                      className="w-full p-2.5 rounded-xl bg-[#0B0D17] border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      onClick={() => {
                        setFeedbackSuccess(`Feedback sent to ${selectedStudent.name}!`);
                        setFeedbackNote('');
                        setTimeout(() => setFeedbackSuccess(''), 3000);
                      }}
                      className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#0B0D17] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Send Note to Student
                    </button>
                    {feedbackSuccess && (
                      <p className="text-[10px] text-emerald-400 font-bold text-center">{feedbackSuccess}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REAL REVENUE & FINANCIAL MANAGEMENT */}
        {activeTab === 'revenue' && (
          <div className="space-y-6 overflow-y-auto pr-1">
            {/* Revenue Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-emerald-500/30 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Total Real Revenue
                </span>
                <span className="text-2xl font-black text-emerald-400">${totalRevenue.toFixed(2)}</span>
                <span className="text-[9px] text-slate-400 block">USD Direct Liquidity</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Card Payments ($1.00)
                </span>
                <span className="text-2xl font-black text-white">${cardRevenue.toFixed(2)}</span>
                <span className="text-[9px] text-slate-400 block">{payments.filter((p) => p.paymentMethod === 'card').length} Successful Cards</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-[#F2AF29]/30 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  MTN MoMo ($1.00)
                </span>
                <span className="text-2xl font-black text-[#F2AF29]">${momoRevenue.toFixed(2)}</span>
                <span className="text-[9px] text-[#F2AF29] block font-bold">Mobile Money Liquidity</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Free Mode Access
                </span>
                <span className="text-2xl font-black text-emerald-300">{freeModeCount}</span>
                <span className="text-[9px] text-slate-400 block">Youth 15 & Under</span>
              </div>
            </div>

            {/* Payment Ledger Audit Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Live Financial Transaction Audit Ledger
                </h4>
                <span className="text-xs text-emerald-400 font-mono font-bold">
                  Card & MoMo Price Fixed at $1.00 USD
                </span>
              </div>

              <div className="bg-[#0B0D17] border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#1C1F37] border-b border-white/10 text-slate-400 uppercase text-[9px] font-bold tracking-widest">
                    <tr>
                      <th className="p-3">User & Email</th>
                      <th className="p-3">Path Unlocked</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">Amount ($)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-white/5">
                        <td className="p-3 font-sans">
                          <div className="font-bold text-white">{p.userName}</div>
                          <div className="text-[10px] text-slate-500">{p.userEmail}</div>
                        </td>
                        <td className="p-3 font-sans text-slate-300">{p.pathTitle}</td>
                        <td className="p-3 font-sans">
                          {p.paymentMethod === 'momo' || p.paymentMethod === 'data_bundle' ? (
                            <span className="px-2 py-0.5 rounded bg-[#F2AF29]/20 text-[#F2AF29] text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                              <Smartphone className="w-3 h-3" />
                              <span>MTN MoMo ($1.00)</span>
                            </span>
                          ) : p.paymentMethod === 'free_mode_sponsored' ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                              <Gift className="w-3 h-3" />
                              <span>Free Mode</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                              <CreditCard className="w-3 h-3" />
                              <span>Card ($1.00)</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-emerald-400">
                          <div>${p.amount.toFixed(2)}</div>
                          {p.momoDetails?.convertedCedis && (
                            <div className="text-[10px] text-[#F2AF29] font-normal">{p.momoDetails.convertedCedis}</div>
                          )}
                        </td>
                        <td className="p-3">
                          {p.status === 'completed' ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase">
                              Completed
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold uppercase">
                              Refunded
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-sans">
                          {p.status === 'completed' && p.amount > 0 && (
                            <button
                              onClick={() => handleRefundPayment(p.id)}
                              className="px-2.5 py-1 rounded bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500/30 text-rose-300 text-[10px] font-bold uppercase transition-colors cursor-pointer"
                            >
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
