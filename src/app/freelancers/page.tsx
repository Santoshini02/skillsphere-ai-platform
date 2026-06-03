"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin, Star, Award, DollarSign, Briefcase, Filter, CheckCircle2 } from "lucide-react";

interface Freelancer {
  id: number; name: string; avatar?: string; location?: string; verified?: boolean;
  title?: string; skills?: Array<{ name: string; level: number }>; hourlyRate?: number;
  availability?: string; rating?: number; totalReviews?: number; completedJobs?: number;
  verificationBadge?: boolean;
}

export default function FreelancersPage() {
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchFreelancers(); }, []);

  const fetchFreelancers = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (skill) params.set("skill", skill);
    if (location) params.set("location", location);
    const res = await fetch(`/api/freelancers?${params}`);
    const data = await res.json();
    setFreelancers(data.freelancers || []);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchFreelancers(); };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Find <span className="gradient-text">Freelancers</span></h1>
        <p className="text-slate-500 mt-1">Discover verified professionals in your area</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="Search by name or location..." />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" value={skill} onChange={e => setSkill(e.target.value)}
              className="w-full md:w-44 pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="Filter by skill..." />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" value={location} onChange={e => setLocation(e.target.value)}
              className="w-full md:w-44 pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="Location..." />
          </div>
          <button type="submit" className="px-6 py-3 gradient-bg text-white rounded-xl font-semibold hover:opacity-90 transition shadow-md">Search</button>
        </form>
      </div>

      <p className="text-sm text-slate-500 mb-4">{loading ? "Loading..." : `${freelancers.length} freelancers found`}</p>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl p-6 h-64 animate-pulse"><div className="h-12 w-12 bg-slate-200 rounded-xl mb-4" /><div className="h-4 bg-slate-200 rounded w-3/4 mb-2" /><div className="h-3 bg-slate-100 rounded w-1/2" /></div>)}
        </div>
      ) : freelancers.length === 0 ? (
        <div className="text-center py-20"><Briefcase className="w-16 h-16 mx-auto text-slate-200 mb-4" /><h3 className="text-xl font-bold text-slate-900">No freelancers found</h3></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {freelancers.map(f => (
            <Link key={f.id} href={`/freelancers/${f.id}`}
              className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 card-hover block">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {f.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 truncate">{f.name}</h3>
                    {f.verificationBadge && <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-indigo-600 font-medium truncate">{f.title}</p>
                  {f.location && <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{f.location}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {(f.skills || []).slice(0, 4).map(s => (
                  <span key={s.name} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-xs font-medium">{s.name}</span>
                ))}
                {(f.skills || []).length > 4 && <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-xs">+{f.skills!.length - 4}</span>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-3 text-sm">
                  <span className="flex items-center gap-1 text-amber-600 font-semibold"><Star className="w-3.5 h-3.5" />{f.rating?.toFixed(1)}</span>
                  <span className="text-slate-500">({f.totalReviews} reviews)</span>
                </div>
                <span className="font-bold text-slate-900">${f.hourlyRate}/hr</span>
              </div>

              <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                <span>{f.completedJobs} jobs completed</span>
                <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${
                  f.availability === "available" ? "bg-emerald-100 text-emerald-700" :
                  f.availability === "busy" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                }`}>{f.availability}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
