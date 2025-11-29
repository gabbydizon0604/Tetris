// Tetris Battle Game - Human vs Human / Human vs PC
class TetrisBattle {
    constructor() {
        this.gameMode = null; // 'humanVsPc' or 'humanVsHuman'
        this.difficulty = 'normal'; // 'easy', 'normal', 'hard', 'expert'
        this.gameRunning = false;
        this.gamePaused = false;
        
        // Game boards
        this.player1Board = null;
        this.player2Board = null;
        
        // AI player
        this.aiPlayer = null;
        
        // Attack system
        this.player1AttackQueue = [];
        this.player2AttackQueue = [];
        
        // Initialize
        this.initEventListeners();
        this.showModeSelection();
    }
    
    initEventListeners() {
        // Mode selection
        document.getElementById('humanVsPcBtn').addEventListener('click', () => {
            this.gameMode = 'humanVsPc';
            this.showDifficultySelection();
        });
        
        document.getElementById('humanVsHumanBtn').addEventListener('click', () => {
            this.gameMode = 'humanVsHuman';
            this.startGame();
        });
        
        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.difficulty = e.target.dataset.level;
                this.startGame();
            });
        });
        
        // Back buttons
        document.getElementById('backToModeBtn').addEventListener('click', () => {
            this.showModeSelection();
        });
        
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            this.showModeSelection();
        });
        
        // Game controls
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }
    
    showModeSelection() {
        document.getElementById('modeSelection').style.display = 'flex';
        document.getElementById('difficultySelection').style.display = 'none';
        document.getElementById('gameInterface').style.display = 'none';
        this.gameRunning = false;
    }
    
    showDifficultySelection() {
        document.getElementById('modeSelection').style.display = 'none';
        document.getElementById('difficultySelection').style.display = 'flex';
        document.getElementById('gameInterface').style.display = 'none';
    }
    
    startGame() {
        document.getElementById('modeSelection').style.display = 'none';
        document.getElementById('difficultySelection').style.display = 'none';
        document.getElementById('gameInterface').style.display = 'flex';
        
        // Initialize game boards
        this.player1Board = new TetrisBoard('player1Canvas', 'player1NextCanvas', 'player1', this);
        this.player2Board = new TetrisBoard('player2Canvas', 'player2NextCanvas', 'player2', this);
        
        // Set player 2 name based on game mode
        if (this.gameMode === 'humanVsPc') {
            document.getElementById('player2Name').textContent = 'AI (' + this.difficulty.toUpperCase() + ')';
            document.getElementById('player2Controls').style.display = 'none';
            this.aiPlayer = new AIPlayer(this.player2Board, this.difficulty);
        } else {
            document.getElementById('player2Name').textContent = 'PLAYER 2';
            document.getElementById('player2Controls').style.display = 'block';
        }
        
        // Start the game
        this.gameRunning = true;
        this.gamePaused = false;
        this.hidePauseOverlay();
        this.updateGameStatus('FIGHT!');
        
        // Reset attack queues
        this.player1AttackQueue = [];
        this.player2AttackQueue = [];
        
        // Start game loops
        this.player1Board.start();
        this.player2Board.start();
        
        if (this.aiPlayer) {
            this.aiPlayer.start();
        }
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning) return;
        
        if (e.code === 'KeyP') {
            e.preventDefault();
            this.togglePause();
            return;
        }
        
        if (e.code === 'KeyR') {
            e.preventDefault();
            this.restartGame();
            return;
        }
        
        if (this.gamePaused) return;
        
        // Player 1 controls
        if (e.code === 'KeyA') {
            e.preventDefault();
            this.player1Board.movePiece(-1, 0);
        } else if (e.code === 'KeyD') {
            e.preventDefault();
            this.player1Board.movePiece(1, 0);
        } else if (e.code === 'KeyS') {
            e.preventDefault();
            this.player1Board.rotatePiece();
        } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
            e.preventDefault();
            this.player1Board.hardDrop();
        }
        
        // Player 2 controls (only in Human vs Human mode)
        if (this.gameMode === 'humanVsHuman') {
            if (e.code === 'Delete') {
                e.preventDefault();
                this.player2Board.movePiece(-1, 0);
            } else if (e.code === 'PageDown') {
                e.preventDefault();
                this.player2Board.movePiece(1, 0);
            } else if (e.code === 'End') {
                e.preventDefault();
                this.player2Board.rotatePiece();
            } else if (e.code === 'Enter') {
                e.preventDefault();
                this.player2Board.hardDrop();
            }
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            this.showPauseOverlay();
            this.player1Board.pause();
            this.player2Board.pause();
            if (this.aiPlayer) this.aiPlayer.pause();
        } else {
            this.hidePauseOverlay();
            this.player1Board.resume();
            this.player2Board.resume();
            if (this.aiPlayer) this.aiPlayer.resume();
        }
    }
    
    restartGame() {
        this.startGame();
    }
    
    showPauseOverlay() {
        document.getElementById('pauseOverlay').style.display = 'flex';
    }
    
    hidePauseOverlay() {
        document.getElementById('pauseOverlay').style.display = 'none';
    }
    
    updateGameStatus(status) {
        document.getElementById('gameStatus').textContent = status;
    }
    
    checkGameOver() {
        if (this.player1Board.gameOver) {
            this.updateGameStatus('PLAYER 2 WINS!');
            this.gameRunning = false;
        } else if (this.player2Board.gameOver) {
            this.updateGameStatus('PLAYER 1 WINS!');
            this.gameRunning = false;
        }
    }
    
    sendAttack(fromPlayer, linesCleared) {
        if (linesCleared <= 1) return; // Only send attacks for 2+ lines
        
        const attackRows = linesCleared - 1; // Send (lines cleared - 1) rows
        const targetPlayer = fromPlayer === 'player1' ? 'player2' : 'player1';
        
        if (targetPlayer === 'player1') {
            this.player1AttackQueue.push(attackRows);
        } else {
            this.player2AttackQueue.push(attackRows);
        }
        
        // Process attacks immediately
        this.processAttacks();
    }
    
    processAttacks() {
        // Process player 1 attacks
        while (this.player1AttackQueue.length > 0) {
            const attackRows = this.player1AttackQueue.shift();
            this.addGarbageRows(this.player1Board, attackRows);
        }
        
        // Process player 2 attacks
        while (this.player2AttackQueue.length > 0) {
            const attackRows = this.player2AttackQueue.shift();
            this.addGarbageRows(this.player2Board, attackRows);
        }
    }
    
    addGarbageRows(board, rows) {
        // Add garbage rows at the bottom
        for (let i = 0; i < rows; i++) {
            // Create a garbage row with one random empty space
            const garbageRow = new Array(board.boardWidth).fill('#666666');
            const emptySpace = Math.floor(Math.random() * board.boardWidth);
            garbageRow[emptySpace] = 0;
            
            // Remove top row and add garbage row at bottom
            board.board.shift();
            board.board.push(garbageRow);
        }
        
        // Check if this causes game over
        if (!board.isValidPosition(board.currentPiece.shape, board.currentPiece.x, board.currentPiece.y)) {
            board.gameOver = true;
            board.sounds.gameOver();
            board.showOverlay('GAME OVER', `${board.playerId === 'player1' ? 'Player 1' : 'Player 2'} Lost!`);
        }
        
        board.draw();
    }
}

