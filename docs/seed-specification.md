# Fitness App Seed Specification

Source: AI-assisted exercise and plan seed specification, December 2026.

This document preserves the complete exercise, session, plan, substitution, volume, progression, tracking, recovery and validation data from that response. Interactive previews are replaced with concise Markdown descriptions. The six source data blocks are preserved verbatim, including stable IDs and prescriptions.

## Implementation context

Structure the app as a **master exercise database + reusable workout templates + workout plan presets**, rather than hardcoding exercises into each plan. Support filtering by muscle, equipment, movement type, difficulty and training goal, custom routines, and exercise substitutions.

The library covers commercial gyms, free weights, machines, cables, calisthenics, functional fitness, strength training and hypertrophy. It includes stable exercise IDs, primary and secondary muscles for heatmaps, equipment requirements, movement classifications, 3–7 day presets, sets, reps, rest periods, progression and substitution logic. Split families include PPL, Bro Split, Arnold Split, Upper/Lower, Anterior/Posterior, Full Body, PHUL, PHAT, calisthenics and hybrid athletic training.

Source attribution note: the original response attributed programming defaults to the ACE exercise library and updated 2026 ACSM resistance training guidelines. Its chat-only citation tokens are omitted; this export does not independently verify that attribution.

## Contents

1. Master exercise database
2. Workout session templates
3. Weekly workout plan presets: 3–7 days
4. Exercise substitution engine
5. Workout builder and muscle coverage
6. Training parameters and progression
7. Suggested app interface
8. Exercise demonstration media and implementation status

## 1. Master exercise database

