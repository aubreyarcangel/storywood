# The voice

Kokoro-82M v1.0 (Apache 2.0), voice `af_heart`, which the owner chose on 2026-12-23. Everything is recorded ahead of time.
No word or sound of speech is made while a child plays. The only thing that is made then is
one soft note after a right answer, in `src/voice/chime.ts`.

```sh
python3.12 -m venv venv && venv/bin/pip install -r tools/voice/requirements.txt && venv/bin/pip install --no-deps misaki==0.9.4
npm run -s voice:list > list.tsv
venv/bin/python tools/voice/american.py list.tsv
venv/bin/python tools/voice/record.py list.tsv
```

It needs Python 3.12 or older, because of misaki. Run the last three after any change to `content/`. `american.py`
finds what the voice would say wrongly before anything is recorded: *am* as "A.M.", *catch* as "ketch", and "sss" as three
letters. `record.py` records only what is new, deletes what is no longer said, and writes
`src/voice/clips.json` and `src/voice/smooth.json`, which the app reads. Until then the device's own voice says a word or a line that has no
recording, a letter sound is silent, and a word is sounded out one recorded sound at a time.
`src/voice/script.ts` holds the one list of what the voice says. Add a new line there as well as on its screen.
The first run downloads the model (about 340 MB).

- **Letter sounds.** Kokoro cannot say one sound alone: asked for "sss" it adds a vowel in front, and a vowel swoops and
  drifts. So each is cut out of a word, and some are made longer. The tables in `record.py` say where. The owner heard
  them on 2026-12-25, each twice and with a word, and chose longer ones for a, o, u (`HELD_LONGER`) and h, a louder f, and a y and a j
  with less "uh" after them. Later that day the owner
  went with our picks for d, r, l, z and the word *dog*, "for now". Made longer by laying pieces end to end, r, l and z sounded like a robot, so
  now the voice holds them itself (`HELD_BY_VOICE`: "lllif"). Try that first for any other sound that has to be long. Keep those. `shun`, `cher`, `zhun` and `zher`, the sounds of *-tion*, *-ture*, *-sion* and *-sure*, are beats, so each is said as a word (`SAID_WHOLE`). f, v and both th sounds are too weak to hold, so they are as
  short as in the word they are cut from (`WEAK`): held, f and v are no longer heard as themselves. b, d and g keep a trace of the vowel after
  them, or nobody would hear them. p, t and k have none.
