"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin, DollarSign, Filter, Briefcase, Clock, ArrowRight, X, Tag } from "lucide-react";

interface Gig {
  id: number; title: string; description: string; category: string; skills: Array<string>;
  budgetMin: number; budgetMax: number; location: string; duration: string; status: string;
  createdAt: string; clientName: string;
}

const categories = ["All", "Web Development", "Design", "Mobile Development", "Data Science", "DevOps", "AI/ML", "Blockchain"];

export default function GigsPage() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchGigs();
  }, [category]);

  const fetchGigs = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "All") params.set("category", category);
    if (location) params.set("location", location);
    params.set("status", "open");
    const res = await fetch(`/api/gigs?${params}`);
    const data = await res.json();
    setGigs(data.gigs || []);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchGigs(); };

  const timeAgo = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gig <span className="gradient-text">Marketplace</span></h1>
          <p className="text-slate-500 mt-1">Discover projects that match your skills</p>
        </div>
        <Link href="/gigs/create" className="inline-flex items-center gap-2 px-5 py-2.5 gradient-bg text-white rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-md shadow-indigo-200">
          <Briefcase className="w-4 h-4" /> Post a Gig
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="Search gigs by title, skills, or description..." />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" value={location} onChange={e => setLocation(e.target.value)}
              className="w-full md:w-48 pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
              placeholder="Location..." />
          </div>
          <button type="submit" className="px-6 py-3 gradient-bg text-white rounded-xl font-semibold hover:opacity-90 transition shadow-md">
            Search
          </button>
        </form>

        {/* Category Chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                category === cat ? "gradient-bg text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="mb-4 text-sm text-slate-500">
        {loading ? "Searching..." : `${gigs.length} gigs found`}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-3/4 mb-3" />
              <div className="h-4 bg-slate-100 rounded w-full mb-2" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : gigs.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="w-16 h-16 mx-auto text-slate-200 mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No gigs found</h3>
          <p className="text-slate-500">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {gigs.map(gig => (
            <Link key={gig.id} href={`/gigs/${gig.id}`}
              className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 card-hover block">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 truncate">{gig.title}</h3>
                  <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                    <span className="font-medium">{gig.clientName}</span>
                    {gig.location && <><MapPin className="w-3.5 h-3.5" />{gig.location}</>}
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium capitalize ml-3 whitespace-nowrap">
                  {gig.status}
                </span>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2 mb-4">{gig.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {(gig.skills as unknown as string[] || []).slice(0, 4).map((skill: string) => (
                  <span key={skill} className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-xs font-medium">{skill}</span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />${gig.budgetMin?.toLocaleString()} - ${gig.budgetMax?.toLocaleString()}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{gig.duration}</span>
                </div>
                <span className="text-xs text-slate-400">{timeAgo(gig.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
