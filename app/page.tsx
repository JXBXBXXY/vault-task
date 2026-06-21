'use client';

import { useEffect, useRef, useState } from 'react';

type Quest = {
  id: number;
  title: string;
  status: 'Active' | 'Completed';
  reward: number;
};

export default function Home() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [newQuest, setNewQuest] = useState('');
  const [addQuestMessage, setAddQuestMessage] = useState('READY');
  const [earnedXp, setEarnedXp] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [levelUpFlash, setLevelUpFlash] = useState(false);
  const previousLevelRef = useRef(1);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const isProduction = process.env.NODE_ENV === 'production';
    const isSecure = window.location.protocol === 'https:';

    if (isProduction && isSecure) {
      navigator.serviceWorker.register('/sw.js');
      return;
    }

    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });

    if ('caches' in window) {
      caches.keys().then((cacheNames) => {
        cacheNames.forEach((cacheName) => caches.delete(cacheName));
      });
    }
  }, []);

  useEffect(() => {
    const savedQuests = localStorage.getItem('vault-task-quests');
    const savedXp = localStorage.getItem('vault-task-earned-xp');
    const savedCompleted = localStorage.getItem('vault-task-completed-count');

    if (savedQuests) {
      const parsedQuests: Quest[] = JSON.parse(savedQuests);
      setQuests(parsedQuests);

      if (savedXp) {
        setEarnedXp(JSON.parse(savedXp));
      }

      if (savedCompleted) {
        setCompletedCount(JSON.parse(savedCompleted));
      } else {
        const migratedXp = parsedQuests
          .filter((quest) => quest.status === 'Completed')
          .reduce((sum, quest) => sum + quest.reward, 0);

        setEarnedXp(migratedXp);
      }
    } else {
      setQuests([
        {
          id: 1,
          title: 'Build VaultTask',
          status: 'Active',
          reward: 100,
        },
        {
          id: 2,
          title: 'Acquire Coffee',
          status: 'Active',
          reward: 5,
        },
      ]);
      setEarnedXp(0);
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem('vault-task-quests', JSON.stringify(quests));
    localStorage.setItem('vault-task-earned-xp', JSON.stringify(earnedXp));
    localStorage.setItem('vault-task-completed-count', JSON.stringify(completedCount));
  }, [quests, earnedXp, completedCount, isLoaded]);

  const completedQuests = completedCount;
  const activeQuests = quests.filter((quest) => quest.status === 'Active');
  const totalXp = earnedXp;
  const level = Math.floor(totalXp / 100) + 1;
  const xpForCurrentLevel = totalXp % 100;
  const xpToNextLevel = 100 - xpForCurrentLevel;
  const xpProgress = xpForCurrentLevel;
  const mood = activeQuests.length === 0 ? 'RESTING' : 'PRODUCTIVE';
  const radiation = activeQuests.length > 5 ? 'HIGH' : activeQuests.length > 2 ? 'MEDIUM' : 'LOW';

  const baseCompanionState =
    completedQuests > activeQuests.length
      ? 'WIN'
      : activeQuests.length > 6
      ? 'GASMASK'
      : activeQuests.length > 3
      ? 'ANGRY'
      : totalXp > 0
      ? 'HAPPY'
      : 'IDLE';

  const companionState = levelUpFlash ? 'WIN' : baseCompanionState;

  const companionImage = {
    HAPPY: '/companion/happy.png',
    ANGRY: '/companion/angry.png',
    GASMASK: '/companion/gasmask.png',
    WIN: '/companion/win.png',
    IDLE: '/companion/idle.png',
  } as const;

  useEffect(() => {
    if (level > previousLevelRef.current) {
      setLevelUpFlash(true);
      const timer = window.setTimeout(() => {
        setLevelUpFlash(false);
      }, 1800);

      previousLevelRef.current = level;
      return () => window.clearTimeout(timer);
    }

    previousLevelRef.current = level;
  }, [level]);

  function addQuest() {
    const questTitle = newQuest.trim();

    if (!questTitle) {
      setAddQuestMessage('ENTER QUEST NAME');
      return;
    }

    const quest: Quest = {
      id: Date.now(),
      title: questTitle,
      status: 'Active',
      reward: 10,
    };

    setQuests((currentQuests) => [quest, ...currentQuests]);
    setNewQuest('');
    setAddQuestMessage(`ADDED: ${questTitle}`);
  }

  function completeQuest(id: number) {
    const questToComplete = quests.find((quest) => quest.id === id);

    if (!questToComplete) return;

    setEarnedXp((currentXp) => currentXp + questToComplete.reward);
    setCompletedCount((current) => current + 1);

    setQuests((currentQuests) =>
      currentQuests.filter((quest) => quest.id !== id)
    );
  }

  function deleteQuest(id: number) {
    setQuests(quests.filter((quest) => quest.id !== id));
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-black px-3 py-4 font-mono text-green-400 sm:px-6">
      <div className={`relative mx-auto w-full max-w-6xl border border-green-500 p-3 shadow-[0_0_30px_rgba(34,197,94,0.45)] sm:p-6 ${levelUpFlash ? 'animate-pulse' : ''}`}>
        {levelUpFlash && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-green-500/10">
            <div className="border border-green-300 bg-black/90 px-6 py-4 text-center shadow-[0_0_35px_rgba(34,197,94,0.8)]">
              <p className="text-xs tracking-[0.4em] text-green-300">VAULT-TEC NOTICE</p>
              <p className="mt-2 text-3xl font-bold text-green-200">LEVEL UP</p>
              <p className="mt-1 text-green-400">LEVEL {level} ACHIEVED</p>
            </div>
          </div>
        )}
        <header className="mb-6 grid gap-5 border-b border-green-500 pb-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
          <div>
            <div className="text-xs tracking-[0.3em] text-green-300">
              VAULT-TEC PERSONAL TERMINAL
            </div>
            <h1 className="mt-2 text-4xl font-bold sm:text-5xl">VaultTask</h1>
            <p className="mt-2 text-sm text-green-300 sm:text-base">
              PERSONAL QUEST MANAGEMENT SYSTEM
            </p>
          </div>

          <div className="border border-green-700 bg-green-950/10 p-4 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
            <div className="mb-3 flex flex-col gap-1 border-b border-green-900 pb-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="text-xs tracking-wider text-green-300">
                VAULTTASK COMPANION
              </p>
              <div className="whitespace-nowrap text-xs tracking-widest text-green-500">
                STATUS: {companionState}
              </div>
            </div>

            <div className="grid items-center gap-4 sm:grid-cols-[150px_1fr] md:grid-cols-[170px_1fr]">
              <div className="flex h-[140px] items-center justify-center overflow-hidden bg-transparent sm:h-[160px] md:h-[170px]">
                <img
                  src={companionImage[companionState]}
                  alt={companionState}
                  className="h-[135px] w-[135px] object-contain mix-blend-screen sm:h-[150px] sm:w-[150px] md:h-[165px] md:w-[165px] [image-rendering:auto]"
                  draggable={false}
                />
              </div>

              <div className="min-w-0 space-y-3 text-sm">
                <div className="grid grid-cols-[90px_1fr] gap-2">
                  <span>MOOD:</span>
                  <span className="text-green-200">{levelUpFlash ? 'CELEBRATING' : mood}</span>
                </div>

                <div className="grid grid-cols-[90px_1fr] gap-2">
                  <span>RADIATION:</span>
                  <span className="text-green-200">{radiation}</span>
                </div>

                <div>
                  <div className="mb-1">ENERGY</div>
                  <div className="h-3 w-full border border-green-700">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${Math.max(25, 100 - activeQuests.length * 8)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-green-900 pt-2 text-center text-[11px] text-green-500">
              COMPANION STATUS CHANGES WITH QUEST PROGRESS
            </div>
          </div>
        </header>

        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="border border-green-700 p-3 sm:p-4">
            <p className="text-xs text-green-300">LEVEL</p>
            <p className="text-2xl sm:text-3xl">{level}</p>

            <div className="mt-3 h-2 overflow-hidden border border-green-700">
              <div
                className="h-full bg-green-500 transition-all duration-700"
                style={{ width: `${xpProgress}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-green-500">
              {xpForCurrentLevel} / 100 XP
            </p>
          </div>
          <div className="border border-green-700 p-3 sm:p-4">
            <p className="text-xs text-green-300">XP</p>
            <p className="text-2xl sm:text-3xl">{totalXp}</p>

            <p className="mt-3 text-xs text-green-500">
              {xpToNextLevel} XP TO NEXT LEVEL
            </p>
          </div>
          <div className="border border-green-700 p-3 sm:p-4">
            <p className="text-xs text-green-300">ACTIVE</p>
            <p className="text-2xl sm:text-3xl">{activeQuests.length}</p>
          </div>
          <div className="border border-green-700 p-3 sm:p-4">
            <p className="text-xs text-green-300">COMPLETED</p>
            <p className="text-2xl sm:text-3xl">{completedQuests}</p>
            {levelUpFlash && (
              <p className="mt-2 animate-pulse text-xs text-green-300">
                LEVEL UP ☢
              </p>
            )}
          </div>
        </div>

        <section className="mb-6 border border-green-500 p-3 sm:p-5">
          <p className="mb-3 text-xs text-green-300">NEW QUEST</p>
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              value={newQuest}
              onChange={(event) => setNewQuest(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addQuest();
                }
              }}
              placeholder="Enter quest name..."
              autoComplete="off"
              className="min-w-0 flex-1 border border-green-500 bg-black px-3 py-3 text-green-300 outline-none placeholder:text-green-800 sm:px-4"
            />
            <button
              type="button"
              onClick={addQuest}
              className="shrink-0 touch-manipulation select-none border border-green-500 px-4 py-3 hover:bg-green-900/30 sm:px-5"
            >
              + ADD QUEST
            </button>
          </div>
          <p className="mt-3 text-xs text-green-500">INPUT STATUS: {addQuestMessage}</p>
        </section>

        <section className="space-y-4">
          {quests.map((quest) => (
            <div
              key={quest.id}
              className={`border p-3 sm:p-5 ${
                quest.status === 'Completed'
                  ? 'border-green-900 opacity-50'
                  : 'border-green-500'
              }`}
            >
              <p className="text-xs text-green-300">
                {quest.status === 'Completed' ? 'COMPLETED QUEST' : 'ACTIVE QUEST'}
              </p>
              <div className="flex items-start justify-between gap-3">
                <h2 className="mt-1 min-w-0 break-words text-xl sm:text-2xl">{quest.title}</h2>
                <span className="shrink-0 text-3xl opacity-70 sm:text-5xl">
                  {quest.status === 'Completed' ? '⭐' : '📋'}
                </span>
              </div>
              <p className="mt-3">Status: {quest.status}</p>
              <p>Reward: +{quest.reward} XP</p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {quest.status === 'Active' && (
                  <button
                    onClick={() => completeQuest(quest.id)}
                    className="border border-green-500 px-4 py-3 text-sm hover:bg-green-900/30 sm:py-2 sm:text-base"
                  >
                    COMPLETE +{quest.reward} XP
                  </button>
                )}
                <button
                  onClick={() => deleteQuest(quest.id)}
                  className="border border-green-700 px-4 py-3 text-sm text-green-600 hover:bg-green-900/20 sm:py-2 sm:text-base"
                >
                  DELETE
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}