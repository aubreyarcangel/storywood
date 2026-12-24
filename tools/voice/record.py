"""Records the voice with Kokoro (af_heart, chosen by the owner on 2026-12-23). See README.md beside this file."""
import argparse
import hashlib
import json
import re
import urllib.request
from pathlib import Path

import lameenc
import numpy as np
import onnxruntime
from kokoro_onnx import Kokoro
from misaki import en, espeak

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
MODEL_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
MODEL_FILES = ('kokoro-v1.0.onnx', 'voices-v1.0.bin')
VOICE, SPEED, RATE = 'af_heart', 0.92, 24000
# A word on its own is said at Kokoro's own speed. Slower, it hums before "ship" and it sounds like "zhip". Some words need
# another speed near it to start cleanly, so these are tried in turn.
WORD_SPEEDS = (1.0, 0.97, 1.03, 0.94, 1.06, 0.91, 1.09, 0.88, 1.12)
STARTS_WITHOUT_VOICE = re.compile('[ˈˌ]?[fsʃθʧtkph]')

# The vowels, in Kokoro's phonemes. It says these well on their own.
VOWELS = {
    'a': 'ˈæ', 'e': 'ˈɛ', 'i': 'ˈɪ', 'o': 'ˈɑ', 'u': 'ˈʌ', 'ay': 'ˈA', 'ee': 'ˈi', 'igh': 'ˈI', 'oh': 'ˈO', 'you': 'jˈu',
    'oo': 'ˈu', 'uu': 'ˈʊ', 'ow': 'ˈW', 'oy': 'ˈY', 'aw': 'ˈɔ', 'ar': 'ˈɑɹ', 'or': 'ˈɔɹ', 'er': 'ˈɜɹ', 'uh': 'ˈʌ',
}
# Kokoro cannot say a consonant alone: asked for "sss" it says "uhs". So each one is cut out of speech, where it is said
# cleanly: the phrase, where the consonant starts and ends in it (milliseconds), and how long to hold it (0: as it is).
# The times belong to this voice and TAKEN_SPEED. Find them again if either changes.
TAKEN_SPEED = 0.7
TAKEN = {
    'f': ('stˈʌf fˈʌn.', 880, 990, 420), 's': ('mˈɪs sˈʌn.', 780, 980, 450), 'sh': ('fˈɪʃ ʃˈɪp.', 820, 1020, 450),
    'th': ('mˈæθ θˈɪŋ.', 890, 990, 420), 'v': ('ɡˈɪv vˈæn.', 800, 860, 420), 'z': ('bˈʌz zˈɪp.', 830, 940, 450),
    'dh': ('smˈuð ðˈɛm.', 920, 1000, 400), 'zh': ('vˈɪʒən.', 810, 860, 420), 'm': ('hˈæm mˈæn.', 850, 915, 450),
    'n': ('fˈʌn nˈʌt.', 830, 1010, 450), 'ng': ('sˈɪŋ ˈɑn.', 805, 865, 450), 'l': ('bˈɛl lˈɪp.', 815, 880, 420),
    'r': ('kˈɑɹ ɹˈʌn.', 825, 885, 420), 'ks': ('bˈɑks.', 1035, 1240, 0), 'ch': ('mˈæʧ.', 1010, 1170, 0),
}
# A sound that is over at once. With no voice in it, it ends where the vowel starts. The others are the start of a word,
# kept until this many milliseconds after the mouth opens, or they would not be heard at all.
CLIPPED = {'p': 'p.', 't': 't.', 'k': 'k.', 'h': 'hh.'}
OPENED = {
    'b': ('bˈʌd.', 55), 'd': ('dˈʌɡ.', 55), 'g': ('ɡˈʌm.', 55), 'j': ('ʤˈʌmp.', 45), 'w': ('wˈʌn.', 45),
    'y': ('jˈʌm.', 45), 'kw': ('kwˈɪt.', 45),
}

# A consonant inside a line, written {z} in pronounce.json.
SOUND_IN_LINE = re.compile(r'\{(\w+)\}')