```text
FITNESS APP — MASTER EXERCISE LIBRARY

==================================================
DATA MODEL
==================================================

Exercise {
    id: string
    name: string
    category: enum
    primaryMuscles: Muscle[]
    secondaryMuscles: Muscle[]
    equipment: Equipment[]
    movementPattern: enum
    difficulty: beginner | intermediate | advanced
    exerciseType: compound | isolation | skill | conditioning | mobility
    trackingType: enum
    unilateral: boolean
    aliases: string[]
    instructions: string[]
    substitutionIds: string[]
    mediaUrl: string | null
    thumbnailUrl: string | null
    customExercise: boolean
}

Supported tracking types:
- Weight + reps
- Bodyweight + reps
- Bodyweight + added weight + reps
- Bodyweight - assistance weight + reps
- Reps only
- Duration
- Distance
- Weight + distance
- Weight + duration
- Calories
- Distance + duration

==================================================
MUSCLE GROUP TAXONOMY
==================================================

CHEST
- Upper chest (clavicular pectoralis major)
- Mid/lower chest (sternocostal pectoralis major)

BACK
- Latissimus dorsi
- Rhomboids
- Upper trapezius
- Middle trapezius
- Lower trapezius
- Teres major
- Erector spinae

SHOULDERS
- Anterior deltoid
- Lateral deltoid
- Posterior deltoid
- Rotator cuff

ARMS
- Biceps brachii
- Brachialis
- Brachioradialis
- Triceps long head
- Triceps lateral head
- Triceps medial head
- Forearm flexors
- Forearm extensors

LEGS
- Quadriceps
- Hamstrings
- Gluteus maximus
- Gluteus medius
- Gluteus minimus
- Hip adductors
- Hip flexors
- Gastrocnemius
- Soleus
- Tibialis anterior

CORE
- Rectus abdominis
- External obliques
- Internal obliques
- Transverse abdominis
- Quadratus lumborum
- Serratus anterior

OTHER
- Neck flexors
- Neck extensors

Muscle display rules:
- Support both broad muscle groups and individual muscles.
- Biceps, triceps, chest, glutes and calves can be aggregate labels.
- Primary muscles should be highlighted more prominently.
- Secondary muscles should use lighter highlighting.
- Muscle assignments indicate emphasis, not exact isolation.
- Do not invent precise muscle activation percentages.
- Support front and back anatomical muscle maps.

==================================================
EQUIPMENT LIBRARY
==================================================

FREE WEIGHTS
- Barbell
- Dumbbells
- Kettlebells
- EZ curl bar
- Trap/hex bar
- Weight plates
- Safety squat bar
- Landmine attachment

BENCHES AND RACKS
- Flat bench
- Adjustable incline bench
- Decline bench
- Preacher curl bench
- Squat rack
- Power rack
- Smith machine
- Roman chair
- 45-degree back extension bench
- Glute-ham developer (GHD)

CABLE EQUIPMENT
- Adjustable cable station
- Dual cable station
- Lat pulldown machine
- Seated cable row machine
- Straight bar attachment
- Rope attachment
- V-bar attachment
- Single D-handle
- Ankle strap
- Lat pulldown bar

RESISTANCE MACHINES
- Chest press machine
- Incline chest press machine
- Pec deck
- Shoulder press machine
- Lateral raise machine
- Reverse pec deck
- Assisted pull-up machine
- Assisted dip machine
- Seated row machine
- High row machine
- Pullover machine
- Biceps curl machine
- Triceps extension machine
- Leg press
- Hack squat machine
- Pendulum squat machine
- Belt squat machine
- Leg extension machine
- Seated leg curl machine
- Lying leg curl machine
- Standing leg curl machine
- Hip thrust machine
- Glute kickback machine
- Hip abduction machine
- Hip adduction machine
- Standing calf raise machine
- Seated calf raise machine
- Abdominal crunch machine
- Torso rotation machine
- Back extension machine

BODYWEIGHT AND FUNCTIONAL EQUIPMENT
- None / bodyweight
- Pull-up bar
- Parallel dip bars
- Gymnastic rings
- Parallettes
- Suspension trainer / TRX
- Resistance bands
- Mini resistance bands
- Weighted vest
- Dip belt
- Ab wheel
- Exercise mat
- Stability ball
- Sliders
- Plyometric box
- Step platform
- Medicine ball
- Slam ball
- Sandbag
- Battle ropes
- Sled
- Jump rope
- Foam roller
- Wall

CARDIO EQUIPMENT
- Treadmill
- Stationary bike
- Spin bike
- Air bike
- Elliptical
- Stair climber
- Rowing ergometer
- SkiErg

Equipment logic:
- A commercial gym may have only a subset of this equipment.
- Allow users to save equipment profiles for multiple gyms.
- A plus sign in the exercise database means all listed
  equipment components are required.
- Bodyweight is the resistance source, not necessarily
  an indication that no equipment is required.

==================================================
EXERCISE DATABASE FORMAT
==================================================

ID | Exercise name | Equipment | Primary muscles |
Secondary muscles | Movement pattern

Abbreviations:
BB = Barbell
DB = Dumbbell
KB = Kettlebell
BW = Bodyweight
Cable = Adjustable cable station
Bench = Flat bench
Incline = Adjustable incline bench
Rack = Squat rack or compatible power rack

Muscle shorthand:
Chest = Pectoralis major
Front delts = Anterior deltoids
Side delts = Lateral deltoids
Rear delts = Posterior deltoids
Lats = Latissimus dorsi
Mid traps = Middle trapezius
Lower traps = Lower trapezius
Upper traps = Upper trapezius
Triceps = All three triceps heads
Biceps = Biceps brachii
Glutes = Gluteus maximus
Hip abductors = Gluteus medius and minimus
Abs = Rectus abdominis
Obliques = Internal and external obliques
Calves = Gastrocnemius and soleus

Normalize shorthand into canonical muscle and equipment IDs
when importing.

==================================================
01. CHEST
==================================================

CH01 | Barbell flat bench press | BB + Bench + Rack | Chest | Front delts, triceps | Horizontal push
CH02 | Barbell incline bench press | BB + Incline + Rack | Upper chest | Front delts, triceps | Incline push
CH03 | Barbell decline bench press | BB + Decline bench + Rack | Mid/lower chest | Triceps, front delts | Decline push
CH04 | Dumbbell flat bench press | DB + Bench | Chest | Triceps, front delts | Horizontal push
CH05 | Dumbbell incline bench press | DB + Incline | Upper chest | Front delts, triceps | Incline push
CH06 | Dumbbell decline bench press | DB + Decline bench | Mid/lower chest | Triceps, front delts | Decline push
CH07 | Dumbbell flat chest fly | DB + Bench | Chest | Front delts | Horizontal adduction
CH08 | Dumbbell incline chest fly | DB + Incline | Upper chest | Front delts | Incline adduction
CH09 | Seated machine chest press | Chest press machine | Chest | Triceps, front delts | Horizontal push
CH10 | Machine incline chest press | Incline chest press machine | Upper chest | Triceps, front delts | Incline push
CH11 | Pec deck fly | Pec deck | Chest | Front delts | Horizontal adduction
CH12 | Standing cable chest fly | Dual cable + D-handles | Chest | Front delts | Horizontal adduction
CH13 | Low-to-high cable fly | Dual cable + D-handles | Upper chest | Front delts | Diagonal adduction
CH14 | High-to-low cable fly | Dual cable + D-handles | Mid/lower chest | Front delts | Diagonal adduction
CH15 | Smith machine flat bench press | Smith + Bench | Chest | Front delts, triceps | Horizontal push
CH16 | Smith machine incline press | Smith + Incline | Upper chest | Front delts, triceps | Incline push
CH17 | Smith machine decline press | Smith + Decline bench | Mid/lower chest | Triceps, front delts | Decline push
CH18 | Chest-focused parallel bar dip | Dip bars | Chest, triceps | Front delts | Dip
CH19 | Assisted chest dip | Assisted dip machine | Chest, triceps | Front delts | Dip
CH20 | Weighted chest dip | Dip bars + Dip belt | Chest, triceps | Front delts | Dip
CH21 | Standard push-up | BW | Chest | Triceps, front delts, serratus, abs | Horizontal push
CH22 | Incline push-up | Bench | Chest | Triceps, front delts, abs | Horizontal push
CH23 | Decline push-up | Bench | Chest, front delts | Triceps, abs | Horizontal push
CH24 | Weighted push-up | Weighted vest | Chest | Triceps, front delts, abs | Horizontal push
CH25 | Dumbbell squeeze press | DB + Bench | Chest | Triceps, front delts | Horizontal push
CH26 | Dumbbell floor press | DB | Chest, triceps | Front delts | Horizontal push
CH27 | Single-arm cable chest press | Cable + D-handle | Chest | Triceps, front delts, obliques | Horizontal push

==================================================
02. BACK
==================================================

BA01 | Conventional barbell deadlift | BB | Glutes, hamstrings, erector spinae | Quads, traps, grip | Hip hinge
BA02 | Sumo deadlift | BB | Glutes, quads, hip adductors | Hamstrings, erector spinae, grip | Hip hinge
BA03 | Trap bar deadlift | Trap bar + Plates | Glutes, quads | Hamstrings, erector spinae, traps | Hip hinge
BA04 | Rack pull | BB + Rack | Glutes, erector spinae | Hamstrings, traps, grip | Hip hinge
BA05 | Barbell bent-over row | BB | Lats, rhomboids, mid traps | Biceps, rear delts, erector spinae | Horizontal pull
BA06 | Underhand barbell row | BB | Lats, rhomboids | Biceps, mid traps, rear delts | Horizontal pull
BA07 | Pendlay row | BB | Lats, rhomboids, mid traps | Rear delts, biceps, erector spinae | Horizontal pull
BA08 | Single-arm dumbbell row | DB + Bench | Lats, rhomboids | Biceps, rear delts, mid traps | Horizontal pull
BA09 | Chest-supported dumbbell row | DB + Incline | Lats, rhomboids, mid traps | Biceps, rear delts | Horizontal pull
BA10 | Dumbbell bent-over row | DB | Lats, rhomboids | Biceps, rear delts, erector spinae | Horizontal pull
BA11 | T-bar row | BB + Landmine + Row handle | Lats, rhomboids, mid traps | Biceps, rear delts, erector spinae | Horizontal pull
BA12 | Seated cable row | Seated cable row + V-bar | Lats, rhomboids, mid traps | Biceps, rear delts | Horizontal pull
BA13 | Wide-grip cable row | Seated cable row + Straight bar | Rhomboids, mid traps, rear delts | Lats, biceps | Horizontal pull
BA14 | Single-arm cable row | Cable + D-handle | Lats, rhomboids | Biceps, rear delts, obliques | Horizontal pull
BA15 | Seated machine row | Seated row machine | Lats, rhomboids, mid traps | Biceps, rear delts | Horizontal pull
BA16 | Wide-grip lat pulldown | Lat pulldown machine + Lat bar | Lats, teres major | Biceps, lower traps | Vertical pull
BA17 | Neutral-grip lat pulldown | Lat pulldown machine + V-bar | Lats, teres major | Biceps, brachialis | Vertical pull
BA18 | Underhand lat pulldown | Lat pulldown machine + Lat bar | Lats | Biceps, brachialis | Vertical pull
BA19 | Single-arm lat pulldown | Cable + D-handle | Lats | Biceps, teres major | Vertical pull
BA20 | Straight-arm cable pulldown | Cable + Straight bar | Lats, teres major | Triceps long head, abs | Shoulder extension
BA21 | Rope lat pullover | Cable + Rope | Lats, teres major | Triceps long head, abs | Shoulder extension
BA22 | Dumbbell pullover | DB + Bench | Lats, chest | Triceps long head, serratus | Shoulder extension
BA23 | Machine pullover | Pullover machine | Lats, teres major | Chest, triceps long head | Shoulder extension
BA24 | Pull-up | Pull-up bar | Lats, teres major | Biceps, rhomboids, lower traps | Vertical pull
BA25 | Chin-up | Pull-up bar | Lats, biceps | Brachialis, rhomboids | Vertical pull
BA26 | Neutral-grip pull-up | Neutral-grip pull-up bar | Lats, biceps | Brachialis, teres major | Vertical pull
BA27 | Assisted pull-up | Assisted pull-up machine | Lats | Biceps, rhomboids, lower traps | Vertical pull
BA28 | Weighted pull-up | Pull-up bar + Dip belt | Lats | Biceps, rhomboids, lower traps | Vertical pull
BA29 | Weighted chin-up | Pull-up bar + Dip belt | Lats, biceps | Brachialis, rhomboids | Vertical pull
BA30 | Inverted bodyweight row | Low fixed bar | Rhomboids, lats, mid traps | Biceps, rear delts, abs | Horizontal pull
BA31 | Suspension trainer row | TRX | Lats, rhomboids, mid traps | Biceps, rear delts, abs | Horizontal pull
BA32 | Barbell shrug | BB | Upper traps | Grip, levator scapulae | Scapular elevation
BA33 | Dumbbell shrug | DB | Upper traps | Grip, levator scapulae | Scapular elevation
BA34 | Cable shrug | Cable + Straight bar | Upper traps | Grip | Scapular elevation
BA35 | 45-degree back extension | Back extension bench | Glutes, hamstrings, erector spinae | Hip adductors | Hip hinge
BA36 | Weighted back extension | Back extension bench + Plate | Glutes, hamstrings, erector spinae | Hip adductors | Hip hinge
BA37 | Seated back extension | Back extension machine | Erector spinae | Glutes | Spinal extension
BA38 | Reverse hyperextension | Reverse hyper machine | Glutes, hamstrings | Erector spinae | Hip extension
BA39 | Prone Y raise | Incline + DB | Lower traps | Rotator cuff, rear delts | Scapular upward rotation
BA40 | Scapular pull-up | Pull-up bar | Lower traps, lats | Rhomboids, grip | Scapular depression
BA41 | Band pull-apart | Resistance band | Rear delts, rhomboids, mid traps | Rotator cuff | Horizontal abduction
BA42 | Machine high row | High row machine | Lats, teres major, mid traps | Biceps, rear delts | Diagonal pull
BA43 | Seal row | BB + Elevated flat bench | Rhomboids, lats, mid traps | Biceps, rear delts | Horizontal pull

==================================================
03. SHOULDERS
==================================================

SH01 | Standing barbell overhead press | BB + Rack | Front delts, triceps | Side delts, upper traps, core | Vertical push
SH02 | Seated barbell shoulder press | BB + Incline + Rack | Front delts | Triceps, side delts | Vertical push
SH03 | Seated dumbbell shoulder press | DB + Incline | Front delts, side delts | Triceps, upper traps | Vertical push
SH04 | Standing dumbbell shoulder press | DB | Front delts, side delts | Triceps, core | Vertical push
SH05 | Arnold press | DB + Incline | Front delts, side delts | Triceps | Vertical push
SH06 | Machine shoulder press | Shoulder press machine | Front delts | Side delts, triceps | Vertical push
SH07 | Smith machine shoulder press | Smith + Incline | Front delts | Triceps, side delts | Vertical push
SH08 | Dumbbell lateral raise | DB | Side delts | Upper traps, supraspinatus | Shoulder abduction
SH09 | Single-arm cable lateral raise | Cable + D-handle | Side delts | Upper traps | Shoulder abduction
SH10 | Behind-body cable lateral raise | Cable + D-handle | Side delts | Upper traps | Shoulder abduction
SH11 | Machine lateral raise | Lateral raise machine | Side delts | Upper traps | Shoulder abduction
SH12 | Lean-away lateral raise | Cable + D-handle | Side delts | Upper traps | Shoulder abduction
SH13 | Dumbbell front raise | DB | Front delts | Upper chest, serratus | Shoulder flexion
SH14 | Cable front raise | Cable + Straight bar | Front delts | Upper chest, serratus | Shoulder flexion
SH15 | Barbell front raise | BB | Front delts | Upper chest | Shoulder flexion
SH16 | Dumbbell rear delt fly | DB | Rear delts | Rhomboids, mid traps | Horizontal abduction
SH17 | Reverse pec deck | Reverse pec deck | Rear delts | Rhomboids, mid traps | Horizontal abduction
SH18 | Cable rear delt fly | Dual cable + D-handles | Rear delts | Rhomboids, mid traps | Horizontal abduction
SH19 | Rope face pull | Cable + Rope | Rear delts, external rotators | Mid traps, rhomboids | Horizontal pull/external rotation
SH20 | Dumbbell upright row | DB | Side delts, upper traps | Biceps | Vertical pull
SH21 | Cable upright row | Cable + Straight bar | Side delts, upper traps | Biceps | Vertical pull
SH22 | Single-arm landmine press | BB + Landmine | Front delts, upper chest | Triceps, serratus, obliques | Diagonal push
SH23 | Pike push-up | BW | Front delts | Triceps, upper traps | Vertical push
SH24 | Elevated pike push-up | Plyometric box | Front delts | Triceps, upper traps, core | Vertical push
SH25 | Wall handstand push-up | Wall | Front delts, triceps | Side delts, upper traps, core | Vertical push
SH26 | Cable external rotation | Cable + D-handle | Infraspinatus, teres minor | Rear delts | External rotation
SH27 | Cable internal rotation | Cable + D-handle | Subscapularis | Chest, lats | Internal rotation
SH28 | Side-lying external rotation | DB | Infraspinatus, teres minor | Rear delts | External rotation
SH29 | Dumbbell scaption raise | DB | Side delts, supraspinatus | Front delts, traps | Shoulder elevation
SH30 | Barbell push press | BB + Rack | Front delts, triceps | Quads, glutes, side delts, core | Explosive vertical push

==================================================
04. BICEPS
==================================================

BI01 | Standing barbell curl | BB | Biceps | Brachialis, forearms | Elbow flexion
BI02 | EZ bar curl | EZ bar | Biceps, brachialis | Forearms | Elbow flexion
BI03 | Alternating dumbbell curl | DB | Biceps | Brachialis, forearms | Elbow flexion
BI04 | Seated dumbbell curl | DB + Bench | Biceps | Brachialis | Elbow flexion
BI05 | Incline dumbbell curl | DB + Incline | Biceps | Brachialis, forearms | Elbow flexion
BI06 | Dumbbell hammer curl | DB | Brachialis, brachioradialis | Biceps | Elbow flexion
BI07 | Cross-body hammer curl | DB | Brachialis, brachioradialis | Biceps | Elbow flexion
BI08 | Dumbbell concentration curl | DB + Bench | Biceps | Brachialis | Elbow flexion
BI09 | Dumbbell preacher curl | DB + Preacher bench | Biceps | Brachialis | Elbow flexion
BI10 | EZ bar preacher curl | EZ bar + Preacher bench | Biceps, brachialis | Forearms | Elbow flexion
BI11 | Machine preacher curl | Biceps curl machine | Biceps, brachialis | Forearms | Elbow flexion
BI12 | Standing cable curl | Cable + Straight bar | Biceps | Brachialis | Elbow flexion
BI13 | Rope hammer curl | Cable + Rope | Brachialis, brachioradialis | Biceps | Elbow flexion
BI14 | Bayesian cable curl | Cable + D-handle | Biceps | Brachialis | Elbow flexion
BI15 | High cable curl | Dual cable + D-handles | Biceps | Brachialis | Elbow flexion
BI16 | Spider curl | DB + Incline | Biceps | Brachialis | Elbow flexion
BI17 | Reverse EZ bar curl | EZ bar | Brachioradialis, brachialis | Biceps, forearm extensors | Elbow flexion
BI18 | Zottman curl | DB | Biceps, brachioradialis | Brachialis, forearms | Elbow flexion
BI19 | Drag curl | BB | Biceps | Brachialis | Elbow flexion
BI20 | Resistance band curl | Resistance band | Biceps | Brachialis | Elbow flexion
BI21 | Suspension trainer biceps curl | TRX | Biceps | Brachialis, core | Elbow flexion

==================================================
05. TRICEPS
==================================================

TR01 | Rope triceps pushdown | Cable + Rope | Triceps | Forearms | Elbow extension
TR02 | Straight bar pushdown | Cable + Straight bar | Triceps | Forearms | Elbow extension
TR03 | V-bar pushdown | Cable + V-bar | Triceps | Forearms | Elbow extension
TR04 | Single-arm cable pushdown | Cable + D-handle | Triceps | Forearms | Elbow extension
TR05 | Reverse-grip cable pushdown | Cable + Straight bar | Triceps | Forearms | Elbow extension
TR06 | Overhead cable triceps extension | Cable + Rope | Triceps, long-head emphasis | Core | Elbow extension
TR07 | Overhead dumbbell triceps extension | DB | Triceps, long-head emphasis | Core | Elbow extension
TR08 | Single-arm overhead DB extension | DB | Triceps, long-head emphasis | Core | Elbow extension
TR09 | EZ bar skull crusher | EZ bar + Bench | Triceps | Forearms | Elbow extension
TR10 | Dumbbell skull crusher | DB + Bench | Triceps | Forearms | Elbow extension
TR11 | Cable skull crusher | Cable + Straight bar + Bench | Triceps | Forearms | Elbow extension
TR12 | Close-grip barbell bench press | BB + Bench + Rack | Triceps, chest | Front delts | Horizontal push
TR13 | Upright parallel bar dip | Dip bars | Triceps, chest | Front delts | Dip
TR14 | Assisted triceps dip | Assisted dip machine | Triceps, chest | Front delts | Dip
TR15 | Weighted triceps dip | Dip bars + Dip belt | Triceps, chest | Front delts | Dip
TR16 | Dumbbell triceps kickback | DB | Triceps | Rear delts | Elbow extension
TR17 | Cable triceps kickback | Cable + D-handle | Triceps | Rear delts | Elbow extension
TR18 | Machine triceps extension | Triceps extension machine | Triceps | Forearms | Elbow extension
TR19 | Diamond push-up | BW | Triceps, chest | Front delts, core | Horizontal push
TR20 | Resistance band pushdown | Resistance band + High anchor | Triceps | Forearms | Elbow extension
TR21 | Suspension trainer triceps extension | TRX | Triceps | Core, shoulders | Elbow extension

==================================================
06. FOREARMS AND GRIP
==================================================

FO01 | Dumbbell wrist curl | DB + Bench | Forearm flexors | Grip | Wrist flexion
FO02 | Barbell wrist curl | BB + Bench | Forearm flexors | Grip | Wrist flexion
FO03 | Reverse dumbbell wrist curl | DB + Bench | Forearm extensors | Grip | Wrist extension
FO04 | Reverse barbell wrist curl | BB + Bench | Forearm extensors | Grip | Wrist extension
FO05 | Farmer's carry | DB or KB | Grip, upper traps | Core, glutes, calves | Loaded carry
FO06 | Suitcase carry | DB or KB | Grip, obliques, quadratus lumborum | Traps, glutes | Unilateral carry
FO07 | Dead hang | Pull-up bar | Grip, forearm flexors | Lats, shoulder stabilizers | Isometric hang
FO08 | Plate pinch hold | Weight plates | Grip, thumb muscles | Forearm flexors | Isometric grip
FO09 | Wrist roller | Wrist roller | Forearm flexors, extensors | Grip | Wrist flexion/extension
FO10 | Hand gripper squeeze | Hand gripper | Finger flexors | Forearms | Grip
FO11 | Dumbbell wrist pronation | DB | Pronator muscles | Forearms | Forearm rotation
FO12 | Dumbbell wrist supination | DB | Supinator, biceps | Forearms | Forearm rotation

==================================================
07. QUADRICEPS AND SQUAT PATTERNS
==================================================

QU01 | High-bar back squat | BB + Rack | Quads, glutes | Adductors, erector spinae, core | Squat
QU02 | Low-bar back squat | BB + Rack | Glutes, quads, adductors | Erector spinae, hamstrings, core | Squat
QU03 | Barbell front squat | BB + Rack | Quads, glutes | Upper back, core, adductors | Squat
QU04 | Goblet squat | DB or KB | Quads, glutes | Core, adductors | Squat
QU05 | Dumbbell squat | DB | Quads, glutes | Adductors, core | Squat
QU06 | Smith machine squat | Smith | Quads, glutes | Adductors, core | Squat
QU07 | Hack squat | Hack squat machine | Quads, glutes | Adductors | Squat
QU08 | Pendulum squat | Pendulum squat machine | Quads, glutes | Adductors | Squat
QU09 | Belt squat | Belt squat machine | Quads, glutes | Adductors | Squat
QU10 | Safety bar squat | Safety squat bar + Rack | Quads, glutes | Upper back, core | Squat
QU11 | Standard leg press | Leg press | Quads, glutes | Adductors | Leg press
QU12 | Low-foot leg press | Leg press | Quads | Glutes, adductors | Leg press
QU13 | High-foot leg press | Leg press | Glutes, quads | Adductors, hamstrings | Leg press
QU14 | Single-leg leg press | Leg press | Quads, glutes | Adductors | Unilateral leg press
QU15 | Leg extension | Leg extension machine | Quads | None significant | Knee extension
QU16 | Single-leg extension | Leg extension machine | Quads | None significant | Unilateral knee extension
QU17 | Dumbbell Bulgarian split squat | DB + Bench | Quads, glutes | Adductors, hip abductors | Split squat
QU18 | Barbell Bulgarian split squat | BB + Bench + Rack | Quads, glutes | Adductors, core | Split squat
QU19 | Dumbbell forward lunge | DB | Quads, glutes | Adductors, core | Lunge
QU20 | Dumbbell reverse lunge | DB | Glutes, quads | Adductors, hamstrings | Lunge
QU21 | Dumbbell walking lunge | DB | Quads, glutes | Adductors, hamstrings, core | Lunge
QU22 | Barbell walking lunge | BB | Quads, glutes | Adductors, core | Lunge
QU23 | Dumbbell step-up | DB + Plyometric box | Quads, glutes | Hip abductors, hamstrings | Step-up
QU24 | Bodyweight squat | BW | Quads, glutes | Adductors, core | Squat
QU25 | Bodyweight reverse lunge | BW | Quads, glutes | Hip abductors, adductors | Lunge
QU26 | Bodyweight split squat | BW | Quads, glutes | Adductors, hip abductors | Split squat
QU27 | Pistol squat | BW | Quads, glutes | Core, adductors, calves | Unilateral squat
QU28 | Assisted pistol squat | Suspension trainer | Quads, glutes | Core, adductors | Unilateral squat
QU29 | Sissy squat | BW or Sissy squat station | Quads | Core | Knee-dominant squat
QU30 | Wall sit | Wall | Quads | Glutes, calves | Isometric squat
QU31 | Cossack squat | BW | Quads, glutes, adductors | Core | Lateral squat
QU32 | Zercher squat | BB + Rack | Quads, glutes | Upper back, core, adductors | Squat
QU33 | Landmine squat | BB + Landmine | Quads, glutes | Core | Squat
QU34 | Bodyweight Bulgarian split squat | Bench | Quads, glutes | Adductors, hip abductors | Split squat

==================================================
08. HAMSTRINGS AND POSTERIOR CHAIN
==================================================

HA01 | Barbell Romanian deadlift | BB | Hamstrings, glutes | Erector spinae, grip | Hip hinge
HA02 | Dumbbell Romanian deadlift | DB | Hamstrings, glutes | Erector spinae, grip | Hip hinge
HA03 | Single-leg dumbbell RDL | DB | Hamstrings, glutes | Hip abductors, core | Unilateral hip hinge
HA04 | Barbell stiff-leg deadlift | BB | Hamstrings, glutes | Erector spinae | Hip hinge
HA05 | Smith machine Romanian deadlift | Smith | Hamstrings, glutes | Erector spinae | Hip hinge
HA06 | Barbell good morning | BB + Rack | Hamstrings, glutes, erector spinae | Core | Hip hinge
HA07 | Seated leg curl | Seated leg curl machine | Hamstrings | Gastrocnemius | Knee flexion
HA08 | Lying leg curl | Lying leg curl machine | Hamstrings | Gastrocnemius | Knee flexion
HA09 | Standing single-leg curl | Standing leg curl machine | Hamstrings | Gastrocnemius | Knee flexion
HA10 | Nordic hamstring curl | Secure Nordic anchor + Mat | Hamstrings | Gastrocnemius, glutes | Knee flexion
HA11 | Assisted Nordic curl | Nordic anchor + Resistance band | Hamstrings | Gastrocnemius, glutes | Knee flexion
HA12 | Stability ball hamstring curl | Stability ball | Hamstrings | Glutes, core | Knee flexion
HA13 | Sliding hamstring curl | Sliders | Hamstrings | Glutes, core | Knee flexion
HA14 | Glute-ham raise | GHD | Hamstrings, glutes | Erector spinae, calves | Knee flexion/hip extension
HA15 | Cable pull-through | Cable + Rope | Glutes, hamstrings | Erector spinae | Hip hinge
HA16 | Kettlebell swing | KB | Glutes, hamstrings | Erector spinae, abs, grip | Explosive hip hinge
HA17 | Single-leg bodyweight RDL | BW | Hamstrings, glutes | Hip abductors, core | Unilateral hip hinge

==================================================
09. GLUTES AND HIPS
==================================================

GL01 | Barbell hip thrust | BB + Bench + Pad | Glutes | Hamstrings, quads | Hip extension
GL02 | Dumbbell hip thrust | DB + Bench | Glutes | Hamstrings, quads | Hip extension
GL03 | Smith machine hip thrust | Smith + Bench + Pad | Glutes | Hamstrings, quads | Hip extension
GL04 | Machine hip thrust | Hip thrust machine | Glutes | Hamstrings, quads | Hip extension
GL05 | Barbell glute bridge | BB + Pad | Glutes | Hamstrings | Hip extension
GL06 | Bodyweight glute bridge | BW | Glutes | Hamstrings, core | Hip extension
GL07 | Single-leg glute bridge | BW | Glutes | Hamstrings, hip abductors | Hip extension
GL08 | Single-leg hip thrust | Bench | Glutes | Hamstrings, hip abductors | Hip extension
GL09 | Cable glute kickback | Cable + Ankle strap | Glutes | Hamstrings | Hip extension
GL10 | Machine glute kickback | Glute kickback machine | Glutes | Hamstrings | Hip extension
GL11 | Quadruped donkey kick | BW | Glutes | Hamstrings, core | Hip extension
GL12 | Fire hydrant | BW | Hip abductors | Glutes, core | Hip abduction
GL13 | Seated hip abduction | Hip abduction machine | Hip abductors | Glutes | Hip abduction
GL14 | Standing cable hip abduction | Cable + Ankle strap | Hip abductors | Core | Hip abduction
GL15 | Lateral band walk | Mini band | Hip abductors | Glutes, quads | Hip abduction
GL16 | Clamshell | Mini band or BW | Gluteus medius | Hip external rotators | Hip external rotation
GL17 | Side-lying leg raise | BW | Hip abductors | Core | Hip abduction
GL18 | Seated hip adduction | Hip adduction machine | Hip adductors | None significant | Hip adduction
GL19 | Standing cable hip adduction | Cable + Ankle strap | Hip adductors | Core | Hip adduction
GL20 | Copenhagen plank | Bench | Hip adductors, obliques | Core, hip abductors | Isometric adduction
GL21 | Dumbbell lateral lunge | DB | Glutes, quads, adductors | Core | Lateral lunge
GL22 | Cable hip flexion | Cable + Ankle strap | Hip flexors | Core | Hip flexion
GL23 | Banded standing march | Resistance band | Hip flexors | Core | Hip flexion

==================================================
10. CALVES AND LOWER LEG
==================================================

CA01 | Standing machine calf raise | Standing calf raise machine | Gastrocnemius, soleus | Foot stabilizers | Plantarflexion
CA02 | Seated machine calf raise | Seated calf raise machine | Soleus | Gastrocnemius | Plantarflexion
CA03 | Dumbbell standing calf raise | DB | Gastrocnemius, soleus | Foot stabilizers | Plantarflexion
CA04 | Smith machine calf raise | Smith + Step | Gastrocnemius, soleus | Foot stabilizers | Plantarflexion
CA05 | Leg press calf raise | Leg press | Gastrocnemius, soleus | None significant | Plantarflexion
CA06 | Single-leg calf raise | BW | Gastrocnemius, soleus | Foot stabilizers | Unilateral plantarflexion
CA07 | Weighted single-leg calf raise | DB | Gastrocnemius, soleus | Foot stabilizers | Unilateral plantarflexion
CA08 | Donkey calf raise | Donkey calf raise machine | Gastrocnemius, soleus | None significant | Plantarflexion
CA09 | Wall tibialis raise | Wall | Tibialis anterior | Toe extensors | Dorsiflexion
CA10 | Weighted tibialis raise | Tib bar | Tibialis anterior | Toe extensors | Dorsiflexion
CA11 | Resistance band dorsiflexion | Resistance band | Tibialis anterior | Toe extensors | Dorsiflexion
CA12 | Seated dumbbell calf raise | DB + Bench | Soleus | Gastrocnemius | Plantarflexion

==================================================
11. ABS AND CORE
==================================================

CO01 | Abdominal crunch | BW | Abs | Obliques | Spinal flexion
CO02 | Weighted crunch | Weight plate | Abs | Obliques | Spinal flexion
CO03 | Decline crunch | Decline bench | Abs | Obliques | Spinal flexion
CO04 | Sit-up | BW | Abs, hip flexors | Obliques | Trunk/hip flexion
CO05 | Kneeling cable crunch | Cable + Rope | Abs | Obliques | Spinal flexion
CO06 | Machine abdominal crunch | Ab crunch machine | Abs | Obliques | Spinal flexion
CO07 | Reverse crunch | BW | Abs | Hip flexors | Posterior pelvic tilt
CO08 | Lying leg raise | BW | Hip flexors, abs | Obliques | Hip flexion/anti-extension
CO09 | Hanging knee raise | Pull-up bar | Hip flexors, abs | Grip, obliques | Hip flexion
CO10 | Hanging straight-leg raise | Pull-up bar | Hip flexors, abs | Grip, obliques | Hip flexion
CO11 | Captain's chair leg raise | Captain's chair | Hip flexors, abs | Obliques | Hip flexion
CO12 | Toes-to-bar | Pull-up bar | Abs, hip flexors | Lats, grip | Hip/trunk flexion
CO13 | Front plank | BW | Abs, transverse abdominis | Glutes, shoulders | Anti-extension
CO14 | Weighted plank | Weight plate or Vest | Abs, transverse abdominis | Glutes, shoulders | Anti-extension
CO15 | Side plank | BW | Obliques, quadratus lumborum | Hip abductors, shoulders | Anti-lateral flexion
CO16 | Side plank hip dip | BW | Obliques, quadratus lumborum | Hip abductors | Lateral flexion
CO17 | Dead bug | BW | Abs, transverse abdominis | Hip flexors | Anti-extension
CO18 | Bird dog | BW | Erector spinae, deep core | Glutes, shoulders | Anti-rotation
CO19 | Ab wheel rollout | Ab wheel | Abs, transverse abdominis | Lats, shoulders | Anti-extension
CO20 | Stability ball rollout | Stability ball | Abs, transverse abdominis | Lats, shoulders | Anti-extension
CO21 | Hollow body hold | BW | Abs, hip flexors | Obliques | Anti-extension
CO22 | Hollow body rock | BW | Abs, hip flexors | Obliques | Anti-extension
CO23 | Russian twist | BW or Medicine ball | Obliques, abs | Hip flexors | Trunk rotation
CO24 | Bicycle crunch | BW | Abs, obliques | Hip flexors | Flexion/rotation
CO25 | Cable woodchop | Cable + D-handle | Obliques | Abs, shoulders, hips | Rotation
CO26 | Low-to-high cable woodchop | Cable + D-handle | Obliques | Abs, shoulders, hips | Rotation
CO27 | Pallof press | Cable + D-handle | Obliques, deep core | Glutes, shoulders | Anti-rotation
CO28 | Resistance band Pallof press | Resistance band | Obliques, deep core | Glutes, shoulders | Anti-rotation
CO29 | Dumbbell side bend | DB | Obliques, quadratus lumborum | Erector spinae | Lateral flexion
CO30 | Machine torso rotation | Torso rotation machine | Obliques | Abs | Rotation
CO31 | Flutter kick | BW | Hip flexors, abs | Obliques | Hip flexion/anti-extension
CO32 | Scissor kick | BW | Hip flexors, abs | Hip adductors | Hip flexion/anti-extension
CO33 | V-up | BW | Abs, hip flexors | Obliques | Trunk/hip flexion
CO34 | Mountain climber | BW | Hip flexors, abs | Shoulders, triceps, quads | Dynamic core
CO35 | Renegade row | DB | Lats, obliques, abs | Biceps, shoulders, chest | Pull/anti-rotation
CO36 | L-sit | Parallettes | Hip flexors, abs | Triceps, shoulders, quads | Isometric hip flexion
CO37 | Hanging windshield wiper | Pull-up bar | Obliques, abs | Lats, grip, hip flexors | Rotation
CO38 | Bear plank shoulder tap | BW | Abs, obliques | Shoulders, triceps, quads | Anti-rotation
CO39 | Serratus push-up / Push-up plus | BW | Serratus anterior | Chest, core | Scapular protraction

==================================================
12. CALISTHENICS AND BODYWEIGHT SKILLS
==================================================

Include applicable bodyweight exercises from all previous
categories in calisthenics search results.

BW01 | Archer push-up | BW | Chest, triceps | Front delts, core | Horizontal push
BW02 | Pseudo-planche push-up | BW | Front delts, chest | Triceps, abs | Horizontal push
BW03 | Explosive push-up | BW | Chest, triceps | Front delts, core | Explosive push
BW04 | Ring push-up | Gymnastic rings | Chest, triceps | Front delts, core | Horizontal push
BW05 | Ring dip | Gymnastic rings | Chest, triceps | Shoulders, core | Dip
BW06 | Negative pull-up | Pull-up bar + Step | Lats, biceps | Rhomboids, grip | Vertical pull
BW07 | Band-assisted pull-up | Pull-up bar + Band | Lats, biceps | Rhomboids, grip | Vertical pull
BW08 | Ring row | Gymnastic rings | Lats, rhomboids | Biceps, rear delts | Horizontal pull
BW09 | Archer pull-up | Pull-up bar | Lats, biceps | Rear delts, core | Vertical pull
BW10 | Bar muscle-up | Pull-up bar | Lats, chest, triceps | Biceps, core, shoulders | Pull-to-push skill
BW11 | Ring muscle-up | Gymnastic rings | Lats, chest, triceps | Biceps, core, shoulders | Pull-to-push skill
BW12 | Wall handstand hold | Wall | Shoulders, triceps | Abs, serratus, forearms | Balance/isometric push
BW13 | Freestanding handstand | BW | Shoulders, triceps | Abs, serratus, forearms | Balance skill
BW14 | Tuck front lever | Pull-up bar | Lats, abs | Triceps, rear delts | Isometric pull
BW15 | Front lever | Pull-up bar | Lats, abs | Triceps, rear delts | Isometric pull
BW16 | Tuck planche | Parallettes | Front delts, chest, serratus | Triceps, core | Isometric push
BW17 | Full planche | Parallettes | Front delts, chest, serratus | Triceps, core | Isometric push
BW18 | Shrimp squat | BW | Quads, glutes | Adductors, core | Unilateral squat
BW19 | Jump squat | BW | Quads, glutes | Calves, core | Explosive squat
BW20 | Jump lunge | BW | Quads, glutes | Calves, hamstrings | Explosive lunge
BW21 | Burpee | BW | Quads, glutes, chest | Triceps, shoulders, core | Full-body conditioning
BW22 | Bear crawl | BW | Shoulders, core, quads | Chest, hip flexors | Locomotion
BW23 | Crab walk | BW | Triceps, glutes | Shoulders, core | Locomotion
BW24 | Superman hold | BW | Erector spinae, glutes | Hamstrings, rear delts | Isometric extension
BW25 | Reverse snow angel | BW | Rear delts, mid/lower traps | Rhomboids, erector spinae | Scapular movement
BW26 | Ring face pull | Gymnastic rings | Rear delts, external rotators | Rhomboids, mid traps | Horizontal pull
BW27 | Ring biceps curl | Gymnastic rings | Biceps | Brachialis, core | Elbow flexion
BW28 | Ring triceps extension | Gymnastic rings | Triceps | Core, shoulders | Elbow extension

==================================================
13. FUNCTIONAL FITNESS / ATHLETIC TRAINING
==================================================

FN01 | Kettlebell clean | KB | Glutes, hamstrings | Traps, forearms, core | Explosive hip hinge
FN02 | Kettlebell clean and press | KB | Glutes, shoulders, triceps | Hamstrings, core, grip | Full-body power
FN03 | Kettlebell snatch | KB | Glutes, hamstrings, shoulders | Traps, core, grip | Full-body power
FN04 | Turkish get-up | KB | Shoulders, core, glutes | Quads, triceps | Full-body stability
FN05 | Barbell clean | BB | Quads, glutes, traps | Hamstrings, core | Olympic lift
FN06 | Barbell power clean | BB | Glutes, quads, traps | Hamstrings, core | Olympic lift
FN07 | Barbell hang clean | BB | Glutes, hamstrings, traps | Quads, core | Olympic lift
FN08 | Barbell snatch | BB | Glutes, quads, shoulders | Traps, hamstrings, core | Olympic lift
FN09 | Barbell clean and jerk | BB | Glutes, quads, shoulders | Triceps, traps, hamstrings | Olympic lift
FN10 | Dumbbell snatch | DB | Glutes, quads, shoulders | Hamstrings, core | Full-body power
FN11 | Dumbbell thruster | DB | Quads, glutes, shoulders | Triceps, core | Squat-to-press
FN12 | Barbell thruster | BB | Quads, glutes, shoulders | Triceps, core | Squat-to-press
FN13 | Medicine ball wall ball | Medicine ball + Wall | Quads, glutes, shoulders | Triceps, core | Squat-to-throw
FN14 | Medicine ball slam | Slam ball | Lats, abs | Shoulders, glutes | Explosive flexion
FN15 | Rotational medicine ball throw | Medicine ball + Suitable wall | Obliques, glutes | Shoulders, chest | Rotational power
FN16 | Box jump | Plyometric box | Quads, glutes, calves | Hamstrings, core | Explosive jump
FN17 | Broad jump | BW | Glutes, quads, hamstrings | Calves, core | Horizontal power
FN18 | Sled push | Sled + Plates | Quads, glutes, calves | Core, shoulders | Loaded locomotion
FN19 | Sled backward drag | Sled + Strap + Plates | Quads | Glutes, calves | Loaded locomotion
FN20 | Sled rope pull | Sled + Rope + Plates | Lats, biceps | Grip, core, legs | Loaded pull
FN21 | Battle rope waves | Battle ropes | Shoulders, forearms | Core, upper back | Conditioning
FN22 | Battle rope slams | Battle ropes | Lats, shoulders, abs | Glutes, forearms | Conditioning
FN23 | Sandbag walking lunge | Sandbag | Quads, glutes | Core, hamstrings | Loaded lunge
FN24 | Sandbag bear hug carry | Sandbag | Core, upper back | Glutes, quads, grip | Loaded carry
FN25 | Overhead carry | DB or KB | Shoulders, core | Triceps, traps | Loaded carry
FN26 | Front rack carry | DB or KB | Core, upper back | Shoulders, glutes | Loaded carry
FN27 | Burpee broad jump | BW | Quads, glutes, chest | Triceps, calves, core | Full-body conditioning
FN28 | Kettlebell deadlift | KB | Glutes, hamstrings | Quads, erector spinae | Hip hinge
FN29 | Lateral skater jump | BW | Glutes, hip abductors, quads | Calves, core | Lateral power

==================================================
14. CARDIO AND CONDITIONING
==================================================

Cardio muscles indicate muscular involvement rather
than equivalent resistance training volume.

CD01 | Treadmill walking | Treadmill | Quads, glutes, calves | Hamstrings | Cardio
CD02 | Incline treadmill walking | Treadmill | Glutes, calves, quads | Hamstrings | Cardio
CD03 | Treadmill running | Treadmill | Quads, calves, glutes, hamstrings | Core | Cardio
CD04 | Treadmill sprint intervals | Treadmill | Glutes, hamstrings, quads, calves | Core | HIIT
CD05 | Outdoor running | None | Quads, glutes, calves, hamstrings | Core | Cardio
CD06 | Stationary cycling | Stationary bike | Quads, glutes | Hamstrings, calves | Cardio
CD07 | Spin cycling | Spin bike | Quads, glutes | Hamstrings, calves | Cardio
CD08 | Air bike | Air bike | Quads, glutes, shoulders | Chest, back, arms | Full-body cardio
CD09 | Rowing ergometer | Rower | Quads, glutes, back | Hamstrings, biceps, core | Full-body cardio
CD10 | SkiErg | SkiErg | Lats, triceps, abs | Shoulders, glutes | Full-body cardio
CD11 | Stair climber | Stair climber | Quads, glutes, calves | Hamstrings | Cardio
CD12 | Elliptical | Elliptical | Quads, glutes | Hamstrings, calves, arms | Cardio
CD13 | Jump rope | Jump rope | Calves | Quads, shoulders, forearms | Cardio
CD14 | High knees | BW | Hip flexors, calves | Quads, core | Conditioning
CD15 | Jumping jacks | BW | Calves, hip abductors | Shoulders, quads | Conditioning
CD16 | Shadowboxing | BW | Shoulders, arms, core | Legs, upper back | Conditioning

==================================================
15. MOBILITY AND RECOVERY
==================================================

MO01 | Cat-cow | Mat | Spinal mobility
MO02 | Thoracic spine rotation | Mat | Thoracic mobility
MO03 | World's greatest stretch | Mat | Hips, thoracic mobility
MO04 | Hip flexor stretch | Mat | Hip flexors
MO05 | Couch stretch | Bench or Wall | Hip flexors, quads
MO06 | Seated hamstring stretch | Mat | Hamstrings
MO07 | Standing calf stretch | Wall | Calves
MO08 | Bent-knee calf stretch | Wall | Soleus
MO09 | Ankle dorsiflexion mobilization | Wall | Ankle mobility
MO10 | 90/90 hip rotation | Mat | Hip rotation
MO11 | Deep squat hold | BW | Hips, ankles
MO12 | Figure-four glute stretch | Mat | Glutes
MO13 | Doorway chest stretch | Doorway | Chest
MO14 | Overhead triceps stretch | BW | Triceps
MO15 | Lat stretch | Bench | Lats
MO16 | Shoulder CARs | BW | Shoulder mobility
MO17 | Wall slide | Wall | Shoulder/scapular mobility
MO18 | Band shoulder pass-through | Resistance band | Shoulder mobility
MO19 | Child's pose | Mat | Back, lats
MO20 | Foam roll quadriceps | Foam roller | Quadriceps
MO21 | Foam roll calves | Foam roller | Calves
MO22 | Foam roll thoracic spine | Foam roller | Upper back
MO23 | Wrist mobility | BW | Wrists
MO24 | Adductor rock-back | Mat | Hip adductors

Mobility exercises have a different schema:
targetRegions instead of primary/secondary strength muscles.
Track repetitions or duration, not hypertrophy volume.
```

