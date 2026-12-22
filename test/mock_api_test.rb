ENV['APP_ENV'] = 'test'

require 'json'
require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class MockRulesApiTest < Minitest::Test
  include Rack::Test::Methods

  HANDS = %w[Rock Paper Scissors Lizard Spock].freeze

  def app
    RPSLS
  end

  def test_jsonp_answer_matches_the_apify_shape
    get '/mock/api/rpslsrules.json', callback: 'cb'

    assert last_response.ok?
    assert_match %r{javascript}, last_response.content_type
    match = /\Acb\((.*)\)\z/m.match(last_response.body)
    refute_nil match, 'expected a JSONP call'
    # APIfy sends the rules as a JSON string inside the callback.
    rules = JSON.parse(JSON.parse(match[1]))
    assert_equal 25, rules.size
    spock_rock = rules.find { |r| r['player1'] == 'Spock' && r['player2'] == 'Rock' }
    assert_equal({ 'player1' => 'Spock', 'player2' => 'Rock', 'result1' => '1', 'result2' => '0' }, spock_rock)
  end

  def test_plain_json_without_a_callback
    get '/mock/api/rpslsrules.json'

    assert last_response.ok?
    rules = JSON.parse(last_response.body)
    assert_equal HANDS.product(HANDS), rules.map { |r| [r['player1'], r['player2']] }
  end

  def test_every_hand_beats_two_others
    rules = JSON.parse(File.read(MockRulesApi::DATA_FILE))
    HANDS.each do |hand|
      wins = rules.count { |r| r['player1'] == hand && r['result1'] == '1' }
      assert_equal 2, wins, hand
    end
  end

  def test_unsafe_callback_names_are_rejected
    get '/mock/api/rpslsrules.json', callback: 'alert(1)//'

    assert_equal 400, last_response.status
  end

  def test_page_points_at_the_configured_rules_source
    get '/'

    assert_includes last_response.body,
                    '<meta content="http://apify.heroku.com/api/rpslsrules.json" name="rules-api-url">'
  end
end