def pitched(piece):
    piece = piece - piece.mean()
    echo = np.correlate(piece, piece, 'full')[len(piece) - 1:]
    return echo[0] > len(piece) * 1e-4 and echo[RATE // 400:RATE // 80].max() / echo[0] > 0.45


def vowel_start(audio):
    """Where a steady pitch begins: 30 ms in a row that repeat between 80 and 400 times a second."""
    step, window, run = RATE // 100, RATE // 50, 0
    for at in range(0, len(audio) - window, step):
        run = run + 1 if pitched(audio[at:at + window]) else 0
        if run == 3:
            return at - 2 * step
    return len(audio)


def clean_start(audio):
    """For a word that starts without the voice, such as "ship": whether its first 40 ms or more have no hum in them."""
    step, window = RATE // 100, RATE * 3 // 100
    first = max(0, np.flatnonzero(np.abs(audio) > 0.01)[0] - step)
    return not any(pitched(audio[at:at + window]) for at in range(first, first + 4 * step, step))


def after_pause(audio):
    """What follows the longest silence."""
    step = RATE // 100
    quiet = [np.sqrt((audio[at:at + step] ** 2).mean()) < 0.006 for at in range(0, len(audio) - step, step)]
    first, last = quiet.index(False), len(quiet) - quiet[::-1].index(False)
    run, longest, end = 0, 0, 0
    for i in range(first, last):
        run = run + 1 if quiet[i] else 0
        if run > longest:
            longest, end = run, i
    return audio[end * step:]


def mouth_opens(audio):
    """Where the vowel after a voiced consonant begins: loud, pitched, and no longer only a low hum."""
    step, window = RATE // 200, RATE // 33
    for at in range(0, len(audio) - window, step):
        piece = audio[at:at + window]
        power = np.abs(np.fft.rfft(piece * np.hanning(window))) ** 2
        hum = power[:450 * window // RATE].sum() / power.sum()
        if np.sqrt((piece ** 2).mean()) > 0.1 and hum < 0.65 and pitched(piece):
            return at + window // 2
    raise ValueError('no vowel')


def hold(piece, milliseconds):
    """Makes a steady sound longer by laying overlapping pieces of it end to end, each placed where it fits best."""
    grain, lap = min(len(piece) * 2 // 3, RATE * 40 // 1000), min(len(piece) // 3, RATE * 20 // 1000)
    piece = piece / np.sqrt(np.convolve(piece ** 2, np.ones(lap) / lap, 'same') + 1e-7)
    rise = np.linspace(0, 1, lap, dtype=np.float32)
    random = np.random.default_rng(0)
    out = piece[:grain].copy()
    while len(out) < RATE * milliseconds // 1000:
        tail = out[-lap:]
        starts = random.integers(0, len(piece) - grain + 1, 60)
        fit = [tail @ piece[at:at + lap] / np.linalg.norm(piece[at:at + lap]) for at in starts]
        best = piece[starts[int(np.argmax(fit))]:][:grain]
        out = np.concatenate([out[:-lap], tail * (1 - rise) + best[:lap] * rise, best[lap:]])
    fade = np.minimum(1, np.minimum(np.arange(len(out)) / (RATE * 0.04), np.arange(len(out))[::-1] / (RATE * 0.09)))
    return (out * fade * 0.1).astype(np.float32)


def tidy(audio, shortest=0.0):
    """Trims the silence, evens the loudness and softens the edges."""
    loud = np.flatnonzero(np.abs(audio) > 0.006)
    if not len(loud):
        raise ValueError('silent')
    audio = audio[max(0, loud[0] - RATE // 50):loud[-1] + RATE // 12].copy()
    frames = audio[:len(audio) // 240 * 240].reshape(-1, 240)
    level = np.sqrt((frames ** 2).mean(axis=1))
    audio *= min(0.1 / np.sqrt((level[level > 0.01] ** 2).mean()) if (level > 0.01).any() else 1, 0.95 / np.abs(audio).max())
    edge = np.linspace(0, 1, RATE // 125, dtype=np.float32)
    audio[:len(edge)] *= edge
    audio[-len(edge):] *= edge[::-1]
    return np.concatenate([audio, np.zeros(max(0, int(shortest * RATE) - len(audio)), dtype=np.float32)])


def mp3(audio):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(48)
    encoder.set_in_sample_rate(RATE)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return bytes(encoder.encode((audio.clip(-1, 1) * 32767).astype('<i2').tobytes()) + encoder.flush())


class Speaker:
    def __init__(self, models):
        models.mkdir(parents=True, exist_ok=True)
        for name in MODEL_FILES:
            if not (models / name).exists():
                urllib.request.urlretrieve(MODEL_URL + name, models / 'part')
                (models / 'part').rename(models / name)
        session = onnxruntime.InferenceSession(str(models / MODEL_FILES[0]), providers=['CPUExecutionProvider'])
        self.kokoro = Kokoro.from_session(session, str(models / MODEL_FILES[1]))
        self.to_phonemes = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
        self.pronounce = json.loads((HERE / 'pronounce.json').read_text('utf8'))

    def phonemes(self, kind, text):
        if kind == 'sound':
            if text in VOWELS:
                return VOWELS[text] + '.'
            return CLIPPED[text] if text in CLIPPED else (TAKEN.get(text) or OPENED[text])[0]
        if kind == 'word' and text in self.pronounce['words']:
            return self.pronounce['words'][text] + '.'
        text = self.pronounce['lines'].get(text, text)
        if kind == 'word':
            return self.to_phonemes(text + '.')[0]
        parts = SOUND_IN_LINE.split(text)
        return ''.join('{' + part + '}' if i % 2 else self.to_phonemes(part)[0] for i, part in enumerate(parts))

    def word(self, text, phonemes):
        take = self.pronounce['takes'].get(text)
        if take == 'after yes':
            audio = self.kokoro.create('jˈɛs. ' + phonemes, voice=VOICE, speed=0.88, is_phonemes=True)[0]
            return np.asarray(after_pause(audio), dtype=np.float32)
        for speed in [take] if take else WORD_SPEEDS:
            audio = np.asarray(self.kokoro.create(phonemes, voice=VOICE, speed=speed, is_phonemes=True)[0], dtype=np.float32)
            if take or not STARTS_WITHOUT_VOICE.match(phonemes) or clean_start(audio):
                return audio
        print('No clean start:', phonemes)
        return audio

    def line(self, phonemes):
        """A line with a consonant in it, such as "The s says {z}.", is said in parts, with the recorded sound between."""
        parts = SOUND_IN_LINE.split(phonemes)
        gap = np.zeros(RATE // 12, dtype=np.float32)
        said = []
        for i, part in enumerate(parts):
            if i % 2:
                said += [gap, self.record('sound', part, self.phonemes('sound', part)), gap]
            elif re.search(r'\w', part):
                said.append(self.record('line', part, part.strip(' .,')))
        return np.concatenate(said)

    def record(self, kind, text, phonemes):
        if kind == 'line' and SOUND_IN_LINE.search(phonemes):
            return self.line(phonemes)
        if kind == 'word':
            return tidy(self.word(text, phonemes))
        taken = TAKEN.get(text) if kind == 'sound' else None
        audio = np.asarray(self.kokoro.create(phonemes, voice=VOICE, speed=TAKEN_SPEED if taken else SPEED,
                                              is_phonemes=True, trim=not taken)[0], dtype=np.float32)
        if taken:
            _, start, end, longer = taken
            audio = audio[start * RATE // 1000:end * RATE // 1000]
            audio = hold(audio, longer) if longer else audio
        elif kind == 'sound' and text in CLIPPED:
            audio = audio[:vowel_start(audio)]
        elif kind == 'sound' and text in OPENED:
            audio = audio[:mouth_opens(audio) + RATE * OPENED[text][1] // 1000]
        # An iPad can skip a clip that is only a few hundredths of a second long.
        return tidy(audio, shortest=0.25 if kind == 'sound' else 0)


def main():
    options = argparse.ArgumentParser()
    options.add_argument('list', type=Path, help='what `npm run -s voice:list` printed')
    options.add_argument('--models', type=Path, default=Path.home() / '.cache' / 'storywood-voice')
    options = options.parse_args()

    speaker = Speaker(options.models)
    out = ROOT / 'public' / 'voice'
    clips, made = {}, 0
    for key, text in sorted(line.split('\t') for line in options.list.read_text('utf8').splitlines()):
        kind, name = key.split('/')
        text = name if kind == 'sound' else text
        phonemes = speaker.phonemes(kind, text)
        # The name changes with the recording, so a browser never plays an old one.
        settings = [VOICE, WORD_SPEEDS if kind == 'word' else SPEED, phonemes]
        if kind == 'word':
            settings.append(speaker.pronounce['takes'].get(text))
        for sound in [text] if kind == 'sound' else SOUND_IN_LINE.findall(phonemes):
            settings += [TAKEN.get(sound), TAKEN_SPEED, OPENED.get(sound), sound in CLIPPED]
        tag = hashlib.sha1(json.dumps(settings).encode()).hexdigest()[:6]
        path = out / kind / f'{name[:60]}.{tag}.mp3'
        clips[key] = f'{kind}/{path.name}'
        if not path.exists():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(mp3(speaker.record(kind, text, phonemes)))
            made += 1
    for kind in ('sound', 'word', 'line'):
        for path in (out / kind).glob('*.mp3'):
            if f'{kind}/{path.name}' not in clips.values():
                path.unlink()
    (ROOT / 'src' / 'voice' / 'clips.json').write_text(json.dumps(clips, indent=2) + '\n', 'utf8')
    print(f'{made} recorded, {len(clips)} in all')


if __name__ == '__main__':
    main()
