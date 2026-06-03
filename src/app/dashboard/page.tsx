"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Briefcase, DollarSign, Star, TrendingUp, Clock, CheckCircle2,
  FileText, Plus, ArrowRight, Eye, MessageSquare, Bell, Users,
  BarChart3, MapPin, Award, AlertTriangle,
} from "lucide-react";

interface User { id: number; name: string; email: string; role: string; location?: string; }
interface Gig { id: number; title: string; status: string; category?: string; budgetMin?: number; budgetMax?: number; progress?: number; createdAt?: string; clientName?: string; }
interface Proposal { id: number; gigId: number; status: string; bidAmount: number; gigTitle?: string; createdAt?: string; }

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [myGigs, setMyGigs] = useState<Gig[]>([]);
  const [myProposals, setMyProposals] = useState<Proposal[]>([]);
  const [paymentStats, setPaymentStats] = useState({ totalEarnings: 0, totalSpent: 0, pendingPayments: 0, totalTransactions: 0 });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);

      // Fetch role-specific data
      if (data.user.role === "client") {
        fetch(`/api/gigs?clientId=${data.user.id}&status=`).then(r => r.json()).then(d => setMyGigs(d.gigs || []));
      } else if (data.user.role === "freelancer") {
        fetch("/api/gigs?status=open").then(r => r.json()).then(d => setMyGigs((d.gigs || []).slice(0, 5)));
      }
      fetch("/api/proposals").then(r => r.json()).then(d => setMyProposals(d.proposals || []));
      fetch("/api/payments").then(r => r.json()).then(d => setPaymentStats(d.stats || paymentStats));
      setLoading(false);
    }).catch(() => { router.push("/login"); });
  }, [router]);

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  const statusColor = (s: string) => {
    const map: Record<string, string> = { open: "bg-emerald-100 text-emerald-700", in_progress: "bg-blue-100 text-blue-700", completed: "bg-slate-100 text-slate-700", cancelled: "bg-red-100 text-red-700", pending: "bg-amber-100 text-amber-700", accepted: "bg-emerald-100 text-emerald-700", rejected: "bg-red-100 text-red-700" };
    return map[s] || "bg-slate-100 text-slate-700";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome back, <span className="gradient-text">{user.name}</span>
          </h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
              user.role === "admin" ? "bg-purple-100 text-purple-700" : user.role === "freelancer" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
            }`}>{user.role}</span>
            {user.location && <><MapPin className="w-3.5 h-3.5" />{user.location}</>}
          </p>
        </div>
        <div className="flex gap-3">
          {user.role === "client" && (
            <Link href="/gigs/create" className="inline-flex items-center gap-2 px-5 py-2.5 gradient-bg text-white rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-md shadow-indigo-200">
              <Plus className="w-4 h-4" /> Post a Gig
            </Link>
          )}
          {user.role === "freelancer" && (
            <Link href="/gigs" className="inline-flex items-center gap-2 px-5 py-2.5 gradient-bg text-white rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-md shadow-indigo-200">
              <Briefcase className="w-4 h-4" /> Find Work
            </Link>
          )}
          {user.role === "admin" && (
            <Link href="/admin" className="inline-flex items-center gap-2 px-5 py-2.5 gradient-bg text-white rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-md shadow-indigo-200">
              <BarChart3 className="w-4 h-4" /> Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {user.role === "client" ? (
          <>
            <StatCard icon={Briefcase} label="Active Projects" value={myGigs.filter(g => g.status === "in_progress").length} color="indigo" />
            <StatCard icon={FileText} label="Open Gigs" value={myGigs.filter(g => g.status === "open").length} color="emerald" />
            <StatCard icon={DollarSign} label="Total Spent" value={`$${paymentStats.totalSpent.toLocaleString()}`} color="amber" />
            <StatCard icon={CheckCircle2} label="Completed" value={myGigs.filter(g => g.status === "completed").length} color="purple" />
          </>
        ) : user.role === "freelancer" ? (
          <>
            <StatCard icon={DollarSign} label="Total Earnings" value={`$${paymentStats.totalEarnings.toLocaleString()}`} color="emerald" />
            <StatCard icon={FileText} label="Active Proposals" value={myProposals.filter(p => p.status === "pending").length} color="indigo" />
            <StatCard icon={CheckCircle2} label="Accepted" value={myProposals.filter(p => p.status === "accepted").length} color="amber" />
            <StatCard icon={Clock} label="Pending Pay" value={paymentStats.pendingPayments} color="purple" />
          </>
        ) : (
          <>
            <StatCard icon={Users} label="Total Users" value="-" color="indigo" />
            <StatCard icon={Briefcase} label="Active Gigs" value="-" color="emerald" />
            <StatCard icon={DollarSign} label="Revenue" value="-" color="amber" />
            <StatCard icon={AlertTriangle} label="Disputes" value="-" color="red" />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* My Gigs / Recommended Gigs */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {user.role === "client" ? "My Projects" : user.role === "freelancer" ? "Recommended Gigs" : "Recent Activity"}
              </h2>
              <Link href="/gigs" className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-50">
              {myGigs.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>{user.role === "client" ? "No projects yet. Post your first gig!" : "No recommended gigs found."}</p>
                </div>
              ) : (
                myGigs.slice(0, 5).map(gig => (
                  <Link key={gig.id} href={`/gigs/${gig.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{gig.title}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slate-500">{gig.category}</span>
                        {gig.budgetMin !== undefined && <span className="text-xs text-slate-500">${gig.budgetMin?.toLocaleString()} - ${gig.budgetMax?.toLocaleString()}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      {gig.progress !== undefined && gig.progress > 0 && (
                        <div className="hidden sm:flex items-center gap-2">
                          <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full gradient-bg rounded-full" style={{ width: `${gig.progress}%` }} />
                          </div>
                          <span className="text-xs text-slate-500">{gig.progress}%</span>
                        </div>
                      )}
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColor(gig.status)}`}>
                        {gig.status.replace("_", " ")}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Proposals */}
          {(user.role === "freelancer" || user.role === "client") && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  {user.role === "freelancer" ? "My Proposals" : "Received Proposals"}
                </h2>
                <Link href="/proposals" className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1">
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-slate-50">
                {myProposals.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No proposals yet.</p>
                  </div>
                ) : (
                  myProposals.slice(0, 5).map(p => (
                    <div key={p.id} className="flex items-center justify-between px-6 py-4">
                      <div>
                        <h3 className="font-semibold text-slate-900 text-sm">{p.gigTitle || `Gig #${p.gigId}`}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Bid: ${p.bidAmount?.toLocaleString()}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColor(p.status)}`}>
                        {p.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link href="/gigs" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center"><Briefcase className="w-4 h-4 text-indigo-600" /></div>
                <span className="text-sm font-medium">Browse Gigs</span>
              </Link>
              <Link href="/freelancers" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Users className="w-4 h-4 text-emerald-600" /></div>
                <span className="text-sm font-medium">Find Freelancers</span>
              </Link>
              <Link href="/messages" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><MessageSquare className="w-4 h-4 text-blue-600" /></div>
                <span className="text-sm font-medium">Messages</span>
              </Link>
              <Link href="/payments" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-amber-600" /></div>
                <span className="text-sm font-medium">Payments</span>
              </Link>
              <Link href="/notifications" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Bell className="w-4 h-4 text-purple-600" /></div>
                <span className="text-sm font-medium">Notifications</span>
              </Link>
              <Link href="/profile" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-slate-700">
                <div className="w-9 h-9 rounded-lg bg-pink-100 flex items-center justify-center"><Award className="w-4 h-4 text-pink-600" /></div>
                <span className="text-sm font-medium">My Profile</span>
              </Link>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
            <h3 className="font-bold text-lg mb-2">💡 Pro Tip</h3>
            <p className="text-sm text-white/80 mb-4">
              {user.role === "client"
                ? "Add detailed descriptions and milestones to attract better freelancers."
                : user.role === "freelancer"
                ? "Complete your profile and portfolio to increase visibility and get more proposals accepted."
                : "Monitor the admin dashboard regularly for disputes and fraudulent activity."}
            </p>
            <Link
              href={user.role === "admin" ? "/admin" : "/profile"}
              className="inline-flex items-center gap-1 text-sm font-medium bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
            >
              {user.role === "admin" ? "Go to Admin" : "Update Profile"} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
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
        <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-500 font-medium">{label}</p>
        </div>
      </div>
    </div>
  );
}