## 2. Workout session templates

These reusable individual workouts are referenced by preset plans instead of duplicating exercises. Users should be able to edit, duplicate or replace any session.

```text
==================================================
WORKOUT SESSION LIBRARY
==================================================

Notation:
CH01: 3x6-10 = Exercise CH01, 3 working sets, 6-10 reps.
Each side = prescribed repetitions per side.
Seconds = duration-based exercise.
Working sets exclude warm-up sets.

==================================================
FULL BODY
==================================================

FB_A — Full Body A
QU01: 3x6-10
CH01: 3x6-10
BA12: 3x8-12
HA02: 2x8-12
SH08: 2x12-15
CO13: 3x30-60 seconds

FB_B — Full Body B
QU11: 3x10-12
CH05: 3x8-12
BA16: 3x8-12
GL01: 3x8-12
BI03: 2x10-15
TR01: 2x10-15
CO05: 2x12-15

FB_C — Full Body C
BA03: 3x5-8
CH04: 3x8-12
BA09: 3x8-12
QU17: 2x8-12 each side
SH03: 2x8-12
CA01: 3x12-20
CO10: 2x8-15

==================================================
PUSH / PULL / LEGS
==================================================

PUSH_A — Chest-focused push
CH01: 3x5-8
CH05: 3x8-12
SH03: 3x8-12
SH08: 3x12-20
TR01: 3x10-15
TR06: 2x10-15

PUSH_B — Shoulder-focused push
SH01: 3x5-8
CH02: 3x8-10
CH09: 3x10-12
SH09: 3x12-20
CH14: 2x12-15
TR09: 3x10-12

PULL_A — Lat-focused pull
BA24: 3x6-10
BA05: 3x6-10
BA12: 3x8-12
SH19: 2x12-20
BI02: 3x8-12
BI06: 2x10-15

PULL_B — Upper-back-focused pull
BA09: 3x8-12
BA17: 3x8-12
BA08: 3x10-12 each side
SH17: 3x12-20
BA33: 2x10-15
BI05: 3x10-12
BI13: 2x12-15

LEGS_A — Quad-focused legs
QU01: 3x5-8
QU11: 3x10-12
QU15: 3x12-15
HA07: 3x10-15
CA01: 3x12-20
CO09: 3x10-15

LEGS_B — Posterior-focused legs
HA01: 3x6-10
GL01: 3x8-12
QU17: 3x8-12 each side
HA08: 3x10-15
CA02: 3x12-20
CO19: 3x8-12

==================================================
UPPER / LOWER
==================================================

UPPER_A — Horizontal emphasis
CH01: 3x5-8
BA05: 3x6-10
CH05: 2x8-12
BA16: 3x8-12
SH08: 2x12-20
BI02: 2x10-15
TR01: 2x10-15

UPPER_B — Vertical emphasis
SH03: 3x6-10
BA24: 3x6-10
CH04: 3x8-12
BA12: 3x8-12
SH17: 2x12-20
BI06: 2x10-15
TR06: 2x10-15

LOWER_A — Squat emphasis
QU01: 3x5-8
QU11: 3x10-12
HA07: 3x10-15
QU15: 2x12-15
CA01: 3x12-20
CO05: 3x12-15

LOWER_B — Hinge emphasis
HA01: 3x6-10
GL01: 3x8-12
QU20: 3x8-12 each side
HA08: 2x12-15
CA02: 3x15-20
CO15: 2x30-45 seconds each side

==================================================
ANTERIOR / POSTERIOR SPLIT
==================================================

ANT_A — Anterior compound focus
QU01: 3x6-10
CH01: 3x6-10
SH03: 3x8-12
QU15: 2x12-15
BI02: 2x10-12
CO05: 3x12-15

POST_A — Posterior compound focus
HA01: 3x6-10
BA24: 3x6-10
BA09: 3x8-12
HA07: 2x10-15
SH17: 2x12-20
TR01: 2x10-15
CA01: 3x12-20

ANT_B — Anterior hypertrophy
QU07: 3x8-12
CH05: 3x8-12
QU17: 2x10-12 each side
CH13: 2x12-15
SH09: 3x12-20
BI05: 2x10-15
CO07: 3x12-15

POST_B — Posterior hypertrophy
GL01: 3x8-12
BA17: 3x8-12
BA12: 3x10-12
HA08: 3x10-15
SH19: 2x15-20
TR06: 2x10-15
CA02: 3x15-20

Anterior emphasis:
- Chest
- Front and side deltoids
- Biceps
- Quadriceps
- Abdominals
- Hip flexors

Posterior emphasis:
- Back
- Rear deltoids
- Triceps
- Glutes
- Hamstrings
- Calves
- Spinal erectors

This is an anatomical-emphasis split, not a strict
separation of all muscles. Compound exercises inevitably
recruit muscles on both sides.

==================================================
BODY PART / BRO SPLIT
==================================================

CHEST_DAY
CH01: 3x6-8
CH05: 3x8-12
CH09: 3x10-12
CH11: 3x12-15
CH18: 2x8-12

BACK_DAY
BA24: 3x6-10
BA05: 3x6-10
BA12: 3x10-12
BA20: 3x12-15
BA33: 2x12-15
BA35: 2x12-15

SHOULDER_DAY
SH03: 3x6-10
SH09: 4x12-20
SH17: 3x12-20
SH19: 2x15-20
BA33: 3x10-15

ARM_DAY
BI02: 3x8-12
TR12: 3x6-10
BI05: 3x10-12
TR06: 3x10-12
BI06: 2x12-15
TR01: 2x12-15

LEG_DAY
QU01: 3x5-8
HA01: 3x8-10
QU11: 3x10-12
QU15: 2x12-15
HA07: 3x10-15
CA01: 3x12-20

GLUTE_DAY
GL01: 4x8-12
HA02: 3x8-12
QU20: 3x10 each side
GL09: 3x12-15 each side
GL13: 3x15-20

CORE_DAY
CO19: 3x8-12
CO05: 3x12-15
CO09: 3x10-15
CO27: 3x10-12 each side
CO15: 2x30-45 seconds each side
CD02: 20 minutes

==================================================
ARNOLD SPLIT
==================================================

ARNOLD_CHEST_BACK_A
CH01: 3x6-10
BA24: 3x6-10
CH05: 3x8-12
BA05: 3x8-12
CH12: 2x12-15
BA20: 2x12-15

ARNOLD_CHEST_BACK_B
CH02: 3x6-10
BA17: 3x8-12
CH04: 3x8-12
BA09: 3x8-12
CH11: 2x12-15
BA12: 2x10-15

ARNOLD_SHOULDERS_ARMS_A
SH03: 3x8-12
SH08: 3x12-20
SH17: 2x12-20
BI02: 3x8-12
TR09: 3x8-12
BI06: 2x12-15
TR01: 2x12-15

ARNOLD_SHOULDERS_ARMS_B
SH01: 3x6-10
SH09: 3x12-20
SH19: 2x15-20
BI05: 3x10-12
TR06: 3x10-12
BI13: 2x12-15
TR02: 2x12-15

==================================================
PHUL / STRENGTH AND HYPERTROPHY
==================================================

UPPER_POWER
CH01: 3x3-5
BA05: 3x5-6
SH01: 3x5-8
BA28: 3x5-8
BI01: 2x8-10
TR12: 2x6-8

LOWER_POWER
QU01: 3x3-5
BA01: 2x3-5
QU11: 3x8-10
HA07: 3x8-12
CA01: 3x10-15

UPPER_HYPERTROPHY
CH05: 3x8-12
BA09: 3x8-12
BA16: 3x10-12
CH12: 2x12-15
SH09: 3x12-20
BI05: 3x10-15
TR06: 3x10-15

LOWER_HYPERTROPHY
QU07: 3x8-12
HA02: 3x8-12
QU17: 3x10 each side
QU15: 2x12-15
HA08: 2x12-15
CA02: 3x15-20

==================================================
PHAT ACCESSORY SESSIONS
==================================================

BACK_SHOULDERS_HYPERTROPHY
BA09: 3x8-12
BA17: 3x10-12
BA12: 2x10-15
SH03: 3x8-12
SH09: 3x12-20
SH17: 2x15-20

CHEST_ARMS_HYPERTROPHY
CH05: 3x8-12
CH04: 3x10-12
CH11: 2x12-15
BI05: 3x10-15
TR06: 3x10-15
BI06: 2x12-15
TR01: 2x12-15

==================================================
CALISTHENICS
==================================================

CAL_FULL_A
CH21: 3x8-15
BW07: 3x5-10
QU24: 3x15-25
GL06: 3x15-20
CO13: 3x30-60 seconds

CAL_FULL_B
SH23: 3x6-12
BA30: 3x8-15
QU34: 3x10-15 each side
HA13: 3x8-12
CO21: 3x20-40 seconds

CAL_FULL_C
CH23: 3x8-15
BA25: 3x5-10
QU25: 3x12 each side
GL07: 3x12 each side
CA06: 3x15-20 each side
CO15: 3x30 seconds each side

CAL_PUSH
CH21: 3x10-20
CH18: 3x6-12
SH23: 3x8-12
CH23: 2x10-15
TR19: 2x8-15

CAL_PULL
BA24: 3x5-10
BA25: 3x5-10
BA30: 3x10-15
BW25: 3x12-15
FO07: 3x30-60 seconds

CAL_LEGS
QU34: 3x10-15 each side
QU28: 3x6-10 each side
HA13: 3x8-12
GL08: 3x12-15 each side
CA06: 3x15-25 each side
QU30: 2x45-60 seconds

CAL_SKILLS
BW12: 4x20-40 seconds
BA40: 3x6-10
BW14: 3x10-20 seconds
CO36: 3x10-20 seconds
MO16: 2x5 each side
MO23: 3 minutes

Advanced skills must have easier progressions.
Avoid prescribing full planche, muscle-up or front lever
to beginners automatically.

CAL_CORE
CO09: 3x10-15
CO21: 3x20-40 seconds
CO13: 3x45 seconds
CO15: 3x30 seconds each side
CO17: 3x10 each side

CAL_NO_EQUIPMENT
CH21: 3x10-20
SH23: 3x6-12
QU24: 3x15-25
QU25: 3x12 each side
GL07: 3x12 each side
BW25: 3x15
CO13: 3x30-60 seconds

No-equipment note:
A fully equipment-free plan has limited options for
progressively loading vertical and horizontal pulling.
Recommend a pull-up bar or resistance band as an optional
addition. Do not describe floor exercises as equivalent
substitutes for loaded back training.

==================================================
FUNCTIONAL / ATHLETIC / HYBRID TRAINING
==================================================

ATHLETIC_POWER
FN16: 3x5
FN06: 3x3
QU03: 3x5
FN02: 3x6 each side
FO05: 3x30 meters
CO27: 3x10 each side

Beginner substitution:
Replace power cleans with controlled kettlebell swings
or foundational hinge training based on experience.

HYBRID_CONDITIONING
CD09: 500 meters
FN18: 20 meters
CD10: 500 meters
FO05: 40 meters
FN23: 20 meters
FN13: 15 reps

Complete 2-3 rounds at a sustainable effort.
Rest 90-180 seconds between rounds.

HYROX_STYLE
CD03: 800 meters
CD10: 500 meters
CD03: 800 meters
FN18: 25 meters
CD03: 800 meters
FN20: 25 meters
CD03: 800 meters
CD09: 500 meters
CD03: 800 meters
FN13: 25 reps

HYROX-style conditioning session, not a full official race.
Scale distances, weight and running volume to experience.

CARDIO_ZONE2
Choose one:
CD02, CD06, CD09, CD12, CD05
Duration: 30-45 minutes
Intensity: conversational aerobic effort.

CARDIO_INTERVALS
Choose one:
CD03, CD08, CD09, CD10
Warm-up: 8-10 minutes
6 rounds:
    1 minute hard
    2 minutes easy
Cool-down: 5 minutes

RECOVERY_DAY
CD01: 20-30 minutes, easy
MO03: 2x5 each side
MO10: 2x8 each side
MO02: 2x8 each side
MO09: 2x10 each side
MO16: 2x5 each side
MO15: 2x30 seconds

ACCESSORY_DAY
SH09: 3x15-20
SH17: 3x15-20
CA01: 3x15-20
CO19: 3x8-12
FO05: 3x30 meters

MACHINE_FULL_A
QU11: 3x10-12
CH09: 3x10-12
BA16: 3x10-12
HA07: 3x10-15
SH06: 2x10-12
CO06: 2x12-15

MACHINE_FULL_B
QU07: 3x10-12
CH10: 3x10-12
BA15: 3x10-12
GL04: 3x10-12
SH11: 2x12-15
CA02: 3x12-20

DUMBBELL_FULL_A
QU04: 3x10-12
CH04: 3x8-12
BA08: 3x10 each side
HA02: 3x10-12
SH08: 2x15
CO13: 3x45 seconds

DUMBBELL_FULL_B
QU17: 3x10 each side
CH05: 3x8-12
BA09: 3x10-12
GL02: 3x10-12
BI06: 2x12-15
TR07: 2x12-15
```

