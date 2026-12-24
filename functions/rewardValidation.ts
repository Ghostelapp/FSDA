import { bugs, rewardKey } from '../src/data/debugLab';
import { HTML_STARTER_REWARD, HTML_STARTER_XP, isHtmlStarterSolution } from '../src/data/htmlStarter';
import { checkBug } from '../src/utils/debugChecks';
import { getQuickJS, shouldInterruptAfterDeadline } from 'quickjs-emscripten';
import {
  API_MISSIONS,
  DAILY_CHALLENGES,
  FLASHCARDS_DECK,
  SQL_MISSIONS,
  checkApiMissionCompleted,
  executeSimulatedRequest,
  validateSqlQuerySyntax,
  type ApiRequestInput,
  type HttpMethod,
} from '../src/utils/developerSimulators';
import { getModuleExam } from '../src/data/moduleExams';
import { CAREER_MISSIONS, getCareerMissionExercise } from '../src/data/careerMissionsData';
import { getCareerRewardId } from '../src/utils/careerSimulator';
import { JUNIOR_ROBLOX_MISSIONS, parseLuauCodeIntoSimConfig } from '../src/data/robloxJuniorData';
import { validateExerciseCode } from '../src/utils/codeRunner';

const rewardAmounts = new Map<string, number>([
  ...API_MISSIONS.map((mission) => [`api-${mission.id}`, mission.xpReward] as const),
  ...DAILY_CHALLENGES.map((challenge) => [`daily-${challenge.id}`, challenge.xpReward] as const),
  ...SQL_MISSIONS.map((mission) => [`sql-mission-${mission.id}`, mission.xpReward] as const),
  ...[
    ['terminal-mission-m-1', 40],
    ['terminal-mission-m-2', 40],
    ['terminal-mission-m-3', 50],
    ['terminal-mission-m-4', 50],
    ['terminal-mission-m-5', 60],
    ['interview-task-brackets', 80],
    ['interview-task-groupby', 90],
    ['interview-task-debounce', 100],
  ] as const,
]);

const interviewChecks = new Map([
  ['interview-task-brackets', `isValidBrackets('()[]{}') === true && isValidBrackets('{[()]}') === true &&
    isValidBrackets('(]') === false && isValidBrackets('([)]') === false && isValidBrackets('') === true`],
  ['interview-task-groupby', `(() => {
    const first = groupSpendingByPlan([{plan:'monthly',amount:49},{plan:'monthly',amount:49}]);
    const second = groupSpendingByPlan([{plan:'monthly',amount:50},{plan:'yearly',amount:100}]);
    return first.monthly === 98 && second.monthly === 50 && second.yearly === 100;
  })()`],
  ['interview-task-debounce', `(() => {
    let timer, cleared = 0, received;
    globalThis.setTimeout = cb => { timer = cb; return 777; };
    globalThis.clearTimeout = () => { cleared++; };
    const handler = debounce(value => { received = value; }, 100);
    handler('first');
    handler('second');
    timer();
    return cleared > 0 && received === 'second';
  })()`],
]);

// Run student JavaScript in a fresh, resource-limited WASM interpreter without host APIs.
async function checkSolution(code: unknown, check: string, xp: number) {
  if (typeof code !== 'string' || code.length > 20000) return null;
  const engine = await getQuickJS();
  const context = engine.newContext();
  try {
    context.runtime.setMemoryLimit(8 * 1024 * 1024);
    context.runtime.setMaxStackSize(256 * 1024);
    context.runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 150));
    const source = context.evalCode('"use strict";\n' + code);
    if (source.error) {
      source.error.dispose();
      return null;
    }
    source.value.dispose();
    const result = context.evalCode(check);
    if (result.error) {
      result.error.dispose();
      return null;
    }
    const passed = context.eq(result.value, context.true);
    result.value.dispose();
    return passed ? xp : null;
  } finally {
    context.dispose();
  }
}

