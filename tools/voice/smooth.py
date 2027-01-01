"""Sounds a word out in one stretch ("hhooop"), and says when each sound starts, so the letters can light with it.

Kokoro cannot hold a sound: told to make one longer, it fades or drifts off to another vowel. So it says the word at its own
length, after "Yes.", and only the steady middle of each sound is made longer. See README.md beside this file."""
import numpy as np
import onnx
import onnxruntime
import pyworld

RATE = 24000
STEP = 120  # 5 ms, how finely the voice is taken apart
FRAME = 600  # Kokoro counts how long a sound lasts in these
AHEAD = 1500  # a sound is heard this much before the place Kokoro gives for it
LEAD = 'jˈɛs. '

VOWELS = {
    'a': 'æ', 'e': 'ɛ', 'i': 'ɪ', 'o': 'ɑ', 'u': 'ʌ', 'uh': 'ʌ', 'ay': 'A', 'ee': 'i', 'igh': 'I', 'oh': 'O', 'you': 'ju', 'oo': 'u',
    'uu': 'ʊ', 'ow': 'W', 'oy': 'Y', 'aw': 'ɔ', 'ar': 'ɑɹ', 'or': 'ɔɹ', 'er': 'ɜɹ',
}
# Added later. They are not in SETTINGS, so that the words recorded before them are not made again. So after changing one here, record its
# words again by hand.
MORE_VOWELS = {'air': 'ɛɹ', 'eer': 'ɪɹ', 'ul': 'ᵊl', 'wu': 'wʌ', 'shun': 'ʃᵊn', 'cher': 'ʧəɹ', 'zhun': 'ʒᵊn', 'zher': 'ʒəɹ', 'ij': 'ɪʤ'}
CONSONANTS = {
    'b': 'b', 'd': 'd', 'f': 'f', 'g': 'ɡ', 'h': 'h', 'j': 'ʤ', 'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'ng': 'ŋ', 'p': 'p', 'r': 'ɹ',
    's': 's', 't': 't', 'v': 'v', 'w': 'w', 'y': 'j', 'z': 'z', 'sh': 'ʃ', 'ch': 'ʧ', 'th': 'θ', 'dh': 'ð', 'zh': 'ʒ', 'ks': 'ks', 'kw': 'kw',
}
WITHOUT_VOICE = {'p', 't', 'k', 'h', 'f', 's', 'sh', 'ch', 'th', 'ks'}
# How long each sound is held, in seconds. One that is not here cannot be held, and stays as long as it is.
HELD = {'s': 0.36, 'z': 0.36, 'sh': 0.36, 'zh': 0.36, 'f': 0.33, 'th': 0.33, 'v': 0.36, 'dh': 0.36, 'm': 0.36, 'n': 0.36, 'ng': 0.36, 'l': 0.36, 'r': 0.28}
HELD_VOWEL = 0.5
# How the first vowel is said, where Kokoro's own way sounds like its neighbour once it is held: *wink* and *deck* turn into rude
# words, *duck* into *dock*. `lower` moves its lowest tones down. These were chosen by measuring the vowels and by speech recognition.
SAID = {'e': {'lower': 1.12}, 'i': {'lower': 1.3, 'held_vowel': 0.45}, 'u': {'vowel': 'ʊ', 'held_vowel': 0.4}}
# In a long word every sound is held for less, or the start is forgotten by the end.
LONG_WORD, SHORTER = 5, 0.75
# A breath before the word is said whole, in seconds.
PAUSE = 0.15
# The pitch falls gently from the first to the second, as when a teacher holds a word.
PITCH = (212, 182)
# A recording is made again when any of these changes. Count VERSION up when the way it is made changes.
VERSION = 1
SETTINGS = [VERSION, VOWELS, CONSONANTS, HELD, HELD_VOWEL, SAID, LONG_WORD, SHORTER, PAUSE, PITCH]
VOWELS = {**VOWELS, **MORE_VOWELS}


