// Checks whether the rules source the page uses still answers, in the JSONP
// shape the page expects, and whether its rules match the ten official ones.
// Exits with 1 when the source is broken.
//
//   npm run check-source                                          # the APIfy API
//   npm run check-source -- http://localhost:9292/mock/api/rpslsrules.json
import { API_URL, HANDS, buildRules, decide, parseRules } from '../src/rules.ts';

const apiUrl = process.argv[2] ?? process.env.RULES_API_URL ?? API_URL;
const url = `${apiUrl}?callback=check`;

async function check(): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const body = (await response.text()).trim();
  const match = /^check\((.*)\);?$/s.exec(body);
  if (!match) {
    throw new Error('the answer is not JSONP');
  }
  const rules = parseRules(JSON.parse(match[1]));
  const expected = buildRules();
  for (const a of HANDS) {
    for (const b of HANDS) {
      if (decide(rules, a, b) !== decide(expected, a, b)) {
        throw new Error(`wrong result for ${a} against ${b}`);
      }
    }
  }
  return `${rules.length} rules, all 25 match`;
}

try {
  console.log(`OK ${url}\n${await check()}`);
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`BROKEN ${url}\n${reason}`);
  process.exitCode = 1;
}
