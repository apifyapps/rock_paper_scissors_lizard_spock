ENV['APP_ENV'] = 'test'

require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class RPSLSTest < Minitest::Test
  include Rack::Test::Methods

  def app
    RPSLS
  end

  def test_home_page_renders_the_game
    get '/'

    assert last_response.ok?
    body = last_response.body
    assert_includes body, '<title>Rock Paper Scissors Lizard Spock</title>'
    assert_includes body, 'usemap="#rpsls-map"'
    %w[Rock Paper Scissors Lizard Spock].each do |hand|
      assert_includes body, %(title="#{hand}")
    end
    assert_includes body, 'id="rules-notice"'
    assert_includes body, 'src="/vendor/jquery/jquery.min.js"'
    assert_includes body, 'src="/javascripts/app.js"'
    assert_includes body, 'href="/vendor/bootstrap/bootstrap.min.css"'
  end

  def test_rules_list_is_shown_unescaped_once
    get '/'

    assert_includes last_response.body, '<li>Spock vaporizes Rock</li>'
    refute_includes last_response.body, '&lt;div'
  end

  def test_styles_are_compiled_from_scss
    get '/stylesheets/styles.css'

    assert last_response.ok?
    assert_match %r{text/css}, last_response.content_type
    assert_match(/\.result\s*\{[^}]*color:\s*#7C94D9/i, last_response.body)
  end

  def test_unknown_stylesheet_is_not_found
    get '/stylesheets/missing.css'

    assert_equal 404, last_response.status
  end

  def test_game_image_is_served
    get '/img/rpsls.jpg'

    assert last_response.ok?
  end
end
