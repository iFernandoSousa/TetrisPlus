# Color-Tetris (working title)

## 1. High-level Overview

A falling-block puzzle game inspired by Tetris with color-matching rules:

- Standard tetromino-like (and optionally extra) pieces fall from the top
- Player moves pieces with keyboard (← → ↓). ↓ accelerates (soft drop)
- Each mino (cell) has 1 of 8 colors
- A row clears only if it's color-valid (see rules below). "Half-clear" mechanics apply
- Occasionally a Golden piece appears and changes clearing behavior
- Game ends when blocks stack into or above the top spawn zone

## 2. Core Loop

1. Spawn next piece at top
2. While falling: handle input, gravity, collision, and lock delay
3. On lock: place piece → check line state (color/half/clear) → score → cascade → level/speed update
4. Repeat until top-out → Game Over → Show results

## 3. Board & Coordinates

- **Grid size**: 10 columns × 20 rows (visible)
- **Optional hidden buffer rows**: +2 (spawn & rotation safety)
- **Origin**: top-left (row 0, col 0). Positive row is downward

```
rows: 0..21 (20 visible + 2 hidden) 
cols: 0..9
```

## 4. Pieces (Shapes & Rotations)

- **Default set (SRS-like)**: I, O, T, S, Z, J, L
- **Optional extras**: U, Plus (+), Single (•) for variety (toggle in settings)
- **Rotation system**: SRS-style with wall kicks
- **Spawn orientation**: per piece type, at board top center
- **Lock delay**: e.g., 500 ms; movement/rotations during delay reset the timer (cap resets)

## 5. Colors

