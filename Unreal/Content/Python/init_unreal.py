import unreal
args=unreal.SystemLibrary.get_command_line().lower()
if '-looppreview' in args or '-game' in args.split():
 import loop_music
 loop_music.start()
elif '-run=' not in args and '-executepythonscript' not in args:
 import loop_music
 loop_music.watch_editor()
 if '-loopeditorcheck' in args:
  from pathlib import Path
  exec((Path(__file__).resolve().parents[2]/'Tools'/'editor_check.py').read_text())
