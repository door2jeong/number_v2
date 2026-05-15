'use client';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
import { Play } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GameScreen() {
  const { user, userProfile } = useAuth();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [nextNumber, setNextNumber] = useState(1);
  const [board, setBoard] = useState<number[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scoreRef = useRef(0);
  const nextNumberRef = useRef(1);

  const startGame = () => {
    setIsPlaying(true);
    setIsGameOver(false);
    setTimeLeft(60);
    setScore(0);
    setNextNumber(1);
    scoreRef.current = 0;
    nextNumberRef.current = 1;
    generateBoard(1);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endGame = async () => {
    setIsPlaying(false);
    setIsGameOver(true);
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (user && userProfile) {
      const finalScore = scoreRef.current;
      const finalMaxNumber = nextNumberRef.current;
      const reachedNumber = Math.max(0, finalMaxNumber - 1);
      
      try {
        const userRef = doc(db, 'users', user.uid);
        await runTransaction(db, async (transaction) => {
           const userDoc = await transaction.get(userRef);
           
           if (!userDoc.exists()) return;
           
           const data = userDoc.data();
           const prevMaxNumber = data.maxNumberReached || 0;
           const prevHighScore = data.highestScore || 0;
           const prevTotalPlays = data.totalPlays || 0;
           
           const newMaxNumber = Math.max(prevMaxNumber, reachedNumber);
           const newHighScore = Math.max(prevHighScore, finalScore);
           
           transaction.update(userRef, {
             maxNumberReached: newMaxNumber,
             highestScore: newHighScore,
             totalPlays: prevTotalPlays + 1,
             updatedAt: serverTimestamp()
           });
           
        });
      } catch (error) {
        console.error("Failed to update user stats", error);
      }

      try {
        const rankRef = doc(db, 'leaderboard', user.uid);
        await runTransaction(db, async (transaction) => {
          const rankDoc = await transaction.get(rankRef);

          if (rankDoc.exists()) {
            const rankData = rankDoc.data();
            const prevScore = rankData.score || 0;
            const prevMaxNumber = rankData.maxNumberReached || 0;

            transaction.update(rankRef, {
              displayName: userProfile.displayName,
              score: Math.max(prevScore, finalScore),
              maxNumberReached: Math.max(prevMaxNumber, reachedNumber),
              updatedAt: serverTimestamp()
            });
          } else {
            transaction.set(rankRef, {
              userId: user.uid,
              displayName: userProfile.displayName,
              maxNumberReached: reachedNumber,
              score: finalScore,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          }
        });
      } catch (error) {
        console.error("Failed to update leaderboard", error);
      }
    }
  };

  const generateBoard = (currentNextNumber: number) => {
    let numbers = [];
    for (let i = 0; i < 9; i++) {
        numbers.push(currentNextNumber + i);
    }
    for (let i = numbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    setBoard(numbers);
  };

  const handleBlockClick = (num: number) => {
    if (!isPlaying || isGameOver) return;
    
    if (num === nextNumber) {
      setScore(prev => {
        const newScore = prev + 10;
        scoreRef.current = newScore;
        return newScore;
      });
      setNextNumber(prev => {
        const next = prev + 1;
        nextNumberRef.current = next;
        generateBoard(next);
        return next;
      });
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-[450px] mx-auto pt-8 px-6 h-full pb-20 overflow-y-auto">
      {/* Game Header: Stats */}
      <div className="flex justify-between items-center w-full mb-10 shrink-0">
        <div className="text-center">
          <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Time Left</div>
          <div className="text-2xl font-bold text-pink-500 neon-pink font-mono">
            00:{timeLeft.toString().padStart(2, '0')}
          </div>
        </div>
        <div className="text-center">
          <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Target</div>
          <div className="text-2xl font-bold text-slate-200 font-mono">
            {nextNumber}
          </div>
        </div>
        <div className="text-center">
          <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Score</div>
          <div className="text-2xl font-bold text-cyan-400 neon-cyan font-mono">
            {score}
          </div>
        </div>
      </div>

      <div className="w-full max-w-[400px] mb-4 shrink-0 min-h-[72px] flex items-center justify-center">
        {isPlaying && !isGameOver ? (
          <div className="flex flex-col items-center pointer-events-none">
            <span className="text-[10px] uppercase text-cyan-400 font-bold tracking-widest mb-1">FIND</span>
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.8 }}
              className="text-cyan-400 neon-cyan font-black italic text-4xl z-10"
            >
              {nextNumber}
            </motion.div>
          </div>
        ) : (
          <div aria-hidden="true" className="h-[56px]" />
        )}
      </div>

      <div className="relative w-full aspect-square max-w-[400px] mb-8 mt-2 shrink-0">
        <div className="grid grid-cols-3 gap-3 w-full h-full">
          {isPlaying && !isGameOver ? (
            board.map((num, i) => (
              <motion.button
                key={`${num}-${i}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={() => handleBlockClick(num)}
                className={cn(
                  "relative flex items-center justify-center rounded-2xl font-mono select-none overflow-hidden touch-manipulation transition-all cursor-pointer",
                  num === nextNumber 
                    ? "tile-active text-5xl font-black" 
                    : "glass-card text-4xl font-bold text-slate-400 hover:border-cyan-500"
                )}
              >
                {num}
              </motion.button>
            ))
          ) : (
            <motion.div 
              key="game-over-screen"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="col-span-3 flex items-center justify-center flex-col h-full glass-card rounded-3xl"
            >
                {isGameOver && (
                  <div className="text-center mb-8">
                    <h2 className="text-pink-500 neon-pink text-3xl font-black italic mb-2 tracking-tighter">TIME'S UP!</h2>
                    <p className="text-slate-300">최종 점수: <span className="font-bold text-cyan-400">{score}</span></p>
                    <p className="text-slate-500 text-sm mt-1">달성 레벨: LV.{nextNumber - 1}</p>
                    {!user && score > 0 && <p className="text-pink-400 text-xs font-bold mt-3">로그인해야 랭킹에 기록됩니다.</p>}
                  </div>
                )}
                
                {!isGameOver && (
                  <div className="text-center mb-6">
                    <p className="text-slate-400 text-sm mb-2 font-bold tracking-widest uppercase">숫최몇에 오신 것을 환영합니다</p>
                    <p className="text-slate-500 text-xs text-balance">60초 안에 1부터 순서대로 숫자를 탭하여<br/>최고 기록에 도전하세요!</p>
                  </div>
                )}
                
                <button
                  onClick={startGame}
                  className="px-10 py-5 bg-cyan-500 text-black font-black text-xl rounded-2xl animate-[pulse_2s_infinite] hover:scale-105 transition-transform flex items-center gap-3"
                >
                  <Play fill="currentColor" size={24} />
                  {isGameOver ? 'PLAY AGAIN' : 'START GAME'}
                </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
