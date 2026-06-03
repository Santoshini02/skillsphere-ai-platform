"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, MapPin, DollarSign, Clock, Star, CheckCircle2,
  Send, User, Award, Calendar, AlertCircle, MessageSquare,
} from "lucide-react";

interface Milestone { title: string; amount: number; status: string; }
interface Proposal {
  id: number; freelancerId: number; description: string; bidAmount: number;
  estimatedDays: number; status: string; createdAt: string;
  freelancerName: string; profile?: { rating?: number; completedJobs?: number; title?: string; verificationBadge?: boolean; skills?: Array<{ name: string }> };
}
interface GigDetail {
  id: number; clientId: number; title: string; description: string; category: string;
  skills: string[]; budgetMin: number; budgetMax: number; location: string; duration: string;
  milestones: Milestone[]; status: string; assignedTo: number | null; progress: number;
  createdAt: string; clientName: string; clientLocation: string;
}

export default function GigDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [gig, setGig] = useState<GigDetail | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [user, setUser] = useState<{ id: number; role: string } | null>(null);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalDesc, setProposalDesc] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [estDays, setEstDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = params.id as string;
    Promise.all([
      fetch(`/api/gigs/${id}`).then(r => r.json()),
      fetch("/api/auth/me").then(r => r.json()),
    ]).then(([gigData, authData]) => {
      setGig(gigData.gig);
      setProposals(gigData.proposals || []);
      if (authData.user) setUser(authData.user);
      setLoading(false);
    });
  }, [params.id]);

  const submitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gigId: gig!.id, description: proposalDesc,
          bidAmount: parseInt(bidAmount), estimatedDays: parseInt(estDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage("Proposal submitted successfully!");
      setShowProposalForm(false);
      // Refresh
      const refreshed = await fetch(`/api/gigs/${params.id}`).then(r => r.json());
      setProposals(refreshed.proposals || []);
    } catch { setMessage("Failed to submit proposal"); } finally { setSubmitting(false); }
  };

  const handleProposalAction = async (proposalId: number, status: string) => {
    await fetch("/api/proposals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposalId, status }),
    });
    const refreshed = await fetch(`/api/gigs/${params.id}`).then(r => r.json());
    setGig(refreshed.gig);
    setProposals(refreshed.proposals || []);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  if (!gig) return <div className="text-center py-20"><p className="text-slate-500">Gig not found</p></div>;

  const statusColors: Record<string, string> = {
    open: "bg-emerald-100 text-emerald-700", in_progress: "bg-blue-100 text-blue-700",
    completed: "bg-slate-100 text-slate-700", cancelled: "bg-red-100 text-red-700",
  };

  const isOwner = user?.id === gig.clientId;
  const isFreelancer = user?.role === "freelancer";
  const alreadyApplied = proposals.some(p => p.freelancerId === user?.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link href="/gigs" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Marketplace
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize mb-3 ${statusColors[gig.status] || ""}`}>
                  {gig.status.replace("_", " ")}
                </span>
                <h1 className="text-2xl font-bold text-slate-900">{gig.title}</h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-6">
              <span className="flex items-center gap-1"><User className="w-4 h-4" />{gig.clientName}</span>
              {gig.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{gig.location}</span>}
              <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" />${gig.budgetMin?.toLocaleString()} - ${gig.budgetMax?.toLocaleString()}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{gig.duration}</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(gig.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="prose prose-slate max-w-none mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Project Description</h3>
              <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{gig.description}</p>
            </div>

            {gig.skills && (gig.skills as unknown as string[]).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(gig.skills as unknown as string[]).map((skill: string) => (
                    <span key={skill} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium">{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Milestones */}
            {gig.milestones && (gig.milestones as unknown as Milestone[]).length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Project Milestones</h3>
                <div className="space-y-2">
                  {(gig.milestones as unknown as Milestone[]).map((m, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                          m.status === "completed" ? "bg-emerald-100 text-emerald-700" :
                          m.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"
                        }`}>
                          {m.status === "completed" ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                        </div>
                        <span className="font-medium text-sm text-slate-900">{m.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-slate-700">${m.amount?.toLocaleString()}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          m.status === "completed" ? "bg-emerald-100 text-emerald-700" :
                          m.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"
                        }`}>{m.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress bar */}
            {gig.progress > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Progress</span>
                  <span className="text-sm font-bold text-indigo-600">{gig.progress}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full gradient-bg rounded-full transition-all" style={{ width: `${gig.progress}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Proposals Section */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Proposals ({proposals.length})</h2>
              {isFreelancer && gig.status === "open" && !alreadyApplied && (
                <button onClick={() => setShowProposalForm(!showProposalForm)}
                  className="px-4 py-2 gradient-bg text-white rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-md">
                  <Send className="w-4 h-4 inline mr-1" /> Submit Proposal
                </button>
              )}
            </div>

            {message && (
              <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> {message}
              </div>
            )}

            {/* Proposal Form */}
            {showProposalForm && (
              <form onSubmit={submitProposal} className="p-6 border-b border-slate-100 bg-indigo-50/50">
                <h3 className="font-semibold text-slate-900 mb-4">Submit Your Proposal</h3>
                <textarea value={proposalDesc} onChange={e => setProposalDesc(e.target.value)} rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                  placeholder="Describe how you'd approach this project..." required />
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Bid Amount ($)</label>
                    <input type="number" value={bidAmount} onChange={e => setBidAmount(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl mt-1 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                      required />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Estimated Days</label>
                    <input type="number" value={estDays} onChange={e => setEstDays(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl mt-1 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                      required />
                  </div>
                </div>
                <button type="submit" disabled={submitting}
                  className="px-6 py-2.5 gradient-bg text-white rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-50">
                  {submitting ? "Submitting..." : "Submit Proposal"}
                </button>
              </form>
            )}

            <div className="divide-y divide-slate-50">
              {proposals.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No proposals yet</div>
              ) : proposals.map(p => (
                <div key={p.id} className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold">
                        {p.freelancerName?.charAt(0)}
                      </div>
                      <div>
                        <Link href={`/freelancers/${p.freelancerId}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                          {p.freelancerName}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          {p.profile?.title && <span>{p.profile.title}</span>}
                          {p.profile?.rating && <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-500" /> {p.profile.rating}</span>}
                          {p.profile?.verificationBadge && <Award className="w-3.5 h-3.5 text-blue-500" />}
                        </div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                      p.status === "accepted" ? "bg-emerald-100 text-emerald-700" :
                      p.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                    }`}>{p.status}</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">{p.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-semibold text-slate-900"><DollarSign className="w-3.5 h-3.5 inline" />{p.bidAmount.toLocaleString()}</span>
                    <span className="text-slate-500"><Clock className="w-3.5 h-3.5 inline" /> {p.estimatedDays} days</span>
                  </div>
                  {isOwner && p.status === "pending" && (
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => handleProposalAction(p.id, "accepted")}
                        className="px-4 py-1.5 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600">Accept</button>
                      <button onClick={() => handleProposalAction(p.id, "rejected")}
                        className="px-4 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200">Reject</button>
                      <Link href={`/messages`}
                        className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" /> Message
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Project Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Category</span><span className="font-medium">{gig.category}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Budget</span><span className="font-medium">${gig.budgetMin?.toLocaleString()} - ${gig.budgetMax?.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-medium">{gig.duration}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Location</span><span className="font-medium">{gig.location}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Proposals</span><span className="font-medium">{proposals.length}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Posted</span><span className="font-medium">{new Date(gig.createdAt).toLocaleDateString()}</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-3">Posted by</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-lg">
                {gig.clientName?.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{gig.clientName}</p>
                <p className="text-xs text-slate-500">{gig.clientLocation || "Client"}</p>
              </div>
            </div>
          </div>

          {!user && (
            <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
              <p className="text-sm text-indigo-700 font-medium mb-3">Sign in to submit a proposal</p>
              <Link href="/login" className="inline-block px-4 py-2 gradient-bg text-white rounded-lg text-sm font-semibold">Sign In</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