// Tetris Board Class
class TetrisBoard {
    constructor(canvasId, nextCanvasId, playerId, gameInstance) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById(nextCanvasId);
        this.nextCtx = this.nextCanvas.getContext('2d');
        this.playerId = playerId;
        this.gameInstance = gameInstance;
        
        // Game state
        this.board = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.paused = false;
        this.dropTime = 0;
        this.dropInterval = 1000;
        
        // Board dimensions
        this.boardWidth = 10;
        this.boardHeight = 20;
        this.blockSize = 30;
        
        // Colors for different pieces
        this.colors = {
            I: '#00f5ff', // Cyan
            O: '#ffff00', // Yellow
            T: '#800080', // Purple
            S: '#00ff00', // Green
            Z: '#ff0000', // Red
            J: '#0000ff', // Blue
            L: '#ffa500'  // Orange
        };
        
        // Tetris pieces
        this.pieces = {
            I: [
                [0, 0, 0, 0],
                [1, 1, 1, 1],
                [0, 0, 0, 0],
                [0, 0, 0, 0]
            ],
            O: [
                [1, 1],
                [1, 1]
            ],
            T: [
                [0, 1, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            S: [
                [0, 1, 1],
                [1, 1, 0],
                [0, 0, 0]
            ],
            Z: [
                [1, 1, 0],
                [0, 1, 1],
                [0, 0, 0]
            ],
            J: [
                [1, 0, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            L: [
                [0, 0, 1],
                [1, 1, 1],
                [0, 0, 0]
            ]
        };
        
        this.pieceTypes = Object.keys(this.pieces);
        
        // Sound effects
        this.sounds = {
            move: this.createSound(200, 0.1),
            rotate: this.createSound(300, 0.1),
            drop: this.createSound(150, 0.2),
            lineClear: this.createSound(800, 0.3),
            gameOver: this.createSound(100, 1.0)
        };
        
        this.initBoard();
    }
    
    createSound(frequency, duration) {
        return () => {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = frequency;
                oscillator.type = 'square';
                
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + duration);
            } catch (e) {
                // Silently fail if audio context is not available
            }
        };
    }
    
    initBoard() {
        this.board = [];
        for (let y = 0; y < this.boardHeight; y++) {
            this.board[y] = [];
            for (let x = 0; x < this.boardWidth; x++) {
                this.board[y][x] = 0;
            }
        }
    }
    
    start() {
        this.initBoard();
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.paused = false;
        this.dropInterval = 1000;
        this.dropTime = 0;
        
        this.currentPiece = this.createPiece();
        this.nextPiece = this.createPiece();
        
        this.hideOverlay();
        this.updateDisplay();
        this.gameLoop();
    }
    
    pause() {
        this.paused = true;
    }
    
    resume() {
        this.paused = false;
    }
    
    createPiece() {
        const type = this.pieceTypes[Math.floor(Math.random() * this.pieceTypes.length)];
        return {
            type: type,
            shape: this.pieces[type],
            x: Math.floor(this.boardWidth / 2) - Math.floor(this.pieces[type][0].length / 2),
            y: 0,
            color: this.colors[type]
        };
    }
    
    movePiece(dx, dy) {
        if (!this.currentPiece || this.gameOver || this.paused) return false;
        
        const newX = this.currentPiece.x + dx;
        const newY = this.currentPiece.y + dy;
        
        if (this.isValidPosition(this.currentPiece.shape, newX, newY)) {
            this.currentPiece.x = newX;
            this.currentPiece.y = newY;
            this.sounds.move();
            this.draw();
            return true;
        }
        return false;
    }
    
    rotatePiece() {
        if (!this.currentPiece || this.gameOver || this.paused) return;
        
        const rotated = this.rotateMatrix(this.currentPiece.shape);
        if (this.isValidPosition(rotated, this.currentPiece.x, this.currentPiece.y)) {
            this.currentPiece.shape = rotated;
            this.sounds.rotate();
            this.draw();
        }
    }
    
    rotateMatrix(matrix) {
        const N = matrix.length;
        const rotated = [];
        for (let i = 0; i < N; i++) {
            rotated[i] = [];
            for (let j = 0; j < N; j++) {
                rotated[i][j] = matrix[N - 1 - j][i];
            }
        }
        return rotated;
    }
    
    hardDrop() {
        if (!this.currentPiece || this.gameOver || this.paused) return;
        
        while (this.movePiece(0, 1)) {
            this.score += 2;
        }
        this.placePiece();
    }
    
    isValidPosition(shape, x, y) {
        for (let py = 0; py < shape.length; py++) {
            for (let px = 0; px < shape[py].length; px++) {
                if (shape[py][px]) {
                    const newX = x + px;
                    const newY = y + py;
                    
                    if (newX < 0 || newX >= this.boardWidth || 
                        newY >= this.boardHeight || 
                        (newY >= 0 && this.board[newY][newX])) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    
    placePiece() {
        if (!this.currentPiece) return;
        
        // Add piece to board
        for (let py = 0; py < this.currentPiece.shape.length; py++) {
            for (let px = 0; px < this.currentPiece.shape[py].length; px++) {
                if (this.currentPiece.shape[py][px]) {
                    const boardY = this.currentPiece.y + py;
                    const boardX = this.currentPiece.x + px;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.color;
                    }
                }
            }
        }
        
        // Check for completed lines
        this.clearLines();
        
        // Spawn next piece
        this.currentPiece = this.nextPiece;
        this.nextPiece = this.createPiece();
        
        // Check game over
        if (!this.isValidPosition(this.currentPiece.shape, this.currentPiece.x, this.currentPiece.y)) {
            this.gameOver = true;
            this.sounds.gameOver();
            this.showOverlay('GAME OVER', `${this.playerId === 'player1' ? 'Player 1' : 'Player 2'} Lost!`);
        }
        
        this.updateDisplay();
    }
    
    clearLines() {
        let linesCleared = 0;
        const linesToClear = [];
        
        // Find completed lines
        for (let y = this.boardHeight - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                linesToClear.push(y);
                linesCleared++;
            }
        }
        
        if (linesCleared > 0) {
            this.sounds.lineClear();
            
            // Remove completed lines
            for (let i = linesToClear.length - 1; i >= 0; i--) {
                this.board.splice(linesToClear[i], 1);
                this.board.unshift(new Array(this.boardWidth).fill(0));
            }
            
            // Update score and level
            this.lines += linesCleared;
            const lineScores = [0, 40, 100, 300, 1200];
            this.score += lineScores[linesCleared] * this.level;
            
            // Increase level every 10 lines
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(50, 1000 - (this.level - 1) * 50);
            
            // Send attack to opponent if 2+ lines cleared
            if (this.gameInstance && linesCleared >= 2) {
                this.gameInstance.sendAttack(this.playerId, linesCleared);
            }
            
            // Create particle effect
            this.createParticleEffect(linesToClear);
        }
    }
    
    createParticleEffect(lines) {
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * this.canvas.width + 'px';
            particle.style.top = Math.random() * this.canvas.height + 'px';
            particle.style.background = this.colors[this.pieceTypes[Math.floor(Math.random() * this.pieceTypes.length)]];
            document.getElementById('particles').appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 3000);
        }
    }
    
    showOverlay(title, message) {
        const overlay = document.getElementById(this.playerId + 'Overlay');
        const titleEl = document.getElementById(this.playerId + 'OverlayTitle');
        const messageEl = document.getElementById(this.playerId + 'OverlayMessage');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        overlay.classList.add('show');
    }
    
    hideOverlay() {
        const overlay = document.getElementById(this.playerId + 'Overlay');
        overlay.classList.remove('show');
    }
    
    updateDisplay() {
        const scoreEl = document.getElementById(this.playerId + 'Score');
        const levelEl = document.getElementById(this.playerId + 'Level');
        const linesEl = document.getElementById(this.playerId + 'Lines');
        
        if (scoreEl) scoreEl.textContent = this.score.toLocaleString();
        if (levelEl) levelEl.textContent = this.level;
        if (linesEl) linesEl.textContent = this.lines;
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw board
        this.drawBoard();
        
        // Draw current piece
        if (this.currentPiece) {
            this.drawPiece(this.currentPiece, this.ctx);
        }
        
        // Draw next piece
        this.drawNextPiece();
    }
    
    drawBoard() {
        for (let y = 0; y < this.boardHeight; y++) {
            for (let x = 0; x < this.boardWidth; x++) {
                if (this.board[y][x]) {
                    this.drawBlock(x, y, this.board[y][x], this.ctx);
                }
            }
        }
    }
    
    drawPiece(piece, ctx) {
        for (let py = 0; py < piece.shape.length; py++) {
            for (let px = 0; px < piece.shape[py].length; px++) {
                if (piece.shape[py][px]) {
                    this.drawBlock(piece.x + px, piece.y + py, piece.color, ctx);
                }
            }
        }
    }
    
    drawBlock(x, y, color, ctx) {
        const pixelX = x * this.blockSize;
        const pixelY = y * this.blockSize;
        
        // Check if this is a garbage block
        if (color === '#666666') {
            // Draw garbage block with different style
            ctx.fillStyle = '#666666';
            ctx.fillRect(pixelX, pixelY, this.blockSize, this.blockSize);
            
            // Draw border
            ctx.strokeStyle = '#444444';
            ctx.lineWidth = 1;
            ctx.strokeRect(pixelX, pixelY, this.blockSize, this.blockSize);
            
            // Draw inner pattern
            ctx.fillStyle = '#555555';
            ctx.fillRect(pixelX + 2, pixelY + 2, this.blockSize - 4, this.blockSize - 4);
            
            // Draw small squares to indicate garbage
            ctx.fillStyle = '#333333';
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if ((i + j) % 2 === 0) {
                        ctx.fillRect(pixelX + 4 + i * 4, pixelY + 4 + j * 4, 2, 2);
                    }
                }
            }
        } else {
            // Draw normal block with gradient and glow effect
            const gradient = ctx.createLinearGradient(pixelX, pixelY, pixelX + this.blockSize, pixelY + this.blockSize);
            gradient.addColorStop(0, this.lightenColor(color, 20));
            gradient.addColorStop(1, this.darkenColor(color, 20));
            
            ctx.fillStyle = gradient;
            ctx.fillRect(pixelX, pixelY, this.blockSize, this.blockSize);
            
            // Draw border
            ctx.strokeStyle = this.lightenColor(color, 40);
            ctx.lineWidth = 2;
            ctx.strokeRect(pixelX, pixelY, this.blockSize, this.blockSize);
            
            // Draw inner highlight
            ctx.fillStyle = this.lightenColor(color, 30);
            ctx.fillRect(pixelX + 2, pixelY + 2, this.blockSize - 4, 4);
        }
    }
    
    drawNextPiece() {
        // Clear next canvas
        this.nextCtx.fillStyle = '#000';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const shape = this.nextPiece.shape;
            const blockSize = 20;
            const offsetX = (this.nextCanvas.width - shape[0].length * blockSize) / 2;
            const offsetY = (this.nextCanvas.height - shape.length * blockSize) / 2;
            
            for (let py = 0; py < shape.length; py++) {
                for (let px = 0; px < shape[py].length; px++) {
                    if (shape[py][px]) {
                        const x = offsetX + px * blockSize;
                        const y = offsetY + py * blockSize;
                        
                        this.nextCtx.fillStyle = this.nextPiece.color;
                        this.nextCtx.fillRect(x, y, blockSize, blockSize);
                        
                        this.nextCtx.strokeStyle = this.lightenColor(this.nextPiece.color, 40);
                        this.nextCtx.lineWidth = 1;
                        this.nextCtx.strokeRect(x, y, blockSize, blockSize);
                    }
                }
            }
        }
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R > 255 ? 255 : R < 0 ? 0 : R) * 0x10000 +
            (G > 255 ? 255 : G < 0 ? 0 : G) * 0x100 +
            (B > 255 ? 255 : B < 0 ? 0 : B)).toString(16).slice(1);
    }
    
    gameLoop() {
        if (this.gameOver) return;
        
        const currentTime = Date.now();
        
        if (!this.paused && currentTime - this.dropTime > this.dropInterval) {
            if (!this.movePiece(0, 1)) {
                this.placePiece();
            }
            this.dropTime = currentTime;
        }
        
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// AI Player Class
class AIPlayer {
    constructor(board, difficulty) {
        this.board = board;
        this.difficulty = difficulty;
        this.thinking = false;
        this.paused = false;
        
        // AI parameters based on difficulty
        this.difficultyParams = {
            easy: { thinkTime: 800, accuracy: 0.5, lookAhead: 1, strategy: 'basic' },
            normal: { thinkTime: 500, accuracy: 0.75, lookAhead: 2, strategy: 'intermediate' },
            hard: { thinkTime: 300, accuracy: 0.85, lookAhead: 3, strategy: 'advanced' },
            expert: { thinkTime: 150, accuracy: 0.95, lookAhead: 4, strategy: 'expert' }
        };
        
        this.params = this.difficultyParams[difficulty];
    }
    
    start() {
        this.think();
    }
    
    pause() {
        this.paused = true;
    }
    
    resume() {
        this.paused = false;
        if (!this.thinking) {
            this.think();
        }
    }
    
    think() {
        if (this.paused || this.board.gameOver) return;
        
        this.thinking = true;
        
        // Add AI thinking indicator
        const boardContainer = this.board.canvas.parentElement;
        boardContainer.classList.add('ai-thinking');
        
        setTimeout(() => {
            if (this.paused || this.board.gameOver) {
                this.thinking = false;
                boardContainer.classList.remove('ai-thinking');
                return;
            }
            
            this.makeMove();
            this.thinking = false;
            boardContainer.classList.remove('ai-thinking');
            
            // Continue thinking for next move
            setTimeout(() => this.think(), 100);
        }, this.params.thinkTime);
    }
    
    makeMove() {
        if (this.board.gameOver || !this.board.currentPiece) return;
        
        const bestMove = this.findBestMove();
        
        if (bestMove) {
            // Execute the best move with some error based on difficulty
            if (Math.random() > this.params.accuracy) {
                // Make a suboptimal move
                this.makeSuboptimalMove(bestMove);
            } else {
                // Execute the calculated best move
                this.executeBestMove(bestMove);
            }
        }
    }
    
    executeBestMove(bestMove) {
        // Rotate to the correct orientation
        if (bestMove.rotation > 0) {
            for (let i = 0; i < bestMove.rotation; i++) {
                this.board.rotatePiece();
            }
        }
        
        // Move to the correct x position
        if (bestMove.x !== this.board.currentPiece.x) {
            const dx = bestMove.x - this.board.currentPiece.x;
            this.board.movePiece(dx, 0);
        }
        
        // Drop the piece
        this.board.hardDrop();
    }
    
    makeSuboptimalMove(bestMove) {
        // Make a move that's close to optimal but not perfect
        const errorTypes = ['rotation', 'position', 'timing'];
        const errorType = errorTypes[Math.floor(Math.random() * errorTypes.length)];
        
        switch (errorType) {
            case 'rotation':
                // Wrong rotation
                const wrongRotation = (bestMove.rotation + 1) % 4;
                for (let i = 0; i < wrongRotation; i++) {
                    this.board.rotatePiece();
                }
                this.board.hardDrop();
                break;
                
            case 'position':
                // Wrong position (off by 1-2)
                const positionError = Math.random() > 0.5 ? 1 : -1;
                const targetX = Math.max(0, Math.min(this.board.boardWidth - 1, bestMove.x + positionError));
                const dx = targetX - this.board.currentPiece.x;
                this.board.movePiece(dx, 0);
                this.board.hardDrop();
                break;
                
            case 'timing':
                // Correct move but delayed (soft drop instead of hard drop)
                if (bestMove.rotation > 0) {
                    for (let i = 0; i < bestMove.rotation; i++) {
                        this.board.rotatePiece();
                    }
                }
                if (bestMove.x !== this.board.currentPiece.x) {
                    const dx = bestMove.x - this.board.currentPiece.x;
                    this.board.movePiece(dx, 0);
                }
                // Soft drop instead of hard drop
                this.board.movePiece(0, 1);
                break;
        }
    }
    
    findBestMove() {
        if (!this.board.currentPiece) return null;
        
        let bestScore = -Infinity;
        let bestMove = null;
        
        // Try all possible rotations
        for (let rotation = 0; rotation < 4; rotation++) {
            let piece = { ...this.board.currentPiece };
            
            // Apply rotation
            for (let r = 0; r < rotation; r++) {
                piece.shape = this.rotateMatrix(piece.shape);
            }
            
            // Try all possible x positions
            for (let x = -3; x < this.board.boardWidth + 3; x++) {
                if (this.board.isValidPosition(piece.shape, x, piece.y)) {
                    // Find the lowest valid y position
                    let y = piece.y;
                    while (this.board.isValidPosition(piece.shape, x, y + 1)) {
                        y++;
                    }
                    
                    // Calculate score for this position with lookahead
                    const score = this.evaluatePositionWithLookahead(piece, x, y);
                    
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = { x, y, rotation };
                    }
                }
            }
        }
        
        return bestMove;
    }
    
    evaluatePositionWithLookahead(piece, x, y) {
        // Simulate placing the piece
        const tempBoard = this.board.board.map(row => [...row]);
        
        for (let py = 0; py < piece.shape.length; py++) {
            for (let px = 0; px < piece.shape[py].length; px++) {
                if (piece.shape[py][px]) {
                    const boardY = y + py;
                    const boardX = x + px;
                    if (boardY >= 0 && boardY < this.board.boardHeight && 
                        boardX >= 0 && boardX < this.board.boardWidth) {
                        tempBoard[boardY][boardX] = piece.color;
                    }
                }
            }
        }
        
        // Calculate base score
        let score = this.evaluateBoardState(tempBoard);
        
        // Add lookahead evaluation for higher difficulties
        if (this.params.lookAhead > 1) {
            score += this.evaluateLookahead(tempBoard, this.params.lookAhead - 1);
        }
        
        return score;
    }
    
    evaluateBoardState(board) {
        let score = 0;
        
        // Check for line clears (highest priority)
        let linesCleared = 0;
        for (let row = 0; row < this.board.boardHeight; row++) {
            if (board[row].every(cell => cell !== 0)) {
                linesCleared++;
            }
        }
        score += linesCleared * 10000; // Very high reward for line clears
        
        // Bonus for multiple line clears (attacks)
        if (linesCleared >= 2) {
            score += linesCleared * 5000; // Extra bonus for attacks
        }
        
        // Calculate aggregate height (penalty for high stacks)
        let aggregateHeight = 0;
        let maxHeight = 0;
        let columnHeights = [];
        
        for (let col = 0; col < this.board.boardWidth; col++) {
            let height = 0;
            for (let row = 0; row < this.board.boardHeight; row++) {
                if (board[row][col] !== 0) {
                    height = this.board.boardHeight - row;
                    break;
                }
            }
            columnHeights[col] = height;
            aggregateHeight += height;
            maxHeight = Math.max(maxHeight, height);
        }
        
        // Penalize high aggregate height
        score -= aggregateHeight * 2;
        
        // Penalize very high max height (danger zone)
        if (maxHeight > 15) {
            score -= (maxHeight - 15) * 100;
        }
        
        // Calculate holes (empty cells with blocks above)
        let holes = 0;
        for (let col = 0; col < this.board.boardWidth; col++) {
            let foundBlock = false;
            for (let row = 0; row < this.board.boardHeight; row++) {
                if (board[row][col] !== 0 && board[row][col] !== '#666666') {
                    foundBlock = true;
                } else if (foundBlock && board[row][col] === 0) {
                    holes++;
                }
            }
        }
        score -= holes * 100; // Heavy penalty for holes
        
        // Calculate bumpiness (height differences between adjacent columns)
        let bumpiness = 0;
        for (let col = 0; col < this.board.boardWidth - 1; col++) {
            bumpiness += Math.abs(columnHeights[col] - columnHeights[col + 1]);
        }
        score -= bumpiness * 5;
        
        // Prefer center positioning
        const centerX = this.board.boardWidth / 2;
        let centerScore = 0;
        for (let col = 0; col < this.board.boardWidth; col++) {
            const distanceFromCenter = Math.abs(col - centerX);
            centerScore += columnHeights[col] * (this.board.boardWidth - distanceFromCenter);
        }
        score += centerScore * 0.5;
        
        // Check for well formation (good for I-pieces)
        let wells = 0;
        for (let col = 1; col < this.board.boardWidth - 1; col++) {
            if (columnHeights[col] < columnHeights[col - 1] && 
                columnHeights[col] < columnHeights[col + 1]) {
                wells += columnHeights[col - 1] - columnHeights[col] + 
                        columnHeights[col + 1] - columnHeights[col];
            }
        }
        score += wells * 3;
        
        return score;
    }
    
    evaluateLookahead(board, depth) {
        if (depth <= 0) return 0;
        
        // Generate next piece type
        const nextPieceType = this.board.pieceTypes[Math.floor(Math.random() * this.board.pieceTypes.length)];
        const nextPiece = {
            type: nextPieceType,
            shape: this.board.pieces[nextPieceType],
            color: this.board.colors[nextPieceType]
        };
        
        let bestScore = -Infinity;
        let evaluatedPositions = 0;
        const maxEvaluations = 20; // Limit evaluations for performance
        
        // Try all possible positions for next piece
        for (let rotation = 0; rotation < 4 && evaluatedPositions < maxEvaluations; rotation++) {
            let piece = { ...nextPiece };
            
            // Apply rotation
            for (let r = 0; r < rotation; r++) {
                piece.shape = this.rotateMatrix(piece.shape);
            }
            
            // Try all possible x positions
            for (let x = -3; x < this.board.boardWidth + 3 && evaluatedPositions < maxEvaluations; x++) {
                // Find the lowest valid y position
                let y = 0;
                while (this.isValidPositionForBoard(piece.shape, x, y + 1, board)) {
                    y++;
                }
                
                if (this.isValidPositionForBoard(piece.shape, x, y, board)) {
                    evaluatedPositions++;
                    
                    // Simulate placing this piece
                    const tempBoard = board.map(row => [...row]);
                    for (let py = 0; py < piece.shape.length; py++) {
                        for (let px = 0; px < piece.shape[py].length; px++) {
                            if (piece.shape[py][px]) {
                                const boardY = y + py;
                                const boardX = x + px;
                                if (boardY >= 0 && boardY < this.board.boardHeight && 
                                    boardX >= 0 && boardX < this.board.boardWidth) {
                                    tempBoard[boardY][boardX] = piece.color;
                                }
                            }
                        }
                    }
                    
                    // Recursively evaluate
                    const score = this.evaluateBoardState(tempBoard) + 
                                 this.evaluateLookahead(tempBoard, depth - 1) * 0.3;
                    
                    bestScore = Math.max(bestScore, score);
                }
            }
        }
        
        return bestScore;
    }
    
    isValidPositionForBoard(shape, x, y, board) {
        for (let py = 0; py < shape.length; py++) {
            for (let px = 0; px < shape[py].length; px++) {
                if (shape[py][px]) {
                    const newX = x + px;
                    const newY = y + py;
                    
                    if (newX < 0 || newX >= this.board.boardWidth || 
                        newY >= this.board.boardHeight || 
                        (newY >= 0 && board[newY][newX])) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    
    rotateMatrix(matrix) {
        const N = matrix.length;
        const rotated = [];
        for (let i = 0; i < N; i++) {
            rotated[i] = [];
            for (let j = 0; j < N; j++) {
                rotated[i][j] = matrix[N - 1 - j][i];
            }
        }
        return rotated;
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new TetrisBattle();
});

// Add background particles
document.addEventListener('DOMContentLoaded', () => {
    function createBackgroundParticle() {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '2px';
        particle.style.height = '2px';
        particle.style.background = '#4ecdc4';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * window.innerWidth + 'px';
        particle.style.top = window.innerHeight + 'px';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '-1';
        particle.style.opacity = '0.6';
        particle.style.boxShadow = '0 0 10px #4ecdc4';
        
        document.body.appendChild(particle);
        
        const animation = particle.animate([
            { transform: 'translateY(0px)', opacity: 0.6 },
            { transform: `translateY(-${window.innerHeight + 100}px)`, opacity: 0 }
        ], {
            duration: 10000 + Math.random() * 5000,
            easing: 'linear'
        });
        
        animation.onfinish = () => {
            particle.remove();
        };
    }
    
    // Create background particles periodically
    setInterval(createBackgroundParticle, 2000);
    
    // Add some initial particles
    for (let i = 0; i < 10; i++) {
        setTimeout(createBackgroundParticle, i * 200);
    }
});
