"""Deterministically normalize the supplied seed. Source IDs are preserved.
Run from repository root: python3 scripts/seed.py
"""
import re,json,pathlib
source=pathlib.Path('docs/seed-specification.md').read_text()
rows=[l.split(' | ') for l in source.split('## 2.')[0].splitlines() if re.match(r'^[A-Z]{2}\d{2} \|',l)]
muscles={
'chest':('Pectoralis major','Chest'),'upper chest':('Clavicular pectoralis major','Chest'),'mid/lower chest':('Sternocostal pectoralis major','Chest'),
'front delts':('Anterior deltoid','Shoulders'),'side delts':('Lateral deltoid','Shoulders'),'rear delts':('Posterior deltoid','Shoulders'),
'lats':('Latissimus dorsi','Back'),'rhomboids':('Rhomboids','Back'),'mid traps':('Middle trapezius','Back'),'lower traps':('Lower trapezius','Back'),'upper traps':('Upper trapezius','Back'),'mid/lower traps':('Middle and lower trapezius','Back'),'traps':('Trapezius','Back'),'upper back':('Upper back','Back'),'erector spinae':('Erector spinae','Back'),'teres major':('Teres major','Back'),'levator scapulae':('Levator scapulae','Back'),
'biceps':('Biceps brachii','Biceps'),'brachialis':('Brachialis','Biceps'),'brachioradialis':('Brachioradialis','Forearms'),
'quads':('Quadriceps','Quadriceps'),'adductors':('Hip adductors','Quadriceps'),'hip adductors':('Hip adductors','Quadriceps'),'glutes':('Gluteus maximus','Glutes'),'hip abductors':('Gluteus medius and minimus','Glutes'),'hip external rotators':('Hip external rotators','Glutes'),'gluteus medius':('Gluteus medius','Glutes'),'hamstrings':('Hamstrings','Hamstrings'),
'abs':('Rectus abdominis','Core'),'obliques':('Internal and external obliques','Core'),'core':('Trunk stabilizers','Core'),'deep core':('Deep trunk stabilizers','Core'),'hip flexors':('Hip flexors','Core'),'hips':('Hip stabilizers','Glutes'),'serratus':('Serratus anterior','Core'),'serratus anterior':('Serratus anterior','Core'),
'calves':('Gastrocnemius and soleus','Calves'),'gastrocnemius':('Gastrocnemius','Calves'),'soleus':('Soleus','Calves'),'tibialis anterior':('Tibialis anterior','Calves'),'toe extensors':('Toe extensors','Calves'),'foot stabilizers':('Foot stabilizers','Calves'),
'long-head emphasis':('Triceps long head','Triceps'),'triceps long head':('Triceps long head','Triceps'),'triceps':('Triceps brachii','Triceps')}
for s in ['forearm flexors','forearm extensors','forearms','grip','extensors','finger flexors','thumb muscles','pronator muscles','supinator']: muscles[s]=(s.capitalize() if s!='extensors' else 'Forearm extensors','Forearms')
for s in ['shoulders','rotator cuff','external rotators','infraspinatus','teres minor','subscapularis','supraspinatus','shoulder stabilizers']: muscles[s]=(s.capitalize(),'Shoulders')
for s in ['transverse abdominis','quadratus lumborum']:muscles[s]=(s.capitalize(),'Core')
eq={'BB':'Barbell','DB':'Dumbbells','KB':'Kettlebell','BW':'None','Bench':'Flat bench','Incline':'Adjustable incline bench','Rack':'Squat / power rack','Cable':'Adjustable cable station','Dual cable':'Dual cable station','D-handles':'D-handle','Smith':'Smith machine','TRX':'Suspension trainer','Band':'Resistance band','Plate':'Weight plates','Plates':'Weight plates','Weight plate':'Weight plates','Vest':'Weighted vest','Mat':'Exercise mat','Step':'Step platform','EZ bar':'EZ curl bar','Landmine':'Landmine attachment','Lat bar':'Lat pulldown bar','Preacher bench':'Preacher curl bench','Seated cable row':'Seated cable row machine','GHD':'Glute-ham developer','Ab crunch machine':'Abdominal crunch machine','Secure Nordic anchor':'Nordic anchor','Mini band':'Mini resistance band'}
excluded={'FO05','FO06','SH25','QU27','QU28','CO12','CO34','CO36','CO37','HA16','SH30'}|{'BW%02d'%i for i in [1,2,3,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]}
body={'CH18','CH21','CH22','CH23','BA24','BA25','BA26','BA30','BA31','BA35','BA40','SH23','SH24','BI21','TR13','TR19','TR21','QU24','QU25','QU26','QU29','QU31','QU34','HA10','HA11','HA12','HA13','HA14','HA17','GL06','GL07','GL08','GL11','GL12','GL16','GL17','CA06','CA09','CO01','CO03','CO04','CO07','CO08','CO09','CO10','CO11','CO16','CO17','CO18','CO19','CO20','CO22','CO23','CO24','CO31','CO32','CO33','CO38','CO39','BW04','BW05','BW06','BW07','BW08','BW25','BW26','BW27','BW28'}
holds={'FO07','QU30','GL20','CO13','CO15','CO21','BW24'}
added={'CH20','CH24','BA28','BA29','BA36','TR15','CA07','CO02'}
isolation=['adduction','abduction','elbow','flexion','extension','rotation','scapular','plantarflexion','dorsiflexion','grip','wrist','shoulder elevation']
def cues(name,pattern):
 p=pattern.lower()
 if 'squat' in p or 'lunge' in p or 'step-up' in p:return ['Set a stable stance and brace your trunk.','Bend at the hips and knees, keeping knees aligned with toes.','Push through the whole foot to return with control; complete both sides if unilateral.']
 if 'hip hinge' in p:return ['Brace your trunk and keep the load close to your body.','Move the hips back with softly bent knees and a stable spine.','Drive the hips forward to stand tall without leaning back.']
 if 'push' in p or p=='dip':return ['Choose a stable support and grip; keep wrists aligned with forearms.','Lower under control through a comfortable range.','Press smoothly without bouncing; maintain trunk stability.']
 if 'pull' in p:return ['Set your grip and keep your trunk stable.','Draw your elbows toward your torso without swinging.','Return under control; use assistance for bodyweight work when needed.']
 if 'elbow flexion' in p:return ['Keep your upper arms steady and wrists comfortable.','Bend your elbows without swinging the torso.','Lower slowly through a comfortable range.']
 if 'elbow extension' in p:return ['Set the upper arms in position and brace your trunk.','Straighten the elbows without moving the shoulders excessively.','Return slowly; keep control of the resistance.']
 if 'plantarflexion' in p:return ['Use a stable support and keep the forefoot planted.','Raise your heels with control; pause briefly.','Lower through a comfortable range without bouncing.']
 if 'isometric' in p or name in ['Front plank','Weighted plank','Side plank','Hollow body hold']:return ['Set a stable position before starting the hold.','Brace your trunk and breathe steadily throughout.','End the hold when you can no longer maintain the position.']
 return ['Set up the named equipment securely and choose a controllable resistance.','Move through a comfortable range while keeping the rest of the body stable.','Return slowly without momentum; complete both sides for unilateral movements.']
