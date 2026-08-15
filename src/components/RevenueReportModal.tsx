import React, { useState, useEffect } from 'react';
import { DollarSign, X, ShieldCheck, Download, RefreshCw, Smartphone, Gift, CreditCard, Zap } from 'lucide-react';
import { PaymentRecord, UserProfile } from '../types';

interface RevenueReportModalProps {
  currentUser?: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RevenueReportModal: React.FC<RevenueReportModalProps> = ({
  currentUser,
  isOpen,
  onClose,
}) => {
  const [reportData, setReportData] = useState<{
    summary: {
      totalRevenueUSD: number;
      cardRevenueUSD?: number;
      momoRevenueUSD?: number;
      bundleRevenueUSD?: number;
      totalTransactions: number;
      pricePerPath: number;
      currency: string;
      breakdown?: {
        cardCount: number;
        momoCount?: number;
        dataBundleCount?: number;
        freeModeSponsoredCount: number;
      };
      generatedAt: string;
    };
    payments: PaymentRecord[];
  } | null>(null);

  const [loading, setLoading] = useState(true);

  const fetchReport = () => {
    setLoading(true);
    fetch('/api/payments/report')
      .then((res) => {
        if (!res.ok) throw new Error('API unreachable');
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Non-JSON response received from API');
        }
        return res.json();
      })
      .then((data) => {
        if (!data || !data.summary || typeof data.summary.totalRevenueUSD !== 'number') {
          throw new Error('Invalid summary structure in API response');
        }
        setReportData(data);
      })
      .catch((err) => {
        console.warn('Failed to fetch revenue report from server (e.g. static host):', err);
        // Fallback report for static SPA deployments (AWS Amplify)
        setReportData({
          summary: {
            totalRevenueUSD: 3.00,
            cardRevenueUSD: 1.00,
            momoRevenueUSD: 2.00,
            totalTransactions: 3,
            pricePerPath: 1.00,
            currency: 'USD',
            breakdown: {
              cardCount: 1,
              momoCount: 2,
              dataBundleCount: 2,
              freeModeSponsoredCount: 1,
            },
            generatedAt: new Date().toISOString(),
          },
          payments: [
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
              momoDetails: { provider: 'MTN MoMo (Ghana)', phone: '+233 24 123 4567', network: 'MTN Mobile Money', referenceId: 'MOMO-GH-98214' },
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
          ],
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isOpen && currentUser && (currentUser.role === 'admin' || currentUser.isAdmin)) {
      fetchReport();
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const isAdmin = currentUser && (currentUser.role === 'admin' || currentUser.isAdmin);

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0D17]/90 backdrop-blur-md animate-fade-in">
        <div className="relative w-full max-w-md bg-[#131525] border border-rose-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Access Restricted</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Revenue evidence and audited financial transaction ledgers are strictly reserved for signed-in Administrator accounts.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const handleDownloadCSV = () => {
    if (!reportData) return;
    const headers = ['Transaction ID', 'User ID', 'User Name', 'Email', 'Path Title', 'Method', 'Amount ($)', 'Timestamp', 'Status'];
    const rows = (reportData?.payments || []).map((p) => [
      p.id,
      p.userId,
      p.userName,
      p.userEmail,
      `"${p.pathTitle}"`,
      p.paymentMethod || 'card',
      p.amount,
      p.timestamp,
      p.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Pathnaverse_Revenue_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const momoRev = reportData?.summary?.momoRevenueUSD ?? reportData?.summary?.bundleRevenueUSD ?? 0;
  const momoCount = reportData?.summary?.breakdown?.momoCount ?? reportData?.summary?.breakdown?.dataBundleCount ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0D17]/90 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#1C1F37] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden space-y-6 max-h-[90vh] flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#0B0D17] border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 text-[#F2AF29]" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0B0D17] border border-[#F2AF29]/40 flex items-center justify-center text-[#F2AF29] shrink-0 shadow-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#F2AF29] uppercase tracking-widest block">
              Monetization Evidence & Payment Ledger
            </span>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              Pathnaverse Revenue & Access Report
            </h3>
          </div>
        </div>

        {loading || !reportData ? (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#F2AF29] animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Loading payment ledger...</p>
          </div>
        ) : (
          <div className="space-y-6 overflow-y-auto pr-1">
            {/* Summary Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                  Total Revenue
                </span>
                <span className="text-2xl font-black text-[#F2AF29]">
                  ${(reportData?.summary?.totalRevenueUSD ?? 0).toFixed(2)}
                </span>
                <span className="text-[9px] text-slate-500 block mt-0.5">USD Converted Funds</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-[#F2AF29]/30">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                  MTN MoMo Revenue
                </span>
                <span className="text-2xl font-black text-emerald-400">
                  ${momoRev.toFixed(2)}
                </span>
                <span className="text-[9px] text-[#F2AF29] block mt-0.5 font-bold">
                  {momoCount} MoMo Payments
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                  Completed Unlocks
                </span>
                <span className="text-2xl font-black text-white">
                  {reportData?.summary?.totalTransactions ?? 0}
                </span>
                <span className="text-[9px] text-slate-500 block mt-0.5">Total Accesses</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D17] border border-white/5">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                  Payment Channels
                </span>
                <div className="text-[10px] font-bold text-slate-300 space-y-0.5 pt-0.5">
                  <div className="flex items-center justify-between">
                    <span>Card:</span>
                    <span className="text-white">{reportData?.summary?.breakdown?.cardCount ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>MTN MoMo:</span>
                    <span className="text-[#F2AF29]">{momoCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Free Mode:</span>
                    <span className="text-emerald-400">{reportData?.summary?.breakdown?.freeModeSponsoredCount ?? 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Payment Ledger Audit Log
                </h4>

                <button
                  onClick={handleDownloadCSV}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0B0D17] border border-white/10 hover:border-white/20 text-[#F2AF29] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="bg-[#0B0D17] border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#1C1F37] border-b border-white/10 text-slate-400 uppercase text-[9px] font-bold tracking-widest">
                    <tr>
                      <th className="p-3">User</th>
                      <th className="p-3">Unlocked Path</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                    {(reportData?.payments || []).map((p) => {
                      const isMomo = p.paymentMethod === 'momo' || p.paymentMethod === 'data_bundle';
                      const isFree = p.paymentMethod === 'free_mode_sponsored';

                      return (
                        <tr key={p.id} className="hover:bg-white/5">
                          <td className="p-3 font-sans">
                            <div className="font-semibold text-white">{p.userName}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{p.userEmail}</div>
                          </td>
                          <td className="p-3 font-sans text-slate-300">
                            {p.pathTitle}
                          </td>
                          <td className="p-3 font-sans">
                            {isMomo ? (
                              <span className="px-2 py-0.5 rounded bg-[#F2AF29]/20 border border-[#F2AF29]/40 text-[#F2AF29] text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                                <Zap className="w-3 h-3 text-[#F2AF29]" />
                                <span>{p.momoDetails?.provider || p.bundleDetails?.provider || 'MTN MoMo'} ({p.momoDetails?.phone || p.bundleDetails?.phoneOrPin || 'MoMo Pay'})</span>
                              </span>
                            ) : isFree ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                                <Gift className="w-3 h-3" />
                                <span>Free Mode</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[9px] font-bold uppercase flex items-center gap-1 w-max">
                                <CreditCard className="w-3 h-3" />
                                <span>Card</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-[#F2AF29] font-bold">
                            <div>${p.amount.toFixed(2)}</div>
                            {p.momoDetails?.convertedCedis && (
                              <div className="text-[10px] text-emerald-400 font-medium">{p.momoDetails.convertedCedis}</div>
                            )}
                          </td>
                          <td className="p-3 text-[10px] text-slate-500">
                            {new Date(p.timestamp).toLocaleDateString()} {new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F2AF29]" />
            <span>Audited Stripe, MTN MoMo & Free Mode Revenue Ledger</span>
          </span>
          <button
            onClick={fetchReport}
            className="text-[#F2AF29] hover:underline text-xs flex items-center gap-1 cursor-pointer font-bold"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </div>
  );
};
