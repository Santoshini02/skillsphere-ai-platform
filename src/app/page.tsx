"use client";
import Link from "next/link";
import {
  Zap, Search, Shield, Star, Users, Briefcase, TrendingUp,
  ArrowRight, CheckCircle2, Globe, CreditCard, MessageSquare,
  BarChart3, Award, Clock, MapPin,
} from "lucide-react";

const features = [
  { icon: Zap, title: "AI-Powered Matching", desc: "Our intelligent algorithm matches you with the perfect freelancer based on skills, location, and project requirements." },
  { icon: Shield, title: "Secure Escrow Payments", desc: "Funds are held securely in escrow until milestones are completed and approved. Protected transactions for everyone." },
  { icon: Star, title: "Smart Reputation System", desc: "Weighted reputation scores, verified reviews, and fraud detection ensure trustworthy ratings." },
  { icon: MapPin, title: "Hyperlocal Discovery", desc: "Find verified professionals in your area. Location-based search for local talent and projects." },
  { icon: MessageSquare, title: "Real-Time Collaboration", desc: "Instant messaging, file sharing, and project tracking tools to keep everyone aligned." },
  { icon: BarChart3, title: "Analytics & Insights", desc: "Comprehensive dashboards for freelancers and admins with earnings, performance, and growth metrics." },
];

const steps = [
  { num: "01", title: "Post Your Project", desc: "Describe your requirements, set budget, and define milestones." },
  { num: "02", title: "Get AI Recommendations", desc: "Our AI matches you with top-rated local freelancers." },
  { num: "03", title: "Review Proposals", desc: "Compare bids, portfolios, and reviews to find the perfect match." },
  { num: "04", title: "Collaborate & Pay Securely", desc: "Work together with built-in tools and release payments on completion." },
];

const stats = [
  { value: "2,500+", label: "Active Freelancers" },
  { value: "8,400+", label: "Projects Completed" },
  { value: "$4.2M", label: "Payments Processed" },
  { value: "98%", label: "Satisfaction Rate" },
];

