"""Roster entries share a name with their transparent Blender portrait PNG."""
import json
from pathlib import Path

DIRECTORY=Path(__file__).resolve().parents[1]/'Skaters'
ROSTER=json.loads((DIRECTORY/'roster.json').read_text('utf-8-sig'))
NUMBERS=('One','Two','Three','Four')
def display_name(entry):
 return 'Michelle S.' if entry['name']=='Michelle' else entry['name']

if not ROSTER or len(set(r['name'] for r in ROSTER))!=len(ROSTER):
 raise ValueError('Skaters need unique names')
for r in ROSTER:
 if r['speed'] not in {'Speed':(4,5),'Rental':(1,2,3)}[r['skates']] or any(
   type(r[k])!=int or not 1<=r[k]<=5 for k in ('speed','style','smoothness')):
  raise ValueError('Check ratings for '+r['name'])

def tuning(skater):
 # cm/s, cm/s², cm/s², Unreal turning boost. Higher smoothness extends coast time.
 if not skater:return 210.,1600.,3200.,8.
 speed=skater['speed']
 return (185.+62*speed,510.+90*speed,900.-140*skater['smoothness'],2.+2.4*skater['style'])
