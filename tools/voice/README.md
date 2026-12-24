# The voice

Kokoro-82M v1.0 (Apache 2.0), voice `af_heart`, which the owner chose on 2026-12-23. Everything is recorded ahead of time.
Nothing is made while a child plays.

```sh
python3 -m venv venv && venv/bin/pip install -r tools/voice/requirements.txt && venv/bin/pip install --no-deps misaki==0.9.4
npm run -s voice:list > list.tsv
venv/bin/python tools/voice/record.py list.tsv
```

Run the last two after any change to `content/`. They record only what is new, delete what is no longer said, and write
`src/voice/clips.json`, which the app reads. Until then the device's own voice says anything that has no recording.
The first run downloads the model (about 340 MB).

- **Letter sounds.** Kokoro cannot say most consonants alone: asked for "sss" it adds a vowel in front. So each is cut out
  of a word, and one that can be held is made longer. The table in `record.py` says where. The owner checks sounds by ear.
- **Letters and sounds inside a line** ("The s says zzz.") are spelled out in `pronounce.json`, or it reads them wrongly.
  `{z}` puts the recorded letter sound there. A changed line needs its entry changed too.
- **Words on their own** can start with a hum or come out as a neighbour ("cane" as "tan"). `takes` in `pronounce.json` gives
  such a word another speed, or `"after yes"`: it is said after "Yes.", and only the word is kept.
- **Silly sentences** are recorded in two halves, "The cat is in" and "the van.", because whole there are 1,600.
- **Checking.** Speech recognition finds words that came out as another word, but it cannot judge a letter sound.
