require 'sinatra/base'

class RPSLS < Sinatra::Base
  configure do
    enable :sessions
  end

  set :root, File.dirname(__FILE__)
  set :stylesheets, File.join(root, 'public', 'stylesheets', 'sass')

  # Where the page loads the game rules from. Defaults to the original APIfy
  # API, which is offline. Set RULES_API_URL=/mock/api/rpslsrules.json to use
  # the mock data straight away; the page also falls back to it on its own.
  set :rules_api_url, ENV.fetch('RULES_API_URL', 'http://apify.heroku.com/api/rpslsrules.json')
end