exercises=[];omitted=[]
for r in rows:
 id,name=r[:2]
 if len(r)!=6 or id.startswith(('CD','MO')) or (id.startswith('FN') and id!='FN28') or id in excluded:
  omitted.append(id);continue
 _,name,equip,pri,sec,pattern=r
 def mm(s):return [muscles[x.strip().lower()] for x in s.split(',') if x.strip().lower()!='none significant']
 primary=mm(pri);secondary=mm(sec)
 options=[[eq.get(x.strip(),x.strip()) for x in opt.split(' + ')] for opt in equip.split(' or ')]
 mode='assisted' if id in ['BA27','CH19','TR14'] else 'added' if id in added else 'timed' if id in holds else 'loadedTimed' if id in ['FO08','CO14'] else 'bodyweight' if id in body else 'weighted'
 # Band tension has no reliable machine-load scale. Keep rep-only histories.
 if any('band' in e.lower() for o in options for e in o): mode='bodyweight'
 label='Assistance' if mode=='assisted' else 'Added load' if mode=='added' else 'Per hand' if 'DB' in equip and id not in ['QU04','GL02','TR07','CA12'] else 'Total including bar' if 'BB' in equip or 'EZ bar' in equip or 'Trap bar' in equip else 'Displayed load' if any(k in equip.lower() for k in ['machine','cable','smith','leg press','pec deck']) else 'External load'
 aliases=[name.replace('Barbell ','BB ').replace('Dumbbell ','DB ')]
 if id=='CH01':aliases+=['Bench press','Flat bench']
 if id in ['HA01','HA02']:aliases+=['RDL']
 exercises.append(dict(version=1,id=id,name=name,aliases=list(set(aliases)),equipment=options,primary=[m[0] for m in primary],secondary=[m[0] for m in secondary],primaryRegions=list(dict.fromkeys(m[1] for m in primary)),secondaryRegions=list(dict.fromkeys(m[1] for m in secondary)),movement=pattern.lower(),kind='isolation' if any(k in pattern.lower() for k in isolation) and not any(k in pattern.lower() for k in ['hip hinge','hip extension','pull','push']) else 'compound',unilateral=any(k in name.lower() for k in ['single-','alternating','lunge','split squat','step-up','side plank']),mode=mode,weightLabel=label,instructions=cues(name,pattern),custom=False))
