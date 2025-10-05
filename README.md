# Tetris Plus

A modern twist on the classic Tetris game featuring color-matching mechanics, half-clear system, and Golden pieces with wildcard behavior.

## 🎮 Features

### Core Gameplay
- **Color-Matching Tetris**: Pieces spawn with random colors from an 8-color palette
- **Color-Valid Clearing**: Rows only clear when all cells share the same color
- **Half-Clear System**: Multicolor rows break into halves and can be unlocked by clearing rows above
- **Golden Pieces**: Special pieces that act as wildcards for any color (5% spawn chance)
- **Progressive Difficulty**: Speed increases with level (every 10 cleared lines)

### Visual & Audio
- **Canvas Rendering**: Smooth 60fps gameplay with crisp graphics
- **Golden Shimmer**: Animated Golden pieces with shimmer effects
- **Half-Clear Visuals**: Striped overlay and red borders for half-cleared rows
- **Audio Effects**: Sound effects for moves, rotations, drops, clears, and special events
- **Modern UI**: Beautiful gradient design with responsive layout

### Controls
- **← →**: Move left/right
- **↓**: Soft drop (accelerate fall)
- **↑ / Space**: Rotate clockwise
- **Z**: Rotate counter-clockwise
- **P / Esc**: Pause game
- **R**: Restart (when game over)

## 🎯 Game Rules

### Line Clearing
1. **Color-Valid Full Clear**: A row clears when all cells share the same base color
2. **Golden Wildcard**: ANY Golden piece in a row makes the entire row clear
3. **Half-Broken Rows**: Filled rows that can't clear are marked with visual stripes
4. **Cascading Effect**: Half-broken rows clear when the row above is cleared
5. **Traditional Tetris Gravity**: Cleared rows disappear and pieces above fall down

### Scoring System
- **Base Score**: 1 line (100), 2 lines (250), 3 lines (450), 4 lines (700)
- **Color Bonus**: +50 per line for pure single-color clears
- **Golden Assist**: +25 per line when Golden wildcards are used
- **Half-Broken Completion**: +75 bonus when half-broken rows finally clear
- **Soft Drop**: +1 point per cell dropped

## 🛠️ Technical Stack

- **React 18** with TypeScript
- **Redux Toolkit** for state management
- **Canvas API** for rendering
- **Howler.js** for audio
- **Vite** for build tooling
- **CSS3** with modern features

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd tetris-plus

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Development
```bash
# Start dev server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎨 Architecture

### State Management
- **Redux Store**: Centralized game state with Redux Toolkit
- **Game Slice**: Handles all game logic, piece movement, and line clearing
- **Immutable Updates**: All state changes use Redux Toolkit's Immer integration

### Rendering System
- **Canvas Rendering**: High-performance 2D rendering
- **60fps Game Loop**: Smooth animation with requestAnimationFrame
- **Visual Effects**: Shimmer animations for Golden pieces

### Audio System
- **Howler.js Integration**: Cross-browser audio support
- **Procedural Audio**: Generated tones for different game events
- **Settings Integration**: Audio can be toggled on/off

## 🧪 Testing

The game includes comprehensive manual testing coverage:
- ✅ Piece movement and rotation
- ✅ Color-valid line clearing
- ✅ Half-clear mechanics and dependencies
- ✅ Golden piece wildcard behavior
- ✅ Scoring system and bonuses
- ✅ Game over conditions
- ✅ Audio integration
- ✅ Settings persistence

## 📱 Responsive Design

- **Desktop**: Full-featured layout with HUD sidebar
- **Mobile**: Responsive design adapts to smaller screens
- **Touch Controls**: Optimized for mobile devices

## 🎵 Audio Features

- **Move Sound**: Subtle tone for piece movement
- **Rotate Sound**: Distinct tone for rotations
- **Drop Sound**: Soft drop acceleration sound
- **Lock Sound**: Piece placement confirmation
- **Line Clear**: Satisfying clear sound
- **Half-Clear**: Distinct marking sound
- **Game Over**: Dramatic end sound

## 🔧 Customization

### Settings Panel
- **Audio Toggle**: Enable/disable sound effects
- **Game Rules**: Detailed explanation of mechanics
- **Scoring Guide**: Complete scoring breakdown

### Future Enhancements
- **Hold Piece**: Store pieces for later use
- **Ghost Piece**: Preview piece placement
- **Multiple Themes**: Different color palettes
- **High Score Persistence**: Local storage integration
- **Multiplayer**: Competitive modes

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Enjoy playing Tetris Plus!** 🎮✨
