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
import pyworld
from kokoro_onnx import Kokoro
from misaki import en, espeak

from smooth import PAUSE, SETTINGS, TimedKokoro, sound_out

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
MODEL_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
MODEL_FILES = ('kokoro-v1.0.onnx', 'voices-v1.0.bin')
VOICE, SPEED, RATE = 'af_heart', 0.92, 24000
# A word on its own is said at Kokoro's own speed. Slower, it hums before "ship" and it sounds like "zhip". Some words need
# another speed near it to start cleanly, so these are tried in turn.
WORD_SPEEDS = (1.0, 0.97, 1.03, 0.94, 1.06, 0.91, 1.09, 0.88, 1.12)
STARTS_WITHOUT_VOICE = re.compile('[ˈˌ]?[fsʃθʧtkph]')

# Kokoro cannot say a vowel alone either: its pitch swoops and "ih" slides to "eh". So each vowel is cut out of what it says
# after "Yes.": this, at this speed. Nothing may come before the vowel: cut from "bow", `ow` was still heard as "bow". Of the
# endings and speeds tried, these were heard as another word least often, and kept the vowel steady.
VOWELS = {
    'a': ('ˈæt', 0.75), 'e': ('ˈɛ', 0.75), 'i': ('ˈɪt', 0.75), 'o': ('ˈɑd', 0.88), 'u': ('ˈʌ', 0.75), 'uh': ('ˈʌ', 0.75),
    'uu': ('ˈʊt', 0.75), 'ay': ('ˈA', 0.75), 'ee': ('ˈi', 0.75), 'igh': ('ˈI', 0.75), 'oh': ('ˈO', 0.75), 'you': ('jˈu', 0.88),
    'oo': ('ˈu', 0.88), 'ow': ('ˈW', 0.75), 'oy': ('ˈYt', 0.75), 'aw': ('ˈɔ', 0.75), 'ar': ('ˈɑɹ', 0.75), 'or': ('ˈɔɹ', 0.88),
    'er': ('ˈɜɹ', 0.88),
}
# Kokoro cannot say a consonant alone: asked for "sss" it says "uhs". So each one is cut out of speech, where it is said
# cleanly: the phrase, where the consonant starts and ends in it (milliseconds), and how long to hold it (0: as it is).
# The times belong to this voice and TAKEN_SPEED. Find them again if either changes.
TAKEN_SPEED = 0.7
TAKEN = {
    's': ('mˈɪs sˈʌn.', 780, 980, 450), 'sh': ('fˈɪʃ ʃˈɪp.', 820, 1020, 450),
    'z': ('bˈʌz zˈɪp.', 830, 940, 450),
    'zh': ('vˈɪʒən.', 810, 860, 420), 'm': ('hˈæm mˈæn.', 850, 915, 450),
    'n': ('fˈʌn nˈʌt.', 830, 1010, 450), 'ng': ('sˈɪŋ ˈɑn.', 805, 865, 450), 'l': ('bˈɛl lˈɪp.', 815, 880, 420),
    'r': ('kˈɑɹ ɹˈʌn.', 825, 885, 420), 'ks': ('bˈɑks.', 1035, 1240, 0), 'ch': ('mˈæʧ.', 1010, 1170, 0),
    'h': ('jˈɛs. hˈʌɡ.', 1235, 1312, 0),
    # Two or three sounds said fast, for the lines of the blend lessons only.
    'fr': ('fɹˈɑɡ.', 562, 795, 0), 'st': ('nˈɛst.', 915, 1180, 0), 'str': ('stɹˈɪŋ.', 575, 862, 0),
}
# Said for too short a time to hold that way, which buzzes. The breath in them is new noise with the same tone as the
# voice's own: where that is (phrase, speed, start and end ms), and how loud. A sound with a hum in it has the hum as well.
BREATH = {'f': ('jˈɛs. ˈɪf.', 0.7, 955, 1105, 0.05), 'th': ('jˈɛs. bˈæθ.', 0.7, 905, 1045, 0.045)}
# The voice's own f has the high hiss of its s, and is only an f next to a vowel. So the breath of a lone f gets this tone
# instead: (cycles a second, decibels). Of the ones tried, two speech recognizers heard this as f in front of "up" and "eat".
TONE = {'f': ((0, -30), (500, -4), (1500, 0), (5000, -3), (8000, -6), (12000, -12))}
HUM = {'v': ('hˈiv vˈɑn.', 0.7, 845, 925, 'f', 0.06), 'dh': ('ðə ðˈɛm.', 0.88, 550, 625, 'th', 0.016)}
HELD = 430
# A sound that is over at once. With no voice in it, it ends where the vowel starts. The others are the start of a word,
# kept until this many milliseconds after the mouth opens, or they would not be heard at all.
CLIPPED = {'p': 'p.', 't': 't.', 'k': 'k.'}
OPENED = {
    'b': ('bˈʌd.', 55), 'd': ('dˈʌɡ.', 55), 'g': ('ɡˈʌm.', 55), 'j': ('ʤˈʌmp.', 45), 'w': ('wˈʌn.', 45),
    'y': ('jˈʌm.', 45), 'kw': ('kwˈɪt.', 45),
}

