"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, CheckCheck, DollarSign, FileText, Star, MessageSquare, AlertTriangle, Briefcase } from "lucide-react";

interface Notification {
  id: number; userId: number; type: string; title: string; message: string;
  read: boolean; link: string; createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
    });
    fetch("/api/notifications").then(r => r.json()).then(data => {
      setNotifications(data.notifications || []);
      setLoading(false);
    });
  }, [router]);

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = async (id: number) => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const typeIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      proposal: <FileText className="w-5 h-5 text-indigo-500" />,
      proposal_accepted: <Briefcase className="w-5 h-5 text-emerald-500" />,
      payment: <DollarSign className="w-5 h-5 text-amber-500" />,
      review: <Star className="w-5 h-5 text-yellow-500" />,
      message: <MessageSquare className="w-5 h-5 text-blue-500" />,
      dispute: <AlertTriangle className="w-5 h-5 text-red-500" />,
      dispute_update: <AlertTriangle className="w-5 h-5 text-orange-500" />,
      gig: <Briefcase className="w-5 h-5 text-purple-500" />,
    };
    return icons[type] || <Bell className="w-5 h-5 text-slate-400" />;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900"><Bell className="w-8 h-8 inline mr-2 text-indigo-600" />Notifications</h1>
          <p className="text-slate-500 mt-1">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition flex items-center gap-1.5">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Bell className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="font-medium">No notifications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {notifications.map(notif => (
              <div key={notif.id}
                onClick={() => { markRead(notif.id); if (notif.link) router.push(notif.link); }}
                className={`flex items-start gap-4 p-5 cursor-pointer hover:bg-slate-50 transition-colors ${
                  !notif.read ? "bg-indigo-50/30 border-l-4 border-indigo-500" : ""
                }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${!notif.read ? "bg-white shadow-sm" : "bg-slate-50"}`}>
                  {typeIcon(notif.type || "")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm truncate ${!notif.read ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>{notif.title}</h3>
                    <span className="text-xs text-slate-400 flex-shrink-0 ml-4">{new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">{notif.message}</p>
                </div>
                {!notif.read && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 flex-shrink-0 mt-1.5" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
