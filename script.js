class WordSearchGame {
    constructor() {
        this.gridSize = 15;
        this.wordCount = 10;
        this.grid = [];
        this.words = [];
        this.placedWords = [];
        this.foundWords = [];
        this.isSelecting = false;
        this.selectedCells = [];
        
        this.wordBank = [
            'JAVASCRIPT', 'HTML', 'CSS', 'REACT', 'NODE', 'ARRAY', 'OBJECT',
            'FUNCTION', 'VARIABLE', 'LOOP', 'CONDITION', 'CLASS', 'METHOD',
            'PROPERTY', 'STRING', 'NUMBER', 'BOOLEAN', 'NULL', 'UNDEFINED',
            'PROMISE', 'ASYNC', 'AWAIT', 'FETCH', 'API', 'JSON', 'PARSE',
            'STRINGIFY', 'CONSOLE', 'LOG', 'ERROR', 'DEBUG', 'CODE',
            'PROGRAM', 'DEVELOP', 'SOFTWARE', 'COMPUTER', 'ALGORITHM',
            'DATA', 'STRUCTURE', 'FRONTEND', 'BACKEND', 'DATABASE',
            'SERVER', 'CLIENT', 'REQUEST', 'RESPONSE', 'NETWORK'
        ];
        
        this.directions = [
            { row: 0, col: 1 },   // horizontal
            { row: 1, col: 0 },   // vertical
            { row: 1, col: 1 },   // diagonal down-right
            { row: -1, col: 1 },  // diagonal up-right
            { row: 0, col: -1 },  // horizontal reverse
            { row: -1, col: 0 },  // vertical reverse
            { row: -1, col: -1 }, // diagonal up-left
            { row: 1, col: -1 }   // diagonal down-left
        ];
        
        this.initializeElements();
        this.attachEventListeners();
    }
    
    initializeElements() {
        this.gridContainer = document.getElementById('grid-container');
        this.wordsContainer = document.getElementById('words-container');
        this.generateBtn = document.getElementById('generate-btn');
        this.gridSizeSelect = document.getElementById('grid-size');
        this.wordCountSelect = document.getElementById('word-count');
        this.foundCount = document.getElementById('found-count');
        this.totalCount = document.getElementById('total-count');
        this.message = document.getElementById('message');
    }
    
    attachEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateNewGame());
        
        this.gridSizeSelect.addEventListener('change', (e) => {
            this.gridSize = parseInt(e.target.value);
        });
        
        this.wordCountSelect.addEventListener('change', (e) => {
            this.wordCount = parseInt(e.target.value);
        });
        
        document.addEventListener('mouseup', () => this.handleMouseUp());
        document.addEventListener('mouseleave', () => this.handleMouseUp());
    }
    
    generateNewGame() {
        this.resetGame();
        this.selectRandomWords();
        this.initializeGrid();
        this.placeWords();
        this.fillEmptyCells();
        this.renderGrid();
        this.renderWordList();
        this.updateStats();
        this.showMessage('New game generated! Find all the hidden words.', 'success');
    }
    
    resetGame() {
        this.grid = [];
        this.placedWords = [];
        this.foundWords = [];
        this.selectedCells = [];
        this.isSelecting = false;
        this.selectionStart = null;
    }
    
    selectRandomWords() {
        const shuffled = [...this.wordBank].sort(() => Math.random() - 0.5);
        this.words = shuffled.slice(0, Math.min(this.wordCount, this.wordBank.length));
    }
    
    initializeGrid() {
        this.grid = Array(this.gridSize).fill(null).map(() => 
            Array(this.gridSize).fill('')
        );
    }
    
    placeWords() {
        for (const word of this.words) {
            let placed = false;
            let attempts = 0;
            
            while (!placed && attempts < 100) {
                const direction = this.directions[Math.floor(Math.random() * this.directions.length)];
                const startRow = Math.floor(Math.random() * this.gridSize);
                const startCol = Math.floor(Math.random() * this.gridSize);
                
                if (this.canPlaceWord(word, startRow, startCol, direction)) {
                    this.placeWord(word, startRow, startCol, direction);
                    placed = true;
                }
                
                attempts++;
            }
        }
    }
    
    canPlaceWord(word, startRow, startCol, direction) {
        for (let i = 0; i < word.length; i++) {
            const row = startRow + (direction.row * i);
            const col = startCol + (direction.col * i);
            
            if (row < 0 || row >= this.gridSize || col < 0 || col >= this.gridSize) {
                return false;
            }
            
            if (this.grid[row][col] !== '' && this.grid[row][col] !== word[i]) {
                return false;
            }
        }
        
        return true;
    }
    
    placeWord(word, startRow, startCol, direction) {
        const positions = [];
        
        for (let i = 0; i < word.length; i++) {
            const row = startRow + (direction.row * i);
            const col = startCol + (direction.col * i);
            
            this.grid[row][col] = word[i];
            positions.push({ row, col });
        }
        
        this.placedWords.push({
            word,
            positions,
            found: false
        });
    }
    
    fillEmptyCells() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === '') {
                    this.grid[row][col] = letters[Math.floor(Math.random() * letters.length)];
                }
            }
        }
    }
    
    renderGrid() {
        this.gridContainer.innerHTML = '';
        this.gridContainer.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.textContent = this.grid[row][col];
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('mousedown', (e) => this.handleMouseDown(e, row, col));
                cell.addEventListener('mouseenter', (e) => this.handleMouseEnter(e, row, col));
                cell.addEventListener('touchstart', (e) => this.handleTouchStart(e, row, col));
                cell.addEventListener('touchmove', (e) => this.handleTouchMove(e, row, col));
                cell.addEventListener('touchend', (e) => this.handleTouchEnd(e));
                
                this.gridContainer.appendChild(cell);
            }
        }
    }
    
    renderWordList() {
        this.wordsContainer.innerHTML = '';
        
        this.placedWords.forEach((wordObj, index) => {
            const li = document.createElement('li');
            li.textContent = wordObj.word;
            li.dataset.wordIndex = index;
            
            if (wordObj.found) {
                li.classList.add('found');
            }
            
            this.wordsContainer.appendChild(li);
        });
    }
    
    handleMouseDown(e, row, col) {
        e.preventDefault();
        this.startSelection(row, col);
    }
    
    handleMouseEnter(e, row, col) {
        if (this.isSelecting) {
            this.continueSelection(row, col);
        }
    }
    
    handleMouseUp() {
        if (this.isSelecting) {
            this.endSelection();
        }
    }
    
    handleTouchStart(e, row, col) {
        e.preventDefault();
        this.startSelection(row, col);
    }
    
    handleTouchMove(e, row, col) {
        e.preventDefault();
        if (this.isSelecting) {
            this.continueSelection(row, col);
        }
    }
    
    handleTouchEnd(e) {
        e.preventDefault();
        if (this.isSelecting) {
            this.endSelection();
        }
    }
    
    startSelection(row, col) {
        this.isSelecting = true;
        this.selectedCells = [{ row, col }];
        this.selectionStart = { row, col };
        this.updateSelectionDisplay();
    }
    
    continueSelection(row, col) {
        this.selectedCells = this.getSnappedSelection(this.selectionStart, { row, col });
        this.updateSelectionDisplay();
    }
    
    getSnappedSelection(start, end) {
        const rowDiff = end.row - start.row;
        const colDiff = end.col - start.col;
        
        // Determine the direction to snap to
        let direction = { row: 0, col: 0 };
        
        if (Math.abs(rowDiff) === 0 && Math.abs(colDiff) > 0) {
            // Horizontal
            direction.row = 0;
            direction.col = colDiff > 0 ? 1 : -1;
        } else if (Math.abs(colDiff) === 0 && Math.abs(rowDiff) > 0) {
            // Vertical
            direction.row = rowDiff > 0 ? 1 : -1;
            direction.col = 0;
        } else if (Math.abs(rowDiff) === Math.abs(colDiff) && Math.abs(rowDiff) > 0) {
            // Diagonal
            direction.row = rowDiff > 0 ? 1 : -1;
            direction.col = colDiff > 0 ? 1 : -1;
        } else {
            // Not in a straight line - find the closest valid direction
            const rowRatio = Math.abs(rowDiff) / Math.max(Math.abs(rowDiff), Math.abs(colDiff));
            const colRatio = Math.abs(colDiff) / Math.max(Math.abs(rowDiff), Math.abs(colDiff));
            
            if (rowRatio > 0.8) {
                // Mostly vertical
                direction.row = rowDiff > 0 ? 1 : -1;
                direction.col = 0;
            } else if (colRatio > 0.8) {
                // Mostly horizontal
                direction.row = 0;
                direction.col = colDiff > 0 ? 1 : -1;
            } else {
                // Diagonal
                direction.row = rowDiff > 0 ? 1 : -1;
                direction.col = colDiff > 0 ? 1 : -1;
            }
        }
        
        // Generate the snapped selection
        const snappedCells = [];
        let currentRow = start.row;
        let currentCol = start.col;
        
        while (true) {
            snappedCells.push({ row: currentRow, col: currentCol });
            
            currentRow += direction.row;
            currentCol += direction.col;
            
            // Check if we've reached or passed the end position
            const passedRow = direction.row > 0 ? currentRow > end.row : 
                            direction.row < 0 ? currentRow < end.row : true;
            const passedCol = direction.col > 0 ? currentCol > end.col : 
                            direction.col < 0 ? currentCol < end.col : true;
            
            if (passedRow && passedCol) {
                break;
            }
            
            // Stop if we're going out of bounds
            if (currentRow < 0 || currentRow >= this.gridSize || 
                currentCol < 0 || currentCol >= this.gridSize) {
                break;
            }
        }
        
        return snappedCells;
    }
    
    updateSelectionDisplay() {
        const cells = this.gridContainer.querySelectorAll('.grid-cell');
        
        cells.forEach(cell => {
            cell.classList.remove('selecting');
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            if (this.selectedCells.some(selected => selected.row === row && selected.col === col)) {
                cell.classList.add('selecting');
            }
        });
    }
    
    endSelection() {
        this.checkForWord();
        this.clearSelection();
        this.isSelecting = false;
        this.selectionStart = null;
    }
    
    clearSelection() {
        const cells = this.gridContainer.querySelectorAll('.grid-cell');
        cells.forEach(cell => cell.classList.remove('selecting'));
        this.selectedCells = [];
    }
    
    checkForWord() {
        const selectedWord = this.selectedCells
            .map(cell => this.grid[cell.row][cell.col])
            .join('');
        
        const reversedWord = selectedWord.split('').reverse().join('');
        
        for (let i = 0; i < this.placedWords.length; i++) {
            const wordObj = this.placedWords[i];
            
            if (!wordObj.found && (wordObj.word === selectedWord || wordObj.word === reversedWord)) {
                if (this.validateWordPlacement(wordObj, this.selectedCells)) {
                    this.markWordAsFound(wordObj, i);
                    return;
                }
            }
        }
    }
    
    validateWordPlacement(wordObj, selectedCells) {
        if (selectedCells.length !== wordObj.positions.length) {
            return false;
        }
        
        const selectedSet = new Set(
            selectedCells.map(cell => `${cell.row},${cell.col}`)
        );
        
        return wordObj.positions.every(pos => 
            selectedSet.has(`${pos.row},${pos.col}`)
        );
    }
    
    markWordAsFound(wordObj, wordIndex) {
        wordObj.found = true;
        this.foundWords.push(wordObj.word);
        
        wordObj.positions.forEach(pos => {
            const cell = this.gridContainer.querySelector(
                `[data-row="${pos.row}"][data-col="${pos.col}"]`
            );
            if (cell) {
                cell.classList.add('found-word');
            }
        });
        
        const wordListItem = this.wordsContainer.querySelector(
            `[data-word-index="${wordIndex}"]`
        );
        if (wordListItem) {
            wordListItem.classList.add('found');
        }
        
        this.updateStats();
        
        if (this.foundWords.length === this.placedWords.length) {
            this.showMessage('Congratulations! You found all the words!', 'success');
        } else {
            this.showMessage(`Great job! Found "${wordObj.word}"`, 'success');
        }
    }
    
    updateStats() {
        this.foundCount.textContent = this.foundWords.length;
        this.totalCount.textContent = this.placedWords.length;
    }
    
    showMessage(text, type) {
        this.message.textContent = text;
        this.message.className = `message ${type} show`;
        
        setTimeout(() => {
            this.message.classList.remove('show');
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new WordSearchGame();
    game.generateNewGame();
});