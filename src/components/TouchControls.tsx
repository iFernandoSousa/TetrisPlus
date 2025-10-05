import React from 'react';
import { useDispatch } from 'react-redux';
import { movePiece, rotatePiece, dropPiece } from '../store/gameSlice';

interface TouchControlsProps {
  isVisible: boolean;
}

const TouchControls: React.FC<TouchControlsProps> = ({ isVisible }) => {
  const dispatch = useDispatch();

  const handleMoveLeft = () => {
    dispatch(movePiece({ dr: 0, dc: -1 }));
  };

  const handleMoveRight = () => {
    dispatch(movePiece({ dr: 0, dc: 1 }));
  };

  const handleRotate = () => {
    dispatch(rotatePiece(1));
  };

  const handleDrop = () => {
    dispatch(dropPiece());
  };

  if (!isVisible) return null;

  return (
    <div className="touch-controls">
      <div className="touch-control-row">
        <button 
          className="touch-button touch-button-left"
          onTouchStart={(e) => {
            e.preventDefault();
            handleMoveLeft();
          }}
          onClick={handleMoveLeft}
        >
          ←
        </button>
        <button 
          className="touch-button touch-button-rotate"
          onTouchStart={(e) => {
            e.preventDefault();
            handleRotate();
          }}
          onClick={handleRotate}
        >
          ↻
        </button>
        <button 
          className="touch-button touch-button-right"
          onTouchStart={(e) => {
            e.preventDefault();
            handleMoveRight();
          }}
          onClick={handleMoveRight}
        >
          →
        </button>
      </div>
      <div className="touch-control-row">
        <button 
          className="touch-button touch-button-drop"
          onTouchStart={(e) => {
            e.preventDefault();
            handleDrop();
          }}
          onClick={handleDrop}
        >
          ↓ DROP
        </button>
      </div>
    </div>
  );
};

export default TouchControls;
