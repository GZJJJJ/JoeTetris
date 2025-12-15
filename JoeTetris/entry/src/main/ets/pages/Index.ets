import { GameController, COLORS } from './GameModel';

const BLOCK_SIZE = 22;
const BOARD_WIDTH = BLOCK_SIZE * 10;
const BOARD_HEIGHT = BLOCK_SIZE * 20;

@Entry
@Component
struct Index {
  private game: GameController = new GameController();
  private timerId: number = -1;

  @State renderGrid: number[][] = [];
  @State score: number = 0;
  @State isGameOver: boolean = false;
  @State isPaused: boolean = true;

  aboutToAppear() {
    this.game.resetGrid();
    this.game.spawnPiece();
    this.refreshUI();
  }

  aboutToDisappear() {
    this.stopGame();
  }

  gameTick() {
    if (this.isGameOver || this.isPaused) return;

    if (!this.game.checkCollision(this.game.currentX, this.game.currentY + 1, this.game.currentShape)) {
      this.game.currentY++;
    } else {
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
    if (this.timerId !== -1) clearInterval(this.timerId);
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

  build() {
    Scroll() {
      Column() {
        // --- 顶部信息栏 ---
        Row() {
          Text("RISC-V Tetris")
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(Color.White)
          Blank()
          Text(`得分: ${this.score}`)
            .fontSize(20)
            .fontColor('#00E0FF')
        }
        .width('90%')
        .padding({ top: 15, bottom: 10 })

        // --- 游戏主区域 ---
        Stack() {
          Rect()
            .width(BOARD_WIDTH)
            .height(BOARD_HEIGHT)
            .fill('#1C1C1C')
            .stroke('#444')
            .strokeWidth(2)

          Column() {
            ForEach(this.renderGrid, (row: number[]) => {
              Row() {
                ForEach(row, (colorId: number) => {
                  Rect()
                    .width(BLOCK_SIZE)
                    .height(BLOCK_SIZE)
                    .fill(COLORS[colorId])
                    .stroke('#2A2A2A')
                    .strokeWidth(1)
                })
              }
            })
          }
          .width(BOARD_WIDTH)
          .height(BOARD_HEIGHT)

          if (this.isGameOver) {
            Column() {
              Text("GAME OVER").fontSize(30).fontColor(Color.Red).fontWeight(FontWeight.Bold)
              Button("重来")
                .margin({ top: 10 })
                .onClick(() => {
                  this.game = new GameController();
                  this.game.spawnPiece();
                  this.score = 0;
                  this.startGame();
                })
            }
            .width(BOARD_WIDTH)
            .height(BOARD_HEIGHT)
            .backgroundColor('#CC000000')
            .justifyContent(FlexAlign.Center)
          }
        }
        .margin({ bottom: 10 })

        // --- 控制按钮区 ---
        Column() {
          Button(this.isPaused ? "开始游戏" : "暂停")
            .onClick(() => {
              if (this.isPaused) this.startGame();
              else this.stopGame();
            })
            .width(140)
            .height(40)
            .backgroundColor(this.isPaused ? '#007DFF' : '#555')
            .margin({ bottom: 10 })

          // 方向盘
          Grid() {
            // 第一行
            GridItem()
            GridItem() {
              Button("旋转").type(ButtonType.Circle).width(60).height(60)
                .backgroundColor('#8855FF').onClick(() => this.rotateBlock())
            }
            GridItem()

            // 第二行
            GridItem() {
              Button("←").type(ButtonType.Circle).width(60).height(60)
                .backgroundColor('#444').onClick(() => this.moveLeft())
            }
            GridItem() {
              Button("↓").type(ButtonType.Circle).width(60).height(60)
                .backgroundColor('#444').onClick(() => this.dropFast())
            }
            GridItem() {
              Button("→").type(ButtonType.Circle).width(60).height(60)
                .backgroundColor('#444').onClick(() => this.moveRight())
            }
          }
          .columnsTemplate('1fr 1fr 1fr')
          .rowsTemplate('1fr 1fr')
          .width(240)
          .height(130)
        }
        .padding({ bottom: 50 })
      }
      .width('100%')
      .justifyContent(FlexAlign.Start) // 顶部对齐
    }
    .width('100%')
    .height('100%')
    .scrollBar(BarState.Off) // 隐藏滚动条
    .align(Alignment.Top) // Scroll 内容顶端对齐
    .backgroundColor('#0D0D0D')
  }
}