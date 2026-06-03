"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X, Briefcase, AlertCircle } from "lucide-react";
import Link from "next/link";

const categoryOptions = ["Web Development", "Design", "Mobile Development", "Data Science", "DevOps", "AI/ML", "Blockchain", "Marketing", "Writing", "Other"];

export default function CreateGigPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [location, setLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [milestones, setMilestones] = useState([{ title: "", amount: "" }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) router.push("/login");
      setAuthLoading(false);
    });
  }, [router]);

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const addMilestone = () => setMilestones([...milestones, { title: "", amount: "" }]);
  const removeMilestone = (i: number) => setMilestones(milestones.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title || !description) { setError("Title and description are required"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/gigs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, description, category, skills,
          budgetMin: parseInt(budgetMin) || 0,
          budgetMax: parseInt(budgetMax) || 0,
          location, duration,
          milestones: milestones.filter(m => m.title).map(m => ({ title: m.title, amount: parseInt(m.amount) || 0, status: "pending" })),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push(`/gigs/${data.gig.id}`);
    } catch { setError("Failed to create gig"); } finally { setLoading(false); }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/gigs" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Marketplace
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="gradient-bg px-8 py-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Briefcase className="w-7 h-7" /> Post a New Gig
          </h1>
          <p className="text-white/70 mt-1">Describe your project to attract the best freelancers</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Project Title *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="e.g., E-Commerce Platform Development" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description *</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={5}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900 resize-none"
              placeholder="Describe your project requirements in detail..." required />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900 bg-white">
                {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
              <input type="text" value={location} onChange={e => setLocation(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                placeholder="e.g., New York, NY or Remote" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Required Skills</label>
            <div className="flex gap-2 mb-2">
              <input type="text" value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                placeholder="Add a skill and press Enter" />
              <button type="button" onClick={addSkill} className="px-4 py-2.5 bg-indigo-100 text-indigo-700 rounded-xl font-medium hover:bg-indigo-200 transition">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map(s => (
                <span key={s} className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium">
                  {s}
                  <button type="button" onClick={() => setSkills(skills.filter(sk => sk !== s))} className="hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Min Budget ($)</label>
              <input type="number" value={budgetMin} onChange={e => setBudgetMin(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                placeholder="1000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Max Budget ($)</label>
              <input type="number" value={budgetMax} onChange={e => setBudgetMax(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                placeholder="5000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Duration</label>
              <input type="text" value={duration} onChange={e => setDuration(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                placeholder="e.g., 4-6 weeks" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Milestones</label>
            {milestones.map((m, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input type="text" value={m.title} onChange={e => { const ms = [...milestones]; ms[i].title = e.target.value; setMilestones(ms); }}
                  className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                  placeholder="Milestone title" />
                <input type="number" value={m.amount} onChange={e => { const ms = [...milestones]; ms[i].amount = e.target.value; setMilestones(ms); }}
                  className="w-28 px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                  placeholder="Amount" />
                {milestones.length > 1 && (
                  <button type="button" onClick={() => removeMilestone(i)} className="p-2.5 text-red-400 hover:text-red-600"><X className="w-5 h-5" /></button>
                )}
              </div>
            ))}
            <button type="button" onClick={addMilestone} className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1 mt-1">
              <Plus className="w-4 h-4" /> Add Milestone
            </button>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3.5 gradient-bg text-white rounded-xl font-bold text-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-200">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Publish Gig"}
          </button>
        </form>
      </div>
    </div>
  );
}
