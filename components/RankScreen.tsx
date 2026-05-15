'use client';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface LeaderboardEntry {
  id: string;
  userId: string;
  uid?: string;
  displayName: string;
  photoURL: string | null;
  maxNumberReached: number;
  score: number;
}

export default function RankScreen() {
  const [topUsers, setTopUsers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(
          collection(db, 'leaderboard'),
          orderBy('score', 'desc'),
          limit(100)
        );
        const querySnapshot = await getDocs(q);
        const users: LeaderboardEntry[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() } as LeaderboardEntry);
        });
        setTopUsers(users);
      } catch (error) {
        console.error("Error fetching leaderboard", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, []);

  return (
    <div className="flex flex-col h-full w-full">
      <div className="p-6 border-b border-white/5 text-center flex flex-col items-center bg-black/20">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">World Ranking</h3>
        <h2 className="text-2xl font-bold text-slate-200 tracking-widest uppercase">글로벌 랭킹</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-24">
        {loading ? (
          <div className="flex justify-center p-10"><div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"/></div>
        ) : (
          <div className="space-y-4">
            {topUsers.map((user, index) => {
              const rank = index + 1;
              const isTop1 = rank === 1;
              const isTop3 = rank <= 3;
              
              return (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "flex items-center justify-between p-4 rounded-xl relative overflow-hidden",
                  isTop1 ? "glass-card ranker-glow" :
                  isTop3 ? "glass-card" :
                  "glass-card opacity-80"
                )}
              >
                
                <div className="flex items-center gap-4 relative z-10 w-full">
                  <div className={cn(
                    "w-8 text-center font-black text-2xl w-8",
                    isTop1 ? "text-amber-400" :
                    rank === 2 ? "text-slate-300" :
                    rank === 3 ? "text-orange-400" :
                    "text-slate-500 text-xl"
                  )}>
                    {rank}
                  </div>
                  
                  {isTop1 && (
                    <div className="w-8 h-8 rounded bg-amber-400/20 border border-amber-400 flex items-center justify-center text-[10px] text-amber-400 flex-shrink-0">👑</div>
                  )}
                  {rank === 2 && (
                    <div className="w-8 h-8 rounded bg-slate-300/20 border border-slate-300 flex items-center justify-center text-[10px] text-slate-300 flex-shrink-0">🥈</div>
                  )}
                  {rank === 3 && (
                    <div className="w-8 h-8 rounded bg-orange-400/20 border border-orange-400 flex items-center justify-center text-[10px] text-orange-400 flex-shrink-0">🥉</div>
                  )}
                  
                  <div className="flex flex-col flex-1 pl-2">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold text-sm",
                        isTop3 ? "text-slate-100" : "text-slate-300"
                      )}>
                        {user.displayName}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      LEVEL: {user.maxNumberReached}
                    </span>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <span className={cn(
                      "font-mono font-black text-xl tracking-tighter",
                      isTop1 ? "text-amber-400" : "text-slate-200"
                    )}>
                      {user.score}
                    </span>
                  </div>
                </div>
              </motion.div>
            )})}
          </div>
        )}

        {topUsers.length === 0 && !loading && (
          <div className="text-center py-20 text-slate-500">
            <p className="text-sm">아직 랭커가 없습니다!<br/>첫 번째 랭커에 도전하세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}