const categories = [
  { name: "Web Development", count: 342, emoji: "💻" },
  { name: "UI/UX Design", count: 218, emoji: "🎨" },
  { name: "Mobile Apps", count: 187, emoji: "📱" },
  { name: "Data Science", count: 156, emoji: "📊" },
  { name: "DevOps", count: 128, emoji: "⚙️" },
  { name: "AI & ML", count: 94, emoji: "🤖" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-95" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzEuNjU3IDAgMy0xLjM0MyAzLTNzLTEuMzQzLTMtMy0zLTMgMS4zNDMtMyAzIDEuMzQzIDMgMyAzem0wIDEyYzEuNjU3IDAgMy0xLjM0MyAzLTNzLTEuMzQzLTMtMy0zLTMgMS4zNDMtMyAzIDEuMzQzIDMgMyAzem0tMTIgMGMxLjY1NyAwIDMtMS4zNDMgMy0zcy0xLjM0My0zLTMtMy0zIDEuMzQzLTMgMyAxLjM0MyAzIDMgM3oiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 text-sm mb-8 backdrop-blur-sm">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>NAYODA &mdash; AI-Powered Hyperlocal Freelance Ecosystem</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6">
              Find Top Local Talent
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-pink-200">
                Build Amazing Things
              </span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-3xl mx-auto mb-10 leading-relaxed">
              SkillSphere connects you with verified freelancers in your area using AI-powered matching.
              Secure payments, real-time collaboration, and smart reputation scoring — all in one platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="px-8 py-4 bg-white text-indigo-700 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 flex items-center gap-2"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/gigs"
                className="px-8 py-4 bg-white/10 text-white border border-white/30 rounded-xl font-bold text-lg hover:bg-white/20 transition-all backdrop-blur-sm flex items-center gap-2"
              >
                Browse Projects <Briefcase className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-bg to-transparent" />
      </section>

      {/* Stats */}
      <section className="py-16 -mt-12 relative z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl p-6 text-center shadow-lg border border-slate-100 card-hover">
                <p className="text-3xl md:text-4xl font-extrabold gradient-text">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-1 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              A complete ecosystem designed for modern freelancing with cutting-edge tools and features.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-md border border-slate-100 card-hover group">
                <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mb-6 shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">
                  <f.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Four simple steps to find the perfect freelancer and get your project done.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={step.num} className="relative">
                <div className="text-6xl font-black text-indigo-100 mb-4">{step.num}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-500">{step.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 right-0 transform translate-x-1/2">
                    <ArrowRight className="w-6 h-6 text-indigo-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Popular <span className="gradient-text">Categories</span>
            </h2>
            <p className="text-lg text-slate-500">Explore top skill categories on the platform</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/gigs?category=${encodeURIComponent(cat.name)}`}
                className="bg-white rounded-2xl p-6 text-center shadow-md border border-slate-100 card-hover group"
              >
                <div className="text-4xl mb-3">{cat.emoji}</div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{cat.name}</h3>
                <p className="text-xs text-slate-400">{cat.count} gigs</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="gradient-bg rounded-3xl p-10 md:p-14 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzEuNjU3IDAgMy0xLjM0MyAzLTNzLTEuMzQzLTMtMy0zLTMgMS4zNDMtMyAzIDEuMzQzIDMgMyAzem0wIDEyYzEuNjU3IDAgMy0xLjM0MyAzLTNzLTEuMzQzLTMtMy0zLTMgMS4zNDMtMyAzIDEuMzQzIDMgMyAzem0tMTIgMGMxLjY1NyAwIDMtMS4zNDMgMy0zcy0xLjM0My0zLTMtMy0zIDEuMzQzLTMgMyAxLjM0MyAzIDMgM3oiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Try SkillSphere Now</h2>
              <p className="text-white/80 mb-8 text-lg">Use these demo credentials to explore all features</p>
              <div className="grid md:grid-cols-3 gap-4 mb-8 text-left">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <p className="font-bold text-yellow-200 mb-1">👤 Client</p>
                  <p className="text-sm">john@example.com</p>
                  <p className="text-sm text-white/70">password123</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <p className="font-bold text-green-200 mb-1">💼 Freelancer</p>
                  <p className="text-sm">alex@example.com</p>
                  <p className="text-sm text-white/70">password123</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <p className="font-bold text-pink-200 mb-1">🛡️ Admin</p>
                  <p className="text-sm">admin@skillsphere.com</p>
                  <p className="text-sm text-white/70">password123</p>
                </div>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-700 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all shadow-xl"
              >
                Sign In Now <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">SkillSphere</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                NAYODA &mdash; Intelligent Hyperlocal Freelance Ecosystem powered by AI-driven job matching, milestone payments &amp; smart reputation scoring.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">For Clients</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/gigs" className="hover:text-white transition-colors">Post a Project</Link></li>
                <li><Link href="/freelancers" className="hover:text-white transition-colors">Find Freelancers</Link></li>
                <li><Link href="/gigs" className="hover:text-white transition-colors">Browse Gigs</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">For Freelancers</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/gigs" className="hover:text-white transition-colors">Find Work</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Create Profile</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/admin" className="hover:text-white transition-colors">Admin Panel</Link></li>
                <li><Link href="/disputes" className="hover:text-white transition-colors">Disputes</Link></li>
                <li><Link href="/payments" className="hover:text-white transition-colors">Payments</Link></li>
              </ul>
            </div>
          </div>

          {/* Developer Credit */}
          <div className="border-t border-slate-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                <p className="text-sm text-slate-400">
                  © {new Date().getFullYear()} <span className="text-white font-semibold">SkillSphere</span> by NAYODA. All rights reserved.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Intelligent Hyperlocal Freelance Ecosystem &mdash; Internship Project
                </p>
              </div>
              <div className="flex flex-col items-center md:items-end gap-1">
                <p className="text-sm text-slate-300">
                  Made by{" "}
                  <span className="font-bold gradient-text">Santoshini Nahak</span>
                </p>
                <a
                  href="mailto:santoshini012@gmail.com"
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                >
                  <Globe className="w-3 h-3" />
                  santoshini012@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
