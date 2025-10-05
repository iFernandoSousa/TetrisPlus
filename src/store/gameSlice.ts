import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GameState, Piece, Board, ColorId, PieceType, Rotation, TOTAL_ROWS, BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, PIECE_DEFINITIONS, COLOR_PALETTE } from '../types/game';
import { audioManager } from '../utils/audioManager';

// Helper function to create empty board
const createEmptyBoard = (): Board => {
  const board: Board = [];
  for (let r = 0; r < TOTAL_ROWS; r++) {
    board[r] = [];
    for (let c = 0; c < BOARD_WIDTH; c++) {
      board[r][c] = { filled: false };
    }
  }
  return board;
};

// Helper function to create a random piece
const createRandomPiece = (): Piece => {
  const types: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  const type = types[Math.floor(Math.random() * types.length)];
  const color = Math.floor(Math.random() * 8) as ColorId;
  const golden = Math.random() < 0.05; // 5% chance for golden piece
  
  return {
    type,
    rotation: 0,
    blocks: PIECE_DEFINITIONS[type][0],
    color,
    golden,
    position: { r: 0, c: Math.floor(BOARD_WIDTH / 2) - 1 }
  };
};

// Helper function to create piece queue
const createPieceQueue = (): Piece[] => {
  return Array.from({ length: 5 }, createRandomPiece);
};

const initialState: GameState = {
  board: createEmptyBoard(),
  activePiece: createRandomPiece(),
  nextPieces: createPieceQueue(),
  score: 0,
  level: 1,
  linesCleared: 0,
  isGameOver: false,
  isPaused: false,
  lockDelay: 500,
  lastLockTime: Date.now(),
  lockStartTime: 0,
  halfBrokenRows: [],
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startGame: (state) => {
      state.board = createEmptyBoard();
      state.activePiece = createRandomPiece();
      state.nextPieces = createPieceQueue();
      state.score = 0;
      state.level = 1;
      state.linesCleared = 0;
      state.isGameOver = false;
      state.isPaused = false;
      state.lastLockTime = Date.now();
      state.lockStartTime = 0;
      state.halfBrokenRows = [];
    },
    
    pauseGame: (state) => {
      state.isPaused = !state.isPaused;
    },
    
    movePiece: (state, action: PayloadAction<{ dr: number; dc: number }>) => {
      if (!state.activePiece || state.isPaused || state.isGameOver) return;
      
      const { dr, dc } = action.payload;
      const newPosition = {
        r: state.activePiece.position.r + dr,
        c: state.activePiece.position.c + dc
      };
      
      // Check if move is valid
      if (isValidPosition(state.board, state.activePiece, newPosition)) {
        state.activePiece.position = newPosition;
        state.lastLockTime = Date.now(); // Reset gravity timer
        state.lockStartTime = 0; // Reset lock delay
        audioManager.play('move');
      }
    },
    
    rotatePiece: (state, action: PayloadAction<number>) => {
      if (!state.activePiece || state.isPaused || state.isGameOver) return;
      
      const direction = action.payload;
      const newRotation = ((state.activePiece.rotation + direction) % 4 + 4) % 4 as Rotation;
      const newBlocks = PIECE_DEFINITIONS[state.activePiece.type][newRotation];
      
      // Check if rotation is valid
      if (isValidPosition(state.board, { ...state.activePiece, rotation: newRotation, blocks: newBlocks }, state.activePiece.position)) {
        state.activePiece.rotation = newRotation;
        state.activePiece.blocks = newBlocks;
        state.lastLockTime = Date.now(); // Reset gravity timer
        state.lockStartTime = 0; // Reset lock delay
        audioManager.play('rotate');
      }
    },
    
    dropPiece: (state) => {
      if (!state.activePiece || state.isPaused || state.isGameOver) return;
      
      // Soft drop - move down one cell
      const newPosition = {
        r: state.activePiece.position.r + 1,
        c: state.activePiece.position.c
      };
      
      if (isValidPosition(state.board, state.activePiece, newPosition)) {
        state.activePiece.position = newPosition;
        state.score += 1; // Soft drop bonus
        audioManager.play('drop');
      } else {
        // Piece has landed, lock it
        lockPiece(state);
      }
    },
    
    tick: (state) => {
      if (!state.activePiece || state.isPaused || state.isGameOver) return;
      
      const now = Date.now();
      const gravityInterval = 1000 / (1.0 + 0.2 * (state.level - 1)); // Gravity increases with level
      
      if (now - state.lastLockTime >= gravityInterval) {
        const newPosition = {
          r: state.activePiece.position.r + 1,
          c: state.activePiece.position.c
        };
        
        if (isValidPosition(state.board, state.activePiece, newPosition)) {
          state.activePiece.position = newPosition;
          state.lastLockTime = now;
          state.lockStartTime = 0; // Reset lock delay when piece moves
        } else {
          // Piece has landed, start lock delay
          if (state.lockStartTime === 0) {
            state.lockStartTime = now;
          } else if (now - state.lockStartTime >= state.lockDelay) {
            lockPiece(state);
          }
        }
      }
    },
  },
});

