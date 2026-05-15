'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/hooks/use-auth';
import { Gamepad2, Trophy, MessageSquare, User, Zap, LogIn } from 'lucide-react';
import GameScreen from '@/components/GameScreen';
import ChatScreen from '@/components/ChatScreen';
import RankScreen from '@/components/RankScreen';
import { cn } from '@/lib/utils';

type Tab = 'game' | 'chat' | 'rank' | 'profile';

export default function Home() {
  const { user, userProfile, signInWithGoogle, loading, authError } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('game');
  const [isClient, setIsClient] = useState(false);
  const profileDisplayName = userProfile?.displayName || user?.displayName || '익명 사용자';
  const profilePhotoURL = userProfile?.photoURL || user?.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.uid || 'guest'}`;
  const profileLevel = userProfile?.maxNumberReached || 0;
  const profileScore = userProfile?.highestScore || 0;
  const profileTotalPlays = userProfile?.totalPlays || 0;

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-lg mx-auto bg-[#0a0a0c] relative overflow-hidden text-slate-200 border-x border-white/5 shadow-2xl">
      
      {/* 1. Header */}
      <header className="flex-none pt-safe pb-4 px-6 border-b border-white/5 bg-[#0a0a0c]/80 backdrop-blur-md z-20">
        <div className="flex items-center justify-between pt-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="bg-cyan-500/20 border border-cyan-500/50 p-1.5 rounded-lg rotate-3">
              <Zap size={20} className="text-[#00f3ff] fill-[#00f3ff]" />
            </div>
            <h1 className="logo-font font-normal text-3xl neon-cyan tracking-tighter">
              숫최몇?
            </h1>
          </motion.div>
          {!user && !loading && (
             <button onClick={signInWithGoogle} className="text-sm font-bold text-slate-400 flex items-center gap-1 hover:text-cyan-400 transition-colors">
               <LogIn size={16} /> 로그인
             </button>
          )}
        </div>
        {authError && (
          <p className="mt-3 text-[11px] text-pink-400 font-semibold">{authError}</p>
        )}
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'game' && (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-10 bg-[#0a0a0c]"
            >
              <GameScreen />
            </motion.div>
          )}
          {activeTab === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute inset-0 z-0 bg-[#0a0a0c]"
            >
              <ChatScreen />
            </motion.div>
          )}
          {activeTab === 'rank' && (
            <motion.div
              key="rank"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-0 bg-[#0a0a0c] overflow-y-auto"
            >
               <RankScreen />
            </motion.div>
          )}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-0 bg-[#0a0a0c] flex flex-col items-center p-6 text-center overflow-y-auto pb-32 pt-24"
            >
               <User size={48} className="text-slate-500 mb-4 opacity-50" />
               <h2 className="text-xl font-bold text-slate-200 mb-2">마이페이지</h2>
               {user ? (
                 <div className="flex flex-col items-center gap-2 mt-4 glass-card p-6 rounded-3xl w-full">
                    <img src={profilePhotoURL} className="w-20 h-20 rounded-full mb-2 bg-[#050507] object-cover border border-white/10 shadow-lg" alt="profile" />
                    
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xl text-slate-200">{profileDisplayName}</span>
                      <button 
                        onClick={async () => {
                          const newName = prompt('새로운 닉네임을 입력하세요 (최대 15자):', profileDisplayName);
                          if (newName && newName.trim().length > 0 && newName.trim().length <= 15 && user) {
                            try {
                              const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
                              const { db } = await import('@/lib/firebase');
                              await updateDoc(doc(db, 'users', user.uid), {
                                displayName: newName.trim(),
                                updatedAt: serverTimestamp()
                              });
                              if(profileScore > 0) {
                                await updateDoc(doc(db, 'leaderboard', user.uid), {
                                  displayName: newName.trim(),
                                  updatedAt: serverTimestamp()
                                }).catch(()=> {});
                              }
                            } catch (e) {
                              console.error(e);
                              alert('닉네임 업데이트에 실패했습니다.');
                            }
                          }
                        }}
                        className="text-slate-500 hover:text-cyan-400 transition-colors"
                      >
                         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                      </button>
                    </div>

                    <span className="text-slate-500 text-sm mb-4">{user?.email}</span>
                    <div className="flex gap-4 mt-4 w-full">
                       <div className="flex-1 glass-card p-4 rounded-2xl relative overflow-hidden">
                         <div className="text-xs text-slate-500 font-bold mb-1">최고 레벨</div>
                         <div className="text-2xl font-black text-[#00f3ff] neon-cyan">{profileLevel}</div>
                       </div>
                       <div className="flex-1 glass-card p-4 rounded-2xl relative overflow-hidden">
                         <div className="text-xs text-slate-500 font-bold mb-1">최고 점수</div>
                         <div className="text-2xl font-black text-pink-500 neon-pink">{profileScore}</div>
                       </div>
                    </div>
                    <div className="flex-1 glass-card p-4 rounded-2xl w-full mt-4">
                       <div className="text-xs text-slate-500 font-bold mb-1">총 플레이 횟수</div>
                       <div className="text-xl font-black text-slate-200">{profileTotalPlays}</div>
                    </div>
                    
                    <button 
                      onClick={() => {
                        import('@/hooks/use-auth').then(({useAuth}) => {
                           import('firebase/auth').then(({signOut}) => {
                              import('@/lib/firebase').then(({auth}) => signOut(auth));
                           });
                        });
                      }}
                      className="mt-6 w-full py-3 rounded-2xl border border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/5 font-bold transition-all text-sm flex items-center justify-center gap-2"
                    >
                      <LogIn size={16} className="rotate-180" /> 로그아웃
                    </button>
                 </div>
               ) : (
                 <>
                   <p className="text-slate-400 mb-6 mt-4">로그인 후 플레이 기록을 확인하세요.</p>
                   <button onClick={signInWithGoogle} className="bg-cyan-500 text-black font-bold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-[0_0_15px_rgba(0,243,255,0.3)]">
                     <LogIn size={18} /> Google 계정으로 로그인
                   </button>
                 </>
               )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Floating User Info & Play Button */}
      {activeTab !== 'game' && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="absolute bottom-[80px] left-4 right-4 flex items-center justify-between glass-card p-3 rounded-3xl shadow-2xl z-30"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 p-0.5">
              <div className="w-full h-full bg-[#0a0a0c] rounded-full flex items-center justify-center overflow-hidden">
                 {profilePhotoURL ? (
                    <img src={profilePhotoURL} alt="profile" className="w-full h-full object-cover" />
                 ) : (
                    <User size={20} className="text-slate-300" />
                 )}
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-200 text-sm">{profileDisplayName}</span>
              <div className="flex items-center gap-2 text-[10px] font-bold mt-0.5">
                <span className="text-cyan-400">Level {profileLevel}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">Score {profileScore}</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setActiveTab('game')}
            className="px-6 py-3 bg-cyan-500 text-black font-black rounded-2xl animate-[pulse_2s_infinite] hover:scale-105 transition-transform flex items-center gap-2"
          >
            <Gamepad2 size={18} fill="currentColor" />
            <span>PLAY</span>
          </button>
        </motion.div>
      )}

      {/* 4. Bottom Navigation */}
      <nav className="flex-none bg-[#0a0a0c] border-t border-white/5 pb-safe z-40 relative">
        <div className="flex justify-around items-center h-16 px-2">
          {[
            { id: 'chat', icon: MessageSquare, label: 'CHAT' },
            { id: 'rank', icon: Trophy, label: 'RANK' },
            { id: 'profile', icon: User, label: 'MY' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className="flex flex-col items-center justify-center w-full h-full space-y-1 relative transition-colors"
                style={{ opacity: isActive ? 1 : 0.5 }}
              >
                {isActive ? (
                  <div className="w-5 h-5 bg-cyan-500 rounded-md flex items-center justify-center">
                    <tab.icon size={12} className="text-black" strokeWidth={3} />
                  </div>
                ) : (
                  <div className="w-5 h-5 border-2 border-white rounded-md flex items-center justify-center">
                    <tab.icon size={12} className="text-white" strokeWidth={3} />
                  </div>
                )}
                <span className={cn("text-[10px] font-bold", isActive ? "text-cyan-400" : "text-slate-200")}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

    </div>
  );
}