class TimedKokoro:
    """Kokoro, also telling how long it makes each sound."""

    def __init__(self, kokoro, model, voice, options=None):
        with_times = onnx.load(str(model))
        with_times.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Cast_output_0', onnx.TensorProto.INT64, [1, None]))
        self.session = onnxruntime.InferenceSession(with_times.SerializeToString(), options, providers=['CPUExecutionProvider'])
        self.tokenize, self.style = kokoro.tokenizer.tokenize, kokoro.get_voice_style(voice)

    def say(self, phonemes, speed):
        """The audio, and where each phoneme starts in it. The last place is the end."""
        tokens = self.tokenize(phonemes)
        if len(tokens) != len(phonemes):
            raise ValueError(f'Kokoro does not know all of {phonemes}')
        audio, frames = self.session.run(None, {
            'tokens': np.array([[0, *tokens, 0]], np.int64),
            'style': self.style[len(tokens) - 1].reshape(1, 256).astype(np.float32),
            'speed': np.array([speed], np.float32),
        })
        return audio.reshape(-1).astype(np.float64), np.concatenate([[0], np.cumsum(frames.reshape(-1))])[1:] * FRAME


def lower_vowel(tone, starts, at, by):
    """Moves the lowest tones of one vowel down, `by` times, and leaves everything above 2200 Hz alone."""
    hz = np.arange(tone.shape[1]) * RATE / 2 / (tone.shape[1] - 1)
    start, end = starts[at] / STEP, starts[at + 1] / STEP
    amount = np.interp(np.arange(len(tone)), [start - 3, start + 6, end - 4, end + 4], [0, 1, 1, 0])
    for i in np.flatnonzero(amount):
        tone[i] = np.exp(np.interp(hz * (1 + (by - 1) * amount[i] * np.interp(hz, [0, 1000, 2200], [1, 1, 0])), hz, np.log(tone[i])))


