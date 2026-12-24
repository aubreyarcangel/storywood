"""Plays recordings to a speech recognizer and prints the ones it hears as something else. Run it after record.py, on the same
list. Read what it prints: "8" for *ate* is right, and "copy" for *cup* is not. Needs `pip install faster-whisper`, which
downloads a model of about 500 MB.

    venv/bin/python tools/voice/listen.py list.tsv                 what changed since the last commit
    venv/bin/python tools/voice/listen.py list.tsv --since main    what changed since that branch or commit
    venv/bin/python tools/voice/listen.py list.tsv --only word/    every recording whose name starts that way
"""
import argparse
import codecs
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

ROOT = Path(__file__).parent.parent.parent
CLIPS = 'src/voice/clips.json'
RATE = 16000
# Heard anywhere in a recording, these are wrong however the rest reads. "s and h together" was once heard this way.
# Each letter is moved 13 places along, as in content/kind-words.mjs, so that nobody has to read them here.
RUDE_WORDS = codecs.decode('nff nefr fuvg qnza uryy cvff qvpx pbpx gvg gvgf ovgpu ohgg', 'rot13').split()
RUDE_STARTS = codecs.decode('frk shpx', 'rot13').split()
RUDE = re.compile(rf"\b({'|'.join(RUDE_WORDS)}|({'|'.join(RUDE_STARTS)})\w*)\b", re.I)


def letters(text):
    return re.sub('[^a-z0-9]', '', text.lower())


def main():
    options = argparse.ArgumentParser()
    options.add_argument('list', type=Path, help='what `npm run -s voice:list` printed')
    options.add_argument('--since', default='HEAD')
    options.add_argument('--only', help='the start of a name, such as word/ or line/make-')
    options = options.parse_args()

    clips = json.loads((ROOT / CLIPS).read_text('utf8'))
    before = {} if options.only else json.loads(subprocess.check_output(['git', 'show', f'{options.since}:{CLIPS}'], cwd=ROOT))
    whisper = WhisperModel('small.en', device='cpu', compute_type='int8')

    def heard(audio):
        said, _ = whisper.transcribe(audio, language='en', beam_size=3, without_timestamps=True, condition_on_previous_text=False)
        return ' '.join(part.text.strip() for part in said)

    listened, odd = 0, 0
    for key, text in (line.split('\t') for line in options.list.read_text('utf8').splitlines()):
        # A sound alone is no word, so a recognizer guesses. The README says how to check those.
        if key.split('/')[0] not in ('word', 'line') or clips[key] == before.get(key) or not key.startswith(options.only or ''):
            continue
        audio = decode_audio(str(ROOT / 'public' / 'voice' / clips[key]), sampling_rate=RATE)
        # Twice, because once is not enough: "cup" was heard right alone and as "copy, copy" when it came again.
        gap = np.zeros(RATE // 2, dtype=np.float32)
        once, twice = heard(audio), heard(np.concatenate([gap, audio, gap, audio, gap]))
        listened += 1
        wrong = letters(once) != letters(text) or letters(twice) not in (letters(text), letters(text) * 2)
        rude = RUDE.search(f'{once} {twice}') and not RUDE.search(text)
        if wrong or rude:
            odd += 1
            print(f'{"RUDE  " if rude else ""}{text}  =>  {once}  |  {twice}', flush=True)
    print(f'{listened} played, {odd} to read')


if __name__ == '__main__':
    main()
