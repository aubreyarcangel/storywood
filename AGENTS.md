# Storywood

A phonics and reading app for early elementary children (kindergarten to about second grade). It is a new codebase,
inspired by three earlier web games: Spell Book, Story Time and Word Magic. What each one does, and what is worth
carrying over, is in `docs/research/source-games.md`. Take ideas from them, not code.

**Status:** building the first version. The owner approved `docs/plan.md` on 2026-12-23. It holds every decision from the
design interview, so read it first.

## Rules

- **This repository is public.** Never commit a real name, a school, a teacher, or anything about a particular child:
  not in code, docs, commits, issues or pull requests. Write "the child".

- **A child sees only what the owner has read.** Words, sentences and stories live in `content/` as data. Each file says
  whether the owner has approved it. Do not write child-facing text anywhere else.

## Skills

Skills live in `.agents/skills/`, where any agent can read them. Claude Code finds the same files through links in
`.claude/skills/`. If your agent does not discover skills by itself, open `.agents/skills/<name>/SKILL.md` and follow it.
Sources, versions and how to update them are in `third_party/README.md`.

- **Engineering:** Matt Pocock's set. `ask-matt` says which one fits.
- **Design:** `frontend-design`, `impeccable` and `hallmark`. Use them for anything a person sees.

## Domain docs

One context: terms go in `GLOSSARY.md` and hard-to-reverse decisions in `docs/adr/`. Use the glossary's words in code, tests and issues.
