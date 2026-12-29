# Maintaining OpenGame

## Review a contribution

1. Open the file list and the **Contribution review** summary. A missing or failed `opengame-safety` status blocks the change. A changed PR description triggers another scan. Do not work around an unavailable check. Update the branch if its base moved.
2. Before authorizing a fork workflow, inspect the workflow changes, scripts, test commands and dependencies. Use only ephemeral GitHub-hosted runners with no project secrets. Never run unknown contributor code locally with your credentials. For a stage-only PR, import the text into the trusted live editor instead.
3. Check the author's declaration and provenance. Review copied marks, voices, faces, music, art, text, privacy, malicious behavior, abusive language and the shapes made with tiles. Check context in the contributor's language. Look for impersonation and hidden advertising. Request evidence of permission when needed. AI assistance alone gives no assurance about rights.
4. Play through the stage, collect all stars and verify controls. For code changes, test desktop, touch, keyboard navigation, reduced motion, small screens, localization, storage failure and the current campaign.
5. Resolve conversations. Require the current checks, review the final revision and squash only an acceptable change. Never enable automatic merge. Do not publish while a safety, licensing or legal question remains open.
6. Check **Publish game** and open the deployed deep link. If a problem reaches production, restrict public access if needed, revert through a PR, recheck the deployed version and follow [the reporting policy](../SECURITY.md).

## Trust boundaries

- **Contribution review** uses the [privileged PR metadata event](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target). A linter may flag this trigger. Keep the event limited to trusted default-branch code. Never switch checkout to the PR, evaluate a patch, install proposed dependencies, restore a cache or download a PR artifact here. The read-only job calls only the GitHub API for the current PR, recursive trees and complete file blobs. The two isolated status jobs check out nothing.
- The review compares the base and head trees. Require an up-to-date branch. Incomplete trees, blobs or revisions fail closed. Input is limited to 60 changed files, 128 KiB each and 1 MiB in total. Stages have the smaller 3,072-byte limit. The only binary exception is the exact reviewed screenshot from the game, pinned by digest in the trusted policy. It is outside the deployed site.
- **Game tests** runs in a separate read-only PR workflow. The trusted check scans complete files. Pattern checks can miss issues or flag a discussion of a prohibited topic. Inspect the reason. Make needed policy updates in separate, carefully reviewed PRs with regression tests.
- Keep direct pushes, deletion and force pushes off for `main`. Require both `Game tests` and `opengame-safety` from GitHub Actions. Keep owner review, stale-review dismissal and resolved conversations enabled. A sole repository administrator can review their own work through a PR only. This does not waive the two required checks.
- For new maintainers, update [CODEOWNERS](../.github/CODEOWNERS) and repository rules together. Review secret-scanning alerts, dependency notifications and code scanning. Keep fork workflow approvals on. Store no deployment keys in this repository.
- If a private key or sensitive content ever appears, first restrict access and revoke affected credentials. A revert does not remove public copies or history. Follow [GitHub guidance on sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

## Hosting and a future domain

The site builds with `npm run verify`. `dist/` includes only approved static files and a generated catalog. The Pages workflow deploys a single artifact from `main`. The app uses relative paths and hash routes to work under `/OpenGame/` and a domain root. Browser storage belongs to the origin. Download drafts before changing domains.

After acquiring a domain, [verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages), set it in the repository's **Settings → Pages**, then [configure DNS and HTTPS](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Check the apex and any subdomain, confirm a valid certificate and test the game and editor. Update the repository homepage and public links. Keep the existing GitHub repository links for contributions.

This release has no payments, ads or accounts. Before changing distribution, audience or monetization, revisit applicable privacy, platform and game classification requirements. For distribution in Korea, see [게임산업진흥에 관한 법률 제21조](https://www.law.go.kr/법령/게임산업진흥에관한법률/제21조) and [시행령 제11조의3](https://www.law.go.kr/법령/게임산업진흥에관한법률시행령/제11조의3). Get qualified advice when scope or eligibility is uncertain.
