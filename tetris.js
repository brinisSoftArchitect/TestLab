class Tetris {
    constructor() {
        this.canvas = document.getElementById('tetris-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.grid = this.createGrid(10, 20);
        this.currentPiece = null;
        this.score = 0;
        this.gameOver = false;
        this.pieces = [
            // I
            {
                matrix: [
                    [0, 0, 0, 0],
                    [1, 1, 1, 1],
                    [0, 0, 0, 0],
                    [0, 0, 0, 0]
                ],
                color: 'cyan'
            },
            // O
            {
                matrix: [
                    [1, 1],
                    [1, 1]
                ],
                color: 'yellow'
            },
            // T
            {
                matrix: [
                    [0, 1, 0],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: 'purple'
            },
            // S
            {
                matrix: [
                    [0, 1, 1],
                    [1, 1, 0],
                    [0, 0, 0]
                ],
                color: 'green'
            },
            // Z
            {
                matrix: [
                    [1, 1, 0],
                    [0, 1, 1],
                    [0, 0, 0]
                ],
                color: 'red'
            },
            // J
            {
                matrix: [
                    [1, 0, 0],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: 'blue'
            },
            // L
            {
                matrix: [
                    [0, 0, 1],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: 'orange'
            },
            // Plus (+)
            {
                matrix: [
                    [0, 1, 0],
                    [1, 1, 1],
                    [0, 1, 0]
                ],
                color: 'pink'
            },
            // U
            {
                matrix: [
                    [1, 0, 1],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: 'brown'
            },
            // X
            {
                matrix: [
                    [1, 0, 1],
                    [0, 1, 0],
                    [1, 0, 1]
                ],
                color: 'gray'
            }
        ];
        this.spawnPiece();
        this.draw();
        this.gameLoop();
    }

    createGrid(width, height) {
        let grid = [];
        for (let y = 0; y < height; y++) {
            grid.push(new Array(width).fill(0));
        }
        return grid;
    }

    spawnPiece() {
        let randomIndex = Math.floor(Math.random() * this.pieces.length);
        this.currentPiece = {
            ...this.pieces[randomIndex],
            x: Math.floor(this.grid[0].length / 2) - 1,
            y: 0
        };
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Draw grid
        for (let y = 0; y < this.grid.length; y++) {
            for (let x = 0; x < this.grid[y].length; x++) {
                if (this.grid[y][x] !== 0) {
                    this.ctx.fillStyle = this.grid[y][x];
                    this.ctx.fillRect(x * 30, y * 30, 30, 30);
                    this.ctx.strokeRect(x * 30, y * 30, 30, 30);
                }
            }
        }
        // Draw current piece
        if (this.currentPiece) {
            this.ctx.fillStyle = this.currentPiece.color;
            for (let y = 0; y < this.currentPiece.matrix.length; y++) {
                for (let x = 0; x < this.currentPiece.matrix[y].length; x++) {
                    if (this.currentPiece.matrix[y][x]) {
                        this.ctx.fillRect((this.currentPiece.x + x) * 30, (this.currentPiece.y + y) * 30, 30, 30);
                        this.ctx.strokeRect((this.currentPiece.x + x) * 30, (this.currentPiece.y + y) * 30, 30, 30);
                    }
                }
            }
        }
    }

    movePiece(dx, dy) {
        this.currentPiece.x += dx;
        this.currentPiece.y += dy;
        if (this.collide()) {
            this.currentPiece.x -= dx;
            this.currentPiece.y -= dy;
            if (dy > 0) {
                this.lockPiece();
            }
        }
    }

    collide() {
        for (let y = 0; y < this.currentPiece.matrix.length; y++) {
            for (let x = 0; x < this.currentPiece.matrix[y].length; x++) {
                if (this.currentPiece.matrix[y][x] !== 0) {
                    let newX = this.currentPiece.x + x;
                    let newY = this.currentPiece.y + y;
                    if (newX < 0 || newX >= this.grid[0].length || newY >= this.grid.length || (newY >= 0 && this.grid[newY][newX] !== 0)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    lockPiece() {
        for (let y = 0; y < this.currentPiece.matrix.length; y++) {
            for (let x = 0; x < this.currentPiece.matrix[y].length; x++) {
                if (this.currentPiece.matrix[y][x] !== 0) {
                    this.grid[this.currentPiece.y + y][this.currentPiece.x + x] = this.currentPiece.color;
                }
            }
        }
        this.clearLines();
        this.spawnPiece();
        if (this.collide()) {
            this.gameOver = true;
        }
    }

    clearLines() {
        for (let y = this.grid.length - 1; y >= 0; y--) {
            if (this.grid[y].every(cell => cell !== 0)) {
                this.grid.splice(y, 1);
                this.grid.unshift(new Array(this.grid[0].length).fill(0));
                this.score += 100;
                y++;
            }
        }
    }

    rotatePiece() {
        let rotated = [];
        for (let x = 0; x < this.currentPiece.matrix[0].length; x++) {
            rotated.push([]);
            for (let y = this.currentPiece.matrix.length - 1; y >= 0; y--) {
                rotated[x].push(this.currentPiece.matrix[y][x]);
            }
        }
        this.currentPiece.matrix = rotated;
        if (this.collide()) {
            // Rotate back if collide
            for (let x = 0; x < this.currentPiece.matrix.length; x++) {
                rotated[x] = [];
                for (let y = this.currentPiece.matrix[0].length - 1; y >= 0; y--) {
                    rotated[x].push(this.currentPiece.matrix[y][x]);
                }
            }
            this.currentPiece.matrix = rotated;
        }
    }

    gameLoop() {
        if (!this.gameOver) {
            this.movePiece(0, 1);
            this.draw();
            setTimeout(() => this.gameLoop(), 500);
        }
    }
}

// Event listeners
window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        tetris.movePiece(-1, 0);
    } else if (e.key === 'ArrowRight') {
        tetris.movePiece(1, 0);
    } else if (e.key === 'ArrowDown') {
        tetris.movePiece(0, 1);
    } else if (e.key === 'ArrowUp') {
        tetris.rotatePiece();
    }
});

const tetris = new Tetris();