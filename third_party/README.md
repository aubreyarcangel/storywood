# Third-party skills

Copied unmodified on 2026-12-23. Licences are in `licenses/`, except `frontend-design`, whose licence is in its own folder.

| Skills | Source | Commit | Licence |
|---|---|---|---|
| Matt Pocock's set (the 27 in its plugin manifest) | https://github.com/mattpocock/skills | `688f28b1fffc` | MIT |
| `hallmark` | https://github.com/Nutlope/hallmark (`skills/hallmark`) | `04977e15f3df` | MIT |
| `impeccable` | https://github.com/pbakaus/impeccable | `3c761b60f7ef` | Apache 2.0 |
| `frontend-design` | https://github.com/anthropics/skills (`skills/frontend-design`) | `719bc4d77075` | see its folder |

- `.claude/skills/` holds links to `.agents/skills/`, except `impeccable`, which its authors build separately for each
  agent: `.agents/skills/impeccable` is their general build and `.claude/skills/impeccable` their Claude build.
- The first time it runs, `impeccable` downloads a program for your system and checks it against
  `scripts/engine-checksums.txt`. Its automatic hooks are not turned on.
- To update, copy the folders again from the source and change the commit above. Do not edit the copies.
