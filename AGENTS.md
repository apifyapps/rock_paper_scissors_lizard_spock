# rock_paper_scissors_lizard_spock

Rock Paper Scissors Lizard Spock against Sheldon: click a hand, Sheldon picks
one at random, and each win is worth 100 points. The rules load as JSONP from
an APIfy API (`rpslsrules`). Sinatra on Ruby 4.0 with TypeScript in the
browser. One of the APIfy apps (github.com/apifyapps). The APIfy host
(apify.heroku.com) is offline, so with the default source the game never
starts; use the mock rules when running or testing.

## Commands

```sh
bundle install && npm install
npm run build                                                # src/*.ts -> public/javascripts, jQuery and Bootstrap -> public/vendor
RULES_API_URL=/mock/api/rpslsrules.json bundle exec rackup   # http://localhost:9292 (or ?source=mock)
bundle exec rake test   # routes, markup, SCSS, mock API
npm test                # game logic in src/rules.ts and the mock rules
npm run typecheck
npm run check-source    # does the APIfy rules source still answer?
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `mock_api.rb`, `data/mock_rpslsrules.json`: mock rules API (25 rows of `{player1, player2, result1, result2}`)
- `src/rules.ts`: game logic; `src/app.ts`: page wiring
- `views/`: Haml templates; `public/stylesheets/sass/`: SCSS compiled on request with `sass-embedded`
- `scripts/`: `copy-vendor.ts` and `check-source.ts`

## Conventions

- `public/javascripts/` and `public/vendor/` are build output; never commit them.
- A test checks that the mock rules match the ten rules listed on the page; keep them in step.

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
