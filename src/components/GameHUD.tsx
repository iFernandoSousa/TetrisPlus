import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { startGame, pauseGame } from '../store/gameSlice';
import NextPieces from './NextPieces';

const GameHUD: React.FC = () => {
  const dispatch = useDispatch();
  const { score, level, linesCleared, isPaused, isGameOver } = useSelector((state: RootState) => state.game);

  // Handle restart key
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r' && isGameOver) {
        dispatch(startGame());
      } else if (event.key.toLowerCase() === 'p' || event.key === 'Escape') {
        dispatch(pauseGame());
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [dispatch, isGameOver]);

  return (
    <div className="game-hud">
      <div className="hud-top">
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-value">{score.toLocaleString()}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Level</span>
          <span className="hud-value">{level}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Lines</span>
          <span className="hud-value">{linesCleared}</span>
        </div>
      </div>
      
      <div className="hud-controls">
        <button 
          className="control-button"
          onClick={() => dispatch(startGame())}
        >
          {isGameOver ? 'Restart' : 'New Game'}
        </button>
        <button 
          className="control-button"
          onClick={() => dispatch(pauseGame())}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>
      
      <NextPieces />
      
      <div className="hud-instructions">
        <h3>Controls:</h3>
        <div className="control-grid">
          <div className="control-item">
            <span className="control-key">← →</span>
            <span className="control-desc">Move</span>
          </div>
          <div className="control-item">
            <span className="control-key">↓</span>
            <span className="control-desc">Soft Drop</span>
          </div>
          <div className="control-item">
            <span className="control-key">↑ / Space</span>
            <span className="control-desc">Rotate CW</span>
          </div>
          <div className="control-item">
            <span className="control-key">Z</span>
            <span className="control-desc">Rotate CCW</span>
          </div>
          <div className="control-item">
            <span className="control-key">P / Esc</span>
            <span className="control-desc">Pause</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameHUD;
