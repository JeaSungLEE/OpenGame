# Security, safety and rights / 보안과 권리 신고

## Report a problem / 신고 방법

- **Security vulnerabilities** — [Report privately to the maintainers](https://github.com/JeaSungLEE/OpenGame/security/advisories/new). Include the affected version or stage, impact, browser and minimal safe reproduction steps. Never post a secret or personal data in an issue. Revoke any exposed key immediately.
- **Abuse, privacy or illegal content** — [Report the item to GitHub](https://docs.github.com/en/communities/maintaining-your-safety-on-github/reporting-abuse-or-spam). Use the location of the offending item. Do not download, copy or repost harmful material.
- **Rights concerns** — For a non-sensitive concern, identify the affected stage or path and the source of the rights claim to a maintainer. For a formal copyright request use [GitHub's copyright process](https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy). Keep private information out of public threads.

보안 취약점은 [비공개 신고](https://github.com/JeaSungLEE/OpenGame/security/advisories/new)를 이용해 주세요. 영향과 재현에 필요한 최소한의 정보만 보내세요. 노출된 키는 즉시 폐기하세요. 개인정보 침해와 불법·유해 자료는 [GitHub에 해당 항목을 신고](https://docs.github.com/en/communities/maintaining-your-safety-on-github/reporting-abuse-or-spam)하고 다운로드하거나 복제하지 마세요. 저작권 문제는 해당 스테이지나 파일 위치를 알려주시거나 [GitHub 저작권 신고 절차](https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy)를 이용해 주세요. 민감한 자료는 공개 댓글로 올리지 마세요.

## Scope

We maintain the current `main` branch and the game published from it. Security issues include unsafe stage loading, unintended access to browser data, unsafe workflows and attempts to publish unreviewed content. Maintainers should stop release of questionable content, remove access to unsafe material, check the current deployment and follow GitHub's reporting procedures.

## How the project limits risk

- The browser reads a same-origin catalog of bounded, validated stage data. Stage strings are displayed as text. Contributors cannot embed executable scripts, remote assets, arbitrary HTML or links in a level.
- The editor screens names and nicknames for possible contact information before submission. The trusted review also checks PR titles and descriptions, common attachment and media patterns, and the rights declaration. It does not download media or follow external links.
- The game uses no third-party runtime packages or hosted AI. No credentials belong in the repository. The site does not inject or evaluate contributor expressions. A restrictive content security policy is set in the HTML.
- The trusted review runs on `pull_request_target` so a proposed policy cannot replace the check evaluating it. This is a sensitive trigger. Its inspection job only checks out the trusted default branch, fetches tree and blob data from the GitHub API with read permissions and never executes proposed code. Separate jobs with only commit-status permissions report the decision on the proposed commit.
- The separate `pull_request` job can run proposed tests after authorization. It has read-only repository permissions, no project secrets, no shared cache and no deployment access. Do not approve a fork run blindly.
- Only reviewed `main` builds can deploy to the Pages environment. The deployment job publishes a static artifact and does not execute the source. Direct actions in each workflow are pinned to full commit IDs.

**Limits.** Checks cannot determine ownership, interpret every language, recognize every abuse pattern or judge the pictures drawn with tiles. A valid stage may be impossible to finish. A pull request or issue is public as soon as its author submits it. Screening gates merging and publication in the game, not the initial post or every GitHub comment. Maintainers must inspect context, source rights, behavior and playability. Withhold approval when in doubt.

자동 검사는 모든 언어·그림·권리 관계를 판정하지 못합니다. 이슈, PR, 댓글은 게임에 반영되기 전부터 GitHub에 공개될 수 있습니다. 검사는 게임으로의 병합과 배포를 통제합니다. 관리자는 실제 내용과 출처, 안전성, 완주 가능성을 직접 확인해야 합니다.
