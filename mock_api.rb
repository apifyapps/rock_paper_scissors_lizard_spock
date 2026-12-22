require 'json'
require 'sinatra/base'

# A stand-in for the APIfy rpslsrules API (apify.heroku.com), which went
# offline with Heroku's free tier. It answers in the same shape: the list of
# rules is JSON-encoded, and with a callback that JSON string is wrapped in
# JSONP, which is why the page parses the payload a second time.
class MockRulesApi < Sinatra::Base
  DATA_FILE = File.expand_path('data/mock_rpslsrules.json', __dir__)
  CALLBACK_PATTERN = /\A[A-Za-z_$][\w$.]*\z/

  def self.rules
    @rules ||= JSON.parse(File.read(DATA_FILE))
  end

  get '/mock/api/rpslsrules.json' do
    body = self.class.rules.to_json

    callback = params[:callback]
    if callback
      halt 400 unless callback.match?(CALLBACK_PATTERN)
      content_type :js
      "#{callback}(#{body.to_json})"
    else
      content_type :json
      body
    end
  end
end
