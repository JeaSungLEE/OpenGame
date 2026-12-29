# OpenGame

**[Play now · 바로 플레이](https://jeasunglee.github.io/OpenGame/)**  ·  [Build a stage · 만들기](https://jeasunglee.github.io/OpenGame/#build)  ·  [Share an idea · 아이디어 제안](https://github.com/JeaSungLEE/OpenGame/issues/new?template=idea.yml)

[![A rabbit with a red scarf, five stars and a flag above a moonlit valley](docs/game.png)](https://jeasunglee.github.io/OpenGame/)

**One game, built together.** Jump between islands, collect stars and reach the flag. Anyone can draw a stage, change the game or suggest what happens next. AI-assisted work is welcome. No installation or account is needed to play or create locally.

**전 세계 누구나 함께 만드는 하나의 웹게임입니다.** 토끼와 함께 떠 있는 섬을 건너 별을 모으고 깃발까지 가 보세요. 다음 스테이지를 직접 그려도 좋고, AI와 함께 규칙을 바꾸거나 아이디어 한 줄만 올려도 좋아요. 플레이와 편집에는 로그인이나 설치가 필요 없어요.

Start with [Moonlit Meadow](https://jeasunglee.github.io/OpenGame/#stage/01-moonlit-meadow) or try [Winter Crown](https://jeasunglee.github.io/OpenGame/#stage/winter-crown). The original 12 stages have 79 stars. Select the map name below the game to see your progress and explore **Community**.

달빛 초원부터 겨울 왕관까지 기본 스테이지 12개에 별 79개가 숨어 있어요. 게임 아래 지도 이름을 누르면 내 기록과 **커뮤니티** 탭을 볼 수 있어요.

## Join in / 참여하기

| I want to… | Start here |
| --- | --- |
| Play / 플레이 | Move with **← →** or **A D**. Press **Space**, **↑** or **W** again in the air to double jump. **R** restarts. On touchscreens use the arrows and Jump. |
| Add a stage / 스테이지 추가 | [Build](https://jeasunglee.github.io/OpenGame/#build) → Test → Contribute. One file in [`levels/`](levels/) becomes a playable stage after review and merge. |
| Make something with AI / AI와 만들기 | Choose **Build with AI**. Copy the prompt, add your idea and paste the returned JSON. Use **Find a route** to preview a run. [Coding agent guide](AGENTS.md). |
| Change the rules or art / 규칙과 그림 변경 | Follow the [contribution guide](CONTRIBUTING.md) or [한국어 기여 안내](CONTRIBUTING.ko.md). |
| Suggest something / 아이디어 제안 | [Open an idea](https://github.com/JeaSungLEE/OpenGame/issues/new?template=idea.yml) in your own language. A single sentence is enough. |
| Report a problem / 문제 신고 | [Gameplay bug](https://github.com/JeaSungLEE/OpenGame/issues/new?template=bug.yml) · [Security, safety and rights](SECURITY.md) |

**처음이라면** 상단의 **만들기**에서 발판을 옮겨 보세요. **AI와 만들기**로 지도 초안을 가져올 수도 있어요. **완주 경로 찾기**로 토끼가 뛸 길을 미리 보고 **테스트**로 직접 뛰어보세요. **기여하기**를 누르면 GitHub에 제출할 파일을 만들 수 있어요. [한국어 기여 안내](CONTRIBUTING.ko.md)에 화면별 순서를 정리했습니다.

## Run locally / 로컬 실행

Use Node.js 22 or newer. There are no package dependencies or API keys to set up.

```sh
git clone https://github.com/JeaSungLEE/OpenGame.git
cd OpenGame
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Reload after editing a file. Run `npm run verify` to check contributions, replay the original stages, run tests and build the static site in `dist/`.

The game uses Canvas, Web Audio for effects and a fixed-step simulation. The editor, game, build and review check share the [stage format](site/game/level.js). The host serves only the built site. [Maintainer notes](docs/maintainers.md) cover review, deployment and a future custom domain.

## Safety and license / 안전과 라이선스

Contribute only original work you can share under the [MIT License](LICENSE). Do not submit illegal material, private data, unlicensed assets or harmful code. The same rules apply to AI output. Automated screening flags some risks. A person still needs to check context, ownership and playability. See our [code of conduct](CODE_OF_CONDUCT.md) and [reporting guide](SECURITY.md).

직접 만들고 MIT로 공유할 수 있는 작업만 올려 주세요. 불법·유해 콘텐츠, 허가받지 않은 저작물, 개인정보, 악성 코드는 금지합니다. AI 결과물도 동일하게 확인해 주세요. 자동 검사로 모든 문제를 판단할 수 없어 병합 전 관리자가 실제 내용과 출처를 검토합니다.

Progress, settings and one draft stay in your browser. The game has no third-party scripts, analytics, ads, payments or built-in AI service. [GitHub Pages records visitor IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Issues, commits and pull requests on this repository are public.
