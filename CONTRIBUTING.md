# Add to OpenGame

[한국어](CONTRIBUTING.ko.md) · [Play](https://jeasunglee.github.io/OpenGame/) · [Build](https://jeasunglee.github.io/OpenGame/#build)

Anyone can contribute in any language. You can [suggest a change](https://github.com/JeaSungLEE/OpenGame/issues/new?template=idea.yml) or send a pull request directly. No advance permission, issue assignment or AI subscription is required.

## Send a stage in a browser

1. Open **Build**. Your last draft opens automatically. Use **+** to start from scratch or remix the stage you were playing.
2. Pick a brush and draw. Right-click to erase, or use the eraser. Choose **Find a route** to preview a run. Yellow squares mark jumps and spring launches. Choose **Test** to reach the flag yourself and check that every star can be collected. Return to the editor to make changes.
3. Name the stage. Choose **Contribute**. You can include a public nickname. Leave it empty for no in-game credit. Do not use a real name, email or contact details.
4. Copy the JSON as a backup, then choose **Submit on GitHub**. This sends the file name and contents to GitHub in the new-file URL. Sign in and fork if prompted. If the file is empty, paste the JSON. If needed, download the file and [upload it to the levels folder](https://github.com/JeaSungLEE/OpenGame/upload/main/levels).
5. Commit to your fork or a new branch. Open a pull request to `JeaSungLEE/OpenGame` on `main`. Explain the change and sources, including AI assistance. Read the rights and safety declaration, then check the box if true.

GitHub commits include author details. Check your [commit email settings](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) before publishing. You can use GitHub's private `noreply` address.

A stage needs just one `levels/your-stage.json` file. No index edits are needed. After review and merge, the site rebuilds and your stage appears under **Choose a stage → Community**. Its direct link ends in `#stage/your-stage`. Open it and choose **Copy current link** to share it.

## Create with AI

Select **Build with AI** in the editor. Copy the prompt and add your own idea, for example “Make a sunrise course where the easiest route crosses three clouds and the last star needs a spring.” Paste the returned JSON or open a JSON file. The editor validates the format before replacing your draft. Use Undo if you change your mind.

The game does not contact an AI provider. Only paste data you intend to share with your chosen tool. Never give it secrets. Review its output and check that you have the rights to publish it. You remain responsible for what you submit.

For a coding assistant, point it to [the repository guide](AGENTS.md) and try “Make one new sunset stage with two consecutive springs. Find a run that collects every star and show the test results.” To check a file yourself, run `npm run playtest -- levels/your-stage.json` with its actual path.

The command and editor use the same local search. It tries runs up to 12.8 seconds and can miss good routes, so always playtest by hand too. Watching a route leaves the draft and personal records untouched.

## Stage format

Start with [Moonlit Meadow](levels/01-moonlit-meadow.json). The [validator](site/game/level.js) is shared by the game and the checks.

Keep contact details, messaging invites and runs of seven or more digits out of stage names and nicknames. The editor and the PR check both screen for these patterns.

Use text to describe your change. You can cite a source with an ordinary link. Do not embed media or upload attachments to the PR. Keep the declaration in the template outside comments and code blocks.

| Field | Values |
| --- | --- |
| `name` | 1–32 characters. Start with a letter or number. Spaces, apostrophes, hyphens and exclamation marks are allowed. |
| `nameKo` | Optional Korean title, same rules. |
| `author` | Optional public nickname, up to 20 characters. |
| `theme` | `moon`, `dawn`, `sunset` or `aurora` |
| `rows` | Exactly 16 strings, top to bottom, each exactly 32 ASCII tiles wide. |

| Tile | Meaning |
| --- | --- |
| `.` | Empty air |
| `#` | Solid earth |
| `S` | Start |
| `F` | Finish flag |
| `*` | Star |
| `-` | Cloud you can jump through from below |
| `B` | Spring |
| `^` | Spikes |

Place exactly one start and one flag, both directly on solid earth with an empty cell above and outside the first two rows. Include 1–12 stars. Use at most 96 stars, cloud tiles, springs and spikes combined. A running jump spans about five tiles or rises two and a half tiles. A second jump is available in the air.

Use UTF-8 JSON with literal characters, no escapes, duplicate keys, comments, code or extra fields. Maximum size is 3,072 bytes. Use a unique file stem of at most 48 lowercase ASCII letters, digits and single internal hyphens. Keep the original numbered stages in order.

## Change gameplay, artwork or the editor

- `site/game/physics.js` runs the deterministic simulation. `site/game/player.js` connects input and animation.
- `site/game/sky.js`, `islands.js`, `sprites.js` and `scene.js` draw the world with code.
- `site/ui/` contains editor tools, localization and sharing. Keep English and Korean copy together.
- `scripts/` builds the site and runs safety checks. `tests/` includes replayable routes and negative policy tests.

Use Node.js 22 or newer. Run `npm start` and test your change on a keyboard and a small touchscreen. Run `npm run verify`. Include a regression test for changed behavior and explain the sources of your work. Keep each pull request focused.

## Review and safety

Only submit original work that you may release under MIT, including work created with AI. No illegal content, exploitation, harassment, impersonation, copied characters, music used without permission, gambling for money, personal data, credentials, tracking or malicious behavior. Keep the game suitable for a broad audience. Respect the [code of conduct](CODE_OF_CONDUCT.md).

The trusted review checks the PR title, body, declaration and changed files. It looks for unsupported paths, binary attachments, hidden text, common secret and privacy patterns, rights and safety signals, unsafe browser behavior and invalid stages. A separate isolated job runs tests. Fork tests can wait for a maintainer to authorize the run.

If flagged, open the workflow summary and revise the change. If it looks like a false positive, note the context on the PR without copying sensitive content. A maintainer can review the policy separately. Passing is not a legal clearance. If ownership or safety is uncertain, the change stays out. See [security and reports](SECURITY.md).
