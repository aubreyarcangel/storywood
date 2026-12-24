"""Finds words the voice would say with other sounds than the lesson teaches, and lone sounds it would spell out. Run it
before record.py, on the same list. It needs no model and records nothing. content/american.mjs holds the lessons themselves
to an American dictionary, so between them the voice is held to it too."""
import argparse
import json
import re
from pathlib import Path

from misaki import en, espeak

ROOT = Path(__file__).parent.parent.parent
VOICE = {
    'a': 'æ', 'e': 'ɛ', 'i': 'ɪ', 'o': 'ɑ', 'u': 'ʌ', 'uh': 'ʌ', 'ay': 'A', 'ee': 'i', 'igh': 'I', 'oh': 'O', 'you': 'ju', 'oo': 'u', 'uu': 'ʊ',
    'ow': 'W', 'oy': 'Y', 'aw': 'ɑ', 'ar': 'ɑɹ', 'or': 'ɑɹ', 'er': 'R', 'g': 'ɡ', 'j': 'ʤ', 'ng': 'ŋ', 'r': 'ɹ', 'y': 'j', 'sh': 'ʃ', 'ch': 'ʧ',
    'th': 'θ', 'dh': 'ð', 'zh': 'ʒ', 'ks': 'ks', 'kw': 'kw',
}
# The vowels of hot and dog are one here, because many Americans use one for both. So are the soft vowels.
ALIKE = str.maketrans({'ɔ': 'ɑ', 'o': 'ɑ', 'ᵻ': 'ɪ', 'ə': 'ʌ', 'ɐ': 'ʌ', 'T': 't', 'ɾ': 't', 'e': 'ɛ'})
# Read and judged: a soft first vowel, or this voice's own way to its word. The sounds are here, so that a new way is looked at again.
FINE = {
    'send': 'sˈᵻnd', 'met': 'mˈᵻt', 'seal': 'sˈiᵊl', 'before': 'bəfˈɔɹ', 'behind': 'bəhˈInd', 'enjoy': 'ɪnʤˈY', 'giraffe': 'ʤəɹˈæf',
    'around': 'əɹˈWnd', 'orange': 'ˈɔɹᵊnʤ',
}
LONE_SOUND = re.compile(r'\b(aaa|sss|zzz|vvv|fff|lll|mmm|nnn|rrr|shhh|eh|ih|ah|uh|[b-dfghj-np-tvwyz]uh)\b')


def plain(said):
    said = re.sub('[ˈˌːʰ .]', '', said).replace('oʊ', 'O').replace('Oʊ', 'O')
    return re.sub(r'(.)\1', r'\1', re.sub('[ɜə]ɹ', 'R', said).translate(ALIKE).replace('ᵊ', 'ʌ'))


def soft(said):
    """With every vowel that can go soft written one way, for the beats after the first."""
    return said[:3] + re.sub('[ʌɪɛi]', 'ʌ', said[3:]).replace('ʌ', '')


def taught(parts, usual):
    sounds = []
    for part in parts.split():
        if part not in '|/':
            spelling, _, sound = part.lstrip('+').partition(':')
            sound = sound or usual[spelling]
            sounds.append(VOICE.get(sound, sound))
    return plain(''.join(sounds))


def main():
    options = argparse.ArgumentParser()
    options.add_argument('list', type=Path, help='what `npm run -s voice:list` printed')
    options = options.parse_args()

    source = (ROOT / 'src/content/sounds.ts').read_text('utf8').split('USUAL_SOUND')[1]
    usual = dict(re.findall(r"(\w+): '(\w+)'", source))
    words = {word: taught(parts, usual) for word, parts in json.loads((ROOT / 'content/words.json').read_text('utf8')).items()}
    pronounce = json.loads((Path(__file__).parent / 'pronounce.json').read_text('utf8'))
    to_phonemes = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))

    wrong = {}
    for row in options.list.read_text('utf8').splitlines():
        key, text = row.split('\t')
        kind = key.split('/')[0]
        if kind not in ('word', 'line') or (kind == 'word' and text in pronounce['words']):
            continue
        written = pronounce['lines'].get(text, text)
        lone = LONE_SOUND.search(re.sub(r'\[[^\]]*\]\([^)]*\)|\{\w+\}', '', written))
        if lone and kind == 'line':
            wrong.setdefault(f'"{lone[0]}" is not a word, and the voice may spell it out. Write the sound in braces, such as {{a}}', text)
        # A letter marked at the end of one sentence can garble the next, so a line must keep all its words.
        for token in to_phonemes(written if kind == 'line' else text + '.')[1]:
            word = token.text.lower()
            if word not in words or not token.phonemes or not re.search('[ˈ]', token.phonemes):
                continue
            said = plain(token.phonemes)
            if token.phonemes != FINE.get(word) and said != words[word] and soft(said) != soft(words[word]):
                wrong.setdefault(f'{word} is said {token.phonemes}, and the lesson teaches {words[word]}', text)
        if garbled(written, to_phonemes):
            wrong.setdefault(f'"{text}" comes out garbled: {to_phonemes(written)[0]}', 'put a semicolon where a sentence ends in a marked letter')
    for what, where in wrong.items():
        print(f'{what}  ({where})')
    print(f'{len(wrong)} to look at')
    raise SystemExit(bool(wrong))


def garbled(written, to_phonemes):
    """Whether marked letters move onto other words: said sentence by sentence, the line would have other sounds."""
    if '](' not in written:
        return False
    apart = re.split(r'(?<=[.!?]) ', written)
    loose = lambda said: re.sub(r'[^a-zA-Zæɛɪʌɑɔʊŋʃʧʤθðʒɹɡɾəɐᵻᵊ]', '', said)
    return len(apart) > 1 and loose(to_phonemes(written)[0]) != loose(''.join(to_phonemes(part)[0] for part in apart))


if __name__ == '__main__':
    main()