## 3. Weekly workout plan presets: 3–7 days

These plans populate the app’s preset selector. The original preview cards highlighted Full Body (3 days), Upper/Lower (4), Anterior/Posterior (4), PHUL (4), Bro Split (5), PPL + Upper/Lower (5), PPL (6), Arnold (6), Calisthenics (6), and PPL + Active Recovery (7). Their complete schedules and all other presets appear below.

```text
==================================================
WORKOUT PLAN PRESET DATA MODEL
==================================================

WorkoutPlan {
    id: string
    name: string
    description: string
    splitType: enum
    daysPerWeek: number
    resistanceTrainingDays: number
    difficulty: beginner | intermediate | advanced
    goals: Goal[]
    estimatedSessionMinutes: number
    equipmentRequirements: Equipment[]
    weeklySchedule: WorkoutDay[7]
    progressionMethod: enum
    isCustom: boolean
}

Supported goals:
- Muscle growth / Hypertrophy
- Strength
- General fitness
- Body recomposition
- Muscular endurance
- Athletic performance
- Calisthenics skills
- Cardiovascular endurance
- Hybrid fitness
- Mobility

REST = Full rest day
RECOVERY_DAY = Low-intensity active recovery

Days may be rearranged by the user.
Default schedules start on Monday.

==================================================
3-DAY WORKOUT PLANS
==================================================

PLAN_3_01
Name: Full Body
Level: Beginner to intermediate
Goal: Strength, hypertrophy, general fitness
Session duration: 45-65 minutes
Mon: FB_A
Tue: REST
Wed: FB_B
Thu: REST
Fri: FB_C
Sat: REST
Sun: REST

PLAN_3_02
Name: Push Pull Legs
Level: Beginner to intermediate
Goal: Hypertrophy
Session duration: 50-70 minutes
Mon: PUSH_A
Tue: REST
Wed: PULL_A
Thu: REST
Fri: LEGS_A
Sat: REST
Sun: REST
Alternate A/B sessions each week.

PLAN_3_03
Name: Anterior Posterior Full Body
Level: Intermediate
Goal: Balanced muscular development
Mon: ANT_A
Tue: REST
Wed: POST_A
Thu: REST
Fri: FB_C
Sat: REST
Sun: REST

PLAN_3_04
Name: Upper Lower Full Body
Level: Beginner to intermediate
Goal: Strength and hypertrophy
Mon: UPPER_A
Tue: REST
Wed: LOWER_A
Thu: REST
Fri: FB_B
Sat: REST
Sun: REST

PLAN_3_05
Name: Full Body Calisthenics
Level: Beginner to intermediate
Goal: Bodyweight strength
Mon: CAL_FULL_A
Tue: REST
Wed: CAL_FULL_B
Thu: REST
Fri: CAL_FULL_C
Sat: REST
Sun: REST

PLAN_3_06
Name: Machine-Only Full Body
Level: Beginner
Goal: General fitness and muscle growth
Mon: MACHINE_FULL_A
Tue: REST
Wed: MACHINE_FULL_B
Thu: REST
Fri: MACHINE_FULL_A
Sat: REST
Sun: REST
Alternate A/B across successive training days.

PLAN_3_07
Name: Dumbbell-Only Full Body
Level: Beginner to intermediate
Goal: Strength and hypertrophy
Mon: DUMBBELL_FULL_A
Tue: REST
Wed: DUMBBELL_FULL_B
Thu: REST
Fri: DUMBBELL_FULL_A
Sat: REST
Sun: REST
Alternate A/B across successive training days.

==================================================
4-DAY WORKOUT PLANS
==================================================

PLAN_4_01
Name: Upper Lower Split
Level: Beginner to intermediate
Goal: Hypertrophy and strength
Mon: UPPER_A
Tue: LOWER_A
Wed: REST
Thu: UPPER_B
Fri: LOWER_B
Sat: REST
Sun: REST

PLAN_4_02
Name: Anterior Posterior Split
Level: Intermediate
Goal: Hypertrophy and balanced development
Mon: ANT_A
Tue: POST_A
Wed: REST
Thu: ANT_B
Fri: POST_B
Sat: REST
Sun: REST

PLAN_4_03
Name: PHUL
Full name: Power Hypertrophy Upper Lower
Level: Intermediate
Goal: Strength and hypertrophy
Mon: UPPER_POWER
Tue: LOWER_POWER
Wed: REST
Thu: UPPER_HYPERTROPHY
Fri: LOWER_HYPERTROPHY
Sat: REST
Sun: REST

PLAN_4_04
Name: Rolling PPL
Level: Intermediate
Goal: Hypertrophy
Mon: Rotating PPL session
Tue: Rotating PPL session
Wed: REST
Thu: Rotating PPL session
Fri: Rotating PPL session
Sat: REST
Sun: REST

Continuous rotation:
PUSH_A -> PULL_A -> LEGS_A ->
PUSH_B -> PULL_B -> LEGS_B -> Repeat

Do not reset the rotation every Monday.

PLAN_4_05
Name: Calisthenics Strength and Skills
Level: Intermediate
Goal: Bodyweight strength and skills
Mon: CAL_PUSH
Tue: CAL_PULL
Wed: REST
Thu: CAL_LEGS
Fri: REST
Sat: CAL_SKILLS
Sun: REST

PLAN_4_06
Name: Hybrid Strength and Cardio
Level: Intermediate
Goal: General athletic fitness
Mon: UPPER_A
Tue: LOWER_A
Wed: REST
Thu: FB_B
Fri: REST
Sat: CARDIO_ZONE2
Sun: REST

==================================================
5-DAY WORKOUT PLANS
==================================================

PLAN_5_01
Name: Classic Bro Split
Level: Intermediate
Goal: Bodybuilding
Mon: CHEST_DAY
Tue: BACK_DAY
Wed: REST
Thu: SHOULDER_DAY
Fri: LEG_DAY
Sat: ARM_DAY
Sun: REST

PLAN_5_02
Name: PPL + Upper Lower
Level: Intermediate
Goal: Balanced hypertrophy
Mon: PUSH_A
Tue: PULL_A
Wed: LEGS_A
Thu: REST
Fri: UPPER_B
Sat: LOWER_B
Sun: REST

PLAN_5_03
Name: PHAT
Full name: Power Hypertrophy Adaptive Training
Level: Advanced
Goal: Strength and hypertrophy
Mon: UPPER_POWER
Tue: LOWER_POWER
Wed: REST
Thu: BACK_SHOULDERS_HYPERTROPHY
Fri: LOWER_HYPERTROPHY
Sat: CHEST_ARMS_HYPERTROPHY
Sun: REST

This is a simplified PHAT-style implementation.

PLAN_5_04
Name: Anterior Posterior + Accessories
Level: Intermediate
Goal: Balanced development
Mon: ANT_A
Tue: POST_A
Wed: REST
Thu: ANT_B
Fri: POST_B
Sat: ACCESSORY_DAY
Sun: REST
Reduce accessory sets if weekly muscle volume is excessive.

PLAN_5_05
Name: Glute and Lower Body Specialization
Level: Intermediate
Goal: Glute and lower-body hypertrophy
Mon: LOWER_A
Tue: UPPER_A
Wed: REST
Thu: GLUTE_DAY
Fri: UPPER_B
Sat: LOWER_B
Sun: REST
Reduce overlapping lower-body volume initially.

PLAN_5_06
Name: Calisthenics PPL + Skills
Level: Intermediate
Goal: Bodyweight strength and skills
Mon: CAL_PUSH
Tue: CAL_PULL
Wed: CAL_LEGS
Thu: REST
Fri: CAL_SKILLS
Sat: CAL_CORE
Sun: REST

PLAN_5_07
Name: Hybrid Athlete
Level: Intermediate
Goal: Muscle retention, strength, endurance
Mon: UPPER_POWER
Tue: LOWER_POWER
Wed: CARDIO_ZONE2
Thu: REST
Fri: FB_B
Sat: HYBRID_CONDITIONING
Sun: REST

==================================================
6-DAY WORKOUT PLANS
==================================================

PLAN_6_01
Name: Push Pull Legs x2
Level: Intermediate to advanced
Goal: Hypertrophy
Mon: PUSH_A
Tue: PULL_A
Wed: LEGS_A
Thu: PUSH_B
Fri: PULL_B
Sat: LEGS_B
Sun: REST

PLAN_6_02
Name: Arnold Split
Level: Advanced
Goal: Bodybuilding
Mon: ARNOLD_CHEST_BACK_A
Tue: ARNOLD_SHOULDERS_ARMS_A
Wed: LEGS_A
Thu: ARNOLD_CHEST_BACK_B
Fri: ARNOLD_SHOULDERS_ARMS_B
Sat: LEGS_B
Sun: REST

PLAN_6_03
Name: Upper Lower x3
Level: Advanced
Goal: High-frequency strength and hypertrophy
Mon: UPPER_A
Tue: LOWER_A
Wed: UPPER_B
Thu: LOWER_B
Fri: UPPER_HYPERTROPHY
Sat: LOWER_HYPERTROPHY
Sun: REST

Important: Reduce working sets per session to keep
weekly volume and recovery manageable.

PLAN_6_04
Name: Anterior Posterior x3
Level: Advanced
Goal: High-frequency balanced hypertrophy
Mon: ANT_A
Tue: POST_A
Wed: ANT_B
Thu: POST_B
Fri: ANT_A (light)
Sat: POST_A (light)
Sun: REST

Light sessions:
2 sets per exercise.
3-4 reps in reserve.
No heavy near-maximal compounds.

PLAN_6_05
Name: Extended Bro Split
Level: Intermediate
Goal: Muscle-group specialization
Mon: CHEST_DAY
Tue: BACK_DAY
Wed: LEG_DAY
Thu: SHOULDER_DAY
Fri: ARM_DAY
Sat: CORE_DAY
Sun: REST

PLAN_6_06
Name: Calisthenics PPL x2
Level: Intermediate to advanced
Goal: Bodyweight hypertrophy and strength
Mon: CAL_PUSH
Tue: CAL_PULL
Wed: CAL_LEGS
Thu: CAL_PUSH
Fri: CAL_PULL
Sat: CAL_LEGS
Sun: REST

Alternate weighted and unweighted sessions based on
ability. Add short, low-fatigue skill practice before
strength sessions rather than stacking it afterward.

PLAN_6_07
Name: Hybrid PPL
Level: Intermediate
Goal: Muscle growth and endurance
Mon: PUSH_A
Tue: PULL_A
Wed: LEGS_A
Thu: CARDIO_ZONE2
Fri: UPPER_B
Sat: HYBRID_CONDITIONING
Sun: REST

PLAN_6_08
Name: HYROX-Inspired Strength and Endurance
Level: Intermediate to advanced
Goal: Hybrid fitness
Mon: UPPER_POWER
Tue: LOWER_POWER
Wed: CARDIO_ZONE2
Thu: UPPER_HYPERTROPHY
Fri: CARDIO_ZONE2
Sat: HYROX_STYLE
Sun: REST

Replace one aerobic session with CARDIO_INTERVALS
only when recovery and training experience permit.

==================================================
7-DAY WORKOUT PLANS
==================================================

Seven-day plans represent seven scheduled activity days,
not seven consecutive heavy resistance-training sessions.

PLAN_7_01
Name: PPL + Active Recovery
Level: Intermediate to advanced
Goal: Hypertrophy
Mon: PUSH_A
Tue: PULL_A
Wed: LEGS_A
Thu: PUSH_B
Fri: PULL_B
Sat: LEGS_B
Sun: RECOVERY_DAY

PLAN_7_02
Name: Arnold Split + Recovery
Level: Advanced
Goal: Bodybuilding
Mon: ARNOLD_CHEST_BACK_A
Tue: ARNOLD_SHOULDERS_ARMS_A
Wed: LEGS_A
Thu: ARNOLD_CHEST_BACK_B
Fri: ARNOLD_SHOULDERS_ARMS_B
Sat: LEGS_B
Sun: RECOVERY_DAY

PLAN_7_03
Name: Anterior Posterior + Recovery
Level: Advanced
Goal: Balanced muscular development
Mon: ANT_A
Tue: POST_A
Wed: ANT_B
Thu: POST_B
Fri: ANT_A (light)
Sat: POST_A (light)
Sun: RECOVERY_DAY

PLAN_7_04
Name: Calisthenics Lifestyle
Level: Intermediate
Goal: Bodyweight strength, skills, mobility
Mon: CAL_PUSH
Tue: CAL_PULL
Wed: CAL_LEGS
Thu: CAL_SKILLS (light)
Fri: CAL_FULL_A
Sat: CARDIO_ZONE2
Sun: RECOVERY_DAY

PLAN_7_05
Name: Hybrid Athlete Daily
Level: Intermediate to advanced
Goal: Strength, endurance, athletic performance
Mon: UPPER_POWER
Tue: LOWER_POWER
Wed: CARDIO_ZONE2
Thu: UPPER_HYPERTROPHY
Fri: LOWER_HYPERTROPHY (reduced volume)
Sat: HYBRID_CONDITIONING
Sun: RECOVERY_DAY

PLAN_7_06
Name: Everyday Fitness
Level: Beginner to intermediate
Goal: Sustainable general fitness
Mon: FB_A
Tue: CARDIO_ZONE2
Wed: FB_B
Thu: RECOVERY_DAY
Fri: FB_C
Sat: CARDIO_ZONE2
Sun: RECOVERY_DAY

All recovery days may be converted into full rest days.
```

