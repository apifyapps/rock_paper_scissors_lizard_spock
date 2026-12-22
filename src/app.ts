import {
  MOCK_API_URL,
  addScore,
  decide,
  isHand,
  parseRules,
  randomHand,
  rulesSource,
  type Hand,
  type Outcome,
  type Rule,
  type Scores,
} from './rules.ts';

const player1Type = 'You';
const player2Type = 'Sheldon';

let scores: Scores = { player1: 0, player2: 0 };

// jQuery 4 no longer turns a JSON request with "callback=?" into JSONP, so
// JSONP is asked for explicitly. A timeout makes a source that is gone show up
// as a failure instead of a game that never starts.
function loadRules(url: string): JQuery.jqXHR {
  return $.ajax({ url, dataType: 'jsonp', timeout: 10000 });
}

function displayPlayers(): void {
  $('.vs_type').text('Vs');
  $('.player1type').text(player1Type);
  $('.player2type').text(player2Type);
}

function resultText(outcome: Outcome): string {
  if (outcome === 'player1') return `${player1Type} Won!!!`;
  if (outcome === 'player2') return `${player2Type} Won!!!`;
  return 'Tie';
}

function showResult(player1: Hand, player2: Hand, outcome: Outcome): void {
  $('.vs_choice').text('Vs');
  $('.player1choice').text(player1);
  $('.player2choice').text(player2);
  $('.player1score .points').text(String(scores.player1));
  $('.player2score .points').text(String(scores.player2));
  $('.result').text(resultText(outcome));
}

function startGame(rules: Rule[]): void {
  displayPlayers();
  $('area').on('click', function (event) {
    event.preventDefault();
    const player1 = $(this).attr('title');
    if (!isHand(player1)) return;
    const player2 = randomHand();
    const outcome = decide(rules, player1, player2);
    scores = addScore(scores, outcome);
    showResult(player1, player2, outcome);
  });
}

function showNotice(message: string): void {
  $('#rules-notice').prop('hidden', false).text(message);
}

$(() => {
  // The server can point the page at another source, such as the mock API.
  const configured = $('meta[name="rules-api-url"]').attr('content');
  const source = rulesSource(window.location.search, configured);

  loadRules(source)
    .done((payload: unknown) => startGame(parseRules(payload)))
    .fail(() => {
      if (source === MOCK_API_URL) {
        showNotice('Could not load the game rules.');
        return;
      }
      // The APIfy rules API is offline, so fall back to the mock rules.
      loadRules(MOCK_API_URL)
        .done((payload: unknown) => {
          showNotice('The rules source is not responding, so the game uses the built-in rules.');
          startGame(parseRules(payload));
        })
        .fail(() => showNotice('Could not load the game rules.'));
    });
});
