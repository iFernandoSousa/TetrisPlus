import React, { useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { movePiece, rotatePiece, dropPiece, tick } from '../store/gameSlice';
import { BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, COLOR_PALETTE } from '../types/game';

const CELL_SIZE = 30;
const BOARD_PADDING = 2;

const GameBoard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | undefined>(undefined);
  const dispatch = useDispatch();
  
  const { board, activePiece, isGameOver, isPaused, halfBrokenRows } = useSelector((state: RootState) => state.game);

  // Game loop
  const gameLoop = useCallback(() => {
    if (!isPaused && !isGameOver) {
      dispatch(tick());
    }
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [dispatch, isPaused, isGameOver]);

  // Start game loop
  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameLoop]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isPaused || isGameOver) return;

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          dispatch(movePiece({ dr: 0, dc: -1 }));
          break;
        case 'ArrowRight':
          event.preventDefault();
          dispatch(movePiece({ dr: 0, dc: 1 }));
          break;
        case 'ArrowDown':
          event.preventDefault();
          dispatch(dropPiece());
          break;
        case 'ArrowUp':
        case ' ':
          event.preventDefault();
          dispatch(rotatePiece(1));
          break;
        case 'z':
        case 'Z':
          event.preventDefault();
          dispatch(rotatePiece(-1));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [dispatch, isPaused, isGameOver]);

  // Render game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw board
    for (let r = HIDDEN_ROWS; r < BOARD_HEIGHT + HIDDEN_ROWS; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        const cell = board[r][c];
        if (cell.filled) {
          const x = c * CELL_SIZE + BOARD_PADDING;
          const y = (r - HIDDEN_ROWS) * CELL_SIZE + BOARD_PADDING;
          
          // Check if this row is half-broken
          const isHalfBroken = halfBrokenRows.includes(r);
          
          // Draw cell background
          if (cell.golden) {
            // Golden cell with shimmer effect
            const time = Date.now() * 0.005;
            const shimmer = Math.sin(time) * 0.3 + 0.7;
            const gradient = ctx.createLinearGradient(x, y, x + CELL_SIZE, y + CELL_SIZE);
            gradient.addColorStop(0, `rgba(255, 215, 0, ${shimmer})`);
            gradient.addColorStop(0.5, `rgba(255, 165, 0, ${shimmer})`);
            gradient.addColorStop(1, `rgba(255, 215, 0, ${shimmer})`);
            ctx.fillStyle = gradient;
          } else {
            ctx.fillStyle = COLOR_PALETTE[cell.color!] || '#666';
          }
          
          ctx.fillRect(x, y, CELL_SIZE - BOARD_PADDING, CELL_SIZE - BOARD_PADDING);
          
          // Draw half-broken overlay
          if (isHalfBroken) {
            // Draw striped pattern overlay
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(x, y, CELL_SIZE - BOARD_PADDING, CELL_SIZE - BOARD_PADDING);
            
            // Draw diagonal stripes
            ctx.strokeStyle = 'rgba(255, 100, 100, 0.6)';
            ctx.lineWidth = 1;
            for (let i = -CELL_SIZE; i < CELL_SIZE; i += 6) {
              ctx.beginPath();
              ctx.moveTo(x + i, y);
              ctx.lineTo(x + i + CELL_SIZE, y + CELL_SIZE);
              ctx.stroke();
            }
          }
          
          // Draw cell border
          ctx.strokeStyle = isHalfBroken ? '#ff6b6b' : '#333';
          ctx.lineWidth = isHalfBroken ? 2 : 1;
          ctx.strokeRect(x, y, CELL_SIZE - BOARD_PADDING, CELL_SIZE - BOARD_PADDING);
        }
      }
    }

    // Draw active piece
    if (activePiece) {
      if (activePiece.golden) {
        // Golden piece with shimmer effect
        const time = Date.now() * 0.005;
        const shimmer = Math.sin(time) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(255, 215, 0, ${shimmer})`;
      } else {
        ctx.fillStyle = COLOR_PALETTE[activePiece.color!];
      }
      
      for (const block of activePiece.blocks) {
        const r = activePiece.position.r + block.r;
        const c = activePiece.position.c + block.c;
        
        if (r >= HIDDEN_ROWS && r < BOARD_HEIGHT + HIDDEN_ROWS && c >= 0 && c < BOARD_WIDTH) {
          const x = c * CELL_SIZE + BOARD_PADDING;
          const y = (r - HIDDEN_ROWS) * CELL_SIZE + BOARD_PADDING;
          
          ctx.fillRect(x, y, CELL_SIZE - BOARD_PADDING, CELL_SIZE - BOARD_PADDING);
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, CELL_SIZE - BOARD_PADDING, CELL_SIZE - BOARD_PADDING);
        }
      }
    }

    // Draw grid lines
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let c = 0; c <= BOARD_WIDTH; c++) {
      const x = c * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, BOARD_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let r = 0; r <= BOARD_HEIGHT; r++) {
      const y = r * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(BOARD_WIDTH * CELL_SIZE, y);
      ctx.stroke();
    }
  }, [board, activePiece, halfBrokenRows]);

  return (
    <div className="game-board-container">
      <canvas
        ref={canvasRef}
        width={BOARD_WIDTH * CELL_SIZE}
        height={BOARD_HEIGHT * CELL_SIZE}
        className="game-board"
      />
      {isGameOver && (
        <div className="game-over-overlay">
          <h2>Game Over!</h2>
          <p>Press R to restart</p>
        </div>
      )}
    </div>
  );
};

export default GameBoard;