## 4. Exercise substitution engine

Support replacement when a gym is crowded, equipment is unavailable, or a user builds a custom plan.

```text
==================================================
MOVEMENT PATTERN SUBSTITUTION GROUPS
==================================================

HORIZONTAL_CHEST_PRESS
CH01, CH04, CH09, CH15, CH21, CH24, CH26, CH27

UPPER_CHEST_PRESS
CH02, CH05, CH10, CH16

CHEST_ISOLATION
CH07, CH08, CH11, CH12, CH13, CH14

VERTICAL_PULL
BA16, BA17, BA18, BA19, BA24, BA25, BA26, BA27,
BA28, BA29, BW07

HORIZONTAL_PULL
BA05, BA06, BA07, BA08, BA09, BA10, BA11,
BA12, BA13, BA14, BA15, BA30, BA31, BA43, BW08

LAT_ISOLATION
BA20, BA21, BA22, BA23

VERTICAL_SHOULDER_PRESS
SH01, SH02, SH03, SH04, SH05, SH06, SH07, SH23, SH24

LATERAL_DELT_ISOLATION
SH08, SH09, SH10, SH11, SH12

REAR_DELT_ISOLATION
SH16, SH17, SH18, BA41
SH19 can be a related option but includes external rotation.

BICEPS_SUPINATED_CURL
BI01, BI02, BI03, BI04, BI05, BI08, BI09,
BI10, BI11, BI12, BI14, BI16, BI20

HAMMER_CURL
BI06, BI07, BI13

TRICEPS_PUSHDOWN
TR01, TR02, TR03, TR04, TR05, TR20

TRICEPS_LENGTHENED_POSITION
TR06, TR07, TR08, TR09, TR10, TR11

TRICEPS_COMPOUND
TR12, TR13, TR14, TR15, TR19

SQUAT_PATTERN
QU01, QU02, QU03, QU04, QU05, QU06, QU07,
QU08, QU09, QU10, QU24, QU32, QU33

QUAD_MACHINE_COMPOUND
QU07, QU08, QU09, QU11, QU12

QUAD_ISOLATION
QU15, QU16
QU29 is a related bodyweight alternative, not identical.

UNILATERAL_LEG
QU14, QU17, QU18, QU19, QU20, QU21, QU22,
QU23, QU25, QU26, QU27, QU28, QU34, BW18

HIP_HINGE
HA01, HA02, HA03, HA04, HA05, HA06, HA15, HA17

DEADLIFT_STRENGTH
BA01, BA02, BA03, FN28

HAMSTRING_KNEE_FLEXION
HA07, HA08, HA09, HA10, HA11, HA12, HA13, HA14

GLUTE_HIP_EXTENSION
GL01, GL02, GL03, GL04, GL05, GL06, GL07, GL08

HIP_ABDUCTION
GL12, GL13, GL14, GL15, GL16, GL17

HIP_ADDUCTION
GL18, GL19, GL20

STRAIGHT_LEG_CALF_RAISE
CA01, CA03, CA04, CA05, CA06, CA07, CA08

BENT_KNEE_CALF_RAISE
CA02, CA12

CORE_FLEXION
CO01, CO02, CO03, CO05, CO06, CO07

CORE_ANTI_EXTENSION
CO13, CO14, CO17, CO19, CO20, CO21

CORE_ANTI_ROTATION
CO18, CO27, CO28, CO35, CO38

CORE_LATERAL_STABILITY
CO15, FO06

==================================================
SUBSTITUTION ALGORITHM
==================================================

For an exercise replacement:

1. Filter out exercises requiring unavailable equipment.
2. Match primary targeted muscles.
3. Match movement pattern.
4. Prefer the same compound/isolation classification.
5. Prefer the same unilateral/bilateral classification.
6. Match the user's difficulty level.
7. Apply user-defined movement exclusions.
8. Rank by user preference and previous usage.

Example:
Original exercise = CH01 (Barbell bench press)

User equipment = Dumbbells and benches

Suggested substitutes:
1. CH04 — Dumbbell flat bench press
2. CH26 — Dumbbell floor press
3. CH24 — Weighted push-up, if vest available
4. CH21 — Standard push-up

Retain the original workout structure but adjust:
- Target repetitions
- Rest interval
- Resistance unit
- Progression history

Do not transfer the recorded barbell weight directly
to a dumbbell, cable or machine exercise.

Substitutions are related movement options, not
guaranteed biomechanical equivalents.
```

