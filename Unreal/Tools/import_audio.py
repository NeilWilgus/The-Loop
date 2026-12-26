import unreal as u
import subprocess,json,hashlib
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
library=root.parent/'Music'
cache=root/'Intermediate'/'AudioSource'
cache.mkdir(parents=True,exist_ok=True)
tracks=[]
def status(msg):
 with (root/'Tools'/'music-import.txt').open('a',encoding='utf8') as f:f.write(str(msg)+'\n')
tools=u.AssetToolsHelpers.get_asset_tools()
for f in sorted(library.iterdir()):
 if f.suffix.lower() not in ('.mp3','.m4a','.wma','.wav','.flac','.ogg'):continue
 name='SW_'+hashlib.sha256(f.name.encode()).hexdigest()[:14]
 asset='/Game/Loop/Songs/'+name
 if not u.EditorAssetLibrary.does_asset_exist(asset):
  wav=cache/(name+'.wav')
  res=subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(f),'-map','0:a:0','-vn','-ar','44100','-ac','2','-c:a','pcm_s16le',str(wav)],capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
  if res.returncode:
   status((name,'decode failed',res.stderr[:300]));continue
  t=u.AssetImportTask();t.filename=str(wav);t.destination_path='/Game/Loop/Songs';t.automated=True;t.save=True
  tools.import_asset_tasks([t])
  if not t.imported_object_paths:status((name,'import failed'));continue
 tracks.append({'title':f.stem,'asset':asset})
 status((len(tracks),name))
if tracks:(root/'Content'/'LoopPlaylist.json').write_text(json.dumps(tracks,indent=1),encoding='utf8')
status(('finished',len(tracks)))