# Separate optional loaded Russian twists from the original bodyweight record.
byid={e['id']:e for e in exercises}
byid['CO23']['equipment']=[['None']]
extra=dict(byid['CO23'],id='CO23_WEIGHTED',name='Weighted Russian twist',equipment=[['Medicine ball']],mode='added',weightLabel='Added load');exercises.append(extra);byid[extra['id']]=extra
families=[('Full Body',['FB_A','FB_B','FB_C'],'A balanced rotation of three full-body sessions.'),('Upper / Lower',['UPPER_A','LOWER_A','UPPER_B','LOWER_B'],'Alternate upper and lower body emphasis.'),('Push / Pull / Legs',['PUSH_A','PULL_A','LEGS_A','PUSH_B','PULL_B','LEGS_B'],'Six sessions, one continuous rotation.'),('Bro Split',['CHEST_DAY','BACK_DAY','SHOULDER_DAY','LEG_DAY','ARM_DAY'],'Give each body part its own session.'),('Arnold',['ARNOLD_CHEST_BACK_A','ARNOLD_SHOULDERS_ARMS_A','LEGS_A','ARNOLD_CHEST_BACK_B','ARNOLD_SHOULDERS_ARMS_B','LEGS_B'],'Chest and back, shoulders and arms, then legs.'),('Anterior / Posterior',['ANT_A','POST_A','ANT_B','POST_B'],'Alternate front and back emphasis.'),('Machine-only',['MACHINE_FULL_A','MACHINE_FULL_B'],'Two approachable machine-based sessions.'),('Dumbbell-only',['DUMBBELL_FULL_A','DUMBBELL_FULL_B'],'A pair of sessions using dumbbells and a bench.')]
needed={i for _,ids,_ in families for i in ids};workouts=[];current=None
for line in source.split('## 2.')[1].split('## 3.')[0].splitlines():
 title=re.match(r'^([A-Z_]+)(?: — (.*))?$',line)
 if title:
  code=title[1];current=None
  if code in needed:
   label=code.replace('_',' ').title().replace('Fb ','Full Body ').replace('Ant ','Anterior ').replace('Post ','Posterior ').replace('Machine Full','Machine').replace('Dumbbell Full','Dumbbell')
   current=dict(version=1,id=code,name=label,entries=[]);workouts.append(current)
 m=re.match(r'^([A-Z]{2}\d{2}): (\d+)x(\d+)(?:-(\d+))?(.*)$',line)
 if m and current:
  eid,count,lo,hi,tail=m.groups();assert eid in byid,eid
  e=byid[eid];rest=180 if int(lo)<=6 and e['kind']=='compound' else 120 if e['kind']=='compound' else 75
  if e['mode'] in ['timed','loadedTimed']:rest=60
  entryid=current['id']+'_'+eid
  current['entries'].append(dict(id=entryid,exerciseId=eid,sets=[dict(id=entryid+'_'+str(i),kind='working',min=int(lo),max=int(hi or lo),unit='lb',rest=rest,drops=0) for i in range(int(count))]))
assert {w['id'] for w in workouts}==needed
presets=[dict(version=1,id='preset-'+str(i),name=n,description=d,rotation=0,workoutIds=ids) for i,(n,ids,d) in enumerate(families)]
# Explicit library requests supplement the original specification.
additions=json.loads(pathlib.Path('scripts/library-additions.json').read_text())
for exercise in exercises:
 exercise['aliases']=list(dict.fromkeys(exercise['aliases']+additions['aliases'].get(exercise['id'],[])))
exercises.extend(additions['exercises'])
# Supplemental editable presets, maintained independently of the original source.
preset_additions=json.loads(pathlib.Path('scripts/preset-additions.json').read_text())
workouts.extend(preset_additions['workouts'])
presets.extend(preset_additions['presets'])
pathlib.Path('src/seed.json').write_text(json.dumps(dict(exercises=exercises,workouts=workouts,presets=presets),indent=2))
pathlib.Path('docs/seed-review.json').write_text(json.dumps(dict(sourceExercises=len(rows),included=len(exercises),excluded=omitted,notes=['Stable source IDs retained. Optional weighted Russian twist split into CO23_WEIGHTED.','Broad region maps supplement canonical fine muscle names.','Equipment alternatives are OR arrays; members within an option are all required.','Rest defaults: 180s lower-rep compounds, 120s other compounds, 75s isolation, 60s holds.','Band exercises use repetition-only records; band tension is not a numeric assistance load.','Instructions are original concise movement cues, not imported clinical guidance.','No claim of external clinical or coaching review.']),indent=2))
print(f'{len(exercises)} exercises; {len(workouts)} templates; {len(presets)} presets')
