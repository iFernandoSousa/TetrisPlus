import { Provider } from 'react-redux';
import { store } from './store';
import GameBoard from './components/GameBoard';
import GameHUD from './components/GameHUD';
import SettingsPanel from './components/SettingsPanel';
import TouchControls from './components/TouchControls';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <div className="app">
        <header className="app-header">
          <h1>Tetris Plus</h1>
        </header>
        <main className="game-container">
          <GameHUD />
          <GameBoard />
          <SettingsPanel />
        </main>
        <TouchControls isVisible={true} />
      </div>
    </Provider>
  );
}

export default App;
