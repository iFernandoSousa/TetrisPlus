import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { Piece, PIECE_DEFINITIONS, COLOR_PALETTE, BOARD_WIDTH } from '../types/game';

const NextPieces: React.FC = () => {
  const { nextPieces } = useSelector((state: RootState) => state.game);

  const renderPiece = (piece: Piece, index: number) => {
    const blocks = piece.blocks;
    const maxR = Math.max(...blocks.map(b => b.r));
    const maxC = Math.max(...blocks.map(b => b.c));
    const minR = Math.min(...blocks.map(b => b.r));
    const minC = Math.min(...blocks.map(b => b.c));
    
    const width = (maxC - minC + 1) * 20;
    const height = (maxR - minR + 1) * 20;

    return (
      <div key={index} className="next-piece">
        <div className="next-piece-label">Next {index + 1}</div>
        <div 
          className="next-piece-preview"
          style={{ width, height }}
        >
          {blocks.map((block, i) => {
            const x = (block.c - minC) * 20;
            const y = (block.r - minR) * 20;
            
            return (
              <div
                key={i}
                className="next-piece-block"
                style={{
                  left: x,
                  top: y,
                  backgroundColor: piece.golden ? '#FFD700' : COLOR_PALETTE[piece.color!],
                  border: piece.golden ? '2px solid #FFA500' : '1px solid #333'
                }}
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="next-pieces">
      <h3>Next Pieces</h3>
      <div className="next-pieces-list">
        {nextPieces.slice(0, 3).map(renderPiece)}
      </div>
    </div>
  );
};

export default NextPieces;
