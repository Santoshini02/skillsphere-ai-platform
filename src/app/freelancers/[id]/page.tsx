"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, MapPin, DollarSign, CheckCircle2, Award, Briefcase, Clock, MessageSquare, Calendar, ExternalLink } from "lucide-react";

interface Skill { name: string; level: number; }
interface Portfolio { title: string; description: string; image: string; link: string; }
interface Cert { name: string; issuer: string; year: number; }
interface Exp { title: string; company: string; duration: string; description: string; }
interface Review { id: number; rating: number; comment: string; reviewerName: string; createdAt: string; }

interface FreelancerDetail {
  id: number; name: string; email: string; avatar?: string; location?: string; bio?: string;
  verified?: boolean; createdAt: string; title?: string; skills?: Skill[]; hourlyRate?: number;
  portfolio?: Portfolio[]; certifications?: Cert[]; experience?: Exp[];
  availability?: string; rating?: number; totalReviews?: number; completedJobs?: number;
  totalEarnings?: number; verificationBadge?: boolean;
}

export default function FreelancerProfilePage() {
  const params = useParams();
  const [freelancer, setFreelancer] = useState<FreelancerDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/freelancers?id=${params.id}`).then(r => r.json()).then(data => {
      setFreelancer(data.freelancer);
      setReviews(data.reviews || []);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  if (!freelancer) return <div className="text-center py-20"><p className="text-slate-500">Freelancer not found</p></div>;

  const tabs = ["overview", "portfolio", "experience", "reviews"];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link href="/freelancers" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Freelancers
      </Link>

      {/* Profile Header */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden mb-6">
        <div className="gradient-bg h-32" />
        <div className="px-8 pb-6 -mt-12">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-24 h-24 rounded-2xl gradient-bg flex items-center justify-center text-white font-bold text-3xl border-4 border-white shadow-lg">
              {freelancer.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900">{freelancer.name}</h1>
                {freelancer.verificationBadge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-indigo-600 font-semibold mt-0.5">{freelancer.title}</p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
                {freelancer.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{freelancer.location}</span>}
                <span className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-500" />{freelancer.rating?.toFixed(1)} ({freelancer.totalReviews} reviews)</span>
                <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{freelancer.completedJobs} jobs</span>
                <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" />${freelancer.hourlyRate}/hr</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/messages" className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-200 transition flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" /> Message
              </Link>
              <Link href="/gigs/create" className="px-4 py-2.5 gradient-bg text-white rounded-xl font-medium text-sm hover:opacity-90 transition shadow-md flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" /> Hire
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white rounded-xl p-1 shadow-sm border border-slate-100">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab ? "gradient-bg text-white shadow-md" : "text-slate-500 hover:text-slate-700"
            }`}>{tab}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
                <h3 className="font-bold text-slate-900 mb-3">About</h3>
                <p className="text-slate-600 leading-relaxed">{freelancer.bio}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
                <h3 className="font-bold text-slate-900 mb-4">Skills</h3>
                <div className="space-y-3">
                  {(freelancer.skills || []).map(s => (
                    <div key={s.name}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{s.name}</span>
                        <span className="text-sm text-indigo-600 font-semibold">{s.level}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full gradient-bg rounded-full transition-all" style={{ width: `${s.level}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {(freelancer.certifications || []).length > 0 && (
                <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-900 mb-4">Certifications</h3>
                  <div className="space-y-3">
                    {(freelancer.certifications || []).map((c, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
                        <Award className="w-8 h-8 text-amber-500" />
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.issuer} · {c.year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "portfolio" && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Portfolio</h3>
              {(freelancer.portfolio || []).length === 0 ? (
                <p className="text-slate-400 text-center py-8">No portfolio items yet</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {(freelancer.portfolio || []).map((p, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-4 card-hover">
                      <div className="w-full h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg mb-3 flex items-center justify-center">
                        <Briefcase className="w-8 h-8 text-indigo-300" />
                      </div>
                      <h4 className="font-semibold text-slate-900">{p.title}</h4>
                      <p className="text-sm text-slate-500 mt-1">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "experience" && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Work Experience</h3>
              {(freelancer.experience || []).length === 0 ? (
                <p className="text-slate-400 text-center py-8">No experience listed</p>
              ) : (
                <div className="space-y-4">
                  {(freelancer.experience || []).map((exp, i) => (
                    <div key={i} className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{exp.title}</h4>
                        <p className="text-sm text-indigo-600 font-medium">{exp.company}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" />{exp.duration}</p>
                        <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No reviews yet</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r.id} className="p-4 bg-slate-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-slate-900 text-sm">{r.reviewerName}</span>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < r.rating ? "text-amber-500 fill-amber-500" : "text-slate-200"}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600">{r.comment}</p>
                      <p className="text-xs text-slate-400 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-emerald-50 rounded-xl">
                <span className="text-sm text-slate-600">Rating</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1"><Star className="w-4 h-4" />{freelancer.rating?.toFixed(1)}</span>
              </div>
              <div className="flex justify-between p-3 bg-blue-50 rounded-xl">
                <span className="text-sm text-slate-600">Jobs Done</span>
                <span className="font-bold text-blue-700">{freelancer.completedJobs}</span>
              </div>
              <div className="flex justify-between p-3 bg-amber-50 rounded-xl">
                <span className="text-sm text-slate-600">Hourly Rate</span>
                <span className="font-bold text-amber-700">${freelancer.hourlyRate}/hr</span>
              </div>
              <div className="flex justify-between p-3 bg-purple-50 rounded-xl">
                <span className="text-sm text-slate-600">Availability</span>
                <span className="font-bold text-purple-700 capitalize">{freelancer.availability}</span>
              </div>
              <div className="flex justify-between p-3 bg-indigo-50 rounded-xl">
                <span className="text-sm text-slate-600">Member Since</span>
                <span className="font-bold text-indigo-700">{new Date(freelancer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
