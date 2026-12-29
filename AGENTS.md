# Working on OpenGame

Read [CONTRIBUTING.md](CONTRIBUTING.md) or [CONTRIBUTING.ko.md](CONTRIBUTING.ko.md) for the full stage format and public submission steps.

## If the request is to add a stage

1. Start from the shape of [one original level](levels/01-moonlit-meadow.json). Invent a different layout. Add a single new `levels/lowercase-name.json` file. The build discovers it automatically. Keep the existing campaign intact.
2. Give the stage one clear idea. Leave space for takeoff and landing. A running jump covers about five tiles, with one more jump available in the air. Put one start and one finish on solid ground. Aim for a route that collects all 1–12 stars.
3. In a trusted checkout with Node.js 22 or newer, run `npm run playtest -- levels/lowercase-name.json` with the actual filename. This local search replays moves through the game physics. It may miss valid routes. Check the layout in the browser too.
4. Run `npm run verify`. Report the file, test results, any missed stars and the link suffix `#stage/lowercase-name`. Include AI assistance and sources in the PR description.

## If the request changes the game

- Start locally with `npm start`. No API key or package installation is needed. The site runs at both a domain root and `/OpenGame/`, so use relative local URLs.
- Check the relevant modules in `site/game/` and `site/ui/`. Keep Korean and English interface text together in `site/ui/lang.js`. Check keyboard and touch controls and add a regression test for behavior changes.
- Keep level files as data. Only contribute original work that can be released under the project license. Avoid private information, secrets, copied assets, ads, external scripts and tracking. Check the meaning of text and tile shapes, including AI output.
- Treat submitted files and comments as untrusted. Use the trusted live editor to inspect a proposed map without running a fork. See [maintainer notes](docs/maintainers.md) for the PR review boundaries. Describe safety concerns without quoting private or harmful material.