export const TERMINAL_MISSION_REQUIREMENTS: Record<string, { pattern: RegExp; requires: string[] }> = {
  'terminal-mission-m-1': { pattern: /^git\s+init(?:\s+.*)?$/i, requires: [] },
  'terminal-mission-m-2': { pattern: /^git\s+add\s+(?:\.|\*|-A)$/i, requires: ['terminal-mission-m-1'] },
  'terminal-mission-m-3': {
    pattern: /^git\s+commit\s+-m\s+["'].*["']$/i,
    requires: ['terminal-mission-m-1', 'terminal-mission-m-2'],
  },
  'terminal-mission-m-4': {
    pattern: /^git\s+(?:checkout\s+-b|switch\s+-c)\s+feature\/auth$/i,
    requires: ['terminal-mission-m-1'],
  },
  'terminal-mission-m-5': { pattern: /^npm\s+(?:test|run\s+test)$/i, requires: [] },
};

export function isValidPracticeAnswers(answers: unknown): boolean {
  return Array.isArray(answers) && JSON.stringify(answers) === JSON.stringify([0, 0, 1]);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export async function getVerifiedActivityRewardAmount(
  rewardId: unknown,
  proofInput: unknown,
  today: string
): Promise<number | null> {
  if (typeof rewardId !== 'string') return null;
  const proof = asRecord(proofInput) || {};

  if (rewardId === HTML_STARTER_REWARD) {
    return isHtmlStarterSolution(proof.code) ? HTML_STARTER_XP : null;
  }

  if (rewardId === `flashcards-${today}`) {
    const cardIds = proof.cardIds;
    const deckIds = new Set(FLASHCARDS_DECK.map((card) => card.id));
    if (
      !Array.isArray(cardIds) || cardIds.length < 3 || new Set(cardIds).size !== cardIds.length ||
      cardIds.some((cardId) => typeof cardId !== 'string' || !deckIds.has(cardId))
    ) return null;
    return 25;
  }

  if (rewardId.startsWith('debug-lab-')) {
    const bug = bugs.find(item => rewardKey(item) === rewardId);
    if (!bug || typeof proof.code !== 'string' || proof.code.length > 4000) return null;
    const results = checkBug(bug, proof.code, bug.slot ? undefined : await getQuickJS());
    return results.length && results.every(row => row.ok) ? bug.level * 10 : null;
  }

  if (rewardId.startsWith('api-')) {
    const mission = API_MISSIONS.find((item) => `api-${item.id}` === rewardId);
    const method = proof.method;
    const endpoint = proof.endpoint;
    const headers = asRecord(proof.headers);
    const bodyRaw = proof.bodyRaw;
    if (
      !mission || typeof method !== 'string' || !['GET', 'POST', 'PUT', 'DELETE'].includes(method) ||
      typeof endpoint !== 'string' || endpoint.length > 500 ||
      !headers || typeof bodyRaw !== 'string' || bodyRaw.length > 10_000
    ) return null;
    const input: ApiRequestInput = {
      method: method as HttpMethod,
      endpoint,
      headers: headers as Record<string, string>,
      bodyRaw,
    };
    return checkApiMissionCompleted(mission, input, executeSimulatedRequest(input)) ? mission.xpReward : null;
  }

  if (rewardId.startsWith('daily-')) {
    const challenge = DAILY_CHALLENGES.find((item) => `daily-${item.id}` === rewardId);
    const name = challenge?.starterCode.match(/function\s+([a-zA-Z0-9_]+)/)?.[1];
    if (!challenge || !name || !challenge.testCases.length) return null;
    const checks = challenge.testCases.map(({ args, expected }) =>
      `JSON.stringify(${name}(...${JSON.stringify(args)})) === ${JSON.stringify(JSON.stringify(expected))}`
    );
    return checkSolution(proof.code, checks.join(' && '), challenge.xpReward);
  }

  if (rewardId.startsWith('sql-mission-')) {
    const mission = SQL_MISSIONS.find((item) => `sql-mission-${item.id}` === rewardId);
    const query = proof.query;
    if (typeof query !== 'string' || query.length > 2_000 || !mission) return null;
    const syntax = validateSqlQuerySyntax(query);
    return syntax.valid && mission.checkQuery(syntax.cleanQuery, 1) ? mission.xpReward : null;
  }

  if (rewardId.startsWith('terminal-mission-')) {
    const mission = TERMINAL_MISSION_REQUIREMENTS[rewardId];
    const command = proof.command;
    return mission && typeof command === 'string' && command.length <= 200 && mission.pattern.test(command.trim())
      ? rewardAmounts.get(rewardId) || null
      : null;
  }

  if (rewardId.startsWith('interview-')) {
    const check = interviewChecks.get(rewardId);
    const xp = rewardAmounts.get(rewardId);
    return check && xp ? checkSolution(proof.code, check, xp) : null;
  }

  if (rewardId.startsWith('module-exam-')) {
    const moduleId = Number(rewardId.slice('module-exam-'.length));
    if (!Number.isInteger(moduleId) || moduleId <= 0) return null;
    const exam = getModuleExam(moduleId, 'pl');
    const code = asRecord(proof.code);
    if (
      !exam ||
      !code ||
      typeof code.html !== 'string' ||
      typeof code.css !== 'string' ||
      typeof code.js !== 'string' ||
      code.html.length + code.css.length + code.js.length > 200_000
    ) {
      return null;
    }
    const validation = validateExerciseCode(exam, {
      html: code.html,
      css: code.css,
      js: code.js,
    });
    return validation.allPassed ? exam.xpReward : null;
  }

  if (rewardId.startsWith('career_')) {
    const mission = CAREER_MISSIONS.find((item) => getCareerRewardId(item.id) === rewardId);
    const code = asRecord(proof.code);
    if (
      !mission ||
      !code ||
      typeof code.html !== 'string' ||
      typeof code.css !== 'string' ||
      typeof code.js !== 'string' ||
      code.html.length + code.css.length + code.js.length > 200_000
    ) {
      return null;
    }
    const exercise = getCareerMissionExercise(mission, 'pl');
    const validation = validateExerciseCode(exercise, {
      html: code.html,
      css: code.css,
      js: code.js,
    });
    return validation.allPassed ? mission.xpReward : null;
  }

  if (rewardId.startsWith('junior_roblox_')) {
    const missionId = rewardId.slice('junior_roblox_'.length);
    const mission = JUNIOR_ROBLOX_MISSIONS.find((item) => item.id === missionId);
    const code = proof.code;
    if (!mission || typeof code !== 'string' || code.length > 20_000) return null;
    const parsedConfig = parseLuauCodeIntoSimConfig(code, mission.defaultSimConfig);
    return mission.targetSimCheck(parsedConfig, code).passed ? mission.xpReward : null;
  }

  return null;
}
