"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, Eye, MessageSquare, Shield } from "lucide-react";

interface Dispute {
  id: number; gigId: number; raisedById: number; againstId: number; reason: string;
  status: string; resolution: string | null; evidence: unknown[]; createdAt: string;
  gigTitle?: string; raisedByName?: string; againstName?: string;
}

export default function DisputesPage() {
  const [user, setUser] = useState<{ id: number; role: string } | null>(null);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState<number | null>(null);
  const [resolution, setResolution] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
    });
    fetch("/api/disputes").then(r => r.json()).then(data => {
      setDisputes(data.disputes || []);
      setLoading(false);
    });
  }, [router]);

  const handleResolve = async (disputeId: number, status: string) => {
    await fetch("/api/disputes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disputeId, status, resolution }),
    });
    const res = await fetch("/api/disputes");
    const data = await res.json();
    setDisputes(data.disputes || []);
    setResolving(null);
    setResolution("");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2"><AlertTriangle className="w-8 h-8 inline mr-2 text-red-500" />Dispute Resolution</h1>
      <p className="text-slate-500 mb-6">Manage and resolve payment disputes</p>

      <div className="space-y-4">
        {disputes.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center text-slate-400">
            <Shield className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="font-medium">No disputes found</p>
            <p className="text-sm mt-1">All clear! No active disputes.</p>
          </div>
        ) : disputes.map(d => (
          <div key={d.id} className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900">{d.gigTitle || `Gig #${d.gigId}`}</h3>
                <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                  <span>Filed by: <b className="text-slate-700">{d.raisedByName}</b></span>
                  <span>Against: <b className="text-slate-700">{d.againstName}</b></span>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                d.status === "open" ? "bg-red-100 text-red-700" :
                d.status === "under_review" ? "bg-amber-100 text-amber-700" :
                d.status === "resolved" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
              }`}>{d.status.replace("_", " ")}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 mb-4">
              <p className="text-sm font-medium text-slate-700 mb-1">Reason:</p>
              <p className="text-sm text-slate-600">{d.reason}</p>
            </div>
            {d.resolution && (
              <div className="bg-emerald-50 rounded-xl p-4 mb-4">
                <p className="text-sm font-medium text-emerald-700 mb-1">Resolution:</p>
                <p className="text-sm text-emerald-600">{d.resolution}</p>
              </div>
            )}
            <p className="text-xs text-slate-400 mb-3">Filed on {new Date(d.createdAt).toLocaleDateString()}</p>

            {user?.role === "admin" && (d.status === "open" || d.status === "under_review") && (
              <>
                {resolving === d.id ? (
                  <div className="space-y-3 mt-4 pt-4 border-t border-slate-100">
                    <textarea value={resolution} onChange={e => setResolution(e.target.value)} rows={3}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                      placeholder="Enter resolution details..." />
                    <div className="flex gap-2">
                      <button onClick={() => handleResolve(d.id, "resolved")}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Resolve
                      </button>
                      <button onClick={() => handleResolve(d.id, "dismissed")}
                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-300">Dismiss</button>
                      <button onClick={() => setResolving(null)}
                        className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setResolving(d.id)}
                      className="px-4 py-2 gradient-bg text-white rounded-lg text-sm font-medium hover:opacity-90 transition">
                      Review & Resolve
                    </button>
                    {d.status === "open" && (
                      <button onClick={() => handleResolve(d.id, "under_review")}
                        className="px-4 py-2 bg-amber-100 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-200 flex items-center gap-1">
                        <Eye className="w-4 h-4" /> Mark Under Review
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
