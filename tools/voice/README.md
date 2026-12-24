# The voice

Kokoro-82M v1.0 (Apache 2.0), voice `af_heart`, which the owner chose on 2026-12-23. Everything is recorded ahead of time.
Nothing is made while a child plays.

```sh
python3.12 -m venv venv && venv/bin/pip install -r tools/voice/requirements.txt && venv/bin/pip install --no-deps misaki==0.9.4
npm run -s voice:list > list.tsv
venv/bin/python tools/voice/record.py list.tsv
```

It needs Python 3.12 or older, because of misaki. Run the last two after any change to `content/`. They record only what is new, delete what is no longer said, and write
`src/voice/clips.json`, which the app reads. Until then the device's own voice says anything that has no recording.
The first run downloads the model (about 340 MB).

- **Letter sounds.** Kokoro cannot say one sound alone: asked for "sss" it adds a vowel in front, and a vowel swoops and
  drifts. So each is cut out of a word, and some are made longer. The tables in `record.py` say where. The owner heard an
  earlier set and called the vowels, f, v and both th sounds weird. They were remade on 2026-12-24 and nobody has confirmed
  the new ones by ear. Least sure: `or`, then f and the th of *thin*, which this voice says almost alike.
- **Sounding a word out** ("hhooop") is one stretch for each word, named by its sounds: `smooth/h-oh-p`. The owner chose it over
  separate sounds on 2026-12-24. `smooth.py` makes it. Kokoro cannot hold a sound: it fades, or drifts to another vowel. So it says
  the word at its own length and only the steady middle of each sound is made longer. p, t, k and other quick sounds stay as they
  are. `src/voice/smooth.json` holds when each sound starts, for the letters to light by. `smooth` in `pronounce.json` gives a word
  another take: `speed`, `vowel` (its phoneme), or `lower` (how far to move the vowel's lowest tones down).
- **Letters and sounds inside a line** ("The s says zzz.") are spelled out in `pronounce.json`, or it reads them wrongly.
  `{z}` puts the recorded letter sound there. A changed line needs its entry changed too. `{fr}` and `{st}` are two sounds said
  fast, cut from *frog* and *nest*.
- **Words on their own** can start with a hum or come out as a neighbour ("cane" as "tan"). `takes` in `pronounce.json` gives
  such a word another speed, or `"after yes"`: it is said after "Yes.", and only the word is kept.
- **Lines** can start with a hum too ("a-Spell nest."). `record.py` finds that and says the line after "Yes." instead, but only when
  it records: a line recorded before 2026-12-24 keeps its hum until its file is deleted. Lines take entries in `takes` as well.
  Where two words run together ("Make kit." as "Make it."), a comma after the first one in `lines` parts them.
- **Silly sentences** are recorded in two halves, "The cat is in" and "the van.", because whole there are 1,600.
- **Checking.** Speech recognition (Whisper `small.en`) finds words that came out as another word. It writes down the likelier
  spelling, so it takes "met" for "Matt" when nothing is wrong. A model that writes down sounds
  (`wav2vec2-lv-60-espeak-cv-ft`) settles those. Neither can judge a letter sound on its own.
