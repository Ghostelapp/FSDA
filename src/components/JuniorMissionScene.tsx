import React from 'react';
import { JuniorMission } from '../data/robloxJuniorData';
import { Compass, Sparkles, Flame, Trees, ShieldCheck } from 'lucide-react';

interface JuniorMissionSceneProps {
  mission: JuniorMission;
  isEn: boolean;
}

export const JuniorMissionScene: React.FC<JuniorMissionSceneProps> = ({ mission, isEn }) => {
  const isForestTrack = mission.trackId === 'forest_99_days';

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        isForestTrack
          ? 'border-emerald-500/35 bg-gradient-to-r from-emerald-950/40 via-slate-900/90 to-amber-950/25'
          : 'border-cyan-500/25 bg-slate-950/60'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              isForestTrack
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                : 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300'
            }`}
          >
            {isForestTrack ? <Flame className="h-5 w-5" /> : <Compass className="h-5 w-5" />}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider ${
                  isForestTrack ? 'text-emerald-300' : 'text-cyan-300'
                }`}
              >
                {isForestTrack
                  ? isEn
                    ? '🌲 99 Days in the Forest • Survival Analogy'
                    : '🌲 Przetrwać 99 Dni w Lesie • Analogia Przetrwania'
                  : isEn
                  ? '💡 Kid-Friendly Analogy'
                  : '💡 Prosta Analogia dla Ciebie'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                <Sparkles className="h-3 w-3 text-amber-400" />
                +{mission.xpReward} XP
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {isEn ? mission.kidAnalogyEn : mission.kidAnalogyPl}
            </p>
          </div>
        </div>

        {isForestTrack && (
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200">
            <Trees className="h-4 w-4 text-emerald-400" />
            <span>{isEn ? 'Campfire Safe Zone' : 'Strefa Światła Obozu'}</span>
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          </div>
        )}
      </div>
    </div>
  );
};