// Helper function to check if a position is valid
function isValidPosition(board: Board, piece: Piece, position: { r: number; c: number }): boolean {
  for (const block of piece.blocks) {
    const r = position.r + block.r;
    const c = position.c + block.c;
    
    // Check bounds
    if (r < 0 || r >= TOTAL_ROWS || c < 0 || c >= BOARD_WIDTH) {
      return false;
    }
    
    // Check collision
    if (board[r][c].filled) {
      return false;
    }
  }
  return true;
}

// Helper function to lock piece and check for game over
function lockPiece(state: GameState): void {
  if (!state.activePiece) return;
  
  // Place piece on board
  for (const block of state.activePiece.blocks) {
    const r = state.activePiece.position.r + block.r;
    const c = state.activePiece.position.c + block.c;
    
    if (r >= 0 && r < TOTAL_ROWS && c >= 0 && c < BOARD_WIDTH) {
      state.board[r][c] = {
        filled: true,
        color: state.activePiece.color!,
        golden: state.activePiece.golden
      };
    }
  }
  
  // Check for game over (piece spawned in visible area)
  if (state.activePiece.position.r < HIDDEN_ROWS) {
    state.isGameOver = true;
    audioManager.play('gameOver');
    return;
  }
  
  // Check for line clears (simplified for MVP)
  checkLineClears(state);
  
  audioManager.play('lock');
  
  // Spawn next piece
  state.activePiece = state.nextPieces.shift() || createRandomPiece();
  state.nextPieces.push(createRandomPiece());
  state.lastLockTime = Date.now();
  state.lockStartTime = 0;
}

