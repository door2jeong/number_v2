'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { MessageSquare, LogIn, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface ChatMessage {
  id: string;
  userId: string;
  uid?: string;
  displayName: string;
  text: string;
  createdAt: any;
  userMaxNumber: number;
}

export default function ChatScreen() {
  const { user, userProfile, signInWithGoogle } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'chats'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
      });
      setMessages(msgs.reverse());
      // Smooth scroll to bottom on new message
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, (error) => {
       console.error("Chat Error", error);
    });

    return () => unsubscribe();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !userProfile || isSending) return;

    setIsSending(true);
    try {
      await addDoc(collection(db, 'chats'), {
        userId: user.uid,
        displayName: userProfile.displayName,
        text: input.trim(),
        createdAt: serverTimestamp(),
        userMaxNumber: userProfile.maxNumberReached || 0
      });
      setInput('');
    } catch (error) {
      console.error("Error sending message", error);
    } finally {
      setIsSending(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 text-center">
        <MessageSquare size={48} className="text-slate-500 mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-slate-200 mb-2">실시간 글로벌 채팅</h2>
        <p className="text-slate-400 mb-6">로그인하고 다른 유저들과 소통해보세요!</p>
        <button 
          onClick={signInWithGoogle}
          className="bg-cyan-500 text-black font-bold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:scale-105 transition-transform"
        >
          <LogIn size={18} /> Google 로그인
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
           <div className="text-center py-10 text-slate-500 text-sm">
             첫 번째 메시지를 보내보세요!
           </div>
        )}
        {messages.map((msg) => {
            const isMe = (msg.userId ?? msg.uid) === user.uid;
            const superRank = msg.userMaxNumber >= 150;
            const topRank = msg.userMaxNumber >= 100 && !superRank;
            return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={cn("flex flex-col max-w-[85%]", isMe ? "self-end items-end ml-auto" : "self-start items-start")}
            >
              {!isMe && (
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  {superRank ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] bg-amber-400 text-black px-1.5 rounded font-bold">RANK 1</span>
                    </div>
                  ) : topRank ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] bg-amber-400/80 text-black px-1.5 rounded font-bold">RANK</span>
                    </div>
                  ) : (
                    <span className="text-[10px] uppercase text-cyan-400 font-bold">LV.{msg.userMaxNumber || 0}</span>
                  )}
                  <span className={cn(
                    "font-bold text-xs",
                    superRank ? "text-amber-400" : topRank ? "text-amber-400" : "text-slate-300"
                  )}>
                    {msg.displayName}
                  </span>
                </div>
              )}

              <div
                className={cn(
                  "px-4 py-3 text-[14px] leading-relaxed relative break-words w-full",
                  isMe 
                    ? "bg-cyan-500 text-black rounded-2xl rounded-tr-sm font-medium" 
                    : superRank
                      ? "glass-card ranker-glow rounded-2xl rounded-tl-sm text-slate-200"
                      : topRank
                        ? "glass-card ranker-glow border-opacity-50 rounded-2xl rounded-tl-sm text-slate-200"
                        : "glass-card rounded-2xl rounded-tl-sm text-slate-300"
                )}
              >
                {msg.text}
              </div>
            </motion.div>
          )})}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      <div className="p-4 bg-white/5 pb-24 border-t border-white/5">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="메시지를 입력하세요..."
            className="w-full bg-black/40 border border-white/10 text-slate-200 placeholder-slate-500 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
            maxLength={100}
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="absolute right-2 p-2 text-cyan-500 disabled:opacity-50 disabled:text-slate-500 transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