def pitch_of(audio, starts, sounds):
    """How high the voice is every 5 ms, and 0 where there is none. Looking only where this voice usually is, the search can miss a vowel
    altogether, as in *smart*. Then it looks wider."""
    vowels = np.concatenate([np.arange(starts[i] // STEP, starts[i + 1] // STEP) for i, sound in enumerate(sounds) if sound in VOWELS])
    for lowest in (110, 71):
        pitch, at = pyworld.harvest(audio, RATE, f0_floor=lowest, f0_ceil=330, frame_period=STEP * 1000 / RATE)
        if (pitch[vowels.clip(0, len(pitch) - 1)] > 0).mean() > 0.5:
            break
    return pitch, at


def stretch(audio, starts, sounds, lower=1.0, held_vowel=HELD_VOWEL):
    """`audio` with every sound that can be held made longer, and where each sound starts in it. `starts` has the end as well."""
    pitch, at = pitch_of(audio, starts, sounds)
    tone, breath = pyworld.cheaptrick(audio, pitch, at, RATE), pyworld.d4c(audio, pitch, at, RATE)
    count = len(pitch)
    level = np.array([np.sqrt((audio[max(0, i * STEP - 240):i * STEP + 240] ** 2).mean()) for i in range(count)])
    pitch[level < 0.05 * level.max()] = 0
    for i, sound in enumerate(sounds):
        if sound not in WITHOUT_VOICE:
            continue
        # The hum of the vowel before it may reach into it, and a tail of noise after it is no voice.
        first, last = starts[i] // STEP, starts[i + 1] // STEP
        while i and first < last and level[first] > 0.18 * level.max() and pitch[first] > 0:
            first += 1
        pitch[first:count if i == len(sounds) - 1 else first + int(0.75 * (last - first))] = 0
    breath[pitch == 0] = 1
    if lower != 1:
        lower_vowel(tone, starts, next(i for i, sound in enumerate(sounds) if sound in VOWELS), lower)

    longer = np.ones(count)
    scale = SHORTER if len(sounds) >= LONG_WORD else 1
    for i, sound in enumerate(sounds):
        first, last = starts[i] // STEP, starts[i + 1] // STEP
        wanted = scale * (held_vowel if sound in VOWELS else HELD.get(sound, 0)) * RATE / STEP
        middle = np.arange(first + int(0.25 * (last - first)), first + int(0.8 * (last - first)))
        middle = middle[(pitch[middle] == 0) == (sound in WITHOUT_VOICE)]
        if sound not in WITHOUT_VOICE and len(middle):
            middle = middle[level[middle] > 0.55 * level[middle].max()]
        if wanted > last - first and len(middle):
            longer[middle] = 1 + (wanted - (last - first)) / len(middle)

    place = np.concatenate([[0], np.cumsum(longer)])
    total = int(place[-1])
    source = np.interp(np.arange(total), place[:-1], np.arange(count))
    below = np.floor(source).astype(int)
    above, share = np.minimum(below + 1, count - 1), (source - below)[:, None]
    new_tone = np.exp(np.log(tone[below]) * (1 - share) + np.log(tone[above]) * share)
    new_breath = breath[below] * (1 - share) + breath[above] * share
    voiced = np.flatnonzero(pitch[np.round(source).astype(int).clip(0, count - 1)] > 0)
    new_pitch = np.zeros(total)
    along = np.linspace(0, 1, voiced[-1] - voiced[0] + 1)[voiced - voiced[0]]
    new_pitch[voiced] = PITCH[0] - (PITCH[0] - PITCH[1]) * along ** 1.3
    said = pyworld.synthesize(new_pitch, new_tone.copy(order='C'), new_breath.copy(order='C'), RATE, STEP * 1000 / RATE)

    # What has no voice and is not held keeps the recording itself, so a p or a t stays crisp.
    kept, amount, i = np.zeros(len(said)), np.zeros(len(said)), 0
    while i < count:
        end = i
        while end < count and pitch[end] == 0 and longer[end] == 1:
            end += 1
        if end > i:
            to = int(place[i]) * STEP
            size = min((end - i) * STEP, len(audio) - i * STEP, len(said) - to)
            if size > 480:
                kept[to:to + size] = audio[i * STEP:i * STEP + size]
                amount[to:to + size] = np.minimum(1, np.minimum(np.arange(size), np.arange(size)[::-1]) / 120)
        i = max(end, i + 1)
    said = said * np.sqrt(1 - amount) + kept * np.sqrt(amount)
    return said, [int(np.interp(start / STEP, np.arange(count), place[:-1]) * STEP) for start in starts]


def phonemes_of(sounds, vowel=None, stress=1, uh=None):
    """One string for each sound. `vowel` says the first vowel another way. `stress` counts the vowels up to the stressed one: with
    the first one stressed, Kokoro said only the "en" of *enjoy*. `uh` says every later uh another way: *biggest* ended
    in "ust", and sounded rude."""
    out, vowels = [], 0
    for sound in sounds:
        phonemes = VOWELS.get(sound) or CONSONANTS[sound]
        if sound in VOWELS:
            vowels += 1
            phonemes = vowel if vowel and vowels == 1 else uh if uh and sound == 'uh' and vowels > 1 else phonemes
            if vowels == stress:
                phonemes = phonemes.replace('j', 'jˈ') if phonemes.startswith('j') else 'ˈ' + phonemes
        out.append(phonemes)
    return out


def say_slowly(kokoro, sounds, slow, after=LEAD, **said):
    """The word said slowly by the voice itself, with nothing made longer, and where each of its sounds starts. `after` is what it says
    first, in phonemes. The owner liked *can't* and *neighing* better this way."""
    parts = phonemes_of(sounds, **said)
    audio, places = kokoro.say(after + ''.join(parts) + '.', slow)
    first = len(after)
    starts = [int(places[first + sum(map(len, parts[:i]))]) - AHEAD for i in range(len(parts))]
    begin = max(0, starts[0])
    begin += max(0, int(np.flatnonzero(np.abs(audio[begin:]) > 0.006)[0]) - RATE // 50)
    return audio[begin:].astype(np.float32), [max(0, start - begin) for start in starts]


def sound_out(kokoro, sounds, **take):
    """The word sounded out, and where each of its sounds starts."""
    if 'slow' in take:
        return say_slowly(kokoro, sounds, **take)
    first_vowel = next(sound for sound in sounds if sound in VOWELS)
    take = {'speed': 0.75, 'vowel': None, 'lower': 1.0, 'held_vowel': HELD_VOWEL, 'stress': 1, 'uh': None} | (take or SAID.get(first_vowel, {}))
    parts = phonemes_of(sounds, take['vowel'], take['stress'], take['uh'])
    audio, places = kokoro.say(LEAD + ''.join(parts) + '.', take['speed'])
    first = len(LEAD)
    starts = [int(places[first + sum(map(len, parts[:i]))]) - AHEAD for i in range(len(parts) + 1)]
    begin = max(0, starts[0] - 1200)
    audio = audio[begin:starts[-1] + AHEAD + 4800]
    said, starts = stretch(audio, [start - begin for start in starts], sounds, take['lower'], take['held_vowel'])
    begin = max(0, int(np.flatnonzero(np.abs(said) > 0.006)[0]) - RATE // 50)
    return said[begin:].astype(np.float32), [max(0, start - begin) for start in starts[:-1]]
