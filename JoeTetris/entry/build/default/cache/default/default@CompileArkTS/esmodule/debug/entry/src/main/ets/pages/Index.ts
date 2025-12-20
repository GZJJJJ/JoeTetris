if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
    game?: GameController;
    timerId?: number;
    renderGrid?: number[][];
    score?: number;
    isGameOver?: boolean;
    isPaused?: boolean;
}
import { GameController, COLORS } from "@bundle:com.example.joetetris/entry/ets/pages/GameModel";
const BLOCK_SIZE = 22;
const BOARD_WIDTH = BLOCK_SIZE * 10;
const BOARD_HEIGHT = BLOCK_SIZE * 20;
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.game = new GameController();
        this.timerId = -1;
        this.__renderGrid = new ObservedPropertyObjectPU([], this, "renderGrid");
        this.__score = new ObservedPropertySimplePU(0, this, "score");
        this.__isGameOver = new ObservedPropertySimplePU(false, this, "isGameOver");
        this.__isPaused = new ObservedPropertySimplePU(true, this, "isPaused");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
        if (params.game !== undefined) {
            this.game = params.game;
        }
        if (params.timerId !== undefined) {
            this.timerId = params.timerId;
        }
        if (params.renderGrid !== undefined) {
            this.renderGrid = params.renderGrid;
        }
        if (params.score !== undefined) {
            this.score = params.score;
        }
        if (params.isGameOver !== undefined) {
            this.isGameOver = params.isGameOver;
        }
        if (params.isPaused !== undefined) {
            this.isPaused = params.isPaused;
        }
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__renderGrid.purgeDependencyOnElmtId(rmElmtId);
        this.__score.purgeDependencyOnElmtId(rmElmtId);
        this.__isGameOver.purgeDependencyOnElmtId(rmElmtId);
        this.__isPaused.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__renderGrid.aboutToBeDeleted();
        this.__score.aboutToBeDeleted();
        this.__isGameOver.aboutToBeDeleted();
        this.__isPaused.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private game: GameController;
    private timerId: number;
    private __renderGrid: ObservedPropertyObjectPU<number[][]>;
    get renderGrid() {
        return this.__renderGrid.get();
    }
    set renderGrid(newValue: number[][]) {
        this.__renderGrid.set(newValue);
    }
    private __score: ObservedPropertySimplePU<number>;
    get score() {
        return this.__score.get();
    }
    set score(newValue: number) {
        this.__score.set(newValue);
    }
    private __isGameOver: ObservedPropertySimplePU<boolean>;
    get isGameOver() {
        return this.__isGameOver.get();
    }
    set isGameOver(newValue: boolean) {
        this.__isGameOver.set(newValue);
    }
    private __isPaused: ObservedPropertySimplePU<boolean>;
    get isPaused() {
        return this.__isPaused.get();
    }
    set isPaused(newValue: boolean) {
        this.__isPaused.set(newValue);
    }
    aboutToAppear() {
        this.game.resetGrid();
        this.game.spawnPiece();
        this.refreshUI();
    }
    aboutToDisappear() {
        this.stopGame();
    }
    gameTick() {
        if (this.isGameOver || this.isPaused)
            return;
        if (!this.game.checkCollision(this.game.currentX, this.game.currentY + 1, this.game.currentShape)) {
            this.game.currentY++;
        }
        else {
            this.game.lockPiece();
            const cleared = this.game.clearLines();
            if (cleared > 0) {
                this.score += cleared * 100;
            }
            if (!this.game.spawnPiece()) {
                this.isGameOver = true;
                this.stopGame();
            }
        }
        this.refreshUI();
    }
    refreshUI() {
        this.renderGrid = this.game.getRenderGrid();
    }
    startGame() {
        if (this.timerId !== -1)
            clearInterval(this.timerId);
        this.isPaused = false;
        this.isGameOver = false;
        this.timerId = setInterval(() => {
            this.gameTick();
        }, 500);
    }
    stopGame() {
        clearInterval(this.timerId);
        this.timerId = -1;
        this.isPaused = true;
    }
    moveLeft() {
        if (!this.isPaused && !this.isGameOver) {
            if (!this.game.checkCollision(this.game.currentX - 1, this.game.currentY, this.game.currentShape)) {
                this.game.currentX--;
                this.refreshUI();
            }
        }
    }
    moveRight() {
        if (!this.isPaused && !this.isGameOver) {
            if (!this.game.checkCollision(this.game.currentX + 1, this.game.currentY, this.game.currentShape)) {
                this.game.currentX++;
                this.refreshUI();
            }
        }
    }
    rotateBlock() {
        if (!this.isPaused && !this.isGameOver) {
            this.game.rotateShape();
            this.refreshUI();
        }
    }
    dropFast() {
        if (!this.isPaused && !this.isGameOver) {
            this.gameTick();
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.scrollBar(BarState.Off);
            Scroll.align(Alignment.Top);
            Scroll.backgroundColor('#0D0D0D');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // --- 顶部信息栏 ---
            Row.create();
            // --- 顶部信息栏 ---
            Row.width('90%');
            // --- 顶部信息栏 ---
            Row.padding({ top: 15, bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create("RISC-V Tetris");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(Color.White);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`得分: ${this.score}`);
            Text.fontSize(20);
            Text.fontColor('#00E0FF');
        }, Text);
        Text.pop();
        // --- 顶部信息栏 ---
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // --- 游戏主区域 ---
            Stack.create();
            // --- 游戏主区域 ---
            Stack.margin({ bottom: 10 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Rect.create();
            Rect.width(BOARD_WIDTH);
            Rect.height(BOARD_HEIGHT);
            Rect.fill('#1C1C1C');
            Rect.stroke('#444');
            Rect.strokeWidth(2);
        }, Rect);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(BOARD_WIDTH);
            Column.height(BOARD_HEIGHT);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const row = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const colorId = _item;
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Rect.create();
                            Rect.width(BLOCK_SIZE);
                            Rect.height(BLOCK_SIZE);
                            Rect.fill(COLORS[colorId]);
                            Rect.stroke('#2A2A2A');
                            Rect.strokeWidth(1);
                        }, Rect);
                    };
                    this.forEachUpdateFunction(elmtId, row, forEachItemGenFunction);
                }, ForEach);
                ForEach.pop();
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, this.renderGrid, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isGameOver) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(BOARD_WIDTH);
                        Column.height(BOARD_HEIGHT);
                        Column.backgroundColor('#CC000000');
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create("GAME OVER");
                        Text.fontSize(30);
                        Text.fontColor(Color.Red);
                        Text.fontWeight(FontWeight.Bold);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel("重来");
                        Button.margin({ top: 10 });
                        Button.onClick(() => {
                            this.game = new GameController();
                            this.game.spawnPiece();
                            this.score = 0;
                            this.startGame();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        // --- 游戏主区域 ---
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // --- 控制按钮区 ---
            Column.create();
            // --- 控制按钮区 ---
            Column.padding({ bottom: 50 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isPaused ? "开始游戏" : "暂停");
            Button.onClick(() => {
                if (this.isPaused)
                    this.startGame();
                else
                    this.stopGame();
            });
            Button.width(140);
            Button.height(40);
            Button.backgroundColor(this.isPaused ? '#007DFF' : '#555');
            Button.margin({ bottom: 10 });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 方向盘
            Grid.create();
            // 方向盘
            Grid.columnsTemplate('1fr 1fr 1fr');
            // 方向盘
            Grid.rowsTemplate('1fr 1fr');
            // 方向盘
            Grid.width(240);
            // 方向盘
            Grid.height(130);
        }, Grid);
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                // 第一行
                GridItem.pop();
            };
            observedDeepRender();
        }
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Button.createWithLabel("旋转");
                    Button.type(ButtonType.Circle);
                    Button.width(60);
                    Button.height(60);
                    Button.backgroundColor('#8855FF');
                    Button.onClick(() => this.rotateBlock());
                }, Button);
                Button.pop();
                GridItem.pop();
            };
            observedDeepRender();
        }
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                GridItem.pop();
            };
            observedDeepRender();
        }
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Button.createWithLabel("←");
                    Button.type(ButtonType.Circle);
                    Button.width(60);
                    Button.height(60);
                    Button.backgroundColor('#444');
                    Button.onClick(() => this.moveLeft());
                }, Button);
                Button.pop();
                // 第二行
                GridItem.pop();
            };
            observedDeepRender();
        }
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Button.createWithLabel("↓");
                    Button.type(ButtonType.Circle);
                    Button.width(60);
                    Button.height(60);
                    Button.backgroundColor('#444');
                    Button.onClick(() => this.dropFast());
                }, Button);
                Button.pop();
                GridItem.pop();
            };
            observedDeepRender();
        }
        {
            const itemCreation2 = (elmtId, isInitialRender) => {
                GridItem.create(() => { }, false);
            };
            const observedDeepRender = () => {
                this.observeComponentCreation2(itemCreation2, GridItem);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Button.createWithLabel("→");
                    Button.type(ButtonType.Circle);
                    Button.width(60);
                    Button.height(60);
                    Button.backgroundColor('#444');
                    Button.onClick(() => this.moveRight());
                }, Button);
                Button.pop();
                GridItem.pop();
            };
            observedDeepRender();
        }
        // 方向盘
        Grid.pop();
        // --- 控制按钮区 ---
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Index";
    }
}
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.example.joetetris", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false" });
