# Storywood

A phonics and reading app for early elementary children (kindergarten to about second grade). It is a new codebase,
inspired by three earlier web games: Spell Book, Story Time and Word Magic. What each one does, and what is worth
carrying over, is in `docs/research/source-games.md`. Take ideas from them, not code.

**Status:** planning. The plan is `docs/plan.md`. It holds every decision from the design interview, and it is waiting
for the owner's yes. Do not start building the app before then.

## Rules

- **This repository is public.** Never commit a real name, a school, a teacher, or anything about a particular child:
  not in code, docs, commits, issues or pull requests. Write "the child".

## Skills

Skills live in `.agents/skills/`, where any agent can read them. Claude Code finds the same files through links in
`.claude/skills/`. If your agent does not discover skills by itself, open `.agents/skills/<name>/SKILL.md` and follow it.
Sources, versions and how to update them are in `third_party/README.md`.

- **Engineering:** Matt Pocock's set. `ask-matt` says which one fits.
- **Design:** `frontend-design`, `impeccable` and `hallmark`. Use them for anything a person sees.

## Domain docs

One context: terms go in `GLOSSARY.md` and hard-to-reverse decisions in `docs/adr/`. Use the glossary's words in code, tests and issues.
