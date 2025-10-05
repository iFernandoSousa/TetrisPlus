import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { audioManager } from '../utils/audioManager';

const SettingsPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(audioManager.isAudioEnabled());

  const handleAudioToggle = () => {
    const newState = !audioEnabled;
    setAudioEnabled(newState);
    audioManager.setEnabled(newState);
  };

  return (
    <>
      <button 
        className="settings-button"
        onClick={() => setIsOpen(!isOpen)}
        title="Settings"
      >
        ⚙️
      </button>
      
      {isOpen && (
        <div className="settings-overlay" onClick={() => setIsOpen(false)}>
          <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
            <h3>Settings</h3>
            
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={audioEnabled}
                  onChange={handleAudioToggle}
                />
                Audio Effects
              </label>
            </div>
            
            <div className="setting-item">
              <h4>Game Rules</h4>
              <p>• Pieces spawn with random colors from 8-color palette</p>
              <p>• Rows clear when all cells share the same color</p>
              <p>• Golden pieces act as wildcards - ANY Golden piece clears the entire row</p>
              <p>• Filled rows that can't clear are marked as "half-broken" (striped)</p>
              <p>• Half-broken rows clear when the row above is cleared (cascading)</p>
              <p>• Traditional Tetris gravity - cleared rows disappear and pieces fall down</p>
            </div>
            
            <div className="setting-item">
              <h4>Scoring</h4>
              <p>• 1 line: 100 points</p>
              <p>• 2 lines: 250 points</p>
              <p>• 3 lines: 450 points</p>
              <p>• 4 lines: 700 points</p>
              <p>• Pure color bonus: +50 per line</p>
              <p>• Golden assist: +25 per line</p>
              <p>• Half-broken completion: +75 per line</p>
            </div>
            
            <button 
              className="close-settings"
              onClick={() => setIsOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SettingsPanel;