## 5. Workout builder and muscle coverage

Make muscle coverage central to the workout builder so users can see trained and neglected muscles.

The original six-day PPL preview showed the following **illustrative** weekly sets. These are display examples, not verified calculations from the templates; calculate actual coverage with the engine below.

| Muscle | Illustrative sets |
|---|---:|
| Chest | 16 |
| Lats | 13 |
| Upper back | 10 |
| Front delts | 9 |
| Side delts | 6 |
| Rear delts | 5 |
| Biceps | 10 |
| Triceps | 8 |
| Quadriceps | 12 |
| Hamstrings | 9 |
| Glutes | 9 |
| Calves | 6 |
| Core | 6 |

The preview distinguished 10+ sets from fewer than 10. Volume is goal-dependent: fewer than 10 sets does not automatically mean insufficient training, particularly for beginners or muscles receiving substantial indirect work.

```text
==================================================
MUSCLE VOLUME AND COVERAGE ENGINE
==================================================

Track for each muscle:
- Direct working sets
- Indirect working sets
- Weekly exercise count
- Training frequency
- Last trained date
- Days since last trained
- Total recorded volume
- Planned versus completed volume
- Progress over time

Volume estimation:
Primary muscle working set = 1 direct set
Secondary muscle working set = 0.5 estimated indirect set

The 0.5 weighting is an adjustable app heuristic,
not a scientifically precise conversion.

Example:
Barbell bench press: 4 working sets

Chest: 4 direct sets
Triceps: 4 secondary sets / 2 estimated equivalent sets
Anterior deltoids: 4 secondary sets / 2 estimated sets

Keep direct and indirect sets separately available.

Avoid double counting:
- If chest is the parent muscle group, do not count
  upper chest plus whole chest as separate full sets.
- A unilateral exercise performed on both sides counts
  as the prescribed sets per muscle, not double.
- Warm-up sets do not count toward working-set volume.
- Cardio and mobility should not contribute equivalent
  hypertrophy sets.

Suggested weekly direct/equivalent set starting ranges:

Beginner:
4-10 sets per major muscle group

Intermediate:
8-16 sets per major muscle group

Advanced:
10-20 sets per major muscle group, individually adjusted

These are planning heuristics, not universal targets.
Use training performance and recovery to adjust.

Volume visualization:
- Gray: No planned training
- Light intensity: Lower planned volume
- Medium intensity: Moderate planned volume
- High intensity: High planned volume
- Warning: Potentially excessive relative to user targets

Support a muscle heatmap with:
- Front body view
- Back body view
- Individual muscle selection
- Planned workouts
- Completed workouts
- Today
- Last 7 days
- Current week
- Last 30 days

Selecting a muscle should show:
- Exercises targeting that muscle
- Direct and indirect sets
- Most recent workout
- Historical strength progression
- Recommended compatible exercises

==================================================
CUSTOM WORKOUT BUILDER FILTERS
==================================================

Filter by:
- Muscle group
- Individual muscle
- Primary vs secondary targeting
- Available equipment
- Exercise type
- Compound vs isolation
- Movement pattern
- Difficulty
- Unilateral vs bilateral
- Training goal
- Favorite exercises
- Recently performed exercises
- Bodyweight only
- No equipment
- Machines only
- Dumbbells only
- Free weights only
- Cable only

Workout editing functionality:
- Add exercise
- Remove exercise
- Drag to reorder
- Replace exercise
- Add working set
- Add warm-up set
- Set rep range
- Set target weight
- Set rest duration
- Set target RPE
- Set target RIR
- Set tempo
- Add exercise notes
- Create supersets
- Create circuits
- Create drop sets
- Save as reusable workout
- Duplicate workout
- Save as weekly plan
- Create custom exercise

==================================================
AUTOMATIC WORKOUT GENERATION
==================================================

Inputs:
- Target muscles
- Goal
- Experience
- Days per week
- Session duration
- Available equipment
- Preferred exercises
- Excluded exercises
- Desired split
- Cardio preferences

Generation rules:
1. Start with compound exercises when appropriate.
2. Add isolation exercises to cover remaining muscles.
3. Avoid redundant exercises unless specialization
   or extra volume is intentional.
4. Respect the user's equipment profile.
5. Respect excluded exercises and movement patterns.
6. Fit the session into the available duration.
7. Consider direct and indirect muscle volume.
8. Distribute fatigue across the weekly schedule.
9. Include recovery days.
10. Preserve user-selected favorite exercises where possible.

Example:
User selects Chest + Triceps
Goal: Hypertrophy
Duration: 45 minutes
Equipment: Commercial gym

Generated workout:
CH01: 3x6-10
CH05: 3x8-12
CH12: 3x12-15
TR01: 3x10-15
TR06: 2x10-15

User selects Back + Biceps
Goal: Hypertrophy
Duration: 45 minutes

Generated workout:
BA16: 3x8-12
BA09: 3x8-12
BA12: 3x10-12
BI05: 3x10-12
BI06: 2x12-15

User selects Legs
Goal: Strength and hypertrophy
Duration: 60 minutes

Generated workout:
QU01: 3x5-8
HA01: 3x6-10
QU11: 3x10-12
HA07: 3x10-15
CA01: 3x12-20
```