# How Kokoro writes each sound, for a beat of a long word such as the "rab" of *rabbit*. A beat is said clearly by itself, so a soft
# vowel is said as "uh": the "ul" of *camel*.
WRITTEN = {
    'a': 'æ', 'e': 'ɛ', 'i': 'ɪ', 'o': 'ɑ', 'u': 'ʌ', 'uh': 'ʌ', 'ay': 'A', 'ee': 'i', 'igh': 'I', 'oh': 'O', 'you': 'ju', 'oo': 'u', 'uu': 'ʊ',
    'ow': 'W', 'oy': 'Y', 'aw': 'ɔ', 'ar': 'ɑɹ', 'or': 'ɔɹ', 'er': 'ɜɹ',
    'g': 'ɡ', 'j': 'ʤ', 'ng': 'ŋ', 'r': 'ɹ', 'y': 'j', 'sh': 'ʃ', 'ch': 'ʧ', 'th': 'θ', 'dh': 'ð', 'zh': 'ʒ',
}

# A sentence that ends in a letter with its sound written out, up to the next one.
AFTER_LETTER = re.compile(r'(?<=/\)[.!?]) +(?=\S)')
# A sound inside a line, written {z} in pronounce.json.
SOUND_IN_LINE = re.compile(r'\{(\w+)\}')


# An mp3 made here plays this many milliseconds behind what went into it.
MP3_LATE = 46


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


def after_first_pause(audio):
    """What follows the first silence, for a line said after "Yes.": the longest one can be inside a word, before a t or a p."""
    step = RATE // 100
    loud = [np.sqrt((audio[at:at + step] ** 2).mean()) >= 0.006 for at in range(0, len(audio) - step, step)]
    pause = loud.index(False, loud.index(True) + 20)
    start = next(i for i in range(pause, len(loud)) if all(loud[i:i + 4]))
    return audio[max(pause, start - 3) * step:]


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


