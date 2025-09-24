/**
 * TapTap小游戏登录模块
 * 基于通用小游戏登录流程实现
 */

class TapTapLogin {
  constructor() {
    this.isLoggedIn = false
    this.userInfo = null
    this.loginToken = null
  }

  /**
   * 检查是否在TapTap小游戏环境中运行
   */
  isTapTapEnvironment() {
    // 检查TapTap小游戏环境标识
    return (
      typeof window !== 'undefined' &&
      (window.TapTap || 
       window.taptap || 
       window.navigator.userAgent.includes('TapTap') ||
       // 开发环境模拟
       window.location.hostname === 'localhost' ||
       window.location.hostname === '127.0.0.1')
    )
  }

  /**
   * 初始化TapTap登录
   */
  async initLogin() {
    return new Promise((resolve, reject) => {
      try {
        // 检查环境
        if (!this.isTapTapEnvironment()) {
          console.log('非TapTap环境，跳过登录')
          resolve({ success: false, message: '非TapTap环境' })
          return
        }

        console.log('开始TapTap登录流程...')

        // 模拟TapTap登录API调用
        // 实际开发中，这里应该调用TapTap提供的登录接口
        this.performLogin()
          .then(result => {
            if (result.success) {
              this.isLoggedIn = true
              this.userInfo = result.userInfo
              this.loginToken = result.token
              console.log('TapTap登录成功:', this.userInfo)
              resolve(result)
            } else {
              console.error('TapTap登录失败:', result.message)
              reject(new Error(result.message))
            }
          })
          .catch(error => {
            console.error('TapTap登录异常:', error)
            reject(error)
          })

      } catch (error) {
        console.error('TapTap登录初始化失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 执行登录操作
   * 在实际项目中，这里应该调用TapTap提供的具体API
   */
  async performLogin() {
    return new Promise((resolve) => {
      // 模拟API调用延迟
      setTimeout(() => {
        // 在真实环境中，这里应该是：
        // 1. 调用 TapTap.login() 或类似接口
        // 2. 获取用户授权
        // 3. 获取临时登录凭证
        // 4. 与服务器交换session_key和openid
        // 5. 获取用户基本信息

        if (this.isTapTapEnvironment()) {
          // 模拟成功登录
          resolve({
            success: true,
            userInfo: {
              openid: 'mock_openid_' + Math.random().toString(36).substr(2, 9),
              nickname: '玩家' + Math.floor(Math.random() * 10000),
              avatar: 'https://via.placeholder.com/64x64/00ff00/ffffff?text=T',
              unionid: 'mock_unionid_' + Math.random().toString(36).substr(2, 9)
            },
            token: 'mock_token_' + Math.random().toString(36).substr(2, 16),
            sessionKey: 'mock_session_' + Math.random().toString(36).substr(2, 16)
          })
        } else {
          resolve({
            success: false,
            message: '非TapTap环境'
          })
        }
      }, 1500) // 模拟1.5秒的登录过程
    })
  }

  /**
   * 获取用户信息
   */
  getUserInfo() {
    return this.userInfo
  }

  /**
   * 获取登录状态
   */
  getLoginStatus() {
    return this.isLoggedIn
  }

  /**
   * 获取登录令牌
   */
  getToken() {
    return this.loginToken
  }

  /**
   * 登出
   */
  logout() {
    this.isLoggedIn = false
    this.userInfo = null
    this.loginToken = null
    console.log('已登出TapTap账户')
  }

  /**
   * 上报游戏数据到TapTap（可选功能）
   */
  async reportGameData(data) {
    if (!this.isLoggedIn) {
      console.warn('未登录，无法上报游戏数据')
      return false
    }

    try {
      // 在实际项目中，这里应该调用TapTap的数据上报接口
      console.log('上报游戏数据到TapTap:', data)
      
      // 模拟API调用
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(true)
        }, 500)
      })
    } catch (error) {
      console.error('上报游戏数据失败:', error)
      return false
    }
  }

  /**
   * 初始化排行榜管理器
   */
  initLeaderboard() {
    try {
      if (window.tap && window.tap.getLeaderboardManager) {
        this.leaderboardManager = window.tap.getLeaderboardManager()
        console.log("TapTap排行榜管理器初始化成功")
        return true
      } else {
        console.warn("TapTap SDK未加载或不支持排行榜功能")
        return false
      }
    } catch (error) {
      console.error("初始化排行榜管理器失败:", error)
      return false
    }
  }

  /**
   * 提交分数到TapTap排行榜
   */
  async submitScore(score, gameMode = 'default') {
    if (!this.isLoggedIn) {
      console.warn('未登录，无法提交分数到排行榜')
      return { success: false, message: '未登录' }
    }

    try {
      // 初始化排行榜管理器
      if (!this.leaderboardManager) {
        if (!this.initLeaderboard()) {
          return { success: false, message: '排行榜功能不可用' }
        }
      }

      console.log('提交分数到TapTap排行榜:', { score, gameMode })

      const leaderboardId = `snake_game_${gameMode}`
      const scoreData = [{
        leaderboardId: leaderboardId,
        score: score,
        metadata: {
          gameMode: gameMode,
          timestamp: Date.now(),
          version: "1.0.0"
        }
      }]

      return new Promise((resolve, reject) => {
        this.leaderboardManager.submitScores(scoreData, {
          success: (result) => {
            console.log("分数提交成功:", result)
            resolve({
              success: true,
              score: score,
              message: '分数提交成功',
              result: result
            })
          },
          fail: (error) => {
            console.error("分数提交失败:", error)
            this.handleLeaderboardError(error)
            resolve({
              success: false,
              message: this.getErrorMessage(error)
            })
          }
        })
      })
    } catch (error) {
      console.error('提交分数失败:', error)
      return { success: false, message: error.message }
    }
  }

  /**
   * 获取TapTap排行榜数据
   */
  async getLeaderboard(gameMode = 'default', limit = 100) {
    try {
      // 初始化排行榜管理器
      if (!this.leaderboardManager) {
        if (!this.initLeaderboard()) {
          return { success: false, message: '排行榜功能不可用', leaderboard: [] }
        }
      }

      console.log('获取TapTap排行榜数据:', { gameMode, limit })

      const leaderboardId = `snake_game_${gameMode}`
      const options = {
        leaderboardId: leaderboardId,
        limit: limit,
        offset: 0
      }

      return new Promise((resolve) => {
        this.leaderboardManager.loadLeaderboardScores(options, {
          success: (scores) => {
            console.log("排行榜数据获取成功:", scores)
            
            // 格式化数据以匹配前端显示需求
            const formattedLeaderboard = scores.map((score, index) => ({
              rank: index + 1,
              openid: score.playerId || score.userId || `user_${index + 1}`,
              nickname: score.playerName || score.displayName || `玩家${String(index + 1).padStart(3, '0')}`,
              avatar: score.avatar || `https://via.placeholder.com/40x40/00${(index*13) % 256 < 16 ? '0' : ''}${(index*13) % 256}00/ffffff?text=${index + 1}`,
              score: score.score,
              timestamp: score.timestamp || score.submitTime || Date.now(),
              isCurrentUser: this.isLoggedIn && this.userInfo && 
                           (score.playerId === this.userInfo.openid || score.userId === this.userInfo.openid)
            }))

            resolve({
              success: true,
              leaderboard: formattedLeaderboard,
              total: formattedLeaderboard.length,
              currentUserRank: formattedLeaderboard.find(item => item.isCurrentUser)?.rank || null
            })
          },
          fail: (error) => {
            console.error("获取排行榜数据失败:", error)
            this.handleLeaderboardError(error)
            resolve({
              success: false,
              message: this.getErrorMessage(error),
              leaderboard: []
            })
          }
        })
      })
    } catch (error) {
      console.error('获取排行榜失败:', error)
      return { success: false, message: error.message, leaderboard: [] }
    }
  }

  /**
   * 获取用户在排行榜中的排名信息
   */
  async getUserRank(gameMode = 'default') {
    if (!this.isLoggedIn) {
      return { success: false, message: '未登录' }
    }

    try {
      // 初始化排行榜管理器
      if (!this.leaderboardManager) {
        if (!this.initLeaderboard()) {
          return { success: false, message: '排行榜功能不可用' }
        }
      }

      console.log('获取用户排名信息:', { gameMode })

      const leaderboardId = `snake_game_${gameMode}`

      return new Promise((resolve) => {
        this.leaderboardManager.loadCurrentPlayerLeaderboardScore(leaderboardId, {
          success: (playerScore) => {
            console.log("用户排名信息获取成功:", playerScore)
            
            const rankInfo = {
              success: true,
              rank: playerScore.rank || 0,
              score: playerScore.score || 0,
              totalPlayers: playerScore.totalPlayers || 0,
              percentile: 0
            }

            // 计算百分位
            if (rankInfo.totalPlayers > 0) {
              rankInfo.percentile = Math.floor((rankInfo.rank / rankInfo.totalPlayers) * 100)
            }

            resolve(rankInfo)
          },
          fail: (error) => {
            console.error("获取用户排名失败:", error)
            this.handleLeaderboardError(error)
            resolve({
              success: false,
              message: this.getErrorMessage(error)
            })
          }
        })
      })
    } catch (error) {
      console.error('获取用户排名失败:', error)
      return { success: false, message: error.message }
    }
  }

  /**
   * 打开TapTap原生排行榜界面
   */
  async openNativeLeaderboard(gameMode = 'default') {
    try {
      // 初始化排行榜管理器
      if (!this.leaderboardManager) {
        if (!this.initLeaderboard()) {
          return { success: false, message: '排行榜功能不可用' }
        }
      }

      console.log("正在打开TapTap原生排行榜界面...")

      const leaderboardId = `snake_game_${gameMode}`

      return new Promise((resolve) => {
        this.leaderboardManager.openLeaderboard(leaderboardId, {
          success: () => {
            console.log("排行榜界面已打开")
            resolve({ success: true, message: "排行榜界面已打开" })
          },
          fail: (error) => {
            console.error("打开排行榜界面失败:", error)
            this.handleLeaderboardError(error)
            resolve({
              success: false,
              message: this.getErrorMessage(error)
            })
          }
        })
      })
    } catch (error) {
      console.error('打开排行榜界面失败:', error)
      return { success: false, message: error.message }
    }
  }

  /**
   * 错误处理函数
   */
  handleLeaderboardError(error) {
    console.warn("排行榜操作错误:", error)
  }

  /**
   * 获取错误信息
   */
  getErrorMessage(error) {
    if (error && error.code) {
      switch(error.code) {
        case 'NETWORK_ERROR':
          return "网络连接失败，请检查网络设置"
        case 'INVALID_SCORE':
          return "分数数据无效，请重试"
        case 'RATE_LIMIT':
          return "请求过于频繁，请稍后再试"
        case 'NOT_LOGGED_IN':
          return "请先登录TapTap账号"
        case 'PERMISSION_DENIED':
          return "没有权限访问排行榜"
        default:
          return error.message || "操作失败，请稍后重试"
      }
    }
    return "操作失败，请稍后重试"
  }
}

// 创建全局TapTap登录实例
const tapTapLogin = new TapTapLogin()

export default tapTapLogin