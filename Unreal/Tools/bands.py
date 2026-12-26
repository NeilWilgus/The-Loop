"""Store compact six-band meter readings for each locally imported SoundWave."""
from pathlib import Path
import numpy as np, wave,json,subprocess
root=Path(__file__).resolve().parents[1]
out=root/'Content'/'Meters'
out.mkdir(exist_ok=True)
for track in json.loads((root/'Content'/'LoopPlaylist.json').read_text('utf8')):
 name=track['asset'].split('/')[-1]
 with wave.open(str(root/'Intermediate'/'AudioSource'/(name+'.wav')),'rb') as f:
  assert f.getnchannels()==2 and f.getframerate()==44100 and f.getsampwidth()==2
  freq=np.fft.rfftfreq(2048,1/44100)
  idx=np.searchsorted(freq,[35,110,280,750,2000,5400,15000])
  window=np.blackman(2048).astype('f')/2048
  prior=np.zeros(1025)
  audio=np.zeros(1024,dtype='f');result=[]
  while True:
   raw=f.readframes(1470*96)
   if not raw:break
   audio=np.concatenate([audio,np.frombuffer(raw,dtype='<i2').reshape(-1,2).mean(1,dtype='f')/32768])
   if len(audio)<2048:break
   frames=np.lib.stride_tricks.sliding_window_view(audio,2048)[::1470]
   mags=np.abs(np.fft.rfft(frames*window,axis=1))
   for row in mags:
    prior=.6*prior+.4*row
    result.append(np.maximum.reduceat(prior,idx)[:6])
   audio=audio[len(frames)*1470:].copy()
  db=-20*np.log10(np.maximum(np.array(result),1e-6))
  (out/(name+'.bands')).write_bytes(np.clip(np.round(db*2),0,255).astype('uint8').tobytes())
  print(name,len(result),flush=True)
