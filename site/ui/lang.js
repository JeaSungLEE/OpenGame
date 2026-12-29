import { $, $$, load, store, icon, labelButton } from './ui.js'

const copy = {
  play: ['플레이', 'Play'], build: ['만들기', 'Build'], stage: ['스테이지', 'Stage'],
  choose: ['스테이지 선택', 'Choose a stage'], community: ['커뮤니티', 'Community'],
  move: ['이동', 'Move'], jump: ['점프', 'Jump'], doubleJump: ['2단 점프', 'Double jump'],
  left: ['왼쪽 이동', 'Move left'], right: ['오른쪽 이동', 'Move right'],
  pause: ['일시정지', 'Pause'], paused: ['잠시 쉬는 중', 'Paused'],
  continue: ['계속하기', 'Resume'], restart: ['다시 시작', 'Restart'], retry: ['다시 도전', 'Try again'],
  full: ['전체 화면', 'Fullscreen'], exitFull: ['전체 화면 종료', 'Exit fullscreen'],
  mute: ['효과음 끄기', 'Mute sounds'], unmute: ['효과음 켜기', 'Enable sounds'],
  help: ['게임 방법', 'How to play'], close: ['닫기', 'Close'],
  aboutLink: ['모두가 함께 만드는 오픈소스 게임', 'An open-source game built together'],
  ideas: ['아이디어 제안', 'Suggest an idea'],
  testing: ['테스트 플레이', 'Playtest'], edit: ['편집으로 돌아가기', 'Back to editor'],
  loading: ['지도를 불러오는 중…', 'Loading stages…'], loadAgain: ['다시 불러오기', 'Try again'],
  loadError: ['지도를 열 수 없어요. 다시 시도해 주세요.', 'Could not load stages. Please try again.'],
  missing: ['이 스테이지를 찾을 수 없어 첫 번째 스테이지를 열었어요.', 'Stage missing. Opened the first stage.'],
  stars: ['모은 별', 'Stars'], time: ['기록', 'Time'], best: ['최고 기록', 'Best time'], falls: ['낙하', 'Falls'],
  clear: ['스테이지 클리어!', 'Stage clear!'], all: ['별을 모두 모았어요!', 'Every star collected!'],
  next: ['다음 스테이지', 'Next stage'], shareStage: ['현재 지도 링크 복사', 'Copy current link'],
  copied: ['클립보드에 복사했어요', 'Copied to clipboard'],
  copyFailed: ['직접 선택해 복사해 주세요.', 'Select the text to copy it.'],
  objective: ['별을 모으며 토끼를 깃발까지 데려가세요. 별을 놓쳐도 도착하면 성공이에요.', 'Guide the rabbit to the flag. Collect as many stars as you can along the way.'],
  jumpHelp: ['공중에서 한 번 더 누르면 더 높이, 더 멀리 뛸 수 있어요.', 'Jump again in midair to go higher or farther.'],
  objectsHelp: ['구름은 아래에서 통과할 수 있어요. 스프링으로 높이 뛰고 가시는 피하세요. 떨어져도 모은 별은 남아요.', 'Jump through clouds from below, bounce on springs and avoid spikes. You keep your stars after a fall.'],
  keyboard: ['키보드', 'Keyboard'], touch: ['터치', 'Touch'],
  touchHelp: ['방향 버튼을 누른 채 점프 버튼을 누르세요. 화면을 가로로 돌리면 더 넓게 보여요.', 'Hold an arrow and tap Jump. Rotate to landscape to see more of the stage.'],
  motion: ['배경 움직임 줄이기', 'Reduce background motion'],
  about: ['OpenGame 이야기', 'About OpenGame'],
  license: ['MIT 라이선스 전문', 'Read the MIT License'],
  story: ['전 세계 누구나 한 스테이지씩 이어 만드는 게임입니다. 만들기에서 지도를 그리거나 AI에게 줄 설명을 복사해 시작하세요. 새 규칙이나 캐릭터도 GitHub에서 제안할 수 있어요.', 'Anyone can add an island. Draw a stage in Build or copy the instructions for your AI assistant. New mechanics and characters are welcome on GitHub too.'],
  privacy: ['게임 기록과 설정, 편집 중인 지도는 이 브라우저에만 저장됩니다. 게임에 계정이나 추적 도구는 없어요. 호스팅 서비스인 GitHub Pages는 보안을 위해 IP 주소를 기록합니다. GitHub에 제출한 내용은 공개돼요.', 'Progress, preferences and your draft stay in this browser. The game has no accounts or analytics. Our host, GitHub Pages, logs IP addresses for security. Submissions on GitHub are public.'],
  policy: ['직접 만들고 MIT 라이선스로 공유할 수 있는 작업만 올려주세요. 불법·유해 콘텐츠와 개인정보는 금지합니다. GitHub에 올린 내용은 공개되며, 게임에 반영하기 전에 자동 검사와 관리자 검토를 거칩니다.', 'Submit original work you can share under MIT. Illegal content, abuse and private information are prohibited. GitHub submissions are public. Checks and maintainer review come before changes go live in the game.'],
  guideline: ['기여 안내', 'Contributing guide'], report: ['보안 및 권리 신고', 'Safety and rights reports'],
  remove: ['이 기기의 기록 지우기', 'Clear local progress'], confirmRemove: ['기록과 임시 지도를 삭제할까요?', 'Clear progress and draft?'],
  removed: ['기록과 임시 지도를 지웠어요.', 'Progress and draft cleared.'],
  cancel: ['취소', 'Cancel'], saved: ['이 기기에 저장됨', 'Saved on this device'],
  localOff: ['브라우저 저장소를 쓸 수 없어요. 닫기 전에 지도를 내려받으세요.', 'Browser storage unavailable. Download your stage before leaving.'],
  tools: ['편집 도구', 'Editor tools'], undo: ['실행 취소', 'Undo'], redo: ['다시 실행', 'Redo'],
  zoom: ['확대 또는 축소', 'Zoom in or out'], newStage: ['새 지도', 'New stage'],
  blank: ['빈 지도에서 시작', 'Start from scratch'], remix: ['현재 스테이지로 시작', 'Remix current stage'],
  replace: ['현재 편집 중인 지도가 바뀝니다. 실행 취소로 되돌릴 수 있어요.', 'This replaces your draft. You can undo the change.'],
  stageName: ['스테이지 이름', 'Stage name'], nickname: ['닉네임 (선택)', 'Nickname (optional)'],
  title: ['나의 섬', 'My Island'], test: ['테스트', 'Test'], share: ['기여하기', 'Contribute'],
  route: ['완주 경로 찾기', 'Find a route'], searching: ['갈 수 있는 길을 찾고 있어요…', 'Looking for a path…'],
  noRoute: ['완주 경로를 찾지 못했어요', 'No path found in this search'],
  tryManually: ['짧은 탐색으로는 놓치는 길도 있어요. 직접 테스트해 보고 발판 간격이나 점프할 공간을 조정해 보세요.', 'This short search can miss a route. Try playing it yourself and check the gaps and headroom between platforms.'],
  pathGuide: ['노란 점은 점프하거나 스프링을 밟는 곳이에요. 경로를 재생해 보고 직접 뛰어보세요.', 'Yellow squares show jumps and spring launches. Watch the route, then try it yourself.'],
  partialRoute: ['깃발에 닿았지만 몇 개의 별을 놓쳤어요. 다른 길로도 직접 도전해 보세요.', 'This route reaches the flag but misses some stars. Try another path yourself.'],
  watchRoute: ['경로 재생', 'Watch route'], stopReplay: ['재생 정지', 'Stop replay'],
  ai: ['AI와 만들기', 'Build with AI'], import: ['지도 가져오기', 'Import stage'],
  aiGuide: ['아래 프롬프트를 복사해서 사용하는 AI에게 원하는 아이디어와 함께 보내세요. 답변으로 받은 JSON을 여기에 붙여 넣으면 직접 고쳐서 플레이할 수 있어요.', 'Copy the prompt and send it to your preferred AI with your idea. Paste its JSON response here to edit and play the result.'],
  prompt: ['AI 프롬프트 복사', 'Copy AI prompt'], paste: ['지도 JSON 붙여넣기', 'Paste stage JSON'],
  file: ['JSON 파일 열기', 'Open JSON file'], apply: ['편집기에 적용', 'Load in editor'],
  controls: ['칸을 클릭하거나 드래그해 그리세요. 오른쪽 클릭으로 지울 수 있어요.', 'Click or drag to draw. Right-click to erase.'],
  editorHelp: ['도구를 고르고 지도를 눌러 배치하세요. 시작과 깃발은 땅 바로 위에 하나씩, 별은 1~12개가 필요해요.', 'Pick a tool, then draw on the grid. Place a start and a flag on solid ground and add 1–12 stars.'],
  editorKeys: ['숫자 1~8로 도구를 고를 수 있어요. 지도에서 화살표로 이동하고 Space로 놓거나 Delete로 지우세요. Ctrl 또는 ⌘와 Z를 함께 누르면 되돌립니다.', 'Keys 1–8 select tools. On the grid, move with arrows, place with Space and erase with Delete. Ctrl or ⌘ and Z undo.'],
  themeName: ['하늘', 'Sky'], moon: ['달밤', 'Moon'], dawn: ['아침', 'Dawn'], sunset: ['노을', 'Sunset'], aurora: ['오로라', 'Aurora'],
  '#': ['땅', 'Ground'], '*': ['별', 'Star'], S: ['시작', 'Start'], F: ['깃발', 'Flag'], '-': ['구름', 'Cloud'], B: ['스프링', 'Spring'], '^': ['가시', 'Spike'], '.': ['지우개', 'Eraser'],
  format: ['허용된 항목만 담은 JSON 지도인지 확인해 주세요.', 'Check the JSON format. Only stage fields are allowed.'],
  name: ['이름은 글자나 숫자로 시작하고 32자 이내로 적어주세요.', 'Use a name up to 32 characters, starting with a letter or number.'],
  author: ['개인정보 없이 닉네임을 20자 이내로 적어주세요.', 'Use a nickname up to 20 characters without personal details.'],
  contact: ['이름과 닉네임에서 연락처, 링크, 7자리 이상 이어진 숫자를 지워주세요.', 'Remove contact details, links and runs of 7 or more digits from names and nicknames.'],
  theme: ['네 가지 하늘 중 하나를 골라주세요.', 'Choose one of the four sky themes.'],
  grid: ['허용된 타일로 가로 32칸, 세로 16줄을 채워주세요.', 'Use only supported tiles in 16 rows of 32 characters.'],
  markers: ['시작과 깃발을 하나씩 배치하세요.', 'Place exactly one start and one flag.'],
  starError: ['별을 1~12개 배치하세요.', 'Place between 1 and 12 stars.'],
  ground: ['시작과 깃발은 땅 바로 위에 두고 위쪽 한 칸을 비워주세요.', 'Put the start and flag directly on ground with an empty tile overhead.'],
  objects: ['별, 스프링, 구름, 가시는 모두 합쳐 96칸까지 놓을 수 있어요.', 'Limit stars, springs, cloud tiles and spikes to 96 combined.'],
  download: ['JSON 내려받기', 'Download JSON'], copy: ['JSON 복사', 'Copy JSON'],
  openGithub: ['GitHub에서 제출하기', 'Submit on GitHub'],
  shareGuide: ['먼저 직접 테스트해 보세요. 아래 버튼은 GitHub의 새 파일 화면을 엽니다. 자동으로 입력되지 않으면 복사한 JSON을 붙여 넣으세요.', 'Playtest first. Open a new file on GitHub using the button below. If the editor is blank, paste the copied JSON.'],
  shareSteps: ['GitHub에 지도와 커밋 작성자 정보가 공개됩니다. 이메일 설정을 확인하고 포크에 커밋한 뒤 Pull Request를 여세요. 권리 확인란을 읽고 동의하면 체크하세요. 검토와 병합을 거쳐 커뮤니티 탭에 올라갑니다.', 'GitHub makes your stage and commit details public. Check your email settings, commit to your fork and open a pull request. Read the rights declaration and tick it if true. Approved stages appear in Community after merge.'],
  safety: ['불법 콘텐츠, 타인의 저작물, 광고, 링크, 개인정보는 올리지 마세요. AI가 만든 결과도 직접 확인해 주세요.', 'No illegal material, copied work, ads, links or personal information. Review AI output yourself.'],
  starter: ['기본', 'Originals'],
  prevPage: ['이전 페이지', 'Previous page'], nextPage: ['다음 페이지', 'Next page'],
  invite: ['첫 커뮤니티 스테이지를 만들어 보세요', 'Build the first community stage'],
  inviteGuide: ['나만의 섬을 그리고 테스트한 뒤 기여하기를 눌러 보세요. GitHub에서 검토와 병합을 거친 지도가 여기에 나타나요.', 'Draw and playtest an island, then choose Contribute. Stages appear here after review and merge on GitHub.'],
  pan: ['지도 좌우로 이동', 'Pan stage']
}

let lang = load('language')
if (lang !== 'ko' && lang !== 'en') lang = navigator.languages.some(l => l.startsWith('ko')) ? 'ko' : 'en'
export const ko = () => lang === 'ko'
export const t = key => copy[key]?.[ko() ? 0 : 1] ?? key
export const titleOf = level => (ko() && level.nameKo) || level.name
export const issueText = code => t(code === 'stars' ? 'starError' : code)

export function translate(toggle = false) {
  if (toggle) {
    lang = ko() ? 'en' : 'ko'
    store('language', lang)
  }
  document.documentElement.lang = lang
  $$('#world [data-t]').forEach(el => { el.textContent = t(el.dataset.t) })
  $$('[data-label]').forEach(el => labelButton(el, t(el.dataset.label)))
  $('#locale').textContent = ko() ? 'KO' : 'EN'
  labelButton($('#language'), ko() ? 'Switch to English' : '한국어로 전환')
}

export function mountIcons() {
  $$('[data-icon]').forEach(el => {
    const replacement = icon(el.dataset.icon)
    if (el.tagName === 'SPAN') el.replaceWith(replacement)
    else el.replaceChildren(replacement)
  })
}
