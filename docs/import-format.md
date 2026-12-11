# JSON portability formats

The Zod schemas in `src/model.ts` are the executable contract. All objects are strict: unrecognized prescriptions (for example RIR, tempo, distance, failure ratings) fail with field paths rather than being silently discarded. Payloads above 50 MB are rejected by the file picker.

## Plan format v1

```json
{
  "format": "form-plan",
  "version": 1,
  "plan": {
    "version": 1,
    "id": "source-plan",
    "name": "Bench day",
    "description": "An editable starting point",
    "workoutIds": ["source-workout"],
    "rotation": 0
  },
  "workouts": [{
    "version": 1,
    "id": "source-workout",
    "name": "Bench day A",
    "entries": [{
      "id": "bench-entry",
      "exerciseId": "CH01",
      "sets": [{
        "id": "bench-set-1",
        "kind": "working",
        "min": 6,
        "max": 10,
        "unit": "lb",
        "rest": 120,
        "drops": 0
      }]
    }]
  }],
  "exercises": []
}
```

`CH01` resolves to the installed library. An unknown `exerciseId` triggers an explicit mapping selection on the review screen. Custom definitions belong in `exercises`; exporting a plan includes all referenced definitions so it is self-contained. Conflicting imported definitions receive new private IDs to preserve existing exercise history.

Each set has `kind` (`working` or `warmup`), optional `min`/`max` target bounds, optional `load`, required original `unit` (`lb`/`kg`), `rest` seconds, and the number of initial empty `drops` (0–8). Target values represent repetitions for rep modes and seconds for time modes. Missing targets suppress overload eligibility. Repetition targets must be whole numbers. `min` cannot exceed `max`.

`superset` is an optional group label on an entry; entries with the same label form one group. Do not import circuits or tempo as supersets. Each drop segment has separately logged actuals, while only the initial segment contributes to progression and records.

A custom exercise definition has all these essential fields:

```json
{
  "version": 1,
  "id": "custom-incline-press",
  "name": "My incline press",
  "aliases": ["Incline press"],
  "equipment": [["Dumbbells", "Adjustable incline bench"]],
  "primary": ["Clavicular pectoralis major"],
  "secondary": ["Anterior deltoid", "Triceps brachii"],
  "primaryRegions": ["Chest"],
  "secondaryRegions": ["Shoulders", "Triceps"],
  "movement": "incline push",
  "kind": "compound",
  "unilateral": false,
  "mode": "weighted",
  "weightLabel": "Per hand",
  "instructions": ["Set the bench securely.", "Press with control through a comfortable range."],
  "custom": true
}
```

Logging modes are `weighted`, `bodyweight`, `added`, `assisted`, `timed`, and `loadedTimed`. Equipment outer arrays are alternatives; every component inside an alternative is required. `[["Dumbbells"], ["Kettlebell"]]` means either can be used, not both are required.

Allowed broad regions: Chest, Back, Shoulders, Biceps, Triceps, Forearms, Core, Glutes, Quadriceps, Hamstrings, Calves. Fine muscle names remain text; broad regions drive the original SVG diagrams.

## Full backup v1

A full backup uses `format: "form-backup"`, `version: 1`, and `createdAt` ISO timestamp. It contains `exercises`, `plans`, `workouts`, `sessions`, and `settings`. Unlike plan import, a restore requires every live template reference to resolve and permits only one active session. Historical session entries carry complete exercise snapshots and do not need their source templates to remain present.

The Settings export action generates the complete format. Tokens are never included. Exports force `driveEnabled: false` and `driveOwner: false`. Restore validates before touching local data, shows counts and creation time, offers export of existing data, and requires an explicit replace action. Invalid formats leave local data intact.
