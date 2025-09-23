import { Application, Graphics, Container } from 'pixi.js'
import tapTapLogin from './taptapLogin.js'

class SnakeGame {
  constructor() {
    this.GRID_SIZE = 20
    this.CANVAS_WIDTH = 600
    this.CANVAS_HEIGHT = 400
    this.COLS = this.CANVAS_WIDTH / this.GRID_SIZE
    this.ROWS = this.CANVAS_HEIGHT / this.GRID_SIZE
    
    this.snake = [{ x: 5, y: 5 }]
    this.direction = { x: 0, y: 0 }
    this.food = { x: 10, y: 10 }
    this.score = 0
    this.gameOver = false
    this.gameStarted = false
    this.gameStartTime = 0
    
    this.lastMoveTime = 0
    this.moveInterval = 200 // 毫秒
  }
  
  async init() {
    try {
      // 创建PIXI应用
      this.app = new Application()
      
      await this.app.init({
        width: this.CANVAS_WIDTH,
        height: this.CANVAS_HEIGHT,
        backgroundColor: 0x000000
      })
      
      // 添加到DOM
      const container = document.getElementById('game-canvas')
      if (!container) {
        console.error('游戏容器不存在!')
        return
      }
      container.appendChild(this.app.canvas)
      
      // 创建游戏容器
      this.gameContainer = new Container()
      this.app.stage.addChild(this.gameContainer)
      
      // 设置控制
      this.setupControls()
      
      // 生成食物
      this.generateFood()
      
      // 开始游戏循环
      this.app.ticker.add((deltaTime) => this.gameLoop(deltaTime))
      
      // 渲染初始状态
      this.render()
      
      console.log('游戏初始化成功!')
      
    } catch (error) {
      console.error('游戏初始化失败:', error)
    }
  }
  
  render() {
    // 清除旧图形
    this.gameContainer.removeChildren()
    
    // 画蛇
    this.snake.forEach((segment, index) => {
      const rect = new Graphics()
      rect.rect(segment.x * this.GRID_SIZE, segment.y * this.GRID_SIZE, this.GRID_SIZE - 2, this.GRID_SIZE - 2)
      rect.fill(index === 0 ? 0x00ff00 : 0x90EE90)
      this.gameContainer.addChild(rect)
    })
    
    // 画食物
    const foodRect = new Graphics()
    foodRect.circle(this.food.x * this.GRID_SIZE + this.GRID_SIZE/2, this.food.y * this.GRID_SIZE + this.GRID_SIZE/2, this.GRID_SIZE/2 - 2)
    foodRect.fill(0xff0000)
    this.gameContainer.addChild(foodRect)
  }
  
  setupControls() {
    window.addEventListener('keydown', (e) => {
      if (this.gameOver) return
      
      switch(e.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
          if (this.direction.y !== 1) {
            this.direction = { x: 0, y: -1 }
            if (!this.gameStarted) {
              this.gameStarted = true
              this.gameStartTime = Date.now()
            }
          }
          break
        case 's':
        case 'S':
        case 'ArrowDown':
          if (this.direction.y !== -1) {
            this.direction = { x: 0, y: 1 }
            if (!this.gameStarted) {
              this.gameStarted = true
              this.gameStartTime = Date.now()
            }
          }
          break
        case 'a':
        case 'A':
        case 'ArrowLeft':
          if (this.direction.x !== 1) {
            this.direction = { x: -1, y: 0 }
            if (!this.gameStarted) {
              this.gameStarted = true
              this.gameStartTime = Date.now()
            }
          }
          break
        case 'd':
        case 'D':
        case 'ArrowRight':
          if (this.direction.x !== -1) {
            this.direction = { x: 1, y: 0 }
            if (!this.gameStarted) {
              this.gameStarted = true
              this.gameStartTime = Date.now()
            }
          }
          break
      }
    })
    
    // 触摸控制
    let touchStartX = 0
    let touchStartY = 0
    
    this.app.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    })
    
    this.app.canvas.addEventListener('touchend', (e) => {
      e.preventDefault()
      if (this.gameOver) return
      
      const touchEndX = e.changedTouches[0].clientX
      const touchEndY = e.changedTouches[0].clientY
      
      const deltaX = touchEndX - touchStartX
      const deltaY = touchEndY - touchStartY
      
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // 水平滑动
        if (deltaX > 30 && this.direction.x !== -1) {
          this.direction = { x: 1, y: 0 }
          if (!this.gameStarted) {
            this.gameStarted = true
            this.gameStartTime = Date.now()
          }
        } else if (deltaX < -30 && this.direction.x !== 1) {
          this.direction = { x: -1, y: 0 }
          if (!this.gameStarted) {
            this.gameStarted = true
            this.gameStartTime = Date.now()
          }
        }
      } else {
        // 垂直滑动
        if (deltaY > 30 && this.direction.y !== -1) {
          this.direction = { x: 0, y: 1 }
          if (!this.gameStarted) {
            this.gameStarted = true
            this.gameStartTime = Date.now()
          }
        } else if (deltaY < -30 && this.direction.y !== 1) {
          this.direction = { x: 0, y: -1 }
          if (!this.gameStarted) {
            this.gameStarted = true
            this.gameStartTime = Date.now()
          }
        }
      }
    })
  }
  
  gameLoop(deltaTime) {
    if (this.gameOver || !this.gameStarted) return
    if (this.direction.x === 0 && this.direction.y === 0) return
    
    const currentTime = Date.now()
    if (currentTime - this.lastMoveTime < this.moveInterval) return
    
    this.lastMoveTime = currentTime
    
    // 移动蛇头
    const head = { ...this.snake[0] }
    head.x += this.direction.x
    head.y += this.direction.y
    
    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= this.COLS || head.y < 0 || head.y >= this.ROWS) {
      this.endGame()
      return
    }
    
    // 检查自身碰撞
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.endGame()
      return
    }
    
    this.snake.unshift(head)
    
    // 检查是否吃到食物
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10
      document.getElementById('score').textContent = this.score
      this.generateFood()
      
      // 增加游戏速度
      if (this.moveInterval > 80) {
        this.moveInterval = Math.max(80, this.moveInterval - 5)
      }
    } else {
      this.snake.pop()
    }
    
    this.render()
  }
  
  generateFood() {
    do {
      this.food = {
        x: Math.floor(Math.random() * this.COLS),
        y: Math.floor(Math.random() * this.ROWS)
      }
    } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y))
  }
  
  endGame() {
    this.gameOver = true
    document.getElementById('final-score').textContent = this.score
    document.getElementById('game-over').style.display = 'block'
    
    // 上报游戏数据到TapTap
    this.reportGameScore()
  }

  // 上报游戏分数到TapTap
  async reportGameScore() {
    try {
      if (tapTapLogin.getLoginStatus()) {
        await tapTapLogin.reportGameData({
          game: 'snake',
          score: this.score,
          timestamp: Date.now(),
          duration: Math.floor((Date.now() - this.gameStartTime) / 1000)
        })
      }
    } catch (error) {
      console.error('上报游戏数据失败:', error)
    }
  }
  
  restart() {
    // 隐藏游戏结束界面
    document.getElementById('game-over').style.display = 'none'
    
    // 重置游戏状态
    this.snake = [{ x: 5, y: 5 }]
    this.direction = { x: 0, y: 0 }
    this.score = 0
    this.gameOver = false
    this.gameStarted = false
    this.gameStartTime = 0
    this.moveInterval = 200
    
    // 更新显示
    document.getElementById('score').textContent = '0'
    
    // 重新生成食物
    this.generateFood()
    
    // 重新渲染
    this.render()
  }
}

