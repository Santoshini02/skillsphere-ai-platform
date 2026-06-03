"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, MapPin, Mail, Phone, Star, Briefcase, DollarSign, Award, CheckCircle2, Edit, Shield, Calendar } from "lucide-react";

interface UserData {
  id: number; name: string; email: string; role: string; avatar?: string;
  location?: string; phone?: string; bio?: string; verified?: boolean;
  twoFactorEnabled?: boolean; createdAt: string;
}
interface Profile {
  title?: string; skills?: Array<{ name: string; level: number }>; hourlyRate?: number;
  availability?: string; rating?: number; totalReviews?: number; completedJobs?: number;
  totalEarnings?: number; verificationBadge?: boolean;
  portfolio?: Array<{ title: string; description: string }>; certifications?: Array<{ name: string; issuer: string; year: number }>;
  experience?: Array<{ title: string; company: string; duration: string; description: string }>;
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      if (data.user.role === "freelancer") {
        fetch(`/api/freelancers?id=${data.user.id}`).then(r => r.json()).then(d => setProfile(d.freelancer || null));
      }
      setLoading(false);
    });
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">My <span className="gradient-text">Profile</span></h1>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden mb-6">
        <div className="gradient-bg h-28" />
        <div className="px-8 pb-6 -mt-10">
          <div className="flex items-end gap-6 mb-6">
            <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center text-white font-bold text-2xl border-4 border-white shadow-lg">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 pb-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
                {user.verified && <CheckCircle2 className="w-5 h-5 text-blue-500" />}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                  user.role === "admin" ? "bg-purple-100 text-purple-700" :
                  user.role === "freelancer" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}>{user.role}</span>
              </div>
              {profile?.title && <p className="text-indigo-600 font-medium text-sm">{profile.title}</p>}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-600"><Mail className="w-4 h-4 text-slate-400" />{user.email}</div>
            {user.location && <div className="flex items-center gap-2 text-slate-600"><MapPin className="w-4 h-4 text-slate-400" />{user.location}</div>}
            {user.phone && <div className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4 text-slate-400" />{user.phone}</div>}
            <div className="flex items-center gap-2 text-slate-600"><Calendar className="w-4 h-4 text-slate-400" />Joined {new Date(user.createdAt).toLocaleDateString()}</div>
          </div>

          {user.bio && <p className="text-slate-600 mt-4 text-sm leading-relaxed">{user.bio}</p>}
        </div>
      </div>

      {/* Security */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 mb-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-indigo-600" /> Security Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div><p className="font-medium text-sm">Email Verification</p><p className="text-xs text-slate-500">Verify your email address</p></div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.verified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
              {user.verified ? "Verified ✓" : "Pending"}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div><p className="font-medium text-sm">Two-Factor Authentication</p><p className="text-xs text-slate-500">Add extra security to your account</p></div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.twoFactorEnabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
              {user.twoFactorEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div><p className="font-medium text-sm">Password</p><p className="text-xs text-slate-500">Last changed recently</p></div>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Strong</span>
          </div>
        </div>
      </div>

      {/* Freelancer Stats */}
      {user.role === "freelancer" && profile && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 text-center">
              <Star className="w-6 h-6 mx-auto text-amber-500 mb-1" />
              <p className="text-2xl font-bold text-slate-900">{profile.rating?.toFixed(1)}</p>
              <p className="text-xs text-slate-500">Rating</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 text-center">
              <Briefcase className="w-6 h-6 mx-auto text-indigo-500 mb-1" />
              <p className="text-2xl font-bold text-slate-900">{profile.completedJobs}</p>
              <p className="text-xs text-slate-500">Jobs Done</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 text-center">
              <DollarSign className="w-6 h-6 mx-auto text-emerald-500 mb-1" />
              <p className="text-2xl font-bold text-slate-900">${(profile.totalEarnings || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Earned</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 text-center">
              <Award className="w-6 h-6 mx-auto text-purple-500 mb-1" />
              <p className="text-2xl font-bold text-slate-900">{profile.totalReviews}</p>
              <p className="text-xs text-slate-500">Reviews</p>
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 mb-6">
            <h3 className="font-bold text-slate-900 mb-4">Skills & Proficiency</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {(profile.skills || []).map(s => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-700 w-28 truncate">{s.name}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full gradient-bg rounded-full" style={{ width: `${s.level}%` }} />
                  </div>
                  <span className="text-xs text-indigo-600 font-semibold w-8 text-right">{s.level}%</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Quick Links */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/dashboard" className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 card-hover text-center">
          <Briefcase className="w-8 h-8 mx-auto text-indigo-500 mb-2" />
          <p className="font-semibold text-slate-900 text-sm">Dashboard</p>
        </Link>
        <Link href="/payments" className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 card-hover text-center">
          <DollarSign className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
          <p className="font-semibold text-slate-900 text-sm">Payments</p>
        </Link>
        <Link href="/notifications" className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 card-hover text-center">
          <Star className="w-8 h-8 mx-auto text-amber-500 mb-2" />
          <p className="font-semibold text-slate-900 text-sm">Notifications</p>
        </Link>
      </div>
    </div>
  );
}
