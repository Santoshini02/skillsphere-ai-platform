"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, DollarSign, Clock, CheckCircle2, XCircle, Briefcase, ArrowRight } from "lucide-react";

interface Proposal {
  id: number; gigId: number; freelancerId: number; description: string; bidAmount: number;
  estimatedDays: number; status: string; createdAt: string;
  gigTitle?: string; gigCategory?: string; gigBudgetMin?: number; gigBudgetMax?: number;
  freelancerName?: string;
}

export default function ProposalsPage() {
  const [user, setUser] = useState<{ id: number; role: string } | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
    });
    fetch("/api/proposals").then(r => r.json()).then(data => {
      setProposals(data.proposals || []);
      setLoading(false);
    });
  }, [router]);

  const handleAction = async (proposalId: number, status: string) => {
    await fetch("/api/proposals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposalId, status }),
    });
    const res = await fetch("/api/proposals");
    const data = await res.json();
    setProposals(data.proposals || []);
  };

  const filtered = filter === "all" ? proposals : proposals.filter(p => p.status === filter);
  const counts = { all: proposals.length, pending: proposals.filter(p => p.status === "pending").length, accepted: proposals.filter(p => p.status === "accepted").length, rejected: proposals.filter(p => p.status === "rejected").length };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2"><FileText className="w-8 h-8 inline mr-2 text-indigo-600" />Proposals</h1>
      <p className="text-slate-500 mb-6">{user?.role === "freelancer" ? "Track your submitted proposals" : "Manage proposals for your gigs"}</p>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(["all", "pending", "accepted", "rejected"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
              filter === f ? "gradient-bg text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}>
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {/* Proposals List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center text-slate-400">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="font-medium">No proposals found</p>
          </div>
        ) : filtered.map(p => (
          <div key={p.id} className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 card-hover">
            <div className="flex items-start justify-between mb-3">
              <div>
                <Link href={`/gigs/${p.gigId}`} className="text-lg font-bold text-slate-900 hover:text-indigo-600 transition-colors">
                  {p.gigTitle || `Gig #${p.gigId}`}
                </Link>
                {p.gigCategory && <p className="text-sm text-slate-500 mt-0.5">{p.gigCategory}</p>}
                {p.freelancerName && <p className="text-sm text-indigo-600 font-medium mt-0.5">by {p.freelancerName}</p>}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                p.status === "accepted" ? "bg-emerald-100 text-emerald-700" :
                p.status === "rejected" ? "bg-red-100 text-red-700" :
                p.status === "negotiating" ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"
              }`}>{p.status}</span>
            </div>
            <p className="text-sm text-slate-600 line-clamp-2 mb-4">{p.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1 font-semibold text-slate-900"><DollarSign className="w-4 h-4" />${p.bidAmount?.toLocaleString()}</span>
                <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{p.estimatedDays} days</span>
                <span className="text-xs">{new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
              {user?.role === "client" && p.status === "pending" && (
                <div className="flex gap-2">
                  <button onClick={() => handleAction(p.id, "accepted")}
                    className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button onClick={() => handleAction(p.id, "rejected")}
                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
