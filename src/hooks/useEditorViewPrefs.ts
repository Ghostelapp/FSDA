import { useCallback, useEffect, useState } from 'react';

export type EditorHeightPreset = 'compact' | 'standard' | 'tall';

export interface EditorViewPrefs {
  workspaceHeight: number;
  splitRatio: number;
  fontSize: number;
  wordWrap: boolean;
  briefCollapsed: boolean;
}

export const EDITOR_HEIGHT_PRESETS: Record<EditorHeightPreset, number> = {
  compact: 300,
  standard: 440,
  tall: 640,
};

export const EDITOR_PREFS_LIMITS = {
  minHeight: 240,
  maxHeight: 860,
  minSplit: 30,
  maxSplit: 75,
  minFontSize: 11,
  maxFontSize: 18,
} as const;

export const DEFAULT_EDITOR_VIEW_PREFS: EditorViewPrefs = {
  workspaceHeight: EDITOR_HEIGHT_PRESETS.standard,
  splitRatio: 50,
  fontSize: 13,
  wordWrap: false,
  briefCollapsed: false,
};

const STORAGE_KEY = 'fsda_editor_view_prefs_v1';
const SYNC_EVENT = 'fsda:editor-view-prefs-changed';

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeEditorViewPrefs(raw: unknown): EditorViewPrefs {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_EDITOR_VIEW_PREFS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    workspaceHeight: clampNumber(
      Number(obj.workspaceHeight),
      EDITOR_PREFS_LIMITS.minHeight,
      EDITOR_PREFS_LIMITS.maxHeight,
      DEFAULT_EDITOR_VIEW_PREFS.workspaceHeight
    ),
    splitRatio: clampNumber(
      Number(obj.splitRatio),
      EDITOR_PREFS_LIMITS.minSplit,
      EDITOR_PREFS_LIMITS.maxSplit,
      DEFAULT_EDITOR_VIEW_PREFS.splitRatio
    ),
    fontSize: clampNumber(
      Number(obj.fontSize),
      EDITOR_PREFS_LIMITS.minFontSize,
      EDITOR_PREFS_LIMITS.maxFontSize,
      DEFAULT_EDITOR_VIEW_PREFS.fontSize
    ),
    wordWrap: typeof obj.wordWrap === 'boolean' ? obj.wordWrap : DEFAULT_EDITOR_VIEW_PREFS.wordWrap,
    briefCollapsed:
      typeof obj.briefCollapsed === 'boolean'
        ? obj.briefCollapsed
        : DEFAULT_EDITOR_VIEW_PREFS.briefCollapsed,
  };
}

export function getActiveHeightPreset(height: number): EditorHeightPreset | null {
  if (Math.abs(height - EDITOR_HEIGHT_PRESETS.compact) <= 12) return 'compact';
  if (Math.abs(height - EDITOR_HEIGHT_PRESETS.standard) <= 12) return 'standard';
  if (Math.abs(height - EDITOR_HEIGHT_PRESETS.tall) <= 12) return 'tall';
  return null;
}

export function loadEditorViewPrefs(): EditorViewPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_EDITOR_VIEW_PREFS };
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_EDITOR_VIEW_PREFS };
    return sanitizeEditorViewPrefs(JSON.parse(saved));
  } catch {
    return { ...DEFAULT_EDITOR_VIEW_PREFS };
  }
}

function persistEditorViewPrefs(next: EditorViewPrefs) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  window.dispatchEvent(new CustomEvent<EditorViewPrefs>(SYNC_EVENT, { detail: next }));
}

export function useEditorViewPrefs() {
  const [prefs, setPrefs] = useState<EditorViewPrefs>(loadEditorViewPrefs);

  useEffect(() => {
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<EditorViewPrefs>;
      if (custom.detail) {
        setPrefs(sanitizeEditorViewPrefs(custom.detail));
      } else {
        setPrefs(loadEditorViewPrefs());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setPrefs(loadEditorViewPrefs());
      }
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updatePrefs = useCallback(
    (updater: Partial<EditorViewPrefs> | ((prev: EditorViewPrefs) => EditorViewPrefs)) => {
      setPrefs((prev) => {
        const candidate =
          typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        const next = sanitizeEditorViewPrefs(candidate);
        persistEditorViewPrefs(next);
        return next;
      });
    },
    []
  );

  const setHeightPreset = useCallback(
    (preset: EditorHeightPreset) => {
      updatePrefs({ workspaceHeight: EDITOR_HEIGHT_PRESETS[preset] });
    },
    [updatePrefs]
  );

  const adjustFontSize = useCallback(
    (delta: number) => {
      updatePrefs((prev) => ({ ...prev, fontSize: prev.fontSize + delta }));
    },
    [updatePrefs]
  );

  const toggleWordWrap = useCallback(() => {
    updatePrefs((prev) => ({ ...prev, wordWrap: !prev.wordWrap }));
  }, [updatePrefs]);

  const toggleBriefCollapsed = useCallback(() => {
    updatePrefs((prev) => ({ ...prev, briefCollapsed: !prev.briefCollapsed }));
  }, [updatePrefs]);

  const resetPrefs = useCallback(() => {
    const next = { ...DEFAULT_EDITOR_VIEW_PREFS };
    setPrefs(next);
    persistEditorViewPrefs(next);
  }, []);

  const isCustomized =
    prefs.workspaceHeight !== DEFAULT_EDITOR_VIEW_PREFS.workspaceHeight ||
    prefs.splitRatio !== DEFAULT_EDITOR_VIEW_PREFS.splitRatio ||
    prefs.fontSize !== DEFAULT_EDITOR_VIEW_PREFS.fontSize ||
    prefs.wordWrap !== DEFAULT_EDITOR_VIEW_PREFS.wordWrap ||
    prefs.briefCollapsed !== DEFAULT_EDITOR_VIEW_PREFS.briefCollapsed;

  return {
    prefs,
    updatePrefs,
    setHeightPreset,
    adjustFontSize,
    toggleWordWrap,
    toggleBriefCollapsed,
    resetPrefs,
    isCustomized,
  };
}
