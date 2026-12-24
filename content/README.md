# Content

Everything a child reads or hears about words and sentences. `node content/check.mjs` checks it.

- `words.json`: how each word is split into spellings, with a sound named only when it is not the usual one (`s n ow:oh`).
- `tricky-words.json`: words taught by themselves, spelled the same way in `parts`. `odd` holds the letters that do not say what they should.
- `patterns/<id>.json`: a pattern's lesson, words, pairs, chains, spelling tiles and sentences. A chain step that takes a
  letter away has no decoy. A wrong tile never lands, so a tray never shows a word that is not in the list.
- `closeWords` in a pattern: what the starting check asks by ear, with its own `approval`. The voice says `word`, and `others` are close enough
  that its first and last sounds do not give it away. Where the pattern is itself the first or last sound, as in *ship*, some others lack it (*sip*).
- `pieces.json`: who and where the pictures and silly sentences can use. A place lists who may be in it or on it. What is not
  listed is not allowed. `"silly": false` keeps a piece out of silly sentences. `every-silly-sentence.md` lists all of those.

A picture is a `scene` made from pieces, or `drawn` whole when the sentence is an action. A scene is *in*, *on* or *has*.
A name such as `wet-cat` or `red-robe` is a variant of a piece.

## Stories

`stories/<id>.json` holds a story, and `stories/lines.json` holds everything else the story activity says.

**Nothing here is negative, in a story or a sentence** (the owner, 2026-12-23). That covers its words, questions, wrong answers and pictures:
no sadness, anger, fear, meanness, danger, loss, or anyone hurt, stuck or left out. A plot can still pull a child along,
with a happy puzzle, a surprise or a joke.

`approval` is `draft` until the owner has read the file. Only the owner's yes makes it `approved`.
