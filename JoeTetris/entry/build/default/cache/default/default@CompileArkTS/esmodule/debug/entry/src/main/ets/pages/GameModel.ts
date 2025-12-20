// 定义方块形状 (I, J, L, O, S, T, Z)
export const SHAPES = [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[2, 0, 0], [2, 2, 2], [0, 0, 0]],
    [[0, 0, 3], [3, 3, 3], [0, 0, 0]],
    [[4, 4], [4, 4]],
    [[0, 5, 5], [5, 5, 0], [0, 0, 0]],
    [[0, 6, 0], [6, 6, 6], [0, 0, 0]],
    [[7, 7, 0], [0, 7, 7], [0, 0, 0]] // Z
];
export const COLORS = [
    '#1C1C1C',
    '#00F0F0',
    '#0000F0',
    '#F0A000',
    '#F0F000',
    '#00F000',
    '#A000F0',
    '#F00000' // 7: Z - 红色
];
export class GameController {
    rows: number = 20;
    cols: number = 10;
    grid: number[][] = [];
    // 当前方块属性
    currentShape: number[][] = [];
    currentX: number = 0;
    currentY: number = 0;
    currentColor: number = 0;
    constructor() {
        this.resetGrid();
    }
    // 初始化空白网格
    resetGrid() {
        this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    }
    // 生成新方块
    spawnPiece(): boolean {
        const typeIdx = Math.floor(Math.random() * SHAPES.length);
        this.currentShape = SHAPES[typeIdx];
        this.currentColor = typeIdx + 1;
        this.currentX = Math.floor((this.cols - this.currentShape[0].length) / 2);
        this.currentY = 0;
        // 如果生成出来就碰撞了，游戏结束
        if (this.checkCollision(this.currentX, this.currentY, this.currentShape)) {
            return false;
        }
        return true;
    }
    // 碰撞检测
    checkCollision(x: number, y: number, shape: number[][]): boolean {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c] !== 0) {
                    const newX = x + c;
                    const newY = y + r;
                    // 边界检查 & 堆叠检查
                    if (newX < 0 || newX >= this.cols || newY >= this.rows ||
                        (newY >= 0 && this.grid[newY][newX] !== 0)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    // 旋转方块
    rotateShape() {
        const newShape = this.currentShape[0].map((val, index) => this.currentShape.map(row => row[index]).reverse());
        if (!this.checkCollision(this.currentX, this.currentY, newShape)) {
            this.currentShape = newShape;
        }
    }
    // 锁定方块到网格
    lockPiece() {
        for (let r = 0; r < this.currentShape.length; r++) {
            for (let c = 0; c < this.currentShape[r].length; c++) {
                if (this.currentShape[r][c] !== 0) {
                    if (this.currentY + r >= 0) {
                        this.grid[this.currentY + r][this.currentX + c] = this.currentColor;
                    }
                }
            }
        }
    }
    // 消除行
    clearLines(): number {
        let linesCleared = 0;
        for (let r = this.rows - 1; r >= 0; r--) {
            if (this.grid[r].every(cell => cell !== 0)) {
                this.grid.splice(r, 1);
                this.grid.unshift(Array(this.cols).fill(0));
                linesCleared++;
                r++; // 重新检查当前行（因为上面的掉下来了）
            }
        }
        return linesCleared;
    }
    // 获取用于渲染的完整视图（网格 + 当前下落的方块）
    getRenderGrid(): number[][] {
        // 深拷贝当前网格
        const renderGrid = this.grid.map(row => [...row]);
        // 叠加当前方块
        for (let r = 0; r < this.currentShape.length; r++) {
            for (let c = 0; c < this.currentShape[r].length; c++) {
                if (this.currentShape[r][c] !== 0) {
                    const drawX = this.currentX + c;
                    const drawY = this.currentY + r;
                    if (drawY >= 0 && drawY < this.rows && drawX >= 0 && drawX < this.cols) {
                        renderGrid[drawY][drawX] = this.currentColor;
                    }
                }
            }
        }
        return renderGrid;
    }
}
