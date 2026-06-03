"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Send, MessageSquare, ArrowLeft, User, Circle } from "lucide-react";

interface Partner { id: number; name: string; avatar?: string; role: string; }
interface Message { id: number; senderId: number; receiverId: number; content: string; read: boolean; createdAt: string; }
interface Conversation { partner: Partner; lastMessage: Message; unread: number; }

export default function MessagesPage() {
  const [user, setUser] = useState<{ id: number; name: string; role: string } | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      fetchConversations();
    });
  }, [router]);

  const fetchConversations = async () => {
    const res = await fetch("/api/messages");
    const data = await res.json();
    setConversations(data.conversations || []);
    setLoading(false);
  };

  const selectConversation = async (partner: Partner) => {
    setSelectedPartner(partner);
    const res = await fetch(`/api/messages?userId=${partner.id}`);
    const data = await res.json();
    setChatMessages(data.messages || []);
    setTimeout(() => chatRef.current?.scrollTo(0, chatRef.current.scrollHeight), 100);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || !selectedPartner || !user) return;
    setSending(true);
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: selectedPartner.id, content: newMsg }),
    });
    setNewMsg("");
    // Refresh chat
    const res = await fetch(`/api/messages?userId=${selectedPartner.id}`);
    const data = await res.json();
    setChatMessages(data.messages || []);
    setSending(false);
    setTimeout(() => chatRef.current?.scrollTo(0, chatRef.current.scrollHeight), 100);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">
        <MessageSquare className="w-8 h-8 inline mr-2 text-indigo-600" />
        Messages
      </h1>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden" style={{ height: "calc(100vh - 220px)" }}>
        <div className="flex h-full">
          {/* Conversation List */}
          <div className={`w-full md:w-80 border-r border-slate-100 flex flex-col ${selectedPartner ? "hidden md:flex" : "flex"}`}>
            <div className="p-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">Conversations</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-8 text-center text-slate-400"><MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No conversations yet</p></div>
              ) : conversations.map(conv => (
                <button key={conv.partner.id} onClick={() => selectConversation(conv.partner)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors text-left ${
                    selectedPartner?.id === conv.partner.id ? "bg-indigo-50 border-r-2 border-indigo-500" : ""
                  }`}>
                  <div className="relative">
                    <div className="w-11 h-11 rounded-xl gradient-bg flex items-center justify-center text-white font-bold">
                      {conv.partner.name.charAt(0)}
                    </div>
                    {conv.unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{conv.unread}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900 text-sm truncate">{conv.partner.name}</span>
                      <span className="text-[10px] text-slate-400 flex-shrink-0">{new Date(conv.lastMessage.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{conv.lastMessage.content}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`flex-1 flex flex-col ${selectedPartner ? "flex" : "hidden md:flex"}`}>
            {selectedPartner ? (
              <>
                <div className="flex items-center gap-3 p-4 border-b border-slate-100">
                  <button onClick={() => setSelectedPartner(null)} className="md:hidden p-1"><ArrowLeft className="w-5 h-5" /></button>
                  <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold">{selectedPartner.name.charAt(0)}</div>
                  <div>
                    <p className="font-semibold text-slate-900">{selectedPartner.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{selectedPartner.role}</p>
                  </div>
                </div>
                <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.senderId === user?.id ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                        msg.senderId === user?.id
                          ? "gradient-bg text-white rounded-br-md"
                          : "bg-white text-slate-900 border border-slate-100 rounded-bl-md shadow-sm"
                      }`}>
                        <p>{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${msg.senderId === user?.id ? "text-white/60" : "text-slate-400"}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 flex gap-2">
                  <input type="text" value={newMsg} onChange={e => setNewMsg(e.target.value)}
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-900"
                    placeholder="Type a message..." />
                  <button type="submit" disabled={sending || !newMsg.trim()}
                    className="p-2.5 gradient-bg text-white rounded-xl hover:opacity-90 transition disabled:opacity-50">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400">
                <div className="text-center"><MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" /><p className="font-medium">Select a conversation</p></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
