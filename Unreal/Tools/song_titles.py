from pathlib import Path
import json,subprocess,hashlib,re
d=Path('Unreal/Content/LoopPlaylist.json')
tracks=json.loads(d.read_text())
fmap={'SW_'+hashlib.sha256(f.name.encode()).hexdigest()[:14]:f for f in Path('Music').iterdir()}
for t in tracks:
 f=fmap[t['asset'].split('/')[-1]]
 tags=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','format_tags=artist,title',str(f)]))['format'].get('tags',{})
 tags={k.lower():v.strip() for k,v in tags.items()}
 base=re.sub(r'^\d+\s+','',f.stem.replace('_',' ')).strip()
 parts=base.split(' - ',1)
 artist=tags.get('artist') or (parts[0] if len(parts)>1 else '')
 song=tags.get('title') or parts[-1]
 t.update(artist=artist,song=song,title=(artist+'  /  ' if artist else '')+song)
tracks.sort(key=lambda t:t['title'].lower())
d.write_text(json.dumps(tracks,indent=1))
print([t['title'] for t in tracks][:6])
