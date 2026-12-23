# Content

Everything a child reads or hears about words and sentences. `node content/check.mjs` checks it.

- `words.json`: how each word is split into spellings, with a sound named only when it is not the usual one (`s n ow:oh`).
- `tricky-words.json`: words taught by themselves, spelled the same way in `parts`. `odd` holds the letters that do not say what they should.
- `patterns/<id>.json`: a pattern's lesson, words, pairs, chains, spelling tiles and sentences. A chain step that takes a
  letter away has no decoy. A wrong tile never lands, so a tray never shows a word that is not in the list.
- `pieces.json`: who and where the pictures and silly sentences can use. A place lists who may be in it or on it. What is not
  listed is not allowed.

A picture is a `scene` made from pieces, or `drawn` whole when the sentence is an action. A scene is *in*, *on* or *has*.
A name such as `wet-cat` or `red-robe` is a variant of a piece.

Nothing here is sad, scary or mean (the owner, 2026-12-23).

`approval` is `draft` until the owner has read the file. Only the owner's yes makes it `approved`.