- **Sounding a word out** ("hhooop") is one stretch for each word, named by its sounds: `smooth/h-oh-p`. The owner chose it over
  separate sounds on 2026-12-24. `smooth.py` makes it. Kokoro cannot hold a sound: it fades, or drifts to another vowel. So it says
  the word at its own length and only the steady middle of each sound is made longer. p, t, k and other quick sounds stay as they
  are. `src/voice/smooth.json` holds when each sound starts, for the letters to light by. `smooth` in `pronounce.json` gives a word
  another take: `speed`, `vowel` (its phoneme), `lower` (how far to move the vowel's lowest tones down), `held_vowel` (seconds) and
  `stress` (which vowel is the strong one: 2 for *enjoy*) and `uh` (how every later uh is said: `ə` for the end of *biggest* and *playful*).
  `{"slow": 0.55}` is another way: the voice says the whole word slowly itself, after "Yes." or what `after` holds, and nothing is made
  longer. The owner likes it better. Try it first for a word that comes out wrong.
  Such an entry stands alone: it also replaces what `SAID` in `smooth.py` does for every short e, i and u. Listen for rude words
  after any change: a held *wink*, *deck* or *dim* can turn into one.
- **Letters and sounds inside a line** ("The s says zzz.") are spelled out in `pronounce.json`, or it reads them wrongly.
  The letter I just before a full stop is read together with the stop, and what follows is doubled,
  so write `[eye](/ˈI/).` there. `{z}` puts the recorded letter sound there. A changed line needs its entry changed too. `{fr}`, `{st}` and `{str}` are sounds said
  fast, cut from *frog*, *nest* and *string*. `{ts}` is the z, z of *pizza*, cut from *cats*.
  A colon after one of these is left out when the rest is said: with it, "they say shh: chef" was heard as "a chef".
- **Words on their own** can start with a hum or come out as a neighbour ("cane" as "tan"). `takes` in `pronounce.json` gives
  such a word another speed, or `"after yes"`: it is said after "Yes.", and only the word is kept. `"after yes 0.8"` is at that speed,
  for a word that loses its start the first way ("hook" as "k"), and keeps all of a word with a silence inside it, such as *quick*.
  `{"ends": "The word is age.", "speed": 0.8}` cuts the word from the end of that sentence, for one that sounds like a robot alone.
  `{"vowel_of": "hˈɪb", "speed": 0.9}` gives *gym* the vowel of *hib*, for a short i that drifts to a short e before an m. It works in `smooth` too,
  beside its other settings.
  `"early": 0.04` cuts that many seconds sooner, for a word that loses its first sound (the k of *keys*).
- **Beats** are the parts of a long word that are not words themselves, such as the "rab" of *rabbit*. Each is made from its sounds, so it
  needs no entry in `pronounce.json`. `takes` and `words` can still name one, as `beat/r-a-b`.
- **Lines** can start with a hum too ("a-Spell nest."). `record.py` finds that and says the line after "Yes." instead, but only when
  it records: a line recorded before 2026-12-24 keeps its hum until its file is deleted. Lines take entries in `takes` as well.
  Where two words run together ("Make kit." as "Make it."), a comma after the first one in `lines` parts them, or `"after yes 0.75"`.
- **Silly sentences** are recorded in two halves, "The cat is in" and "the van.", because whole there are 1,600.
- **What fails by itself.** `npm run check`: anything the live site says that has no recording, a recording that nothing says any more, a word with two ways to say it, such as *read*, that has none chosen in
  `pronounce.json`, and an s that runs into "has". `record.py`: a sound written out in `pronounce.json` that would not be said, and a
  lone p, t or k with a vowel after it. It also stops on a list with fewer than nine tenths of the recordings there are now, because it
  deletes what is not on the list. `record.py list.tsv --check`: a recording that is not made the way the tables say now.
  `npm run e2e`: a word or line that a play-through reaches and that has no recording, on the list or not.
- **What may wait.** While a pattern, sentence or story is a draft, waits for its pictures, or comes after a pattern that is not
  ready, what only it says may have no recording yet. So may what only a book in chapters says, until the live site shows one. `npm run check` fails as soon as the live
  site would show it. Letter sounds, the lines on screens and a word that nothing uses yet cannot wait.
- **Checking.** Use three listeners, and keep a new take only when more of them hear it right than heard the old one. Whisper
  (`small.en`) finds words that came out as another word, but writes the likelier spelling, "met" for "Matt". Two models that write
  down sounds, trained apart, check the sounds: `wav2vec2-lv-60-espeak-cv-ft` and `wav2vec2-xls-r-300m-timit-phoneme`. A take
  picked to please one of them often overshoots ("desk" as "disk"). The second hears this voice's short e as short a, which is
  its accent and not a fault. To check a lone consonant, join it to "up" or "eat" and see what is heard. To check a lone
  vowel, put it after "One." and ask Whisper: one cut from a word that starts with a consonant still sounds like that word.
- **Before new recordings are handed over**, each time:
  1. `listen.py list.tsv` plays every new word and line to Whisper, once and twice in a row, and prints what it hears as something
     else. Read all of it. Look for words that run together, an added ending ("copy" for *cup*), a hum in front, and anything rude.
  2. Listen to a whole line, not only its new word: letters named in a row ("s and h") have turned rude.
  3. A stretch or a beat that changed: `listen.py` does not play these. The beat "ath" of *athlete* was heard as a rude word. Play each to Whisper `small.en` and `medium.en`, once and twice in a row.
     *Cook* was right to the first and rude to the second.
     Search what both wrote for rude words, too: "Make precook" was right once and rude twice in a row.
     What mends most: for a stretch, `"slow": 0.65` or `0.85`, not `0.55`; for a word or a short line, the take "after yes"; for "It has"
     heard as "It is", `[has](/hˈæz/)`. A word part in a line, such as *mis* or *re*, is written out, or it is read as "meez" or "ray".
     Being heard right is not enough: keep the word's own vowel (the oo of *book* is `ʊ`, never `u`), and play a take that was hard
     to get to a person. Listen hardest to a short e and a short u, which can drift toward the a of *hat* and the o of *hot*:
     *gyms* was heard as "gems", *jet* was heard as "jat" and *hut* as "hot", and the owner heard them that way too. A word that starts with a held *uh* can split in two:
     *other* was heard as "ah, there", so its stretch is said slowly and not held.
     A recognizer writes *gym* whether the vowel is right or not, so measure it too: this voice's first formant is near 600 Hz in a good *gym*
     and near 800 in one that sounds like "gem". When a short e drifts (*chef* as "shaff"), write the word without its stress mark
     first (`[chef](/ʃɛf/)`). `e` in its place mends some lines and turns others into "shave" or "shift", so check each line by itself.
     A sounded-out word can be heard right and still sound odd: the owner called *speck* weird. Measure its vowel. It should last about a
     fifth of a second or more, and its pitch should not jump up. Hold the word (`speed` and `held_vowel`) if it does.
  4. A lone sound that changed: check it as above, and look at where it was cut. An f and a th once came from the s of "Yes."
     Software cannot hear that a sound is robotic, so play it to a person, twice in a row and then in a word.
     The letter name s after "is" was heard as a rude word. Write it `[s](/ˈɛss/)` there, and play the line twice in a row.
  5. Record again by hand what no table holds: after a change to the code that cuts or evens a sound, delete its files first.
