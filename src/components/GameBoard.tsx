import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { movePiece, rotatePiece, dropPiece, tick } from '../store/gameSlice';
import { BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS, COLOR_PALETTE } from '../types/game';

const BOARD_PADDING = 2;

const GameBoard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | undefined>(undefined);
  const dispatch = useDispatch();
  const [cellSize, setCellSize] = useState(30);
  
  const { board, activePiece, isGameOver, isPaused, halfBrokenRows } = useSelector((state: RootState) => state.game);

  // Calculate responsive cell size
  useEffect(() => {
    const calculateCellSize = () => {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      
      // Calculate available space for game board
      const availableWidth = Math.min(screenWidth - 40, 400); // Max 400px width
      const availableHeight = Math.min(screenHeight - 200, 600); // Account for header and HUD
      
      // Calculate cell size based on available space
      const widthBasedSize = Math.floor(availableWidth / BOARD_WIDTH);
      const heightBasedSize = Math.floor(availableHeight / BOARD_HEIGHT);
      
      // Use the smaller dimension to ensure board fits
      const newCellSize = Math.max(15, Math.min(widthBasedSize, heightBasedSize));
      setCellSize(newCellSize);
    };

    calculateCellSize();
    window.addEventListener('resize', calculateCellSize);
    return () => window.removeEventListener('resize', calculateCellSize);
  }, []);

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
          const x = c * cellSize + BOARD_PADDING;
          const y = (r - HIDDEN_ROWS) * cellSize + BOARD_PADDING;
          
          // Check if this row is half-broken
          const isHalfBroken = halfBrokenRows.includes(r);
          
          // Draw cell background
          if (cell.golden) {
            // Golden cell with shimmer effect
            const time = Date.now() * 0.005;
            const shimmer = Math.sin(time) * 0.3 + 0.7;
            const gradient = ctx.createLinearGradient(x, y, x + cellSize, y + cellSize);
            gradient.addColorStop(0, `rgba(255, 215, 0, ${shimmer})`);
            gradient.addColorStop(0.5, `rgba(255, 165, 0, ${shimmer})`);
            gradient.addColorStop(1, `rgba(255, 215, 0, ${shimmer})`);
            ctx.fillStyle = gradient;
          } else {
            ctx.fillStyle = COLOR_PALETTE[cell.color!] || '#666';
          }
          
          ctx.fillRect(x, y, cellSize - BOARD_PADDING, cellSize - BOARD_PADDING);
          
          // Draw half-broken overlay
          if (isHalfBroken) {
            // Draw striped pattern overlay
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(x, y, cellSize - BOARD_PADDING, cellSize - BOARD_PADDING);
            
            // Draw diagonal stripes
            ctx.strokeStyle = 'rgba(255, 100, 100, 0.6)';
            ctx.lineWidth = 1;
            for (let i = -cellSize; i < cellSize; i += 6) {
              ctx.beginPath();
              ctx.moveTo(x + i, y);
              ctx.lineTo(x + i + cellSize, y + cellSize);
              ctx.stroke();
            }
          }
          
          // Draw cell border
          ctx.strokeStyle = isHalfBroken ? '#ff6b6b' : '#333';
          ctx.lineWidth = isHalfBroken ? 2 : 1;
          ctx.strokeRect(x, y, cellSize - BOARD_PADDING, cellSize - BOARD_PADDING);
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
          const x = c * cellSize + BOARD_PADDING;
          const y = (r - HIDDEN_ROWS) * cellSize + BOARD_PADDING;
          
          ctx.fillRect(x, y, cellSize - BOARD_PADDING, cellSize - BOARD_PADDING);
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cellSize - BOARD_PADDING, cellSize - BOARD_PADDING);
        }
      }
    }

    // Draw grid lines
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let c = 0; c <= BOARD_WIDTH; c++) {
      const x = c * cellSize;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, BOARD_HEIGHT * cellSize);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let r = 0; r <= BOARD_HEIGHT; r++) {
      const y = r * cellSize;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(BOARD_WIDTH * cellSize, y);
      ctx.stroke();
    }
  }, [board, activePiece, halfBrokenRows, cellSize]);

  return (
    <div className="game-board-container">
      <canvas
        ref={canvasRef}
        width={BOARD_WIDTH * cellSize}
        height={BOARD_HEIGHT * cellSize}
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