def vowel_in(audio, open_end):
    """The vowel of the only word in `audio`: loud, pitched and more than a low hum. With `open_end`, up to where it fades."""
    step, window = RATE // 100, RATE * 3 // 100
    pieces = [audio[at:at + window] for at in range(0, len(audio) - window, step)]
    level = np.array([np.sqrt((piece ** 2).mean()) for piece in pieces])

    def in_vowel(i):
        power = np.abs(np.fft.rfft(pieces[i] * np.hanning(window))) ** 2
        return level[i] > 0.35 * level.max() and pitched(pieces[i]) and (open_end or power[:450 * window // RATE].sum() < 0.9 * power.sum())

    first = last = int(np.argmax(level))
    while first > 0 and in_vowel(first - 1):
        first -= 1
    while last < len(pieces) - 1 and (level[last + 1] > 0.2 * level.max() if open_end else in_vowel(last + 1)):
        last += 1
    vowel = audio[(first + 1) * step:(last + 1) * step].copy()
    rise, fall = np.arange(len(vowel)) / (RATE * 0.012), np.arange(len(vowel))[::-1] / (RATE * 0.05)
    return vowel * np.minimum(1, np.minimum(rise, fall)).astype(np.float32)


def swell(count, rise, fall):
    at = np.arange(count) / RATE
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(np.minimum(at / rise, (count / RATE - at) / fall), 0, 1))


def new_noise(piece, count):
    """Noise with the average tone of `piece`. It never repeats, so it cannot buzz. Its loudness is 1."""
    size = 512
    tone = np.mean([np.abs(np.fft.rfft(piece[at:at + size] * np.hanning(size))) ** 2 for at in range(0, len(piece) - size, 128)], axis=0)
    tone = np.convolve(tone, np.ones(7) / 7, 'same')
    waves = np.fft.rfft(np.random.default_rng(3).normal(size=count))
    noise = np.fft.irfft(waves * np.sqrt(np.interp(np.linspace(0, size // 2, len(waves)), np.arange(size // 2 + 1), tone)), count)
    return noise / np.sqrt((noise ** 2).mean())


def shaped_noise(tone, count):
    """New noise with the given tone. Its loudness is 1."""
    waves = np.fft.rfft(np.random.default_rng(3).normal(size=count))
    noise = np.fft.irfft(waves * 10 ** (np.interp(np.fft.rfftfreq(count, 1 / RATE), *zip(*tone)) / 20), count)
    return noise / np.sqrt((noise ** 2).mean())


def held_hum(piece, milliseconds):
    """The voice in `piece`, held, with a pitch that falls a little as a person's does."""
    piece = piece.astype(np.float64)
    pitch, at = pyworld.harvest(piece, RATE, f0_floor=120, f0_ceil=350, frame_period=5)
    tone, breath = pyworld.cheaptrick(piece, pitch, at, RATE), pyworld.d4c(piece, pitch, at, RATE)
    frames = milliseconds // 5
    along = np.linspace(0, 1, frames)
    source = np.linspace(int(len(pitch) * 0.1), int(len(pitch) * 0.9) - 1, frames).round().astype(int)
    even = tone[source] / tone[source].sum(axis=1, keepdims=True) * tone[source].sum(axis=1).mean()
    hum = pyworld.synthesize(222 - 26 * along, even.copy(order='C'), np.clip(breath[source], 1e-6, 1).copy(order='C'), RATE, 5)
    return hum / np.sqrt((hum ** 2).mean())


def tidy(audio, shortest=0.0, loudness=0.1):
    """Trims the silence, evens the loudness and softens the edges."""
    loud = np.flatnonzero(np.abs(audio) > 0.006)
    if not len(loud):
        raise ValueError('silent')
    audio = audio[max(0, loud[0] - RATE // 50):loud[-1] + RATE // 12].copy()
    frames = audio[:len(audio) // 240 * 240].reshape(-1, 240)
    level = np.sqrt((frames ** 2).mean(axis=1))
    audio *= min(loudness / np.sqrt((level[level > 0.01] ** 2).mean()) if (level > 0.01).any() else 1, 0.95 / np.abs(audio).max())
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
        self.timed = TimedKokoro(self.kokoro, models / MODEL_FILES[0], VOICE)

    def smooth(self, text):
        """A word sounded out in one stretch, and when each of its sounds starts, in milliseconds."""
        said, starts = sound_out(self.timed, text.split('-'), **self.pronounce['smooth'].get(text, {}))
        said = np.concatenate([tidy(said), np.zeros(int(PAUSE * RATE), dtype=np.float32)])
        return said, [round(start * 1000 / RATE) + MP3_LATE for start in starts]

    def phonemes(self, kind, text):
        if kind == 'smooth':
            return text
        if kind == 'sound':
            if text in VOWELS:
                return 'jˈɛs. ' + VOWELS[text][0] + '.'
            return CLIPPED[text] if text in CLIPPED else (TAKEN.get(text) or BREATH.get(text) or HUM.get(text) or OPENED[text])[0]
        if kind in ('word', 'beat') and text in self.pronounce['words']:
            return self.pronounce['words'][text] + '.'
        if kind == 'beat':
            return ''.join(('ˈ' if sound in VOWELS else '') + WRITTEN.get(sound, sound) for sound in text.removeprefix('beat/').split('-')) + '.'
        text = self.pronounce['lines'].get(text, text)
        if kind == 'word':
            return self.to_phonemes(text + '.')[0]
        parts = SOUND_IN_LINE.split(text)
        return ''.join('{' + part + '}' if i % 2 else self.sentences(part) for i, part in enumerate(parts))

    def sentences(self, text):
        """A sentence that ends in a letter with its sound written out, such as "This is [a](/ˈA/).", loses its full stop and
        garbles the next one. So what comes after it is turned into phonemes on its own."""
        *before, last = AFTER_LETTER.split(text)
        return ''.join(self.to_phonemes(part)[0].rstrip(' .!?') + part[-1] + ' ' for part in before) + self.to_phonemes(last)[0]

    def cut(self, phrase, speed, start, end):
        audio = self.kokoro.create(phrase, voice=VOICE, speed=speed, is_phonemes=True, trim=False)[0]
        return np.asarray(audio[start * RATE // 1000:end * RATE // 1000], dtype=np.float64)

    def vowel(self, text):
        phonemes, speed = VOWELS[text]
        audio = self.kokoro.create(self.phonemes('sound', text), voice=VOICE, speed=speed, is_phonemes=True)[0]
        return vowel_in(np.asarray(after_pause(audio), dtype=np.float32), open_end=phonemes[-1] not in 'dt')

    def noise(self, text, count):
        return shaped_noise(TONE[text], count) if text in TONE else new_noise(self.cut(*BREATH[text][:4]), count)

    def breath(self, text):
        count = HELD * RATE // 1000
        return (self.noise(text, count) * swell(count, 0.09, 0.14)).astype(np.float32)

    def hum(self, text):
        *where, breath, amount = HUM[text]
        hum = held_hum(self.cut(*where), HELD) * 0.075
        noise = self.noise(breath, len(hum)) * amount
        return ((hum + noise) * swell(len(hum), 0.05, 0.1)).astype(np.float32)

    def after_yes(self, phonemes, speed, cut):
        """Said after "Yes.", which is then cut off. It starts cleanly, with no hum in front."""
        audio = self.kokoro.create('jˈɛs. ' + phonemes, voice=VOICE, speed=speed, is_phonemes=True)[0]
        return cut(np.asarray(audio, dtype=np.float32))

    def word(self, text, phonemes):
        take = self.pronounce['takes'].get(text)
        if take == 'after yes':
            return self.after_yes(phonemes, 0.88, after_first_pause if ' ' in text else after_pause)
        if isinstance(take, str):
            # "after yes 0.8": at that speed. The longest silence can be inside a word, before the k of "hook".
            return self.after_yes(phonemes, float(take.removeprefix('after yes ')), after_first_pause)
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
        if kind == 'line' and text in self.pronounce['takes']:
            return tidy(self.word(text, phonemes))
        if kind in ('word', 'beat'):
            return tidy(self.word(text, phonemes))
        if kind == 'sound' and text in VOWELS:
            return tidy(self.vowel(text), shortest=0.25)
        if kind == 'sound' and text in BREATH:
            return tidy(self.breath(text), loudness=BREATH[text][4])
        if kind == 'sound' and text in HUM:
            return tidy(self.hum(text), loudness=0.08)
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
        elif kind == 'line' and STARTS_WITHOUT_VOICE.match(phonemes) and not clean_start(audio):
            # "Spell nest." often starts with a hum.
            audio = self.after_yes(phonemes, SPEED, after_first_pause)
        # An iPad can skip a clip that is only a few hundredths of a second long.
        return tidy(audio, shortest=0.25 if kind == 'sound' else 0)


def main():
    options = argparse.ArgumentParser()
    options.add_argument('list', type=Path, help='what `npm run -s voice:list` printed')
    options.add_argument('--models', type=Path, default=Path.home() / '.cache' / 'storywood-voice')
    options = options.parse_args()

    speaker = Speaker(options.models)
    out = ROOT / 'public' / 'voice'
    starts_file = ROOT / 'src' / 'voice' / 'smooth.json'
    clips_file = ROOT / 'src' / 'voice' / 'clips.json'
    # When the sounds start is known only for the recordings of the last run that finished.
    before, known, starts = json.loads(clips_file.read_text('utf8')), json.loads(starts_file.read_text('utf8')), {}
    clips, made = {}, 0
    for key, text in sorted(line.split('\t') for line in options.list.read_text('utf8').splitlines()):
        kind, name = key.split('/')
        text = name if kind in ('sound', 'smooth') else key if kind == 'beat' else text
        phonemes = speaker.phonemes(kind, text)
        # The name changes with the recording, so a browser never plays an old one.
        settings = [VOICE, WORD_SPEEDS if kind in ('word', 'beat') else SPEED, phonemes]
        if kind in ('word', 'beat') or text in speaker.pronounce['takes']:
            settings.append(speaker.pronounce['takes'].get(text))
        for sound in [text] if kind == 'sound' else SOUND_IN_LINE.findall(phonemes):
            settings += [TAKEN.get(sound), TAKEN_SPEED, OPENED.get(sound), sound in CLIPPED]
            if sound in VOWELS or sound in BREATH or sound in HUM:
                breath = HUM[sound][4] if sound in HUM else sound
                settings += [VOWELS.get(sound), BREATH.get(breath), HUM.get(sound), HELD]
                if breath in TONE:
                    settings.append(TONE[breath])
        if kind == 'smooth':
            settings = [VOICE, SETTINGS, text, speaker.pronounce['smooth'].get(text)]
        tag = hashlib.sha1(json.dumps(settings).encode()).hexdigest()[:6]
        path = out / kind / f'{name[:60]}.{tag}.mp3'
        clips[key] = f'{kind}/{path.name}'
        if kind == 'smooth' and path.exists() and key in known and before.get(key) == clips[key]:
            starts[key] = known[key]
        elif kind == 'smooth' or not path.exists():
            path.parent.mkdir(parents=True, exist_ok=True)
            if kind == 'smooth':
                audio, starts[key] = speaker.smooth(text)
            else:
                audio = speaker.record(kind, text, phonemes)
            path.write_bytes(mp3(audio))
            made += 1
    for kind in ('sound', 'word', 'line', 'beat', 'smooth'):
        for path in (out / kind).glob('*.mp3'):
            if f'{kind}/{path.name}' not in clips.values():
                path.unlink()
    clips_file.write_text(json.dumps(clips, indent=2) + '\n', 'utf8')
    starts_file.write_text('{\n' + ',\n'.join(f'  {json.dumps(key)}: {json.dumps(starts[key])}' for key in sorted(starts)) + '\n}\n', 'utf8')
    print(f'{made} recorded, {len(clips)} in all')


if __name__ == '__main__':
    main()
