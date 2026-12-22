// Pure game logic for Rock Paper Scissors Lizard Spock. Kept free of DOM and
// jQuery so it can be unit tested with Node.

export const HANDS = ['Rock', 'Paper', 'Scissors', 'Lizard', 'Spock'] as const;
export type Hand = (typeof HANDS)[number];

// One row of the APIfy rules table: who played what, and '1' for the winner.
// A tie has '0' in both result columns.
export interface Rule {
  player1: string;
  player2: string;
  result1: string;
  result2: string;
}

export type Outcome = 'player1' | 'player2' | 'tie';

// JSONP endpoint served by APIfy (offline). jQuery adds the callback parameter.
export const API_URL = 'http://apify.heroku.com/api/rpslsrules.json';

// Mock endpoint served by this app (mock_api.rb) in the same JSONP shape.
export const MOCK_API_URL = '/mock/api/rpslsrules.json';

// Points a win is worth.
export const POINTS_PER_WIN = 100;

// The ten rules as listed on the page: [winner, verb, loser].
export const WINNING_MOVES: ReadonlyArray<readonly [Hand, string, Hand]> = [
  ['Scissors', 'cuts', 'Paper'],
  ['Paper', 'covers', 'Rock'],
  ['Rock', 'crushes', 'Lizard'],
  ['Lizard', 'poisons', 'Spock'],
  ['Spock', 'smashes', 'Scissors'],
  ['Scissors', 'decapitates', 'Lizard'],
  ['Lizard', 'eats', 'Paper'],
  ['Paper', 'disproves', 'Spock'],
  ['Spock', 'vaporizes', 'Rock'],
  ['Rock', 'crushes', 'Scissors'],
];

export function isHand(value: unknown): value is Hand {
  return typeof value === 'string' && (HANDS as readonly string[]).includes(value);
}

function beats(a: Hand, b: Hand): boolean {
  return WINNING_MOVES.some(([winner, , loser]) => winner === a && loser === b);
}

// Builds the full 25-row table in the APIfy shape from the ten rules above.
export function buildRules(): Rule[] {
  return HANDS.flatMap((player1) =>
    HANDS.map((player2) => ({
      player1,
      player2,
      result1: beats(player1, player2) ? '1' : '0',
      result2: beats(player2, player1) ? '1' : '0',
    })),
  );
}

// The API answers with a JSON string wrapped in the JSONP callback, so the
// payload is parsed again here. An already parsed array is accepted too.
export function parseRules(payload: unknown): Rule[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error('Unexpected rules payload');
  }
  for (const row of data) {
    if (
      typeof row !== 'object' ||
      row === null ||
      !['player1', 'player2', 'result1', 'result2'].every((key) => key in row)
    ) {
      throw new Error('Unexpected rules payload');
    }
  }
  return data as Rule[];
}

export function decide(rules: readonly Rule[], player1: Hand, player2: Hand): Outcome {
  const rule = rules.find((r) => r.player1 === player1 && r.player2 === player2);
  if (!rule) {
    throw new Error(`No rule for ${player1} against ${player2}`);
  }
  if (String(rule.result1) === '1') return 'player1';
  if (String(rule.result2) === '1') return 'player2';
  return 'tie';
}

export function randomHand(random: () => number = Math.random): Hand {
  return HANDS[Math.min(Math.floor(random() * HANDS.length), HANDS.length - 1)];
}

export interface Scores {
  player1: number;
  player2: number;
}

export function addScore(scores: Scores, outcome: Outcome): Scores {
  switch (outcome) {
    case 'player1':
      return { ...scores, player1: scores.player1 + POINTS_PER_WIN };
    case 'player2':
      return { ...scores, player2: scores.player2 + POINTS_PER_WIN };
    default:
      return scores;
  }
}

// Picks where to load the rules from: ?source=mock in the page address uses
// the mock API, otherwise the URL the server configured, otherwise APIfy.
export function rulesSource(search: string, configured: string | undefined): string {
  if (new URLSearchParams(search).get('source') === 'mock') {
    return MOCK_API_URL;
  }
  return configured || API_URL;
}
