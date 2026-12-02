import { BridgeMysteryPractice } from './BridgeMysteryPractice';
import { CoinPractice, GuardPractice } from './JuniorPractice';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  juniorMissionNumber,
  JUNIOR_TRACKS,
  JUNIOR_ROBLOX_MISSIONS,
  JuniorTrackId,
  JuniorMission,
  RobloxSimulatorConfig,
  parseLuauCodeIntoSimConfig,
} from '../data/robloxJuniorData';
import { soundManager } from '../utils/audioFx';
import {
  Gamepad2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Trophy,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  Blocks,
  Video,
  HelpCircle,
  Zap,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Wrench,
  Volume2,
  ShieldCheck,
  Rocket,
  Check,
  Youtube,
  Download,
  Upload,
  Link2,
  ExternalLink,
  Copy,
  UserCheck,
  Terminal,
} from 'lucide-react';
import {
  type LinkedRobloxProfile,
  generateRobloxSyncCode,
  generateRobloxStudioPlaceRbxlx,
  generateRobloxStudioBridgeLuauScript,
  parseRobloxStudioFileImport,
  verifyRobloxStudioReceiptOrOutput,
  lookupRobloxPlayerProfile,
} from '../utils/robloxIntegration';

const COMPLETED_JUNIOR_MISSIONS_KEY = 'fsda_junior_roblox_completed_v1';
const LINKED_ROBLOX_PROFILE_KEY = 'fsda_junior_roblox_profile_v1';

const COLOR_SWATCHES: Array<{
  id: RobloxSimulatorConfig['platformColor'];
  labelPl: string;
  labelEn: string;
  hex: string;
  luauName: string;
}> = [
  { id: 'cyan', labelPl: 'Neonowy Błękit', labelEn: 'Neon Cyan', hex: '#06b6d4', luauName: 'Cyan' },
  { id: 'emerald', labelPl: 'Szmaragdowa Zieleń', labelEn: 'Emerald Green', hex: '#10b981', luauName: 'Bright green' },
  { id: 'amber', labelPl: 'Złoty Pomarańcz', labelEn: 'Golden Orange', hex: '#f59e0b', luauName: 'Bright yellow' },
  { id: 'indigo', labelPl: 'Kosmiczny Indygo', labelEn: 'Cosmic Indigo', hex: '#6366f1', luauName: 'Bright blue' },
  { id: 'rose', labelPl: 'Karmazynowy Róż', labelEn: 'Crimson Rose', hex: '#f43f5e', luauName: 'Bright red' },
];

function getPlatformHex(color: RobloxSimulatorConfig['platformColor']): string {
  return COLOR_SWATCHES.find((c) => c.id === color)?.hex || '#06b6d4';
}

