"""Lay narration over the score, riding the music down just before each line."""
from pathlib import Path
import subprocess
import wave
import numpy as np

rate = 48000
src = Path(__file__).resolve().parent
work = Path('.scratch')


def samples(path, channels, hz):
    with wave.open(str(path), 'rb') as w:
        assert (w.getnchannels(), w.getframerate(), w.getsampwidth()) == (channels, hz, 2)
        return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype('f') / 32768


def stamp(seconds):
    ms = round(1000 * seconds)
    return f'00:{ms // 60000:02}:{ms // 1000 % 60:02}.{ms % 1000:03}'


score = samples(work/'score.wav', 2, rate).reshape(-1, 2)
assert len(score) == 96 * rate
voice = np.zeros(len(score), 'f')
duck = np.zeros(len(score), 'f')
subs = ['WEBVTT', '']
# Spoken clause breaks relative to the start of the longer clips.
splits = {9: (1.78, 'form hydrogen'), 12: (1.68, 'Can you'),
          17: (1.88, 'Hold it'), 20: (1.53, 'are called'), 22: (2.05, 'Its mirror')}
for n, row in enumerate((src/'lines.txt').read_text().splitlines()):
    start, stop, words = row.split('|')
    start, stop = float(start), float(stop)
    path = work/f'glados/{n:02}.f32'
    duration = path.stat().st_size / (4 * 22050)
    tempo = max(1.15, duration / (stop-start-.1))
    raw = subprocess.check_output([
        'nice', '-n', '19', 'ffmpeg', '-nostdin', '-v', 'error', '-f', 'f32le',
        '-ar', '22050', '-i', str(path), '-af', f'atempo={tempo}',
        '-ar', str(rate), '-f', 'f32le', '-'])
    clip = np.frombuffer(raw, '<f4').copy()
    print(f'{n:02}  {len(clip)/rate:.2f}s  tempo {tempo:.3f}')
    i = round(rate * start)
    end = i + len(clip)
    assert end <= round(stop * rate), words
    clip *= .137 / np.sqrt(np.mean(clip**2))
    clip[:192] *= np.linspace(0, 1, 192)
    clip[-384:] *= np.linspace(1, 0, 384)
    voice[i:end] = clip
    # A short pre-roll keeps the first consonant clear. Let the bed recover more slowly.
    attack, release = round(rate * .24), round(rate * .49)
    ramp = np.r_[np.linspace(0, 1, attack), np.ones(end-i), np.linspace(1, 0, release)]
    section = duck[i-attack:end+release]
    section[:] = np.maximum(section, ramp[:len(section)])
    if n in splits:
        offset, phrase = splits[n]
        cut = words.index(phrase)
        subs.extend([f'{stamp(start)} --> {stamp(start+offset)}', words[:cut].strip(), ''])
        start += offset
        words = words[cut:]
    subs.extend([f'{stamp(start)} --> {stamp(stop)}', words, ''])

# The same short reflection as the Conformers voice.
echo = int(.018 * rate)
voice[echo:] += .18 * voice[:-echo]
score *= (10 ** ((-9 - 6.5 * duck) / 20))[:, None]
mix = .93 * np.tanh((score + voice[:, None]) * 1.14)
with wave.open(str(work/'mix.wav'), 'wb') as f:
    f.setparams((2, 2, rate, 0, 'NONE', 'PCM'))
    f.writeframes(np.rint(mix * 32767).astype('<i2').tobytes())
(src.parent/'isomers.en.vtt').write_text('\n'.join(subs))

titles = [(0, 'A liquid and a gas'), (8, 'Nine atoms'), (16, 'Follow the oxygen'),
          (32, 'Hydrogen bonds'), (44, 'Cis and trans'), (60, 'The mirror test'),
          (76, 'Spearmint and caraway'), (86, 'Which is the liquid?'), (96, '')]
metadata = [';FFMETADATA1', 'title=Isomers — Same formula, different worlds']
for (start, title), (end, _) in zip(titles, titles[1:]):
    metadata += ['[CHAPTER]', 'TIMEBASE=1/1000', f'START={1000*start}',
                 f'END={1000*end}', f'title={title}']
(work/'chapters.txt').write_text('\n'.join(metadata)+'\n')
