import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  API_URL,
  HANDS,
  MOCK_API_URL,
  POINTS_PER_WIN,
  WINNING_MOVES,
  addScore,
  buildRules,
  decide,
  isHand,
  parseRules,
  randomHand,
  rulesSource,
} from '../src/rules.ts';

const mockRules = JSON.parse(
  readFileSync(new URL('../data/mock_rpslsrules.json', import.meta.url), 'utf8'),
);

describe('buildRules', () => {
  const rules = buildRules();

  it('has one row for each pair of hands', () => {
    assert.equal(rules.length, HANDS.length * HANDS.length);
  });

  it('makes each hand beat exactly two others', () => {
    for (const hand of HANDS) {
      const wins = HANDS.filter((other) => decide(rules, hand, other) === 'player1');
      assert.equal(wins.length, 2, `${hand} wins against ${wins.join(', ')}`);
    }
  });

  it('follows the ten rules on the page', () => {
    assert.equal(WINNING_MOVES.length, 10);
    for (const [winner, , loser] of WINNING_MOVES) {
      assert.equal(decide(rules, winner, loser), 'player1');
      assert.equal(decide(rules, loser, winner), 'player2');
    }
  });

  it('ties a hand against itself', () => {
    for (const hand of HANDS) {
      assert.equal(decide(rules, hand, hand), 'tie');
    }
  });
});

describe('mock rules data', () => {
  it('matches the rules built from the ten rules', () => {
    assert.deepEqual(mockRules, buildRules());
  });
});

describe('parseRules', () => {
  it('parses the JSON string the API returns', () => {
    assert.deepEqual(parseRules(JSON.stringify(mockRules)), mockRules);
  });

  it('accepts an already parsed array', () => {
    assert.deepEqual(parseRules(mockRules), mockRules);
  });

  it('rejects an unexpected payload', () => {
    assert.throws(() => parseRules('{"error":"not found"}'));
    assert.throws(() => parseRules('[]'));
    assert.throws(() => parseRules([{ player1: 'Rock' }]));
  });
});

describe('decide', () => {
  it('accepts numeric results as well as strings', () => {
    const rules = [{ player1: 'Rock', player2: 'Paper', result1: 0, result2: 1 }];
    assert.equal(decide(parseRules(rules), 'Rock', 'Paper'), 'player2');
  });

  it('fails clearly when a pair is missing', () => {
    assert.throws(() => decide([], 'Rock', 'Paper'), /No rule for Rock against Paper/);
  });
});

describe('randomHand', () => {
  it('picks every hand and stays in range', () => {
    assert.equal(randomHand(() => 0), 'Rock');
    assert.equal(randomHand(() => 0.9999999), 'Spock');
    assert.equal(randomHand(() => 1), 'Spock');
  });
});

describe('isHand', () => {
  it('knows the five hands', () => {
    assert.ok(isHand('Lizard'));
    assert.ok(!isHand('Dynamite'));
    assert.ok(!isHand(undefined));
  });
});

describe('addScore', () => {
  it('gives the winner points and leaves a tie alone', () => {
    const start = { player1: 0, player2: 0 };
    assert.deepEqual(addScore(start, 'player1'), { player1: POINTS_PER_WIN, player2: 0 });
    assert.deepEqual(addScore(start, 'player2'), { player1: 0, player2: POINTS_PER_WIN });
    assert.deepEqual(addScore(start, 'tie'), start);
  });
});

describe('rulesSource', () => {
  it('uses the mock API with ?source=mock', () => {
    assert.equal(rulesSource('?source=mock', API_URL), MOCK_API_URL);
  });

  it('uses the configured URL, then APIfy', () => {
    assert.equal(rulesSource('', '/other.json'), '/other.json');
    assert.equal(rulesSource('', undefined), API_URL);
    assert.equal(rulesSource('', ''), API_URL);
  });
});
