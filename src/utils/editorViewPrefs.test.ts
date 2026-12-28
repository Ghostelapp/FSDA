import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_EDITOR_VIEW_PREFS,
  EDITOR_HEIGHT_PRESETS,
  EDITOR_PREFS_LIMITS,
  getActiveHeightPreset,
  sanitizeEditorViewPrefs,
} from '../hooks/useEditorViewPrefs';

test('sanitizeEditorViewPrefs clamps out-of-range values and falls back on invalid input', () => {
  assert.deepEqual(sanitizeEditorViewPrefs(null), DEFAULT_EDITOR_VIEW_PREFS);
  assert.deepEqual(sanitizeEditorViewPrefs('corrupted'), DEFAULT_EDITOR_VIEW_PREFS);

  assert.deepEqual(
    sanitizeEditorViewPrefs({
      workspaceHeight: 50,
      splitRatio: 99,
      fontSize: 4,
      wordWrap: 'yes',
      briefCollapsed: true,
    }),
    {
      workspaceHeight: EDITOR_PREFS_LIMITS.minHeight,
      splitRatio: EDITOR_PREFS_LIMITS.maxSplit,
      fontSize: EDITOR_PREFS_LIMITS.minFontSize,
      wordWrap: false,
      briefCollapsed: true,
    }
  );

  assert.deepEqual(
    sanitizeEditorViewPrefs({
      workspaceHeight: 2000,
      splitRatio: 10,
      fontSize: 40,
      wordWrap: true,
      briefCollapsed: false,
    }),
    {
      workspaceHeight: EDITOR_PREFS_LIMITS.maxHeight,
      splitRatio: EDITOR_PREFS_LIMITS.minSplit,
      fontSize: EDITOR_PREFS_LIMITS.maxFontSize,
      wordWrap: true,
      briefCollapsed: false,
    }
  );
});

test('getActiveHeightPreset matches compact, standard, and tall presets cleanly', () => {
  assert.equal(getActiveHeightPreset(EDITOR_HEIGHT_PRESETS.compact), 'compact');
  assert.equal(getActiveHeightPreset(EDITOR_HEIGHT_PRESETS.standard), 'standard');
  assert.equal(getActiveHeightPreset(EDITOR_HEIGHT_PRESETS.tall), 'tall');
  assert.equal(getActiveHeightPreset(520), null);
});