- Each mino of a spawned piece receives a uniform color chosen randomly from 8-color palette
- **Palette (example)**: [#E74C3C, #E67E22, #F1C40F, #2ECC71, #1ABC9C, #3498DB, #9B59B6, #34495E]
- **Distribution**: uniform or weighted (configurable)
- Color affects row-clearing eligibility; not physics

## 6. Golden Piece (Special)

- **Spawn chance**: e.g., 1 in 20 pieces (configurable)
- **Behavior**: every mino in this piece is Golden
- **Row clearing rule with Golden**:
  - A row clears if all cells are the same color, or if the row contains only one base color plus any number of Golden cells (Golden acts as wildcard for that row)
  - Rows composed of multiple base colors without Golden do not clear (may half-clear; see below)

## 7. Line-Clearing Rules (Color + Half-Clear Mechanic)

### Color-valid full clear:
A row clears when:
- **(A)** all cells share the same base color, or
- **(B)** they share the same base color except for Golden cells

### Half-clear (novel rule):
- If a row is fully filled but not color-valid:
  - It breaks into two halves (left half and right half)
  - Mark both halves as Half-Cleared (visually dim/outlined). Cells remain (no gravity yet)
  - A Half-Cleared row will fully clear only when the row above becomes color-valid and clears in the same resolution step (cascade)
  - **Effect**: you can "unlock" a stubborn multicolor row by clearing the row above

### Cascade order:
1. Evaluate from bottom to top
2. Resolve all color-valid clears; track which half-clears become eligible due to above-row clears
3. Apply gravity after all clear decisions in the step

### Edge cases:
- Multiple stacked half-clears: evaluate top-down dependencies; clear in the same pass if conditions met
- Golden participation: if a half-cleared row later meets rule (A/B), it clears normally

## 8. Scoring

### Base points per cleared rows in one lock step:
- 1 row: 100
- 2 rows: 250
- 3 rows: 450
- 4 rows: 700

### Bonuses:
- **Color Bonus**: +50 per row if cleared by pure single-color (no Golden cells)
- **Golden Assist**: +25 per row if Golden wildcard was part of the clearance
- **Half-Clear Completion Bonus**: +75 when a previously marked half-cleared row finally clears
- **Soft Drop**: +1 per cell dropped
- **Combo & back-to-back** (optional): design later (toggle)

> Tune numbers during playtests.

## 9. Levels & Speed

- **Level starts at 1**; increases every 10 cleared rows
- **Gravity (cells/second)** increases per level (e.g., Level N → g = 1.0 + 0.2*(N-1))
- **Soft drop multiplier**: x10 gravity while ↓ pressed
- **Optional ARE / entry delay** between locks and next spawn (e.g., 200 ms)

## 10. Input & Controls

- **← / →**: move left/right (with DAS & ARR support)
- **DAS (delay auto shift)**: e.g., 170 ms; **ARR (auto repeat rate)**: 33 ms
- **↓**: soft drop (accelerate fall)
- **(Optional) ↑**: rotate CW; **Z**: rotate CCW; **X**: rotate CW; **Space**: hard drop
- **P / Esc**: pause
- Key repeat handled via timestamps; avoid relying on browser repeats

## 11. UI Layout

### Top HUD:
- Score
- Level
- Lines cleared (total)

### Right panel:
- Next queue (3–5 preview)
- Hold piece (optional)
- Spawn odds (shows when Golden is "hot" if you want)

### Board center-left:
- Ghost piece (optional)
- Visual treatment for Half-Cleared rows (e.g., hatch/dim)

### Game Over overlay:
- Final score, lines, level
- Restart / Main Menu

## 12. Randomization

- **Piece queue**: 7-bag (recommended) to reduce droughts
- **Golden chance**: independent Bernoulli on each spawn or time-based pity system (configurable)
- **Color choice per piece**: uniform from 8-color palette

## 13. Data Structures

```typescript
type Cell = {
  filled: boolean;
  color?: ColorId;   // 0..7 for base colors
  golden?: boolean;  // true if golden
};

type RowMeta = {
  full: boolean;          // row has no gaps
  colorValid: boolean;    // would clear per rules A/B
  halfClearedFlag: boolean; // persistent marker until resolved
};

type Board = Cell[rows][cols];

type Piece = {
  type: 'I'|'O'|'T'|'S'|'Z'|'J'|'L'|...;
  rotation: 0|1|2|3;
  blocks: Array<{r:number,c:number}>; // offsets per rotation
  color: ColorId | null;
  golden: boolean;
  position: {r:number,c:number}; // top-left origin
};
```

## 14. Core Systems (Pseudo)

### Gravity tick
```typescript
if (canMoveDown(activePiece)) moveDown();
else startOrContinueLockDelay();
if (lockDelayExpired) placePieceAndResolve();
```

### Place & Resolve
```typescript
lockPieceIntoBoard();
rows = detectFullRows();
for row in rows:
  meta = evalRowColorState(row);
  if meta.colorValid:
    markForClear(row);
  else:
    markHalfCleared(row); // set halfClearedFlag on row halves (visual only)
resolveHalfClearsWithAboveDependency();
applyClears();
applyGravity();
scoreAndLevelUp();
spawnNextPieceOrGameOver();
```

### Row Color Evaluation
```typescript
colors = collectBaseColorsExcludingGolden(row);
if colors.size == 1 => colorValid = true
else if colors.size == 0 => (row is all Golden) => treat as valid
else colorValid = false
```

### Half-Clear Dependency
A row with `halfClearedFlag==true` will clear this step if:
- it is currently colorValid, or
- the row above it is being cleared this step (chain unlock)

## 15. State & Transitions

- **Flow**: title → playing → paused → playing → gameover → title
- Persist high score locally (LocalStorage) with timestamp

## 16. Visual Design Notes

- Distinct hues for 8 colors; ensure contrast on dark/light themes
- Golden cells shimmer/animate mildly
- Half-cleared rows: striped overlay + reduced saturation

## 17. Audio

- Move, rotate, lock, line clear, half-clear mark, half-clear completion, level-up, game over
- Soft drop "whoosh" (subtle)

## 18. Performance & Tech

- **Target**: 60 FPS
- Single source of truth for state; render via canvas/WebGL/DOM
- Deterministic step using fixed timestep for logic; interpolate rendering

## 19. Testing Checklist

- Wall kicks near boundaries
- Lock delay resets (limit abuse)
- Half-clear flags persist correctly across multiple steps
- Cascaded clears unlock half-clears beneath
- Golden wildcard applies only within its row
- Multiple-row clear scoring & bonuses stack as intended
- Top-out detection when spawn collides
- Pause/resume integrity
- Soft drop scoring per cell

## 20. Analytics (optional)

- Session length, average level, lines cleared distribution
- Frequency of half-clears and unlock patterns
- Golden spawn impact on clears

## 21. Content Toggles (for A/B)

- Extra shapes on/off
- Hold/ghost on/off
- Golden frequency variants
- Color palette themes (colorblind-safe)

## 22. What you might have missed (and are now covered here)

- Board size & hidden rows
- Rotation system & wall kicks
- Lock delay behavior
- Piece/Color randomization policy
- Exact Golden wildcard rule
- Half-clear dependency resolution order
- Scoring breakdown & bonuses
- Leveling & gravity curve
- Input repeat (DAS/ARR)
- UI anatomy & states
- Testing list & analytics hooks

## 23. Milestones

1. **MVP**: core fall/move/lock; 1 color; simple clear; game over
2. **Colors**: 8-color spawning; color-valid clears
3. **Half-Clear**: implement flagging + dependency clear
4. **Golden**: wildcard behavior + bonuses
5. **Polish**: HUD, sounds, effects, settings, persistence
6. **QA & Balancing**: speed, scoring, spawn odds


## 24. Stack
- Typescript
- Canva HTML
- React
- Material UI (MUI)
- Vite