// Helper function to check and clear lines with Golden wildcard rule and cascading half-broken
function checkLineClears(state: GameState): void {
  let totalClearedLines = 0;
  let totalScore = 0;
  
  // Keep clearing rows until no more can be cleared (for cascading effects)
  let hasMoreClears = true;
  while (hasMoreClears) {
    hasMoreClears = false;
    const rowsToClear: number[] = [];
    
    // First pass: evaluate all full rows
    for (let r = TOTAL_ROWS - 1; r >= HIDDEN_ROWS; r--) {
      let isFull = true;
      for (let c = 0; c < BOARD_WIDTH; c++) {
        if (!state.board[r][c].filled) {
          isFull = false;
          break;
        }
      }
      
      if (isFull) {
        // Check if row should clear (same color OR has Golden piece)
        if (shouldRowClear(state.board[r])) {
          rowsToClear.push(r);
        } else {
          // Mark row as half-broken (filled but not clearable)
          markRowAsHalfBroken(state, r);
        }
      }
    }
    
    // Second pass: check for cascading half-broken row clearing
    resolveHalfBrokenCascading(state, rowsToClear);
    
    // Third pass: apply clears for this iteration
    if (rowsToClear.length > 0) {
      rowsToClear.sort((a, b) => b - a); // Clear from bottom to top
      
      for (const r of rowsToClear) {
        // Check if this was a half-broken row before clearing
        const wasHalfBroken = state.halfBrokenRows.includes(r);
        
        // Remove line
        state.board.splice(r, 1);
        // Add empty line at top
        const newRow = Array.from({ length: BOARD_WIDTH }, () => ({ filled: false }));
        state.board.unshift(newRow);
        totalClearedLines++;
        
        // Remove from half-broken list if it was there
        state.halfBrokenRows = state.halfBrokenRows.filter(row => row !== r);
        
        // Add score bonus
        if (wasHalfBroken) {
          totalScore += 75; // Half-broken completion bonus
        } else {
          totalScore += 25; // Base bonus for regular clears
        }
      }
      
      hasMoreClears = true; // Continue checking for more cascading clears
    }
  }
  
  // Update score and level
  if (totalClearedLines > 0) {
    const baseScore = [0, 100, 250, 450, 700][Math.min(totalClearedLines, 4)] || 0;
    state.score += baseScore + totalScore;
    state.linesCleared += totalClearedLines;
    state.level = Math.floor(state.linesCleared / 10) + 1;
    
    // Play appropriate audio
    audioManager.play('lineClear');
  }
}

// Helper function to check if a row should clear
function shouldRowClear(row: Cell[]): boolean {
  const baseColors = new Set<ColorId>();
  let hasGolden = false;
  
  for (const cell of row) {
    if (cell.golden) {
      hasGolden = true;
    } else if (cell.color !== undefined) {
      baseColors.add(cell.color);
    }
  }
  
  // Rule 1: All cells share the same base color (traditional Tetris)
  if (baseColors.size === 1 && !hasGolden) {
    return true;
  }
  
  // Rule 2: If ANY Golden piece exists in the row, the entire row clears
  if (hasGolden) {
    return true;
  }
  
  return false;
}

// Helper function to resolve cascading half-broken row clearing
function resolveHalfBrokenCascading(state: GameState, rowsToClear: number[]): void {
  // First, check if we have consecutive half-broken rows that should clear each other
  const sortedHalfBroken = [...state.halfBrokenRows].sort((a, b) => b - a);
  
  for (let i = 0; i < sortedHalfBroken.length - 1; i++) {
    const currentRow = sortedHalfBroken[i];
    const nextRow = sortedHalfBroken[i + 1];
    
    // If we have two consecutive half-broken rows, the bottom one should clear
    if (currentRow === nextRow + 1) {
      if (!rowsToClear.includes(nextRow)) {
        rowsToClear.push(nextRow);
      }
    }
  }
  
  // Then check each half-broken row to see if it should clear due to other cascading
  for (const halfBrokenRow of state.halfBrokenRows) {
    // Check if row above is being cleared (either regular clear or half-broken clear)
    const rowAbove = halfBrokenRow - 1;
    if (rowsToClear.includes(rowAbove)) {
      // If row above is being cleared, this half-broken row should also clear
      if (!rowsToClear.includes(halfBrokenRow)) {
        rowsToClear.push(halfBrokenRow);
      }
    }
    
    // Also check if row below is being cleared (for consecutive half-broken rows)
    const rowBelow = halfBrokenRow + 1;
    if (rowsToClear.includes(rowBelow)) {
      // If row below is being cleared, this half-broken row should also clear
      if (!rowsToClear.includes(halfBrokenRow)) {
        rowsToClear.push(halfBrokenRow);
      }
    }
  }
}

// Helper function to mark a row as half-broken
function markRowAsHalfBroken(state: GameState, row: number): void {
  // Check if already marked
  if (!state.halfBrokenRows.includes(row)) {
    state.halfBrokenRows.push(row);
    audioManager.play('halfClear');
  }
}

export const { startGame, pauseGame, movePiece, rotatePiece, dropPiece, tick } = gameSlice.actions;
export default gameSlice.reducer;
