import React, { useState, useMemo, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import {
  juniorMissionNumber,
  JUNIOR_TRACKS,
  JUNIOR_ROBLOX_MISSIONS,
  JuniorTrackId,
  JuniorMission,
  parseLuauCodeIntoSimConfig,
} from '../data/robloxJuniorData';
import {
  type LinkedRobloxProfile,
  generateRobloxSyncCode,
  generateRobloxStudioPlaceRbxlx,
  lookupRobloxPlayerProfile,
} from '../utils/robloxIntegration';
import { soundManager } from '../utils/audioFx';
import {
  Gamepad2,
  ChevronDown,
  ChevronUp,
  Check,
  Play,
  Download,
  ExternalLink,
  Link2,
  UserCheck,
  Sparkles,
  Blocks,
} from 'lucide-react';

const COMPLETED_JUNIOR_MISSIONS_KEY = 'fsda_junior_roblox_completed_v1';
const LINKED_ROBLOX_PROFILE_KEY = 'fsda_junior_roblox_profile_v1';

interface KidsRobloxModuleCardProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  searchQuery?: string;
  compactDashboardMode?: boolean;
}

export const KidsRobloxModuleCard: React.FC<KidsRobloxModuleCardProps> = ({
  isExpanded,
  onToggleExpand,
  searchQuery = '',
  compactDashboardMode = false,
}) => {
  const { currentUser, setActiveTab, language } = useApp();
  const isEn = language === 'en';

  const [activeTrackFilter, setActiveTrackFilter] = useState<'all' | JuniorTrackId>('all');

  const completedMissionIds = useMemo(() => {
    let localIds: string[] = [];
    try {
      const raw = localStorage.getItem(COMPLETED_JUNIOR_MISSIONS_KEY);
      if (raw) localIds = JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    const claimed = Array.isArray(currentUser?.claimedRewards) ? currentUser.claimedRewards : [];
    const fromCloud = JUNIOR_ROBLOX_MISSIONS.filter((m) =>
      claimed.includes(`junior_roblox_${m.id}`)
    ).map((m) => m.id);
    return Array.from(new Set([...localIds, ...fromCloud]));
  }, [currentUser?.claimedRewards]);

  // Shared Roblox player profile connection state
  const [robloxProfile, setRobloxProfile] = useState<LinkedRobloxProfile>(() => {
    try {
      const saved = localStorage.getItem(LINKED_ROBLOX_PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LinkedRobloxProfile;
        if (parsed && parsed.syncCode) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {
      userId: 0,
      username: '',
      displayName: '',
      avatarUrl: '',
      profileUrl: '',
      customPlaceId: '',
      syncCode: generateRobloxSyncCode(currentUser?.id || currentUser?.name || 'JUNIOR'),
      linkedAt: '',
      verifiedInStudioMissions: [],
    };
  });

  const [robloxInput, setRobloxInput] = useState<string>(() => robloxProfile.username || '');
  const [isConnectingRoblox, setIsConnectingRoblox] = useState<boolean>(false);
  const [connectionStatusMsg, setConnectionStatusMsg] = useState<string | null>(null);

  const handleConnectRoblox = useCallback(async () => {
    const q = robloxInput.trim();
    if (!q) return;
    setIsConnectingRoblox(true);
    try {
      const linked = await lookupRobloxPlayerProfile(
        q,
        robloxProfile.syncCode,
        robloxProfile.customPlaceId || ''
      );
      const merged: LinkedRobloxProfile = {
        ...linked,
        verifiedInStudioMissions: robloxProfile.verifiedInStudioMissions || [],
      };
      setRobloxProfile(merged);
      try {
        localStorage.setItem(LINKED_ROBLOX_PROFILE_KEY, JSON.stringify(merged));
      } catch {
        // ignore storage errors
      }
      setConnectionStatusMsg(
        isEn
          ? `Selected Roblox profile @${merged.username} (ID: ${merged.userId})!`
          : `Wybrano profil Roblox @${merged.username} (ID: ${merged.userId})!`
      );
    } finally {
      setIsConnectingRoblox(false);
    }
  }, [robloxInput, robloxProfile, isEn]);

  const handleOpenMissionInSimulator = useCallback(
    (missionId: string) => {
      soundManager.playClick();
      try {
        localStorage.setItem('fsda_active_junior_mission_id', missionId);
      } catch {
        // ignore storage errors
      }
      setActiveTab('roblox_junior');
    },
    [setActiveTab]
  );

  const handleDownloadMissionRbxlx = useCallback(
    (mission: JuniorMission, e: React.MouseEvent) => {
      e.stopPropagation();
      soundManager.playClick();
      const simCfg = parseLuauCodeIntoSimConfig(
        mission.solutionLuauCode,
        mission.defaultSimConfig
      );
      const xml = generateRobloxStudioPlaceRbxlx(
        mission,
        simCfg,
        mission.solutionLuauCode,
        robloxProfile.syncCode
      );
      const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FSDA-Roblox-Mod16-${mission.id}.rbxlx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setConnectionStatusMsg(
        isEn
          ? `Downloaded 3D world FSDA-Roblox-Mod16-${mission.id}.rbxlx — double-click it to open in Roblox Studio!`
          : `Pobrano świat 3D FSDA-Roblox-Mod16-${mission.id}.rbxlx — kliknij go dwukrotnie, aby otworzyć w Roblox Studio!`
      );
    },
    [robloxProfile.syncCode, isEn]
  );

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JUNIOR_ROBLOX_MISSIONS.filter((m) => {
      if (activeTrackFilter !== 'all' && m.trackId !== activeTrackFilter) return false;
      if (!q) return true;
      return (
        m.titlePl.toLowerCase().includes(q) ||
        m.titleEn.toLowerCase().includes(q) ||
        m.subtitlePl.toLowerCase().includes(q) ||
        m.subtitleEn.toLowerCase().includes(q) ||
        m.ageBadgePl.toLowerCase().includes(q)
      );
    });
  }, [activeTrackFilter, searchQuery]);

  const totalCount = JUNIOR_ROBLOX_MISSIONS.length;
  const completedCount = completedMissionIds.length;
  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isModuleCompleted = totalCount > 0 && completedCount === totalCount;
  const totalXp = useMemo(
    () => JUNIOR_ROBLOX_MISSIONS.reduce((acc, m) => acc + m.xpReward, 0),
    []
  );

  return (
    <section
      id="map-zone-16"
      data-testid="kids-roblox-separate-module-16"
      aria-label={
        isEn
          ? 'Module 16: Kids Game Dev & Roblox Studio Course (Ages 7–16)'
          : 'Osobny Moduł 16: Kurs dla Dzieci — Programowanie Gier i Roblox Studio (7–16 lat)'
      }
      className={`relative scroll-mt-24 rounded-2xl border transition-all overflow-hidden ${
        compactDashboardMode && isExpanded ? 'md:col-span-2 ' : ''
      }${
        isExpanded
          ? 'border-emerald-500/60 bg-slate-900/95 shadow-xl'
          : isModuleCompleted
          ? 'border-emerald-500/40 bg-slate-900/70 hover:border-emerald-400'
          : 'border-emerald-500/35 bg-gradient-to-r from-emerald-950/35 via-slate-900/85 to-cyan-950/30 hover:border-emerald-400/60'
      }`}
    >
      {/* Clickable Module 16 Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="w-full text-left p-3 sm:p-4 flex items-center justify-between gap-3 cursor-pointer select-none group"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl font-mono font-extrabold text-xs sm:text-sm tabular-nums border transition-colors ${
              isModuleCompleted
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : isExpanded
                ? 'bg-emerald-600 border-emerald-400 text-white shadow-md shadow-emerald-950/50'
                : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 group-hover:border-emerald-400'
            }`}
          >
            {isModuleCompleted ? <Check className="h-4 w-4 text-emerald-300" /> : '16'}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 font-extrabold text-emerald-300">
                <Gamepad2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isEn ? 'KIDS & ROBLOX (7–16)' : 'OSOBNY MODUŁ DZIECI & ROBLOX (7–16 LAT)'}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-300 font-semibold">
                {isEn ? '6 Age Levels' : '6 Poziomów Wiekowych'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-white font-bold">
                {completedCount}/{totalCount} {isEn ? 'lessons' : 'lekcji'}
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline font-mono tabular-nums text-amber-300 font-bold">
                +{totalXp} XP
              </span>
            </div>

            <h2 className="text-sm sm:text-base font-extrabold text-white truncate group-hover:text-emerald-300 transition-colors mt-0.5">
              {isEn
                ? 'Module 16: Kids Game Coding, Luau & Live Roblox Studio 3D (.rbxlx)'
                : 'Moduł 16: Kurs dla Dzieci — Programowanie Gier, Luau i Roblox Studio 3D (.rbxlx)'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex flex-col items-end w-24 space-y-1">
            <span className="text-[11px] font-mono font-bold tabular-nums text-emerald-300">
              {completionPercent}%
            </span>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${Math.max(6, completionPercent)}%` }}
              />
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              isExpanded
                ? 'bg-emerald-600/25 border-emerald-500/50 text-emerald-200'
                : 'bg-slate-950 border-emerald-500/35 text-emerald-300 group-hover:text-white group-hover:border-emerald-400'
            }`}
          >
            <span className="hidden md:inline">
              {isExpanded
                ? isEn
                  ? 'Collapse'
                  : 'Zwiń'
                : isEn
                ? `Lessons (${totalCount})`
                : `Lekcje (${totalCount})`}
            </span>
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </div>
      </button>

      {/* EXPANDED MODULE 16 BODY: Direct Roblox Connection Hub + 6 Age Track Filters + 36 Interactive Lessons */}
      {isExpanded && (
        <div className="border-t border-emerald-500/30 bg-slate-950/90 px-3 sm:px-5 py-4 space-y-4">
          {/* Direct Roblox Account & Roblox Studio 3D Integration Panel */}
          <div className="rounded-xl border border-cyan-500/35 bg-gradient-to-r from-cyan-950/35 via-slate-900 to-emerald-950/30 p-3.5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                  <Link2 className="h-3.5 w-3.5 text-cyan-400" />
                  <span>
                    {isEn
                      ? 'LIVE ROBLOX & ROBLOX STUDIO INTEGRATION'
                      : 'POŁĄCZENIE Z ROBLOX & ROBLOX STUDIO NA ŻYWO (.RBXLX)'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isEn
                    ? 'Look up a Roblox player by nickname/ID, download a lesson as a real 3D Roblox Studio place (.rbxlx), or open the interactive 2D Obby Simulator!'
                    : 'Wyszukaj profil gracza Roblox (nick lub ID), pobierz wybraną lekcję jako prawdziwy świat 3D (.rbxlx) do programu Roblox Studio lub uruchom grywalny symulator 2D Obby!'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('roblox_junior')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-md transition-all cursor-pointer"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>
                    {isEn ? 'Open Full Simulator & Luau Studio' : 'Otwórz Pełny Symulator & Edytor Klocków'}
                  </span>
                </button>

                <a
                  href="roblox-studio:1"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/20 hover:bg-indigo-500/30 px-3 py-2 text-xs font-bold text-indigo-200 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-indigo-300" />
                  <span>{isEn ? 'Launch Roblox Studio' : 'Uruchom Roblox Studio'}</span>
                </a>
              </div>
            </div>

            {/* Roblox Account Link Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={robloxInput}
                  onChange={(e) => setRobloxInput(e.target.value)}
                  placeholder={
                    isEn ? 'Enter Roblox Username or User ID...' : 'Wpisz nick gracza Roblox lub User ID...'
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-56"
                />
                <button
                  type="button"
                  onClick={handleConnectRoblox}
                  disabled={isConnectingRoblox}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-3 py-1.5 text-xs font-extrabold text-white transition-colors cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>
                    {isConnectingRoblox
                      ? isEn
                        ? 'Connecting...'
                        : 'Łączenie...'
                      : robloxProfile.username
                      ? isEn
                        ? 'Update Roblox Account'
                        : 'Zmień Konto Roblox'
                      : isEn
                      ? 'Find Roblox profile'
                      : 'Wyszukaj profil Roblox'}
                  </span>
                </button>

                {robloxProfile.username && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      @{robloxProfile.username} (ID: {robloxProfile.userId}) · Kod: {robloxProfile.syncCode}
                    </span>
                  </span>
                )}
              </div>

              {/^\d+$/.test(robloxProfile.customPlaceId || '') && robloxProfile.customPlaceId !== '1818' && <a
                href={`roblox://placeId=${encodeURIComponent(robloxProfile.customPlaceId || '')}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isEn ? 'Open Roblox Game Client (roblox://)' : 'Otwórz Grę w Aplikacji Roblox (roblox://)'}
                </span>
              </a>}
            </div>

            {connectionStatusMsg && (
              <p className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-1.5">
                {connectionStatusMsg}
              </p>
            )}
          </div>

          {/* 6 Age Track Filter Pills inside Module 16 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTrackFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activeTrackFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              {isEn ? `All 6 Levels (${totalCount} Lessons)` : `Wszystkie 6 Poziomów (${totalCount} Lekcji)`}
            </button>
            {JUNIOR_TRACKS.map((track) => {
              const count = JUNIOR_ROBLOX_MISSIONS.filter((m) => m.trackId === track.id).length;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveTrackFilter(track.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    activeTrackFilter === track.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  {track.badgeCode} ({count})
                </button>
              );
            })}
          </div>

          {/* 36 Interactive Kids & Roblox Lessons List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filteredMissions.map((mission) => {
              const isDone = completedMissionIds.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  onClick={() => handleOpenMissionInSimulator(mission.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 transition-all cursor-pointer group ${
                    isDone
                      ? 'border-emerald-500/35 bg-emerald-950/20 hover:border-emerald-400'
                      : 'border-slate-800 bg-slate-900/75 hover:border-emerald-500/40 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`flex h-7 min-w-7 px-1 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-extrabold tabular-nums border ${
                        isDone
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-emerald-300'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : mission.trackId === 'blocks_7_10' ? juniorMissionNumber(mission, isEn) : `16.${mission.order}`}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                        <span className="font-bold text-emerald-300">
                          {isEn ? mission.ageBadgeEn : mission.ageBadgePl}
                        </span>
                        <span>·</span>
                        <span className="font-mono">{mission.durationMinutes}m</span>
                        <span>·</span>
                        <span className="font-mono font-bold text-amber-300">+{mission.xpReward} XP</span>
                      </div>
                      <h3 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                        {isEn ? mission.titleEn : mission.titlePl}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleDownloadMissionRbxlx(mission, e)}
                      title={
                        isEn
                          ? 'Download 3D Roblox Studio Place (.rbxlx)'
                          : 'Pobierz Świat 3D do Roblox Studio (.rbxlx)'
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/15 hover:bg-cyan-500/30 px-2 py-1 text-[10px] font-bold text-cyan-200 transition-colors cursor-pointer"
                    >
                      <Download className="h-3 w-3 text-cyan-300" />
                      <span className="hidden sm:inline">.rbxlx</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenMissionInSimulator(mission.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600/25 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/35'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {mission.trackId === 'blocks_7_10' ? (
                        <Blocks className="h-3 w-3 shrink-0" />
                      ) : (
                        <Play className="h-3 w-3 fill-current shrink-0" />
                      )}
                      <span>{isDone ? (isEn ? 'Replay' : 'Powtórz') : 'Start'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