export const RobloxJuniorView: React.FC = () => {
  const { currentUser, awardCustomXp, language } = useApp();
  const isEn = language === 'en';

  // Completed missions state (persisted locally + synced via claimedRewards in user profile)
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPLETED_JUNIOR_MISSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const completedMissionIds = useMemo(() => {
    const claimed = Array.isArray(currentUser?.claimedRewards) ? currentUser.claimedRewards : [];
    const fromCloud = JUNIOR_ROBLOX_MISSIONS.filter((m) =>
      claimed.includes(`junior_roblox_${m.id}`)
    ).map((m) => m.id);
    return Array.from(new Set([...localCompletedIds, ...fromCloud]));
  }, [currentUser?.claimedRewards, localCompletedIds]);

  // Collapsible Track Tree state (6 age tracks, auto-opens the track of any deep-linked mission)
  const [selectedMissionId, setSelectedMissionId] = useState<string>(() => {
    try {
      const targetId = localStorage.getItem('fsda_active_junior_mission_id');
      if (targetId && JUNIOR_ROBLOX_MISSIONS.some((m) => m.id === targetId)) {
        return targetId;
      }
    } catch {
      // ignore storage errors
    }
    return JUNIOR_ROBLOX_MISSIONS[0].id;
  });

  const activeMission: JuniorMission = useMemo(
    () => JUNIOR_ROBLOX_MISSIONS.find((m) => m.id === selectedMissionId) || JUNIOR_ROBLOX_MISSIONS[0],
    [selectedMissionId]
  );

  const [expandedTracks, setExpandedTracks] = useState<Record<JuniorTrackId, boolean>>(() => {
    const activeTrack =
      JUNIOR_ROBLOX_MISSIONS.find((m) => m.id === selectedMissionId)?.trackId || 'blocks_7_10';
    return {
      blocks_7_10: activeTrack === 'blocks_7_10',
      roblox_10_14: activeTrack === 'roblox_10_14',
      arcade_12_16: activeTrack === 'arcade_12_16',
      tycoon_13_16: activeTrack === 'tycoon_13_16',
      multiplayer_13_16: activeTrack === 'multiplayer_13_16',
      ai_boss_14_16: activeTrack === 'ai_boss_14_16',
    };
  });

  // Editor mode: 'blocks' (Visual command blocks for 7-10yo) or 'luau' (Roblox Studio Luau Script Editor)
  const [editorMode, setEditorMode] = useState<'blocks' | 'luau'>('blocks');
  const [luauCode, setLuauCode] = useState<string>(activeMission.starterLuauCode);

  // Parsed simulator config from current Luau code
  const simConfig: RobloxSimulatorConfig = useMemo(
    () => parseLuauCodeIntoSimConfig(luauCode, activeMission.defaultSimConfig),
    [luauCode, activeMission.defaultSimConfig]
  );

  // Video Tutorial player state
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [customYoutubeId, setCustomYoutubeId] = useState<string>('');
  const [showCustomVideoInput, setShowCustomVideoInput] = useState<boolean>(false);

  // Kid Explanation, Video, Studio Steps & Quiz tab
  const [bottomPanelTab, setBottomPanelTab] = useState<
    'kid_explain' | 'video' | 'studio_guide' | 'quiz'
  >('kid_explain');
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const quizOrder = useMemo(() => {
    const indices = activeMission.quiz.optionsPl.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, [activeMission]);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Real Roblox Player Profile & Roblox Studio Sync state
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
      customPlaceId: '1818',
      syncCode: generateRobloxSyncCode(currentUser?.id || currentUser?.name || 'JUNIOR'),
      linkedAt: '',
      verifiedInStudioMissions: [],
    };
  });
  const [robloxUsernameInput, setRobloxUsernameInput] = useState<string>(
    () => robloxProfile.username || ''
  );
  const [robloxPlaceIdInput, setRobloxPlaceIdInput] = useState<string>(
    () => robloxProfile.customPlaceId || '1818'
  );
  const [isLookingUpRoblox, setIsLookingUpRoblox] = useState<boolean>(false);
  const [studioReceiptInput, setStudioReceiptInput] = useState<string>('');
  const [studioIntegrationNotice, setStudioIntegrationNotice] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(null);
  const [copiedBridgeScript, setCopiedBridgeScript] = useState<boolean>(false);
  const studioFileInputRef = useRef<HTMLInputElement | null>(null);

  const persistRobloxProfile = useCallback((nextProfile: LinkedRobloxProfile) => {
    setRobloxProfile(nextProfile);
    try {
      localStorage.setItem(LINKED_ROBLOX_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  // Playable 2D Roblox Obby Game Engine state
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>({ x: 38, y: 240 });
  const playerVelRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const playerPosRef = useRef<{ x: number; y: number }>({ x: 38, y: 240 });
  const isGroundedRef = useRef<boolean>(false);
  const keysPressedRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });

  const [collectedCoinIndices, setCollectedCoinIndices] = useState<number[]>([]);
  const collectedCoinsRef = useRef<number[]>([]);
  const [playerHealth, setPlayerHealth] = useState<number>(100);
  const [reachedTrophy, setReachedTrophy] = useState<boolean>(false);
  const [bridgeSolid, setBridgeSolid] = useState<boolean>(true);
  const bridgeSolidRef = useRef<boolean>(true);
  const [gameStatusMessage, setGameStatusMessage] = useState<string | null>(null);

  const resetObbyGame = useCallback(() => {
    const start = { x: 38, y: 235 };
    playerPosRef.current = start;
    playerVelRef.current = { vx: 0, vy: 0 };
    isGroundedRef.current = false;
    collectedCoinsRef.current = [];
    setPlayerPos(start);
    setCollectedCoinIndices([]);
    setPlayerHealth(100);
    setReachedTrophy(false);
    setGameStatusMessage(null);
  }, []);

  // Reset mission state when switching mission
  useEffect(() => {
    setLuauCode(activeMission.starterLuauCode);
    setActiveSlideIndex(0);
    setIsVideoPlaying(false);
    setSelectedQuizAnswer(null);
    setQuizSubmitted(false);
    setEditorMode(activeMission.trackId === 'blocks_7_10' ? 'blocks' : 'luau');
    resetObbyGame();
  }, [activeMission, resetObbyGame]);

  // Video tutorial auto-advance timer
  useEffect(() => {
    if (!isVideoPlaying) return;
    const slidesCount = activeMission.videoSlides.length;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => {
        if (prev + 1 >= slidesCount) {
          setIsVideoPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isVideoPlaying, activeMission.videoSlides.length]);

  // Bridge blinking loop if simConfig.vanishingBridgeEnabled is true
  useEffect(() => {
    if (!simConfig.vanishingBridgeEnabled) {
      setBridgeSolid(true);
      bridgeSolidRef.current = true;
      return;
    }
    const interval = window.setInterval(() => {
      setBridgeSolid((prev) => {
        const next = !prev;
        bridgeSolidRef.current = next;
        return next;
      });
    }, 1800);
    return () => window.clearInterval(interval);
  }, [simConfig.vanishingBridgeEnabled]);

  // Obby Stage geometry (in 600 x 320 logical coordinate space)
  const platforms = useMemo(
    () => [
      { id: 'start', x: 15, y: 270, w: 115, h: 18, isBridge: false },
      { id: 'step1', x: 165, y: 222, w: 95, h: 16, isBridge: false },
      { id: 'bridge', x: 290, y: 174, w: 105, h: 16, isBridge: true },
      { id: 'goal', x: 430, y: 122, w: 145, h: 18, isBridge: false },
    ],
    []
  );

  const coinsList = useMemo(() => {
    const baseCoins = [
      { x: 75, y: 242 },
      { x: 210, y: 192 },
      { x: 342, y: 144 },
      { x: 470, y: 92 },
      { x: 510, y: 92 },
    ];
    return baseCoins.slice(0, Math.max(1, Math.min(5, simConfig.coinsGoal)));
  }, [simConfig.coinsGoal]);

  const trophyPos = { x: 535, y: 88 };
  const lavaRect = { x: 132, y: 298, w: 450, h: 22 };

  // Check if current simConfig fulfills the mission's targetSimCheck criteria
  const targetCheckResult = useMemo(
    () => activeMission.targetSimCheck(simConfig, luauCode),
    [activeMission, simConfig, luauCode]
  );
  const isCodeGoalSatisfied = targetCheckResult.passed;

  const markMissionCompleted = useCallback(
    (mission: JuniorMission, sourceLabel: string) => {
      const rewardKey = `junior_roblox_${mission.id}`;
      awardCustomXp(
        mission.xpReward,
        `${isEn ? 'Junior & Roblox Mission' : 'Misja Junior & Roblox'}: ${
          isEn ? mission.titleEn : mission.titlePl
        } (${sourceLabel})`,
        rewardKey,
        { missionId: mission.id, trackId: mission.trackId }
      );
      setLocalCompletedIds((prev) => {
        if (prev.includes(mission.id)) return prev;
        const updated = [...prev, mission.id];
        try {
          localStorage.setItem(COMPLETED_JUNIOR_MISSIONS_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage quota errors
        }
        return updated;
      });
    },
    [awardCustomXp, isEn]
  );

  // Download real 3D Roblox Studio Place (.rbxlx) or Luau Script (.lua)
  const handleDownloadRobloxStudioPlace = useCallback(
    (format: 'rbxlx' | 'lua') => {
      soundManager.playClick();
      const safeSlug = activeMission.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      const content =
        format === 'rbxlx'
          ? generateRobloxStudioPlaceRbxlx(
              activeMission,
              simConfig,
              luauCode,
              robloxProfile.syncCode
            )
          : `${luauCode}\n\n${generateRobloxStudioBridgeLuauScript(
              activeMission,
              simConfig,
              robloxProfile.syncCode
            )}`;
      const mimeType =
        format === 'rbxlx' ? 'application/xml;charset=utf-8' : 'text/plain;charset=utf-8';
      const fileName =
        format === 'rbxlx'
          ? `FSDA-Roblox-Obby-${safeSlug}.rbxlx`
          : `FSDA-Roblox-Skrypt-${safeSlug}.lua`;

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStudioIntegrationNotice({
        type: 'success',
        text:
          format === 'rbxlx'
            ? isEn
              ? `Downloaded 3D world "${fileName}"! Double-click it on your computer to open your Obby directly in Roblox Studio.`
              : `Pobrano świat 3D "${fileName}"! Kliknij go dwukrotnie na komputerze, aby otworzyć swoją grę Obby bezpośrednio w Roblox Studio.`
            : isEn
            ? `Downloaded Luau script "${fileName}" with your verification bridge!`
            : `Pobrano skrypt Luau "${fileName}" razem z mostem weryfikacyjnym!`,
      });
    },
    [activeMission, simConfig, luauCode, robloxProfile.syncCode, isEn]
  );

  // Import .rbxlx / .rbxmx / .lua file saved from Roblox Studio back into the course
  const handleImportRobloxStudioFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const content = typeof reader.result === 'string' ? reader.result : '';
        const importResult = parseRobloxStudioFileImport(file.name, content, activeMission);
        setLuauCode(importResult.extractedLuauCode);
        if (importResult.missionPassed) {
          soundManager.playSuccess();
          markMissionCompleted(activeMission, 'Roblox Studio File Import (.rbxlx/.lua)');
          const nextVerified = Array.from(
            new Set([...robloxProfile.verifiedInStudioMissions, activeMission.id])
          );
          persistRobloxProfile({
            ...robloxProfile,
            verifiedInStudioMissions: nextVerified,
          });
        } else {
          soundManager.playClick();
        }
        setStudioIntegrationNotice({
          type: importResult.missionPassed ? 'success' : 'info',
          text: isEn ? importResult.summaryEn : importResult.summaryPl,
        });
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [activeMission, isEn, markMissionCompleted, persistRobloxProfile, robloxProfile]
  );

  // Connect real Roblox Player Profile (username or numeric ID)
  const handleConnectRobloxAccount = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!robloxUsernameInput.trim()) return;
      setIsLookingUpRoblox(true);
      soundManager.playClick();
      try {
        const profile = await lookupRobloxPlayerProfile(
          robloxUsernameInput,
          robloxProfile.syncCode,
          robloxPlaceIdInput.trim() || '1818'
        );
        const merged: LinkedRobloxProfile = {
          ...profile,
          verifiedInStudioMissions: robloxProfile.verifiedInStudioMissions,
        };
        persistRobloxProfile(merged);
        setStudioIntegrationNotice({
          type: 'success',
          text: isEn
            ? `Connected Roblox profile: @${merged.username} (ID: ${merged.userId})! Your pairing code is ${merged.syncCode}.`
            : `Połączono profil gracza Roblox: @${merged.username} (ID: ${merged.userId})! Twój kod parowania z Roblox Studio to ${merged.syncCode}.`,
        });
      } catch (err) {
        setStudioIntegrationNotice({
          type: 'warning',
          text:
            err instanceof Error
              ? err.message
              : isEn
              ? 'Could not resolve Roblox username.'
              : 'Nie udało się wyszukać profilu Roblox.',
        });
      } finally {
        setIsLookingUpRoblox(false);
      }
    },
    [robloxUsernameInput, robloxPlaceIdInput, robloxProfile, persistRobloxProfile, isEn]
  );

  // Verify [FSDA-VERIFIED] receipt copied from Roblox Studio Output console
  const handleVerifyStudioOutputReceipt = useCallback(() => {
    const result = verifyRobloxStudioReceiptOrOutput(
      studioReceiptInput,
      activeMission,
      robloxProfile.syncCode
    );
    if (result.valid && result.missionPassed) {
      soundManager.playSuccess();
      markMissionCompleted(activeMission, 'Roblox Studio Output Sync');
      const nextVerified = Array.from(
        new Set([...robloxProfile.verifiedInStudioMissions, activeMission.id])
      );
      persistRobloxProfile({
        ...robloxProfile,
        verifiedInStudioMissions: nextVerified,
      });
      setStudioIntegrationNotice({
        type: 'success',
        text: isEn ? result.messageEn : result.messagePl,
      });
    } else {
      soundManager.playClick();
      setStudioIntegrationNotice({
        type: result.valid ? 'info' : 'warning',
        text: isEn ? result.messageEn : result.messagePl,
      });
    }
  }, [studioReceiptInput, activeMission, robloxProfile, markMissionCompleted, persistRobloxProfile, isEn]);

  // Keyboard bindings for Arrow keys / WASD / Spacebar (only when not typing inside textarea/input)
  useEffect(() => {
    if (activeMission.practice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressedRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressedRef.current.right = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (e.key === ' ') e.preventDefault();
        keysPressedRef.current.jump = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressedRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressedRef.current.right = false;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keysPressedRef.current.jump = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeMission.practice]);

  // Main 60fps 2D Obby Physics Loop
  useEffect(() => {
    if (activeMission.practice) return;
    let animId: number;

    const stepPhysics = () => {
      const pos = { ...playerPosRef.current };
      const vel = { ...playerVelRef.current };

      const speedFactor = Math.max(12, Math.min(48, simConfig.walkSpeed)) * 0.16;
      if (keysPressedRef.current.left) {
        vel.vx = -speedFactor;
      } else if (keysPressedRef.current.right) {
        vel.vx = speedFactor;
      } else {
        vel.vx *= 0.78;
        if (Math.abs(vel.vx) < 0.08) vel.vx = 0;
      }

      // Jump check
      if (keysPressedRef.current.jump && isGroundedRef.current) {
        const jumpVelocity = Math.max(40, Math.min(125, simConfig.jumpPower)) * 0.125;
        vel.vy = -jumpVelocity;
        isGroundedRef.current = false;
        soundManager.playClick();
      }

      // Apply gravity
      const gravityAccel = 0.42 * Math.max(0.4, Math.min(1.5, simConfig.gravityScale));
      vel.vy = Math.min(12, vel.vy + gravityAccel);

      // Horizontal move
      pos.x = Math.max(8, Math.min(568, pos.x + vel.vx));

      // Vertical move & Platform collision (player feet at pos.y + 28)
      const prevFeetY = playerPosRef.current.y + 28;
      pos.y += vel.vy;
      const newFeetY = pos.y + 28;

      let landed = false;
      if (vel.vy >= 0) {
        for (const plat of platforms) {
          if (plat.isBridge && !bridgeSolidRef.current) {
            continue; // Bridge vanished (CanCollide = false)
          }
          const withinX = pos.x + 20 > plat.x && pos.x + 4 < plat.x + plat.w;
          const crossedTop = prevFeetY <= plat.y + 6 && newFeetY >= plat.y;
          if (withinX && crossedTop) {
            pos.y = plat.y - 28;
            vel.vy = 0;
            landed = true;
            break;
          }
        }
      }

      // Bottom floor / Lava collision
      if (pos.y + 28 >= 298) {
        const inLavaZone = pos.x + 18 > lavaRect.x && pos.x < lavaRect.x + lavaRect.w;
        if (inLavaZone && simConfig.lavaDamageEnabled) {
          // Player touched glowing lava -> respawn!
          soundManager.playClick();
          setPlayerHealth(0);
          setGameStatusMessage(
            isEn
              ? '🔥 Ouch! You touched the Lava block (Health = 0)! Respawning at SpawnLocation...'
              : '🔥 Auć! Dotknąłeś bloku Lawy (Health = 0)! Respawn na punkcie startowym...'
          );
          const respawn = { x: 38, y: 235 };
          playerPosRef.current = respawn;
          playerVelRef.current = { vx: 0, vy: 0 };
          setPlayerPos(respawn);
          window.setTimeout(() => setPlayerHealth(100), 450);
          animId = requestAnimationFrame(stepPhysics);
          return;
        } else {
          // Safe floor if lava is disabled
          pos.y = 298 - 28;
          vel.vy = 0;
          landed = true;
        }
      }

      isGroundedRef.current = landed;

      // Coin collection check
      coinsList.forEach((coin, idx) => {
        if (!collectedCoinsRef.current.includes(idx)) {
          const dx = pos.x + 12 - coin.x;
          const dy = pos.y + 14 - coin.y;
          if (Math.hypot(dx, dy) < 22) {
            collectedCoinsRef.current = [...collectedCoinsRef.current, idx];
            setCollectedCoinIndices([...collectedCoinsRef.current]);
            soundManager.playSuccess();
          }
        }
      });

      // Trophy Goal check
      const distToTrophy = Math.hypot(pos.x + 12 - trophyPos.x, pos.y + 14 - trophyPos.y);
      if (distToTrophy < 26) {
        setReachedTrophy((prev) => {
          if (!prev) {
            soundManager.playLevelUp();
            if (isCodeGoalSatisfied) {
              setGameStatusMessage(
                isEn
                  ? `🏆 VICTORY! You beat "${activeMission.titleEn}" and earned +${activeMission.xpReward} XP!`
                  : `🏆 ZWYCIĘSTWO! Przeszedłeś misję „${activeMission.titlePl}” i zdobywasz +${activeMission.xpReward} XP!`
              );
              markMissionCompleted(activeMission, 'Obby Trophy');
            } else {
              setGameStatusMessage(
                isEn
                  ? `🏆 You reached the trophy! Hint: ${targetCheckResult.hintEn}`
                  : `🏆 Dotarłeś do Pucharu! Wskazówka: ${targetCheckResult.hintPl}`
              );
            }
          }
          return true;
        });
      }

      playerPosRef.current = pos;
      playerVelRef.current = vel;
      setPlayerPos(pos);

      animId = requestAnimationFrame(stepPhysics);
    };

    animId = requestAnimationFrame(stepPhysics);
    return () => cancelAnimationFrame(animId);
  }, [
    simConfig,
    platforms,
    coinsList,
    lavaRect.x,
    lavaRect.w,
    trophyPos.x,
    trophyPos.y,
    activeMission,
    isCodeGoalSatisfied,
    targetCheckResult,
    isEn,
    markMissionCompleted,
  ]);

  // Helper to update Luau code when kids click visual command blocks
  const updateConfigViaBlock = (partial: Partial<RobloxSimulatorConfig>) => {
    soundManager.playClick();
    const merged: RobloxSimulatorConfig = { ...simConfig, ...partial };
    const colorObj =
      COLOR_SWATCHES.find((c) => c.id === merged.platformColor) || COLOR_SWATCHES[0];

    const generatedLuau = `-- Skrypt wygenerowany z Klocków Roblox Junior
local player = game.Players.LocalPlayer
local humanoid = player.Character:WaitForChild("Humanoid")

-- Parametry Bohatera i Świata:
humanoid.JumpPower = ${merged.jumpPower}
humanoid.WalkSpeed = ${merged.walkSpeed}
workspace.ObbyPlatform.BrickColor = BrickColor.new("${colorObj.luauName}")
workspace.LavaBlock.CanTouch = ${merged.lavaDamageEnabled ? 'true' : 'false'}
workspace.VanishingBridge.CanCollide = ${merged.vanishingBridgeEnabled ? 'false' : 'true'}
local CoinsGoal = ${merged.coinsGoal}
workspace.GravityScale = ${merged.gravityScale}
`;
    setLuauCode(generatedLuau);
  };

  const handleTriggerJump = () => {
    keysPressedRef.current.jump = true;
    window.setTimeout(() => {
      keysPressedRef.current.jump = false;
    }, 180);
  };

  const toggleTrack = (trackId: JuniorTrackId) => {
    soundManager.playClick();
    setExpandedTracks((prev) => ({
      ...prev,
      [trackId]: !prev[trackId],
    }));
  };

  const currentSlide =
    activeMission.videoSlides[activeSlideIndex] || activeMission.videoSlides[0];

  const handleQuizSubmit = () => {
    if (selectedQuizAnswer === null) return;
    setQuizSubmitted(true);
    if (selectedQuizAnswer === activeMission.quiz.correctIndex) {
      soundManager.playSuccess();

    } else {
      soundManager.playClick();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Top Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-5 sm:p-7 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-300">
              <Gamepad2 className="h-4 w-4 text-emerald-400" />
              <span>
                {isEn
                  ? 'JUNIOR ACADEMY (AGES 7–16) • ROBLOX STUDIO & LUAU GAME DEV'
                  : 'AKADEMIA JUNIOR (7–16 LAT) • TWORZENIE GIER W ROBLOX STUDIO & LUAU'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isEn
                ? 'Learn Coding by Building Your Own Roblox Obby Game!'
                : 'Ucz się Programowania Tworząc Własną Grę Obby w Stylu Roblox!'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isEn
                ? 'Choose a mission from the interactive skill tree below, watch the animated step-by-step video tutorial, snap visual blocks or edit real Roblox Luau scripts, and test your character live on the obstacle course!'
                : 'Wybierz misję z rozwijanego drzewka poniżej, obejrzyj animowany wideo-tutorial krok po kroku, układaj kolorowe klocki lub pisz prawdziwe skrypty Roblox Luau i od razu testuj swoją postać na torze przeszkód!'}
            </p>
          </div>

          {/* Progress Counter Card */}
          <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3.5 shrink-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Junior Game Dev Progress' : 'Postęp Twórcy Gier Junior'}
              </div>
              <div className="text-lg font-extrabold text-white">
                {completedMissionIds.length} / {JUNIOR_ROBLOX_MISSIONS.length}{' '}
                <span className="text-xs font-semibold text-emerald-400">
                  ({isEn ? 'Missions Completed' : 'Ukończonych Misji'})
                </span>
              </div>
              <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                  style={{
                    width: `${Math.round(
                      (completedMissionIds.length / JUNIOR_ROBLOX_MISSIONS.length) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Direct Roblox & Roblox Studio Live Connection Bar inside Hero */}
        <div className="relative z-10 mt-5 pt-4 border-t border-indigo-500/25 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 px-2.5 py-1 text-[11px] font-extrabold text-cyan-300">
              <Link2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>
                {isEn
                  ? 'ROBLOX & ROBLOX STUDIO CONNECTED'
                  : 'PODPIĘTY ROBLOX & ROBLOX STUDIO (3D .RBXLX)'}
              </span>
            </span>

            {robloxProfile.username ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  @{robloxProfile.username} (ID: {robloxProfile.userId}) · Kod: {robloxProfile.syncCode}
                </span>
              </span>
            ) : (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={robloxUsernameInput}
                  onChange={(e) => setRobloxUsernameInput(e.target.value)}
                  placeholder={isEn ? 'Roblox Nickname or ID...' : 'Wpisz nick lub ID gracza Roblox...'}
                  className="rounded-lg border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-44 sm:w-52"
                />
                <button
                  type="button"
                  onClick={handleConnectRobloxAccount}
                  disabled={isLookingUpRoblox}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-2.5 py-1 text-xs font-extrabold text-white transition-colors cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{isLookingUpRoblox ? '...' : isEn ? 'Connect Roblox' : 'Podepnij Konto Roblox'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadRobloxStudioPlace('rbxlx')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm transition-all cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isEn
                  ? `Download 3D Place (.rbxlx) — Mission #${juniorMissionNumber(activeMission, isEn)}`
                  : `Pobierz Świat 3D (.rbxlx) — Misja #${juniorMissionNumber(activeMission, isEn)}`}
              </span>
            </button>

            <a
              href="roblox-studio:1"
              onClick={() => soundManager.playClick()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/20 hover:bg-indigo-500/30 px-3 py-1.5 text-xs font-bold text-indigo-200 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-indigo-300" />
              <span>{isEn ? 'Launch Roblox Studio' : 'Uruchom Roblox Studio'}</span>
            </a>

            <a
              href={`roblox://placeId=${encodeURIComponent(robloxPlaceIdInput.trim() || '1818')}`}
              onClick={() => soundManager.playClick()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 transition-colors"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-amber-300" />
              <span>{isEn ? 'Play in Roblox App' : 'Graj w Aplikacji Roblox'}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setBottomPanelTab('studio_guide');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-3 py-1.5 text-xs font-bold text-cyan-200 transition-colors cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-300" />
              <span>{isEn ? 'Studio Sync & Output Verifier' : 'Synchronizacja & Weryfikator Output'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 12-Column Grid: Left 4 cols = Collapsible 3-Track Tree | Right 8 cols = Live Game Simulator + Blocks/Luau Editor + Video Tutorial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Collapsible Junior & Roblox Skill Tree */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white">
                  {isEn ? 'Interactive Mission Tree' : 'Drzewko Misji Junior & Roblox'}
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {isEn ? 'Click level to expand' : 'Kliknij poziom, aby rozwinąć'}
              </span>
            </div>

            {/* 3 Collapsible Age Tracks */}
            <div className="space-y-2.5">
              {JUNIOR_TRACKS.map((track) => {
                const trackMissions = JUNIOR_ROBLOX_MISSIONS.filter(
                  (m) => m.trackId === track.id
                );
                const doneInTrack = trackMissions.filter((m) =>
                  completedMissionIds.includes(m.id)
                ).length;
                const isExpanded = expandedTracks[track.id];

                return (
                  <div
                    key={track.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden transition-all"
                  >
                    {/* Track Branch Header */}
                    <button
                      type="button"
                      onClick={() => toggleTrack(track.id)}
                      className="w-full flex items-center justify-between gap-2 p-3 text-left hover:bg-slate-900/80 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${track.accentClass}`}
                          >
                            {isEn ? track.ageRangeEn : track.ageRangePl}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {doneInTrack}/{trackMissions.length} ✓
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white truncate">
                          {isEn ? track.titleEn : track.titlePl}
                        </div>
                      </div>
                      <div className="shrink-0 text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </button>

                    {/* Collapsible Missions inside Track */}
                    {isExpanded && (
                      <div className="border-t border-slate-800/80 px-2.5 py-2 space-y-1.5 bg-slate-950/40">
                        <p className="px-1 text-[11px] text-slate-400 leading-relaxed">
                          {isEn ? track.descEn : track.descPl}
                        </p>
                        {trackMissions.map((mission) => {
                          const isSelected = mission.id === activeMission.id;
                          const isDone = completedMissionIds.includes(mission.id);
                          return (
                            <button
                              key={mission.id}
                              type="button"
                              onClick={() => {
                                soundManager.playClick();
                                setSelectedMissionId(mission.id);
                              }}
                              className={`w-full flex items-center justify-between gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                                isSelected
                                  ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-md'
                                  : 'border-slate-800/90 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className={`flex h-7 min-w-7 px-1 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                                    isDone
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      : isSelected
                                      ? 'bg-indigo-500 text-white'
                                      : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="h-4 w-4" />
                                  ) : (
                                    juniorMissionNumber(mission, isEn)
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold truncate">
                                    {isEn ? mission.titleEn : mission.titlePl}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    +{mission.xpReward} XP •{' '}
                                    {isEn ? mission.ageBadgeEn : mission.ageBadgePl}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? 'text-indigo-400' : 'text-slate-600'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Roblox & Roblox Studio Connection Card in Left Sidebar */}
          <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-cyan-950/20 to-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                <Link2 className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>
                  {isEn
                    ? 'Connected with Roblox Studio'
                    : 'Połączenie z Roblox & Roblox Studio'}
                </span>
              </div>
              <span className="rounded-md bg-cyan-500/15 border border-cyan-500/35 px-2 py-0.5 font-mono text-[10px] font-extrabold text-cyan-200">
                {robloxProfile.syncCode}
              </span>
            </div>

            {robloxProfile.username ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/25 p-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {robloxProfile.avatarUrl ? (
                    <img
                      src={robloxProfile.avatarUrl}
                      alt={robloxProfile.username}
                      className="h-9 w-9 rounded-lg border border-emerald-400/50 bg-slate-900 object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-extrabold text-emerald-300 shrink-0">
                      R!
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">
                      @{robloxProfile.username}
                    </div>
                    <div className="text-[10px] text-emerald-300 truncate">
                      ID: {robloxProfile.userId} ·{' '}
                      {robloxProfile.verifiedInStudioMissions.length}{' '}
                      {isEn ? 'synced in Studio' : 'zliczonych z Roblox Studio'}
                    </div>
                  </div>
                </div>
                <a
                  href={robloxProfile.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-cyan-300 transition-colors shrink-0"
                  title={isEn ? 'Open Roblox Profile' : 'Otwórz profil na Roblox.com'}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {isEn
                  ? 'Export your 3D Obby directly as a .rbxlx file for Roblox Studio, connect your Roblox nickname, or import your saved Roblox Studio file!'
                  : 'Pobierz swoją grę jako gotowy świat 3D (.rbxlx) do Roblox Studio, połącz swój nick gracza Roblox lub wczytaj plik zapisany w Roblox Studio!'}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDownloadRobloxStudioPlace('rbxlx')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-2.5 py-2 text-[11px] font-extrabold text-white transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? 'Export 3D (.rbxlx)' : 'Pobierz 3D (.rbxlx)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBottomPanelTab('studio_guide');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-2 text-[11px] font-extrabold text-cyan-200 transition-colors cursor-pointer"
              >
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? 'Studio Bridge' : 'Most Roblox Studio'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (8 cols): Active Mission Workspace */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Mission Header & Objective Banner */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-lg bg-indigo-500/20 border border-indigo-500/40 px-2.5 py-1 text-xs font-extrabold text-indigo-300">
                  {isEn ? `Mission #${juniorMissionNumber(activeMission, isEn)}` : `Misja #${juniorMissionNumber(activeMission, isEn)}`}
                </span>
                <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-300">
                  +{activeMission.xpReward} XP
                </span>
                {completedMissionIds.includes(activeMission.id) && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isEn ? 'Completed' : 'Ukończona'}
                  </span>
                )}
                {robloxProfile.verifiedInStudioMissions.includes(activeMission.id) && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-2.5 py-1 text-xs font-bold text-cyan-300">
                    <Link2 className="h-3.5 w-3.5" />
                    {isEn ? 'Synced with Roblox Studio' : 'Zintegrowano z Roblox Studio'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadRobloxStudioPlace('rbxlx')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-bold text-emerald-200 transition-colors cursor-pointer"
                  title={
                    isEn
                      ? 'Download ready 3D Obby Place (.rbxlx) and open it directly in Roblox Studio'
                      : 'Pobierz gotowy świat 3D (.rbxlx) i otwórz go dwuklikiem w Roblox Studio'
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {isEn
                      ? 'Open in Roblox Studio (.rbxlx)'
                      : 'Pobierz Świat 3D do Roblox Studio (.rbxlx)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setLuauCode(activeMission.solutionLuauCode);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-300 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {isEn ? 'Load Ready Solution Script' : 'Wczytaj Gotowe Rozwiązanie'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? activeMission.titleEn : activeMission.titlePl}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                {isEn ? activeMission.storyIntroEn : activeMission.storyIntroPl}
              </p>
            </div>

            {/* Kid-Friendly Everyday Analogy Banner */}
            <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/30 p-3 flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-200 leading-relaxed">
                <span className="font-extrabold text-indigo-300">
                  {isEn ? '💡 Imagine it like this: ' : '💡 Wyobraź to sobie tak: '}
                </span>
                {isEn ? activeMission.kidAnalogyEn : activeMission.kidAnalogyPl}
              </div>
            </div>

            {/* Mission Goal Checklist Box */}
            {!activeMission.practice && <div
              className={`flex items-start gap-3 rounded-xl border p-3 ${
                isCodeGoalSatisfied
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-950/25 text-amber-200'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isCodeGoalSatisfied ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Zap className="h-5 w-5 text-amber-400" />
                )}
              </div>
              <div className="text-xs space-y-1">
                <div className="font-extrabold uppercase tracking-wider">
                  {isCodeGoalSatisfied
                    ? isEn
                      ? '✅ Script Goal Ready! Now jump to the Golden Trophy in the game below!'
                      : '✅ Kod misji ustawiony poprawnie! Teraz doskocz postacią do Złotego Pucharu na planszy!'
                    : isEn
                    ? '🎯 Mission Objective:'
                    : '🎯 Cel Twojej Misji:'}
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {isEn ? activeMission.goalDescriptionEn : activeMission.goalDescriptionPl}
                </p>
              </div>
            </div>}
          </div>

          {/* LIVE PLAYABLE ROBLOX OBBY SIMULATOR + DUAL CODING DECK */}
          {activeMission.practice ? <div key={activeMission.id} className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100">
            <h3 className="font-bold">{isEn ? 'Browser experiment' : 'Eksperyment w przeglądarce'}</h3>
            {activeMission.practice === 'bridge'
              ? <BridgeMysteryPractice isEn={isEn} onComplete={() => markMissionCompleted(activeMission, 'Bridge deliveries')} />
              : activeMission.practice === 'coins'
              ? <CoinPractice isEn={isEn} onComplete={() => markMissionCompleted(activeMission, 'Coin experiment')} />
              : <GuardPractice isEn={isEn} onComplete={() => markMissionCompleted(activeMission, 'Guard experiment')} />}
            <label className="block font-bold" htmlFor="practice-script">{isEn ? 'Roblox Studio script' : 'Skrypt do Roblox Studio'}</label>
            <p className="text-sm">{activeMission.practice === 'bridge' ? (isEn ? 'Try changing seconds in the Studio script.' : 'W skrypcie Studio spróbuj zmienić liczbę sekund (seconds).') : isEn ? 'Fill in TODO or load the solution above. Follow the Studio steps below to run this script.' : 'Uzupełnij TODO lub wczytaj rozwiązanie powyżej. Uruchom skrypt według instrukcji w zakładce Roblox Studio.'}</p>
            <textarea id="practice-script" className="w-full rounded-lg bg-slate-950 p-3 font-mono text-sm" rows={12} value={luauCode} onChange={e => setLuauCode(e.target.value)} />
          </div> : <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Playable Obby Canvas (7 cols on XL) */}
            <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 space-y-3 shadow-xl">
              {/* Top HUD inside Game Simulator */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                    {isEn ? 'Roblox Obby Live Test Arena' : 'Symulator Gry Roblox Obby (Na Żywo)'}
                  </span>
                </div>

                {/* Live Leaderstats HUD (Health, Coins, Reset) */}
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-rose-300 font-bold">
                    ❤️ HP: {playerHealth}
                  </span>
                  <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-amber-300 font-bold">
                    🪙 Coins: {collectedCoinIndices.length}/{coinsList.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      resetObbyGame();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-slate-200 font-sans font-bold"
                    title={isEn ? 'Respawn character' : 'Restartuj postać'}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* 2D Obby SVG Viewport (600x320 coordinate space, responsive) */}
              <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-gradient-to-b from-[#090D1A] via-[#0F172A] to-[#1E1B4B]">
                <svg
                  viewBox="0 0 600 320"
                  className="w-full h-56 sm:h-64 md:h-72 select-none block"
                  aria-label="Roblox Obby Game Simulator"
                >
                  <defs>
                    <pattern
                      id="robloxStuds"
                      width="20"
                      height="20"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle cx="10" cy="10" r="1.2" fill="rgba(148, 163, 184, 0.14)" />
                    </pattern>
                  </defs>
                  <rect width="600" height="320" fill="url(#robloxStuds)" />

                  {/* SpawnLocation Pad on Start Platform */}
                  <g transform="translate(30, 263)">
                    <rect
                      x="0"
                      y="0"
                      width="48"
                      height="7"
                      rx="2"
                      fill="#334155"
                      stroke="#94a3b8"
                      strokeWidth="1"
                    />
                    <text
                      x="24"
                      y="-3"
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      SPAWN
                    </text>
                  </g>

                  {/* Platforms */}
                  {platforms.map((plat) => {
                    const isVanished = plat.isBridge && !bridgeSolid;
                    const fillHex = getPlatformHex(simConfig.platformColor);
                    return (
                      <g key={plat.id}>
                        <rect
                          x={plat.x}
                          y={plat.y}
                          width={plat.w}
                          height={plat.h}
                          rx="4"
                          fill={plat.isBridge ? '#38bdf8' : fillHex}
                          fillOpacity={isVanished ? 0.18 : 0.92}
                          stroke={plat.isBridge ? '#bae6fd' : '#ffffff'}
                          strokeOpacity={isVanished ? 0.35 : 0.6}
                          strokeWidth="1.5"
                          strokeDasharray={plat.isBridge ? '5 3' : undefined}
                        />
                        {plat.isBridge && (
                          <text
                            x={plat.x + plat.w / 2}
                            y={plat.y + 11}
                            textAnchor="middle"
                            fill="#0f172a"
                            fontSize="8"
                            fontWeight="bold"
                            fontFamily="monospace"
                          >
                            {isVanished ? 'CanCollide=false' : 'BRIDGE'}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Lava Hazard Floor */}
                  <g>
                    <rect
                      x={lavaRect.x}
                      y={lavaRect.y}
                      width={lavaRect.w}
                      height={lavaRect.h}
                      rx="3"
                      fill={simConfig.lavaDamageEnabled ? '#ef4444' : '#334155'}
                      fillOpacity={simConfig.lavaDamageEnabled ? 0.95 : 0.5}
                      stroke={simConfig.lavaDamageEnabled ? '#fca5a5' : '#64748b'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={lavaRect.x + lavaRect.w / 2}
                      y={lavaRect.y + 14}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {simConfig.lavaDamageEnabled
                        ? '🔥 LAVA (LavaBlock.Touched -> Health = 0)'
                        : 'SAFE FLOOR (LavaBlock.CanTouch = false)'}
                    </text>
                  </g>

                  {/* Collectible Spinning Gold Coins */}
                  {coinsList.map((coin, idx) => {
                    if (collectedCoinIndices.includes(idx)) return null;
                    return (
                      <g key={idx} transform={`translate(${coin.x}, ${coin.y})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r="9"
                          fill="#fbbf24"
                          stroke="#fef08a"
                          strokeWidth="2"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill="#78350f"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          $
                        </text>
                      </g>
                    );
                  })}

                  {/* Golden Trophy Goal on Top Platform */}
                  <g transform={`translate(${trophyPos.x}, ${trophyPos.y})`}>
                    <circle
                      cx="0"
                      cy="8"
                      r="18"
                      fill={reachedTrophy ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.2)'}
                    />
                    <rect
                      x="-10"
                      y="0"
                      width="20"
                      height="16"
                      rx="3"
                      fill="#f59e0b"
                      stroke="#fef08a"
                      strokeWidth="2"
                    />
                    <rect x="-5" y="16" width="10" height="6" fill="#d97706" />
                    <rect x="-9" y="22" width="18" height="4" rx="1" fill="#b45309" />
                    <text
                      x="0"
                      y="-6"
                      textAnchor="middle"
                      fill="#fde68a"
                      fontSize="8"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      META / TROPHY
                    </text>
                  </g>

                  {/* Blocky Roblox Noob Avatar Character */}
                  <g transform={`translate(${playerPos.x}, ${playerPos.y})`}>
                    <rect
                      x="5"
                      y="0"
                      width="14"
                      height="10"
                      rx="2"
                      fill="#facc15"
                      stroke="#fef08a"
                      strokeWidth="1"
                    />
                    <circle cx="9.5" cy="4" r="1" fill="#0f172a" />
                    <circle cx="14.5" cy="4" r="1" fill="#0f172a" />
                    <path
                      d="M 9.5 7 Q 12 8.8 14.5 7"
                      stroke="#0f172a"
                      strokeWidth="1"
                      fill="none"
                    />
                    <rect
                      x="3"
                      y="10"
                      width="18"
                      height="10"
                      rx="1.5"
                      fill="#3b82f6"
                      stroke="#93c5fd"
                      strokeWidth="1"
                    />
                    <rect x="4" y="20" width="7" height="8" rx="1" fill="#22c55e" />
                    <rect x="13" y="20" width="7" height="8" rx="1" fill="#22c55e" />
                  </g>
                </svg>

                {/* Floating Live Property Overlay inside viewport */}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 pointer-events-none">
                  <span className="rounded-md bg-slate-950/85 border border-slate-700/80 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                    JumpPower: {simConfig.jumpPower}
                  </span>
                  <span className="rounded-md bg-slate-950/85 border border-slate-700/80 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                    WalkSpeed: {simConfig.walkSpeed}
                  </span>
                  <span className="rounded-md bg-slate-950/85 border border-slate-700/80 px-2 py-0.5 text-[10px] font-mono text-indigo-300">
                    Gravity: {simConfig.gravityScale}x
                  </span>
                </div>
              </div>

              {/* Game Status Message Banner */}
              {gameStatusMessage && (
                <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/50 px-3.5 py-2 text-xs font-bold text-indigo-200 flex items-center justify-between gap-2">
                  <span>{gameStatusMessage}</span>
                </div>
              )}

              {/* Touch & Mouse On-Screen Gamepad Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onMouseDown={() => {
                      keysPressedRef.current.left = true;
                    }}
                    onMouseUp={() => {
                      keysPressedRef.current.left = false;
                    }}
                    onMouseLeave={() => {
                      keysPressedRef.current.left = false;
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      keysPressedRef.current.left = true;
                    }}
                    onTouchEnd={() => {
                      keysPressedRef.current.left = false;
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 active:bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white select-none transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{isEn ? 'Left (A)' : 'Lewo (A)'}</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={() => {
                      keysPressedRef.current.right = true;
                    }}
                    onMouseUp={() => {
                      keysPressedRef.current.right = false;
                    }}
                    onMouseLeave={() => {
                      keysPressedRef.current.right = false;
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      keysPressedRef.current.right = true;
                    }}
                    onTouchEnd={() => {
                      keysPressedRef.current.right = false;
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 active:bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white select-none transition-colors"
                  >
                    <span>{isEn ? 'Right (D)' : 'Prawo (D)'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onMouseDown={handleTriggerJump}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handleTriggerJump();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 active:scale-95 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg select-none transition-all"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                  <span>{isEn ? 'JUMP! (Space / W)' : 'SKOK! (Spacja / W)'}</span>
                </button>
              </div>
            </div>

            {/* Dual-Mode Coding Deck: Visual Blocks (7-10yo) OR Roblox Luau Script Editor (10-16yo) */}
            <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 flex flex-col justify-between space-y-3 shadow-xl">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="grid grid-cols-2 gap-1.5 w-full rounded-xl bg-slate-950 p-1 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setEditorMode('blocks');
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2.5 text-xs font-bold transition-all ${
                        editorMode === 'blocks'
                          ? 'bg-emerald-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Blocks className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Visual Blocks (7+)' : 'Klocki (7+ lat)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setEditorMode('luau');
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2.5 text-xs font-bold transition-all ${
                        editorMode === 'luau'
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Luau Code (10+)' : 'Kod Luau (10+)'}</span>
                    </button>
                  </div>
                </div>

                {/* MODE A: Visual Command Blocks for Kids */}
                {editorMode === 'blocks' ? (
                  <div className="space-y-3 pt-1">
                    {/* Block 1: JumpPower */}
                    <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                        <span>🦘 KLOCEK: Wysokość Skoku (JumpPower)</span>
                        <span className="font-mono text-white">{simConfig.jumpPower}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[50, 75, 95, 115].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => updateConfigViaBlock({ jumpPower: val })}
                            className={`rounded-lg py-1.5 text-xs font-extrabold transition-all ${
                              simConfig.jumpPower === val
                                ? 'bg-cyan-400 text-slate-950 shadow'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Block 2: WalkSpeed */}
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                        <span>⚡ KLOCEK: Szybkość Biegu (WalkSpeed)</span>
                        <span className="font-mono text-white">{simConfig.walkSpeed}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[16, 22, 28, 36].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => updateConfigViaBlock({ walkSpeed: val })}
                            className={`rounded-lg py-1.5 text-xs font-extrabold transition-all ${
                              simConfig.walkSpeed === val
                                ? 'bg-emerald-400 text-slate-950 shadow'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Block 3: BrickColor */}
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3 space-y-1.5">
                      <div className="text-xs font-bold text-indigo-300">
                        🎨 KLOCEK: Kolor Platform (BrickColor)
                      </div>
                      <div className="flex items-center gap-2">
                        {COLOR_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => updateConfigViaBlock({ platformColor: swatch.id })}
                            title={isEn ? swatch.labelEn : swatch.labelPl}
                            className={`h-7 flex-1 rounded-lg border-2 transition-transform ${
                              simConfig.platformColor === swatch.id
                                ? 'border-white scale-105'
                                : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: swatch.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Block 4: Special Switches (Lava, Blinking Bridge, Space Gravity, Coins) */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateConfigViaBlock({
                            lavaDamageEnabled: !simConfig.lavaDamageEnabled,
                          })
                        }
                        className={`rounded-xl border p-2 text-center text-[11px] font-bold transition-all ${
                          simConfig.lavaDamageEnabled
                            ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        🔥 Lawa: {simConfig.lavaDamageEnabled ? 'WŁ.' : 'WYŁ.'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateConfigViaBlock({
                            vanishingBridgeEnabled: !simConfig.vanishingBridgeEnabled,
                          })
                        }
                        className={`rounded-xl border p-2 text-center text-[11px] font-bold transition-all ${
                          simConfig.vanishingBridgeEnabled
                            ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        🌉 Most: {simConfig.vanishingBridgeEnabled ? 'Miga' : 'Stały'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateConfigViaBlock({
                            gravityScale: simConfig.gravityScale < 0.75 ? 1.0 : 0.65,
                          })
                        }
                        className={`rounded-xl border p-2 text-center text-[11px] font-bold transition-all ${
                          simConfig.gravityScale < 0.75
                            ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        🪐 Kosmos: {simConfig.gravityScale < 0.75 ? '0.65x' : '1.0x'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateConfigViaBlock({
                            coinsGoal: simConfig.coinsGoal >= 5 ? 3 : 5,
                          })
                        }
                        className={`rounded-xl border p-2 text-center text-[11px] font-bold transition-all ${
                          simConfig.coinsGoal >= 5
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        🪙 Monety: {simConfig.coinsGoal} szt.
                      </button>
                    </div>
                  </div>
                ) : (
                  /* MODE B: Real Roblox Studio Luau Script Editor */
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>ServerScriptService / ObbyScript.lua</span>
                      <span className="text-emerald-400">{isEn ? "Luau pattern simulator" : "Symulator wzorców Luau"}</span>
                    </div>
                    <textarea
                      value={luauCode}
                      onChange={(e) => setLuauCode(e.target.value)}
                      rows={10}
                      spellCheck={false}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-cyan-300 focus:border-indigo-500 focus:outline-none leading-relaxed resize-y"
                    />
                  </div>
                )}
              </div>

              {/* Quick Hint Footer inside Editor Card */}
              <div className="rounded-xl bg-slate-950/90 border border-slate-800/80 px-3 py-2 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                <span>
                  {isEn ? targetCheckResult.hintEn : targetCheckResult.hintPl}
                </span>
              </div>
            </div>
          </div>}

          {/* BOTTOM EDUCATIONAL DECK: Kid Explanation & Glossary | Video Tutorial Player | Roblox Studio Step-by-Step Guide | XP Quiz */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/95 overflow-hidden shadow-xl">
            <div className="flex flex-wrap items-center border-b border-slate-800 bg-slate-950/70 px-3 pt-2.5 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBottomPanelTab('kid_explain');
                }}
                className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-3.5 py-2.5 text-xs font-extrabold transition-colors ${
                  bottomPanelTab === 'kid_explain'
                    ? 'border-emerald-500 bg-slate-900 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span>
                  {isEn
                    ? '1. Simple Explanation & Glossary (Ages 7–16)'
                    : '1. Proste Wyjaśnienie i Słowniczek (7–16 lat)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBottomPanelTab('video');
                }}
                className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-3.5 py-2.5 text-xs font-extrabold transition-colors ${
                  bottomPanelTab === 'video'
                    ? 'border-rose-500 bg-slate-900 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Video className="h-4 w-4 text-rose-400" />
                <span>
                  {isEn
                    ? `2. Video Tutorial (${activeMission.durationMinutes} min)`
                    : `2. Wideo-Tutorial (${activeMission.durationMinutes} min)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBottomPanelTab('studio_guide');
                }}
                className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-3.5 py-2.5 text-xs font-extrabold transition-colors ${
                  bottomPanelTab === 'studio_guide'
                    ? 'border-cyan-500 bg-slate-900 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wrench className="h-4 w-4 text-cyan-400" />
                <span>
                  {isEn
                    ? '3. Real Roblox Studio Steps'
                    : '3. Kroki w Roblox Studio na PC'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setBottomPanelTab('quiz');
                }}
                className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-3.5 py-2.5 text-xs font-extrabold transition-colors ${
                  bottomPanelTab === 'quiz'
                    ? 'border-amber-500 bg-slate-900 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <HelpCircle className="h-4 w-4 text-amber-400" />
                <span>
                  {isEn
                    ? '4. Knowledge check'
                    : '4. Sprawdź wiedzę'}
                </span>
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {/* TAB 1: Kid-Friendly Analogy, Glossary, Common Mistake & Parent Tip */}
              {bottomPanelTab === 'kid_explain' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1.5">
                      <div className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>
                          {isEn
                            ? 'Analogy from Games & LEGO (Easy to Understand)'
                            : 'Analogia ze Świata Gier i LEGO (Zrozumiała od razu)'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {isEn ? activeMission.kidAnalogyEn : activeMission.kidAnalogyPl}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5">
                      <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                        <Zap className="h-4 w-4 text-amber-400 shrink-0" />
                        <span>
                          {isEn
                            ? 'Watch Out for This Common Trap!'
                            : '⚠️ Uwaga na częstą pułapkę młodych twórców!'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {isEn ? activeMission.commonMistakeKidEn : activeMission.commonMistakeKidPl}
                      </p>
                    </div>
                  </div>

                  {/* Kid Glossary (3 Visual Cards) */}
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                      {isEn
                        ? '📖 Young Game Creator Glossary (Zero Boring Jargon):'
                        : '📖 Słowniczek Młodego Twórcy Gier (Zero Nudnego Żargonu):'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {activeMission.kidGlossary.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1"
                        >
                          <div className="text-xs font-extrabold text-indigo-300 font-mono">
                            {item.term}
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {isEn ? item.meaningEn : item.meaningPl}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Parent / Mentor Tip */}
                  <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/20 p-3.5 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold text-indigo-300">
                        {isEn
                          ? '👨‍👩‍👧 Note for Parents & Mentors (What Computer Science Skill This Builds):'
                          : '👨‍👩‍👧 Wskazówka dla Rodzica / Mentora (Jaką umiejętność IT buduje ta lekcja):'}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {isEn ? activeMission.parentTipEn : activeMission.parentTipPl}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Interactive Animated Video-Tutorial Player */}
              {bottomPanelTab === 'video' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 text-xs font-bold text-rose-300">
                        🎬 {isEn ? 'Animated Lesson Player' : 'Animowany Odtwarzacz Lekcji Wideo'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {isEn
                          ? `Scene ${activeSlideIndex + 1} of ${activeMission.videoSlides.length}`
                          : `Scena ${activeSlideIndex + 1} z ${activeMission.videoSlides.length}`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCustomVideoInput((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-300"
                    >
                      <Youtube className="h-4 w-4 text-rose-400" />
                      <span>
                        {isEn
                          ? 'Embed Custom YouTube Tutorial'
                          : 'Włącz własny film YouTube (opcjonalnie)'}
                      </span>
                    </button>
                  </div>

                  {showCustomVideoInput && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
                      <label className="block text-xs font-bold text-slate-300">
                        {isEn
                          ? 'Paste a YouTube Video ID or URL:'
                          : 'Wklej link lub ID filmu z YouTube (np. dodatkowy poradnik Roblox Studio):'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customYoutubeId}
                          onChange={(e) => setCustomYoutubeId(e.target.value)}
                          placeholder="np. https://www.youtube.com/watch?v=..."
                          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white"
                        />
                        {customYoutubeId && (
                          <button
                            type="button"
                            onClick={() => setCustomYoutubeId('')}
                            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300"
                          >
                            {isEn ? 'Clear' : 'Wyczyść'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Built-in Interactive Animated Video Tutorial Screen */}
                  <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-950 p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
                          <Volume2 className="h-4 w-4 animate-pulse" />
                          <span>{currentSlide.robloxStudioPath}</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-white">
                          {isEn ? currentSlide.titleEn : currentSlide.titlePl}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {isEn ? currentSlide.narrationEn : currentSlide.narrationPl}
                        </p>
                      </div>

                      {/* Highlighted Luau Snippet Box inside Video Frame */}
                      <div className="rounded-xl border border-indigo-500/40 bg-slate-900/95 px-4 py-3 font-mono text-xs text-emerald-300 shrink-0 shadow-lg">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                          Roblox Studio Code:
                        </div>
                        <pre className="whitespace-pre-wrap">{currentSlide.highlightCode}</pre>
                      </div>
                    </div>

                    {/* Video Player Controls Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 pt-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playClick();
                            setIsVideoPlaying((prev) => !prev);
                          }}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-extrabold text-white shadow transition-colors"
                        >
                          {isVideoPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>{isEn ? 'Pause Tutorial' : 'Pauza'}</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>
                                {isEn ? 'Play Animated Tutorial' : 'Odtwórz Wideo-Lekcję'}
                              </span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Scene Step Dots */}
                      <div className="flex flex-wrap items-center gap-2">
                        {activeMission.videoSlides.map((slide, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setIsVideoPlaying(false);
                              setActiveSlideIndex(idx);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                              activeSlideIndex === idx
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            }`}
                          >
                            {isEn ? `Step ${slide.stepNumber}` : `Krok ${slide.stepNumber}`} (
                            {slide.durationSec}s)
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Full Bidirectional Roblox & Roblox Studio Integration Center */}
              {bottomPanelTab === 'studio_guide' && (
                <div className="space-y-5">
                  {studioIntegrationNotice && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs font-bold flex items-center justify-between gap-3 ${
                        studioIntegrationNotice.type === 'success'
                          ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                          : studioIntegrationNotice.type === 'warning'
                          ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                          : 'border-cyan-500/40 bg-cyan-950/35 text-cyan-200'
                      }`}
                    >
                      <span>{studioIntegrationNotice.text}</span>
                      <button
                        type="button"
                        onClick={() => setStudioIntegrationNotice(null)}
                        className="text-[11px] underline opacity-80 hover:opacity-100 shrink-0"
                      >
                        {isEn ? 'Dismiss' : 'Zamknij'}
                      </button>
                    </div>
                  )}

                  {/* Top 3-Column Integration Grid: 1) Export/Import .rbxlx 3D Place | 2) Connect Roblox Account & Deep-Link Launcher | 3) Studio Output Sync Verifier */}
                  {!activeMission.practice && <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* CARD 1: 3D World (.rbxlx) Export & Bidirectional File Import */}
                    <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1 text-[11px] font-extrabold text-emerald-300">
                            <Download className="h-3.5 w-3.5" />
                            <span>
                              {isEn
                                ? '1. Export & Import 3D World'
                                : '1. Eksport i Import Świata 3D (.rbxlx)'}
                            </span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {isEn
                            ? 'Download a complete, ready-to-play 3D Roblox Studio Place (.rbxlx) containing your Platforms, Lava, Vanishing Bridge, Coins, Trophy, and Luau Script — or upload a saved .rbxlx / .lua file back from Roblox Studio!'
                            : 'Pobierz kompletną mapę 3D (.rbxlx) zawierającą Twoje platformy, lawę, znikający most, monety, puchar i skrypt Luau — albo wczytaj z powrotem plik .rbxlx / .lua zapisany w Roblox Studio!'}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadRobloxStudioPlace('rbxlx')}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2.5 text-xs font-extrabold text-white shadow transition-colors cursor-pointer"
                        >
                          <Download className="h-4 w-4 shrink-0" />
                          <span>
                            {isEn
                              ? 'Download 3D Place for Roblox Studio (.rbxlx)'
                              : 'Pobierz Gotową Grę 3D (.rbxlx)'}
                          </span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadRobloxStudioPlace('lua')}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-2 text-[11px] font-bold text-slate-200 transition-colors cursor-pointer"
                          >
                            <Code2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                            <span>{isEn ? 'Export .lua' : 'Pobierz .lua'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => studioFileInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-2 text-[11px] font-extrabold text-cyan-200 transition-colors cursor-pointer"
                          >
                            <Upload className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                            <span>
                              {isEn ? 'Import .rbxlx/.lua' : 'Wczytaj z Roblox Studio'}
                            </span>
                          </button>
                        </div>

                        <input
                          ref={studioFileInputRef}
                          type="file"
                          accept=".rbxlx,.rbxmx,.lua,.luau,.xml,.txt"
                          onChange={handleImportRobloxStudioFile}
                          className="hidden"
                        />
                      </div>
                    </div>

                    {/* CARD 2: Roblox Player Profile Connector & Direct App Launchers */}
                    <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 px-2.5 py-1 text-[11px] font-extrabold text-cyan-300">
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>
                              {isEn
                                ? '2. Roblox Account & Launcher'
                                : '2. Konto Gracza Roblox i Launcher'}
                            </span>
                          </span>
                        </div>

                        <form onSubmit={handleConnectRobloxAccount} className="space-y-2">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              {isEn
                                ? 'Your Roblox Username or User ID:'
                                : 'Twój Nick z Robloxa lub User ID:'}
                            </label>
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={robloxUsernameInput}
                                onChange={(e) => setRobloxUsernameInput(e.target.value)}
                                placeholder={isEn ? 'e.g. Builderman' : 'np. Builderman lub swój nick'}
                                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
                              />
                              <button
                                type="submit"
                                disabled={isLookingUpRoblox}
                                className="rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-3 py-1.5 text-xs font-extrabold text-white transition-colors cursor-pointer shrink-0"
                              >
                                {isLookingUpRoblox
                                  ? '...'
                                  : isEn
                                  ? 'Connect'
                                  : 'Połącz'}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              {isEn
                                ? 'Roblox Place ID (for direct 3D launch):'
                                : 'Place ID Twojej Mapy Roblox (do uruchomienia):'}
                            </label>
                            <input
                              type="text"
                              value={robloxPlaceIdInput}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setRobloxPlaceIdInput(val);
                                persistRobloxProfile({
                                  ...robloxProfile,
                                  customPlaceId: val || '1818',
                                });
                              }}
                              placeholder="1818"
                              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-mono text-cyan-300 focus:border-cyan-500 focus:outline-none"
                            />
                          </div>
                        </form>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <a
                          href="roblox-studio:1"
                          onClick={() => soundManager.playClick()}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 px-2.5 py-2 text-[11px] font-extrabold text-indigo-200 transition-colors"
                        >
                          <Wrench className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {isEn ? 'Launch Studio App' : 'Odpalić Roblox Studio'}
                          </span>
                        </a>

                        <a
                          href={`roblox://placeId=${encodeURIComponent(
                            robloxProfile.customPlaceId || '1818'
                          )}`}
                          onClick={() => soundManager.playClick()}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-2.5 py-2 text-[11px] font-extrabold text-emerald-200 transition-colors"
                        >
                          <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {isEn ? 'Launch Roblox Map' : 'Odpal Mapę w Roblox'}
                          </span>
                        </a>
                      </div>
                    </div>

                    {/* CARD 3: Roblox Studio Output Console Verification ([FSDA-VERIFIED]) */}
                    <div className="rounded-2xl border border-amber-500/30 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 text-[11px] font-extrabold text-amber-300">
                            <Terminal className="h-3.5 w-3.5" />
                            <span>
                              {isEn
                                ? '3. Verify from Roblox Studio Output'
                                : '3. Weryfikacja z Konsoli Roblox Studio'}
                            </span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {isEn
                            ? 'When you press Play (F5) in Roblox Studio on your downloaded .rbxlx place, copy the [FSDA-VERIFIED]... line from the Output window and paste it below to claim XP!'
                            : 'Gdy klikniesz Play (F5) w Roblox Studio w pobranym świecie .rbxlx, skopiuj z okna Output linijkę [FSDA-VERIFIED]... i wklej ją tutaj, aby zaliczyć misję:'}
                        </p>

                        <textarea
                          value={studioReceiptInput}
                          onChange={(e) => setStudioReceiptInput(e.target.value)}
                          rows={3}
                          placeholder={`[FSDA-VERIFIED]CODE=${robloxProfile.syncCode}|MISSION=${activeMission.id}|JUMP=95|...`}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900 p-2.5 font-mono text-[11px] text-amber-200 focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleVerifyStudioOutputReceipt}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {isEn
                                ? 'Verify Studio Token (+XP)'
                                : 'Zweryfikuj Kod z Roblox Studio (+XP)'}
                            </span>
                          </button>


                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const bridgeCode = generateRobloxStudioBridgeLuauScript(
                              activeMission,
                              simConfig,
                              robloxProfile.syncCode
                            );
                            navigator.clipboard?.writeText(bridgeCode);
                            setCopiedBridgeScript(true);
                            soundManager.playClick();
                            setTimeout(() => setCopiedBridgeScript(false), 2500);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-cyan-300 transition-colors cursor-pointer"
                        >
                          <Copy className="h-3 w-3 shrink-0" />
                          <span>
                            {copiedBridgeScript
                              ? isEn
                                ? '✓ Copied Bridge Script to Clipboard!'
                                : '✓ Skopiowano skrypt mostu do schowka!'
                              : isEn
                              ? 'Copy Bridge Script for Existing Roblox Studio Project'
                              : 'Skopiuj sam skrypt mostu (do własnej mapy w Roblox Studio)'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>}

                  {/* Step-by-Step Roblox Studio Guide on PC/Mac */}
                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                      <BookOpen className="h-4 w-4 text-cyan-400" />
                      <span>
                        {isEn
                          ? 'Step-by-Step Instructions in Real Roblox Studio on PC / Mac:'
                          : 'Instrukcja Krok po Kroku w Prawdziwym Roblox Studio na PC / Mac:'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(isEn
                        ? activeMission.robloxStudioStepsEn
                        : activeMission.robloxStudioStepsPl
                      ).map((stepText, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-xs font-extrabold text-cyan-300">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-200 leading-relaxed">{stepText}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Interactive Mission Quiz */}
              {bottomPanelTab === 'quiz' && (
                <div className="space-y-4">
                  <div className="text-sm font-extrabold text-white">
                    <p className="mb-2 text-xs text-slate-400">{isEn ? "Earn mission XP in the practical task." : "Punkty XP zdobędziesz w zadaniu praktycznym."}</p>
                    {isEn ? activeMission.quiz.questionEn : activeMission.quiz.questionPl}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quizOrder.map(
                      idx => {
                        const optionLabel = (isEn ? activeMission.quiz.optionsEn : activeMission.quiz.optionsPl)[idx];
                        const isSelected = selectedQuizAnswer === idx;
                        const isCorrect = idx === activeMission.quiz.correctIndex;
                        let btnStyle =
                          'border-slate-800 bg-slate-950/80 text-slate-200 hover:border-slate-700';
                        if (quizSubmitted) {
                          if (isCorrect) {
                            btnStyle =
                              'border-emerald-500 bg-emerald-500/20 text-emerald-200';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-200';
                          }
                        } else if (isSelected) {
                          btnStyle = 'border-indigo-500 bg-indigo-500/20 text-white';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setQuizSubmitted(false);
                              setSelectedQuizAnswer(idx);
                            }}
                            className={`rounded-xl border p-3 text-left text-xs font-bold transition-all ${btnStyle}`}
                          >
                            {optionLabel}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      disabled={selectedQuizAnswer === null}
                      onClick={handleQuizSubmit}
                      className="rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
                    >
                      {isEn ? 'Check answer' : 'Sprawdź odpowiedź'}
                    </button>

                    {quizSubmitted && (
                      <p
                        className={`text-xs font-bold ${
                          selectedQuizAnswer === activeMission.quiz.correctIndex
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {isEn
                          ? activeMission.quiz.explanationEn
                          : activeMission.quiz.explanationPl}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
