"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, CreditCard, ArrowUpRight, ArrowDownRight, Clock, CheckCircle2, XCircle, Shield } from "lucide-react";

interface Payment {
  id: number; gigId: number; clientId: number; freelancerId: number; amount: number;
  status: string; type: string; description: string; createdAt: string; gigTitle?: string;
}

export default function PaymentsPage() {
  const [user, setUser] = useState<{ id: number; role: string } | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState({ totalEarnings: 0, totalSpent: 0, pendingPayments: 0, totalTransactions: 0 });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
    });
    fetch("/api/payments").then(r => r.json()).then(data => {
      setPayments(data.payments || []);
      setStats(data.stats || stats);
      setLoading(false);
    });
  }, [router]);

  const releasePayment = async (paymentId: number) => {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gigId: paymentId, action: "release" }),
    });
    const res = await fetch("/api/payments");
    const data = await res.json();
    setPayments(data.payments || []);
    setStats(data.stats || stats);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  const statusIcon = (s: string) => {
    switch (s) {
      case "released": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "escrow": return <Shield className="w-4 h-4 text-blue-500" />;
      case "refunded": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8"><DollarSign className="w-8 h-8 inline mr-2 text-indigo-600" />Payments</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center"><ArrowDownRight className="w-5 h-5 text-emerald-600" /></div>
            <div><p className="text-xl font-bold text-slate-900">${stats.totalEarnings.toLocaleString()}</p><p className="text-xs text-slate-500">Earned</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center"><ArrowUpRight className="w-5 h-5 text-red-600" /></div>
            <div><p className="text-xl font-bold text-slate-900">${stats.totalSpent.toLocaleString()}</p><p className="text-xs text-slate-500">Spent</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center"><Shield className="w-5 h-5 text-blue-600" /></div>
            <div><p className="text-xl font-bold text-slate-900">{stats.pendingPayments}</p><p className="text-xs text-slate-500">In Escrow</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center"><CreditCard className="w-5 h-5 text-purple-600" /></div>
            <div><p className="text-xl font-bold text-slate-900">{stats.totalTransactions}</p><p className="text-xs text-slate-500">Transactions</p></div>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Transaction History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-slate-50 text-xs text-slate-500 uppercase">
              <th className="px-6 py-3 text-left font-medium">Description</th>
              <th className="px-6 py-3 text-left font-medium">Project</th>
              <th className="px-6 py-3 text-left font-medium">Type</th>
              <th className="px-6 py-3 text-left font-medium">Amount</th>
              <th className="px-6 py-3 text-left font-medium">Status</th>
              <th className="px-6 py-3 text-left font-medium">Date</th>
              <th className="px-6 py-3 text-left font-medium">Action</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-50">
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No transactions yet</td></tr>
              ) : payments.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{p.description}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.gigTitle || `Gig #${p.gigId}`}</td>
                  <td className="px-6 py-4"><span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium capitalize">{p.type}</span></td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">${p.amount.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      p.status === "released" ? "bg-emerald-100 text-emerald-700" :
                      p.status === "escrow" ? "bg-blue-100 text-blue-700" :
                      p.status === "refunded" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                    }`}>{statusIcon(p.status)} {p.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {p.status === "escrow" && user?.id === p.clientId && (
                      <button onClick={() => releasePayment(p.id)}
                        className="px-3 py-1 bg-emerald-500 text-white rounded-lg text-xs font-medium hover:bg-emerald-600 transition">
                        Release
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
  );
}
