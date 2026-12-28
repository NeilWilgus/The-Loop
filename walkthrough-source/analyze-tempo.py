"""Run python walkthrough-source/analyze-tempo.py before publishing after adding music.
Requires numpy and the project Chrome/Playwright setup. Store tempo estimates only, keyed by normalized filename.
"""
import json, subprocess, unicodedata

from pathlib import Path
import numpy as np
from library import files

def key(name):
    h = 2166136261
    for b in unicodedata.normalize('NFC', name).lower().encode():
        h = ((h ^ b) * 16777619) & 0xffffffff
    return str(h)

def estimate(path):
    # Measure changes in spectral energy every 10 ms. Compare periodicity
    # across independent sections to reject quiet intros and single fills.
    decoder.stdin.write((json.dumps(str(path))+'\n').encode())
    decoder.stdin.flush()
    length = int(decoder.stdout.readline())
    audio = np.frombuffer(decoder.stdout.read(length), dtype='<f4')
    if audio.size < 8000*12:
        return None
    frames = np.lib.stride_tricks.sliding_window_view(audio, 512)[::80]
    window = np.hanning(512).astype('f')
    bpm = np.arange(60,191,.25)
    lag = 6000/bpm
    scores = []
    for i in range(0,len(frames)-1100,2400):
        spectrum = np.log1p(12*np.abs(np.fft.rfft(frames[i:i+2400]*window)))
        changes = np.maximum(0,np.diff(spectrum,axis=0))
        onset = changes.mean(1)+.45*changes[:,2:12].mean(1)
        onset -= onset.mean()
        corr = np.fft.irfft(abs(np.fft.rfft(onset,8192))**2)[:512]
        if corr[0]<1e-6: continue
        corr /= corr[0]
        scores.append(sum(w*np.interp(lag*m,np.arange(512),corr)
                          for m,w in [(1,1),(2,.65),(3,.4),(4,.3)]))
    if not scores: return None
    score = np.mean(scores,axis=0)*np.exp(-.5*(np.log(bpm/115)/.48)**2)
    return float(bpm[score.argmax()]) if score.max()>.12 else None

if __name__=='__main__':
    tracks = files()
    table = {}
    with subprocess.Popen(['node',str(Path(__file__).with_name('decode-tempo.cjs'))],
                          stdin=subprocess.PIPE,stdout=subprocess.PIPE) as decoder:
        for track,value in zip(tracks,map(estimate,tracks)):
            print(value,track.stem[:34],flush=True)
            # Ballads can register eighth notes as beats. Save the skating pulse
            # so files picked without a directory have the same tempo.
            if value and track.parent.name.upper()=='SLOW SKATE' and value>=136:
                value /= 2
            if value: table[key(track.name)] = value
    Path(__file__).with_name('tempo.json').write_text(json.dumps(table,indent=1,sort_keys=True)+'\n')
