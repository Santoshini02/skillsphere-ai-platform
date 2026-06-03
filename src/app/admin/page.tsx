"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users, Briefcase, DollarSign, TrendingUp, AlertTriangle, CheckCircle2,
  Shield, BarChart3, Star, Clock, XCircle, Eye, Activity,
} from "lucide-react";

interface UserRow { id: number; name: string; email: string; role: string; verified: boolean; createdAt: string; }
interface GigRow { id: number; title: string; category: string; status: string; budgetMin: number; budgetMax: number; createdAt: string; }
interface TopFreelancer { id: number; name: string; rating: number; completedJobs: number; totalEarnings: number; }
interface Stats {
  userCounts: Array<{ role: string; count: number }>;
  gigCounts: Array<{ status: string; count: number }>;
  revenue: number;
  paymentCounts: Array<{ status: string; count: number; total: number }>;
  topCategories: Array<{ category: string; count: number }>;
  recentUsers: UserRow[];
  recentGigs: GigRow[];
  disputeCounts: Array<{ status: string; count: number }>;
  topFreelancers: TopFreelancer[];
  successRate: number;
  totalGigs: number;
  completedGigs: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user || data.user.role !== "admin") { router.push("/dashboard"); return; }
    });
    fetch("/api/admin/stats").then(r => r.json()).then(data => {
      setStats(data.stats);
      setLoading(false);
    });
  }, [router]);

  if (loading || !stats) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  const getCount = (arr: Array<{ role?: string; status?: string; count: number }>, key: string) =>
    arr.find(i => (i.role || i.status) === key)?.count || 0;

  const totalUsers = stats.userCounts.reduce((s, u) => s + u.count, 0);
  const totalDisputes = stats.disputeCounts.reduce((s, d) => s + d.count, 0);
  const openDisputes = getCount(stats.disputeCounts, "open") + getCount(stats.disputeCounts, "under_review");

  const tabs = ["overview", "users", "gigs", "disputes", "analytics"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900"><Shield className="w-8 h-8 inline mr-2 text-indigo-600" />Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage and monitor the SkillSphere platform</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white rounded-xl p-1 shadow-sm border border-slate-100 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap ${
              activeTab === tab ? "gradient-bg text-white shadow-md" : "text-slate-500 hover:text-slate-700"
            }`}>{tab}</button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          {/* Top Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard icon={Users} label="Total Users" value={totalUsers} color="indigo" />
            <StatCard icon={Briefcase} label="Total Gigs" value={stats.totalGigs} color="emerald" />
            <StatCard icon={DollarSign} label="Revenue" value={`$${stats.revenue.toLocaleString()}`} color="amber" />
            <StatCard icon={TrendingUp} label="Success Rate" value={`${stats.successRate}%`} color="purple" />
            <StatCard icon={AlertTriangle} label="Open Disputes" value={openDisputes} color="red" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* User Distribution */}
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4">User Distribution</h3>
              <div className="space-y-3">
                {stats.userCounts.map(u => (
                  <div key={u.role} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${u.role === "freelancer" ? "bg-emerald-500" : u.role === "client" ? "bg-amber-500" : "bg-purple-500"}`} />
                      <span className="text-sm font-medium capitalize text-slate-700">{u.role}s</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${u.role === "freelancer" ? "bg-emerald-500" : u.role === "client" ? "bg-amber-500" : "bg-purple-500"}`}
                          style={{ width: `${(u.count / totalUsers) * 100}%` }} />
                      </div>
                      <span className="text-sm font-bold text-slate-900 w-8 text-right">{u.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Categories */}
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Top Categories</h3>
              <div className="space-y-3">
                {stats.topCategories.map((c, i) => (
                  <div key={c.category} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg gradient-bg flex items-center justify-center text-white text-xs font-bold">{i + 1}</span>
                      <span className="text-sm font-medium text-slate-700">{c.category}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{c.count} gigs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Freelancers */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 mb-6">
            <h3 className="font-bold text-slate-900 mb-4">Top Freelancers</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="text-xs text-slate-500 uppercase border-b border-slate-100">
                  <th className="pb-3 text-left font-medium">Rank</th><th className="pb-3 text-left font-medium">Name</th>
                  <th className="pb-3 text-left font-medium">Rating</th><th className="pb-3 text-left font-medium">Jobs</th>
                  <th className="pb-3 text-left font-medium">Earnings</th>
                </tr></thead>
                <tbody>
                  {stats.topFreelancers.map((f, i) => (
                    <tr key={f.id} className="border-b border-slate-50">
                      <td className="py-3"><span className="w-6 h-6 inline-flex items-center justify-center rounded-full gradient-bg text-white text-xs font-bold">{i + 1}</span></td>
                      <td className="py-3 font-medium text-slate-900">{f.name}</td>
                      <td className="py-3"><span className="flex items-center gap-1 text-sm"><Star className="w-3.5 h-3.5 text-amber-500" />{f.rating?.toFixed(1)}</span></td>
                      <td className="py-3 text-sm text-slate-600">{f.completedJobs}</td>
                      <td className="py-3 text-sm font-semibold text-emerald-600">${f.totalEarnings?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Overview */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Payment Overview</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {stats.paymentCounts.map(p => (
                <div key={p.status} className={`p-4 rounded-xl ${
                  p.status === "released" ? "bg-emerald-50" : p.status === "escrow" ? "bg-blue-50" : "bg-amber-50"
                }`}>
                  <p className="text-sm text-slate-600 capitalize mb-1">{p.status}</p>
                  <p className="text-xl font-bold text-slate-900">${p.total.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">{p.count} transactions</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "users" && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100"><h2 className="text-lg font-bold text-slate-900">All Users</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-slate-50 text-xs text-slate-500 uppercase">
                <th className="px-6 py-3 text-left font-medium">User</th><th className="px-6 py-3 text-left font-medium">Email</th>
                <th className="px-6 py-3 text-left font-medium">Role</th><th className="px-6 py-3 text-left font-medium">Status</th>
                <th className="px-6 py-3 text-left font-medium">Joined</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {stats.recentUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4"><div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center text-white text-sm font-bold">{u.name.charAt(0)}</div>
                      <span className="font-medium text-sm text-slate-900">{u.name}</span>
                    </div></td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      u.role === "admin" ? "bg-purple-100 text-purple-700" : u.role === "freelancer" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}>{u.role}</span></td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${u.verified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      {u.verified ? "Verified" : "Pending"}</span></td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "gigs" && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100"><h2 className="text-lg font-bold text-slate-900">All Gigs</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-slate-50 text-xs text-slate-500 uppercase">
                <th className="px-6 py-3 text-left font-medium">Title</th><th className="px-6 py-3 text-left font-medium">Category</th>
                <th className="px-6 py-3 text-left font-medium">Budget</th><th className="px-6 py-3 text-left font-medium">Status</th>
                <th className="px-6 py-3 text-left font-medium">Posted</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {stats.recentGigs.map(g => (
                  <tr key={g.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4"><Link href={`/gigs/${g.id}`} className="font-medium text-sm text-indigo-600 hover:text-indigo-700">{g.title}</Link></td>
                    <td className="px-6 py-4 text-sm text-slate-600">{g.category}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">${g.budgetMin?.toLocaleString()} - ${g.budgetMax?.toLocaleString()}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      g.status === "open" ? "bg-emerald-100 text-emerald-700" : g.status === "in_progress" ? "bg-blue-100 text-blue-700" : g.status === "completed" ? "bg-slate-100 text-slate-700" : "bg-red-100 text-red-700"
                    }`}>{g.status.replace("_", " ")}</span></td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(g.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "disputes" && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Dispute Management</h2>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {stats.disputeCounts.map(d => (
              <div key={d.status} className={`p-4 rounded-xl ${
                d.status === "open" ? "bg-red-50" : d.status === "under_review" ? "bg-amber-50" : "bg-emerald-50"
              }`}>
                <p className="text-sm capitalize text-slate-600">{d.status.replace("_", " ")}</p>
                <p className="text-2xl font-bold text-slate-900">{d.count}</p>
              </div>
            ))}
          </div>
          <Link href="/disputes" className="px-4 py-2 gradient-bg text-white rounded-xl text-sm font-semibold hover:opacity-90 transition inline-block">
            Manage Disputes →
          </Link>
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-500" /> Gig Status Distribution</h3>
              <div className="space-y-3">
                {stats.gigCounts.map(g => (
                  <div key={g.status} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 capitalize">{g.status.replace("_", " ")}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full gradient-bg rounded-full" style={{ width: `${(g.count / stats.totalGigs) * 100}%` }} />
                      </div>
                      <span className="text-sm font-bold w-8 text-right">{g.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-indigo-500" /> Platform Health</h3>
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-xl"><p className="text-sm text-slate-600">Job Success Rate</p><p className="text-3xl font-bold text-emerald-700">{stats.successRate}%</p></div>
                <div className="p-4 bg-indigo-50 rounded-xl"><p className="text-sm text-slate-600">Total Revenue</p><p className="text-3xl font-bold text-indigo-700">${stats.revenue.toLocaleString()}</p></div>
                <div className="p-4 bg-amber-50 rounded-xl"><p className="text-sm text-slate-600">Active Freelancers</p><p className="text-3xl font-bold text-amber-700">{getCount(stats.userCounts, "freelancer")}</p></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  const colors: Record<string, { bg: string; icon: string }> = {
    indigo: { bg: "bg-indigo-50", icon: "text-indigo-600" },
    emerald: { bg: "bg-emerald-50", icon: "text-emerald-600" },
    amber: { bg: "bg-amber-50", icon: "text-amber-600" },
    purple: { bg: "bg-purple-50", icon: "text-purple-600" },
    red: { bg: "bg-red-50", icon: "text-red-600" },
  };
  const c = colors[color] || colors.indigo;
  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 card-hover">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}><Icon className={`w-5 h-5 ${c.icon}`} /></div>
        <div><p className="text-xl font-bold text-slate-900">{value}</p><p className="text-xs text-slate-500 font-medium">{label}</p></div>
      </div>
    </div>
  );
}
