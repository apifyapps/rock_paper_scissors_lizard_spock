import {
  addScore,
  decide,
  parseRules,
  randomHand,
  rulesSource,
  type Hand,
  type Rule,
  type Scores,
} from './rules.ts';

// Same behaviour as the original public/javascripts/app.js, typed.
// The server can point the page at another rules source with RULES_API_URL,
// and ?source=mock uses the mock API; by default it is still APIfy.
const rulesUrl = rulesSource(
  window.location.search,
  $('meta[name="rules-api-url"]').attr('content'),
);
let scores: Scores = { player1: 0, player2: 0 };
const player1Type = 'You';
const player2Type = 'Sheldon';
let player1 = '';
let player2 = '';
let rules: Rule[] = [];

$(() => {
  // Load rules. jQuery 4 no longer turns "callback=?" into JSONP by itself,
  // so JSONP is asked for explicitly, as jQuery 1 did for the old getJSON call.
  $.ajax({ url: rulesUrl, dataType: 'jsonp' }).done((data: unknown) => {
    rules = parseRules(data);
    displayPlayers();
    $('area').on('click', function () {
      player1 = $(this).attr('title') ?? '';
      player2 = randomHand();
      showResults(player1 as Hand, player2 as Hand);
    });
  });

  function showResults(player1: Hand, player2: Hand): void {
    const outcome = decide(rules, player1, player2);
    scores = addScore(scores, outcome);
    if (outcome === 'player1') {
      updateResult(`${player1Type} Won!!!`);
    } else if (outcome === 'player2') {
      updateResult(`${player2Type} Won!!!`);
    } else {
      updateResult('Tie');
    }
  }

  function displayPlayers(): void {
    $('.vs_type').html('Vs');
    $('.player1type').html(player1Type);
    $('.player2type').html(player2Type);
  }

  function updateResult(result: string): void {
    $('.vs_choice').html('Vs');
    $('.player1choice').html(player1);
    $('.player2choice').html(player2);
    $('.player1score .points').html(String(scores.player1));
    $('.player2score .points').html(String(scores.player2));
    $('.result').html(result);
  }
});