## 6. Training parameters and progression

Defaults should be editable at plan, workout, exercise and individual set levels.

| Training goal | Reps | Sets per exercise | Rest |
|---|---|---|---|
| Maximum strength | 1–5 | 2–5 | 3–5 min |
| Strength | 4–8 | 2–4 | 2–3 min |
| Hypertrophy compounds | 6–12 | 2–4 | 2–3 min |
| Hypertrophy isolation | 10–20 | 2–4 | 1–2 min |
| Muscular endurance | 15–30 | 2–3 | 30–90 sec |
| Explosive power | 2–5 | 2–4 | 2–4 min |
| Isometric holds | 15–60 sec | 2–4 | 1–2 min |
| Mobility | 20–60 sec | 1–3 | As needed |

These are useful starting defaults, rather than rigid boundaries for each training adaptation.

```text
==================================================
PROGRESSION ENGINE
==================================================

Default progression method:
Double progression.

Example:
Dumbbell bench press
Target: 3 sets of 8-12 reps

Workout 1:
50 lbs x 10
50 lbs x 9
50 lbs x 8

Workout 2:
50 lbs x 11
50 lbs x 10
50 lbs x 9

Workout 3:
50 lbs x 12
50 lbs x 12
50 lbs x 12

If all sets reach the upper rep target at the intended
RIR with acceptable technique, recommend increasing
the resistance by the smallest available increment.

Workout 4:
55 lbs x 8
55 lbs x 8
55 lbs x 8

Supported progression types:
- Double progression
- Linear weight progression
- Rep progression
- Duration progression
- Distance progression
- Assistance reduction
- Bodyweight skill progression
- Manual progression

==================================================
REPS IN RESERVE (RIR)
==================================================

RIR 0 = No additional good-form repetitions possible
RIR 1 = Approximately one additional rep possible
RIR 2 = Approximately two additional reps possible
RIR 3 = Approximately three additional reps possible
RIR 4+ = Easy/submaximal effort

Default targets:
Beginner: 2-4 RIR
Intermediate: 1-3 RIR
Advanced: 1-3 RIR for most working sets

Optional:
Isolation exercises may occasionally be taken to 0 RIR.
Do not require failure for every set.
Do not automatically recommend failure on heavy
barbell compounds or technical lifts.

==================================================
CALISTHENICS PROGRESSION TREES
==================================================

Push-up progression:
Incline push-up
-> Standard push-up
-> Decline push-up
-> Archer push-up

Separate loading route:
Standard push-up -> Weighted push-up

Pull-up progression:
Scapular pull-up and controlled dead hang
-> Band-assisted or machine-assisted pull-up
-> Controlled negative pull-up
-> Strict pull-up
-> Weighted pull-up

Separate advanced skill route:
Strict pull-up -> Archer pull-up / Muscle-up preparation

Dip progression:
Assisted dip
-> Parallel bar dip
-> Weighted dip

Separate stability route:
Parallel bar dip -> Ring support practice -> Ring dip

Squat progression:
Bodyweight squat
-> Split squat
-> Bulgarian split squat
-> Assisted pistol squat
-> Pistol squat

Handstand push-up progression:
Pike push-up
-> Elevated pike push-up
-> Wall handstand hold
-> Partial-range wall handstand push-up
-> Full-range wall handstand push-up

Core progression:
Dead bug
-> Front plank
-> Hollow body hold
-> Hollow body rock
-> Ab wheel rollout progression

L-sit progression:
Seated compression practice
-> Tuck L-sit
-> Single-leg L-sit
-> Full L-sit

Advanced skill progression:
Use separate prerequisite checks for front levers,
planches and muscle-ups. These are not universal
next steps after general bodyweight exercises.

==================================================
SET TRACKING MODEL
==================================================

WorkoutSet {
    exerciseId: string
    setNumber: number
    setType: warmup | working | drop | failure | backoff
    targetRepsMin: number
    targetRepsMax: number
    actualReps: number
    weight: number
    weightUnit: kg | lb
    resistanceMode: external | bodyweight | added | assisted
    weightBasis: total | perHand | machineDisplayed
    assistanceWeight: number | null
    durationSeconds: number | null
    distanceMeters: number | null
    calories: number | null
    rir: number | null
    rpe: number | null
    restSeconds: number
    completed: boolean
    timestamp: datetime
    notes: string
}

==================================================
WORKOUT ANALYTICS
==================================================

Track:
- Total workouts completed
- Total working sets
- Workout duration
- Exercise frequency
- Training consistency
- Total external resistance volume
- Estimated one-rep max
- Personal records
- Maximum weight
- Maximum repetitions
- Best timed hold
- Longest carry
- Muscle-group weekly volume
- Workout completion rate
- Progress per exercise
- Cardio pace and distance

External resistance volume:
Weight x completed repetitions

Dumbbell convention:
Record weight per dumbbell.
Multiply by number of loaded dumbbells when calculating
total external resistance volume.
Handle unilateral work separately.

Barbell convention:
Include the bar weight in the recorded total.

Estimated 1RM:
Epley formula = Weight x (1 + Reps / 30)

Use estimated 1RM primarily for low-to-moderate-rep
resistance sets. It is an estimate, not a tested maximum.

Do not directly compare:
- Different machines
- Dumbbell and barbell strength records
- Assisted and weighted calisthenics
- Different cable pulley configurations
- Different ranges of motion

==================================================
RECOVERY AND FATIGUE MANAGEMENT
==================================================

Allow users to record:
- Sleep quality
- Energy level
- Muscle soreness
- Perceived recovery
- Joint discomfort
- Workout difficulty

Offer an optional reduced-volume week if:
- Performance has repeatedly declined
- The user reports persistent fatigue
- Multiple sessions have been missed due to recovery
- The user requests a deload

Reduced-volume week:
- Reduce working sets by approximately 30-50%
- Optionally reduce resistance
- Keep more repetitions in reserve
- Avoid maximal-effort attempts

Never automatically diagnose injury or overtraining.

If a movement causes pain:
- Allow it to be flagged or excluded.
- Do not automatically prescribe rehabilitation.
- Do not present a substitution as medically safe
  merely because it targets the same muscle.

==================================================
DATABASE IMPORT AND VALIDATION
==================================================

Use the preceding exercise library as seed data.

1. Preserve stable IDs.
2. Normalize all muscle names.
3. Normalize all equipment names.
4. Add any referenced equipment or muscles missing
   from the initial taxonomy.
5. Resolve every workout exercise reference.
6. Resolve every weekly plan session reference.
7. Expand abbreviations.
8. Parse equipment AND/OR requirements.
9. Assign tracking types.
10. Assign difficulty levels and unilateral flags.
11. Detect duplicate exercises and aliases.
12. Validate weekly schedules.
13. Validate set and repetition prescriptions.
14. Generate compatible substitution references.
15. Keep custom user-created exercises separate
    from system seed data.
16. Allow local edits without losing workout history.
17. Do not invent media URLs or claim media assets exist.
18. Use original or appropriately licensed exercise media.

Store exercises, workout templates, workout plans and
completed workout logs as separate database entities.

Completed workouts should retain historical snapshots
so that editing a workout template does not change
past workout logs.
```

