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
  the new ones by ear. The voice's f has the hiss of its s, and sounds like f only next to a vowel, so a lone f has a tone of its own
  (`TONE`), and v borrows it. Least sure: both th sounds, which speech recognition never hears as th, then f, v and `or`.
- **Letters and sounds inside a line** ("The s says zzz.") are spelled out in `pronounce.json`, or it reads them wrongly.
  The letter I just before a full stop is read together with the stop, and what follows is doubled,
  so write `[eye](/ˈI/).` there. `{z}` puts the recorded letter sound there. A changed line needs its entry changed too. `{fr}`, `{st}` and `{str}` are sounds said
  fast, cut from *frog*, *nest* and *string*.
- **Words on their own** can start with a hum or come out as a neighbour ("cane" as "tan"). `takes` in `pronounce.json` gives
  such a word another speed, or `"after yes"`: it is said after "Yes.",
  and only the word is kept. `"after yes 0.8"` says it at that speed, for a word that loses its start the first way ("hook" as "k").
- **Beats** are the parts of a long word that are not words themselves, such as the "rab" of *rabbit*. Each is made from its sounds, so it
  needs no entry in `pronounce.json`. `takes` can still name one, as `beat/r-a-b`.
- **Lines** can start with a hum too ("a-Spell nest."). `record.py` finds that and says the line after "Yes." instead, but only when
  it records: a line recorded before 2026-12-24 keeps its hum until its file is deleted. Lines take entries in `takes` as well.
  Where two words run together ("Make kit." as "Make it."), a comma after the first one in `lines` parts them.
- **Silly sentences** are recorded in two halves, "The cat is in" and "the van.", because whole there are 1,600.
- **Checking.** Use three listeners, and keep a new take only when more of them hear it right than heard the old one. Whisper
  (`small.en`) finds words that came out as another word, but writes the likelier spelling, "met" for "Matt". Two models that write
  down sounds, trained apart, check the sounds: `wav2vec2-lv-60-espeak-cv-ft` and `wav2vec2-xls-r-300m-timit-phoneme`. A take
  picked to please one of them often overshoots ("desk" as "disk"). The second hears this voice's short e as short a, which is
  its accent and not a fault. To check a lone consonant, join it to "up" or "eat" and see what is heard. To check a lone
  vowel, put it after "One." and ask Whisper: several cut from words still sound like them (*ow* as "bow", *ay* as "hey").
