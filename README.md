# Rock Paper Scissors Lizard Spock

Play Rock Paper Scissors Lizard Spock against Sheldon. Click a hand on the
picture; Sheldon picks one at random, and each win is worth 100 points. The
game rules are loaded in the browser from the APIfy `rpslsrules` API.

## Requirements

- Ruby 4.0 (see `.ruby-version`) and Bundler
- Node.js 22.18 or later (runs the TypeScript build script without a compile step)

## Run it

```sh
bundle install
npm install
npm run build        # compiles src/*.ts to public/javascripts and copies jQuery and Bootstrap to public/vendor
bundle exec rackup   # serves the app on http://localhost:9292
```

`public/javascripts/` and `public/vendor/` are build output and are not committed,
so run `npm run build` before starting the app and after changing anything in `src/`.

## Rules source

The page loads the rules from the URL in `RULES_API_URL`, which defaults to the
original APIfy API (`http://apify.heroku.com/api/rpslsrules.json`). That host no
longer resolves (Heroku's free tier ended), so when the request fails the page
loads the same rules from the app's mock API instead and shows a notice saying so.

The mock API (`mock_api.rb`) answers at `/mock/api/rpslsrules.json` in the APIfy
JSONP shape, from `data/mock_rpslsrules.json`: 25 rows of
`{player1, player2, result1, result2}`, with `"1"` for the winner and `"0"` in
both result columns for a tie. A test checks that the file matches the ten rules
listed on the page.

To use the mock straight away:

```sh
RULES_API_URL=/mock/api/rpslsrules.json bundle exec rackup   # for every visitor
# or open http://localhost:9292/?source=mock                 # for one page load
```

Check whether a rules source still answers with the right rules (exits with 1 when it is broken):

```sh
npm run check-source                                                    # the APIfy API
npm run check-source -- http://localhost:9292/mock/api/rpslsrules.json  # the mock
```

## Tests

```sh
bundle exec rake test   # Sinatra routes, page markup, the SCSS stylesheet and the mock API
npm test                # game logic in src/rules.ts and the mock rules data
npm run typecheck       # strict type check of the app, tests and scripts
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `mock_api.rb`, `data/mock_rpslsrules.json`: mock of the APIfy rules API
- `views/`: Haml templates
- `public/stylesheets/sass/`: SCSS, compiled on request with Dart Sass (`sass-embedded`)
- `src/`: TypeScript for the page (`rules.ts` holds the game logic, `app.ts` wires it to the page)
- `scripts/copy-vendor.ts`: copies browser libraries from `node_modules` into `public/vendor`
- `scripts/check-source.ts`: checks whether a rules source still answers