## 7. Suggested app interface

Replace the original interactive mockup with this interface specification:

- Screen label: **TRAINING PROGRAMS**; heading: **Find your split**.
- Supporting text: “Build a routine around your goals and schedule.”
- Training days per week: selectable 3, 4, 5, 6 or 7.
- Primary goal: Muscle growth, Strength, Calisthenics or Hybrid fitness.
- Show matching program count and cards with name, difficulty, days per week, a short description and a **View program** action.
- The illustrated selection was 5 days + Muscle growth, showing three intermediate programs: PPL + Upper / Lower (“Twice-weekly muscle coverage”), Classic Bro Split (“Individual muscle focus”), and Anterior / Posterior (“Includes accessories”). These correspond to PLAN_5_02, PLAN_5_01 and PLAN_5_04.

## 8. Exercise demonstration media and implementation status

These are resources to investigate separately for demonstration images, GIFs, videos, exercise instructions and anatomy references:

| Resource | Purpose |
|---|---|
| [wger](https://wger.de/) | Open-source fitness database and REST API |
| [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) | Exercise data and reference images |
| [ACE Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/) | Exercise instructions and anatomical references |
| [ExRx](https://exrx.net/) | Detailed exercise and muscle anatomy references |

Verify each resource’s data and media licensing before bundling it into the app, especially for commercial use. These resource links are not per-exercise media assets. Do not invent media URLs or claim assets exist; retain null media fields until original or appropriately licensed assets are assigned.

Keep the master exercise database independent of workout generation logic. Treat presets as editable starting points rather than fixed programs. The source described an app combining Hevy-style workout logging, Fitbod-style workout generation and MuscleWiki-style anatomical discovery.

The library is an original seed specification, not a fully validated production dataset. Difficulty ratings, exercise instructions, media assets and individual substitution mappings still need to be populated or validated during implementation. Advanced programs require weekly volume adjustments rather than blindly stacking the default sessions. Preserve the import and validation requirements above when implementing this specification.