// 全局变量
let game = null

// TapTap登录处理
async function handleTapTapLogin() {
  const loginStatus = document.getElementById('login-status')
  const userInfo = document.getElementById('user-info')
  const userAvatar = document.getElementById('user-avatar')
  const userNickname = document.getElementById('user-nickname')
  const userId = document.getElementById('user-id')
  const loginError = document.getElementById('login-error')
  const loginButtons = document.getElementById('login-buttons')

  try {
    // 执行TapTap登录
    const result = await tapTapLogin.initLogin()
    
    if (result.success && result.userInfo) {
      // 登录成功
      loginStatus.innerHTML = '<div style="color: #4CAF50;">✓ 登录成功</div>'
      
      // 显示用户信息
      userAvatar.src = result.userInfo.avatar
      userNickname.textContent = result.userInfo.nickname
      userId.textContent = `ID: ${result.userInfo.openid.substring(0, 8)}`
      
      userInfo.classList.remove('hidden')
      loginButtons.classList.remove('hidden')
      
      console.log('TapTap登录成功:', result.userInfo)
    } else {
      // 登录失败或非TapTap环境
      loginStatus.innerHTML = '未检测到TapTap环境'
      loginError.textContent = result.message || '登录失败'
      loginError.classList.remove('hidden')
      loginButtons.classList.remove('hidden')
    }
  } catch (error) {
    console.error('TapTap登录异常:', error)
    loginStatus.innerHTML = '登录发生异常'
    loginError.textContent = error.message
    loginError.classList.remove('hidden')
    loginButtons.classList.remove('hidden')
  }
}

// 进入游戏
async function enterGame() {
  try {
    // 隐藏登录界面
    document.getElementById('login-overlay').style.display = 'none'
    
    // 显示游戏界面
    const gameMain = document.getElementById('game-main')
    gameMain.style.display = 'block'
    
    // 显示用户信息
    if (tapTapLogin.getLoginStatus()) {
      const userInfo = tapTapLogin.getUserInfo()
      document.getElementById('current-player').textContent = userInfo.nickname
      document.getElementById('player-info').classList.remove('hidden')
    } else {
      document.getElementById('current-player').textContent = '游客'
      document.getElementById('player-info').classList.remove('hidden')
    }
    
    // 启动游戏
    await startGame()
  } catch (error) {
    console.error('进入游戏失败:', error)
  }
}

// 跳过登录（游客模式）
function skipLogin() {
  enterGame()
}

// 创建和启动游戏
async function startGame() {
  try {
    game = new SnakeGame()
    await game.init() // 初始化游戏
    window.game = game // 全局引用，供HTML调用
    console.log('游戏启动成功!')
  } catch (error) {
    console.error('游戏启动失败:', error)
  }
}

// 暴露全局函数供HTML调用
window.enterGame = enterGame
window.skipLogin = skipLogin

// 页面加载完成后自动开始TapTap登录流程
document.addEventListener('DOMContentLoaded', () => {
  console.log('开始TapTap登录流程...')
  handleTapTapLogin()
})