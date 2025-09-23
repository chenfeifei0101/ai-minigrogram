// index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    inputText: '',        // 输入的文本
    imageUrl: '',         // 生成的图片URL
    loading: false,       // 加载状态
    errorMsg: '',         // 错误信息
    showResult: false,    // 是否显示结果页面
    progress: 0,          // 加载进度
    progressText: '正在连接AI服务...',  // 进度文本
    imageLoaded: false    // 图片是否加载完成
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('页面加载完成');
  },

  /**
   * 输入框内容变化
   */
  onInputChange: function(e) {
    this.setData({
      inputText: e.detail.value,
      errorMsg: '' // 清除之前的错误信息
    });
  },

  /**
   * 生成图片
   */
  generateImage: function() {
    const { inputText } = this.data;
    
    // 验证输入
    if (!inputText.trim()) {
      this.showError('请输入图片描述');
      return;
    }

    // 设置加载状态
    this.setData({
      loading: true,
      errorMsg: '',
      imageUrl: '',
      showResult: false,
      progress: 0,
      progressText: '正在连接AI服务...'
    });

    // 开始进度动画
    this.startProgressAnimation();

    // 调用API生成图片
    this.callCozeAPI(inputText.trim());
  },

  /**
   * 开始进度动画
   */
  startProgressAnimation: function() {
    const steps = [
      { progress: 20, text: '正在分析描述...' },
      { progress: 40, text: 'AI正在构思画面...' },
      { progress: 60, text: '正在绘制细节...' },
      { progress: 80, text: '正在优化图片...' },
      { progress: 95, text: '即将完成...' }
    ];

    let currentStep = 0;
    const updateProgress = () => {
      if (currentStep < steps.length && this.data.loading) {
        this.setData({
          progress: steps[currentStep].progress,
          progressText: steps[currentStep].text
        });
        currentStep++;
        setTimeout(updateProgress, 800);
      }
    };

    updateProgress();
  },

  /**
   * 调用Coze API
   */
  callCozeAPI: function(prompt) {
    console.log('正在调用Coze API，输入内容：', prompt);
    
    // 直接调用API，添加更多调试信息
    console.log('准备调用API，prompt:', prompt);
    this.doAPIRequest(prompt);
  },

  /**
   * 执行API请求
   */
  doAPIRequest: function(prompt) {
    console.log('开始API请求');
    console.log('Token:', 'cztei_lbaDfUbujZQi2qKjKs8uzg8luBCigHP7kZPzM7NuKjgQndUpnoWsb8oWXZoCS2W4f');
    console.log('URL:', 'https://api.coze.cn/v1/workflow/run');
    console.log('请求数据:', {
      workflow_id: '7550532805705367606',
      parameters: { "input": prompt }
    });
    
    wx.request({
      url: 'https://api.coze.cn/v1/workflow/run',
      method: 'POST',
      timeout: 60000, // 60秒超时
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer cztei_lbaDfUbujZQi2qKjKs8uzg8luBCigHP7kZPzM7NuKjgQndUpnoWsb8oWXZoCS2W4f',
        'Accept': 'application/json'
      },
      data: {
        workflow_id: '7550532805705367606',
        parameters: {
          "input": prompt
        }
      },
      success: (res) => {
        console.log('API响应状态码：', res.statusCode);
        console.log('API响应数据：', res.data);
        
        if (res.statusCode === 200) {
          if (res.data && res.data.code === 0) {
            try {
              // 解析响应数据
              let imageUrl;
              
              if (typeof res.data.data === 'string') {
                const responseData = JSON.parse(res.data.data);
                imageUrl = responseData.output;
              } else if (res.data.data && res.data.data.output) {
                imageUrl = res.data.data.output;
              }
              
              console.log('解析到的图片URL：', imageUrl);
              
              if (imageUrl) {
                this.setData({
                  loading: false,
                  imageUrl: imageUrl,
                  showResult: true,
                  progress: 100,
                  progressText: '生成完成！'
                });
                console.log('图片生成成功：', imageUrl);
                
                // 弹窗显示图片URL（用于调试）
                wx.showModal({
                  title: '图片生成成功',
                  content: `图片URL: ${imageUrl}`,
                  showCancel: false
                });
              } else {
                console.error('API返回的数据格式异常：', res.data);
                this.handleAPIError('API返回的数据中没有找到图片URL');
              }
            } catch (parseError) {
              console.error('解析API响应失败：', parseError, 'Original data:', res.data);
              this.handleAPIError('解析API响应失败: ' + parseError.message);
            }
          } else {
            console.error('API业务逻辑失败：', res.data);
            this.handleAPIError(res.data.msg || res.data.message || 'API调用失败');
          }
        } else if (res.statusCode === 404) {
          console.error('API端点不存在 (404)，尝试备用端点');
          // 尝试其他可能的端点
          this.tryAlternativeEndpoint(prompt);
        } else {
          console.error('HTTP请求失败，状态码：', res.statusCode);
          console.error('响应数据：', res.data);
          this.handleAPIError(`HTTP请求失败，状态码：${res.statusCode}`);
        }
      },
      fail: (err) => {
        console.error('网络请求失败：', err);
        
        if (err.errMsg && err.errMsg.includes('timeout')) {
          console.log('请求超时，AI图片生成需要较长时间，这是正常现象');
          wx.showModal({
            title: '请求超时',
            content: 'AI图片生成需要较长时间，请稍后重试。\n\n提示：复杂的图片描述可能需要更长时间生成。',
            confirmText: '重试',
            cancelText: '取消',
            success: (modalRes) => {
              if (modalRes.confirm) {
                // 重新开始生成
                this.generateImage();
              } else {
                this.handleAPIError('请求超时');
              }
            }
          });
        } else {
          // 其他网络错误
          wx.showModal({
            title: '网络请求失败',
            content: `错误详情: ${err.errMsg || '未知错误'}`,
            showCancel: false
          });
          this.handleAPIError('网络请求失败，请检查网络连接');
        }
      }
    });
  },

  /**
   * 尝试备用API端点
   */
  tryAlternativeEndpoint: function(prompt) {
    console.log('尝试备用API端点: /v1/workflows/run');
    
    wx.request({
      url: 'https://api.coze.cn/v1/workflows/run',
      method: 'POST',
      timeout: 60000, // 60秒超时
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer cztei_lbaDfUbujZQi2qKjKs8uzg8luBCigHP7kZPzM7NuKjgQndUpnoWsb8oWXZoCS2W4f',
        'Accept': 'application/json'
      },
      data: {
        workflow_id: '7550532805705367606',
        parameters: {
          "input": prompt
        }
      },
      success: (res) => {
        console.log('备用API响应：', res);
        if (res.statusCode === 200 && res.data.code === 0) {
          // 处理成功响应（复用之前的逻辑）
          this.handleSuccessResponse(res);
        } else {
          console.error('备用API也失败了：', res.data);
          this.handleAPIError('所有API端点都无法访问，请检查API文档');
        }
      },
      fail: (err) => {
        console.error('备用API请求失败：', err);
        this.handleAPIError('所有API端点都无法访问');
      }
    });
  },

  /**
   * 处理成功响应
   */
  handleSuccessResponse: function(res) {
    try {
      let imageUrl;
      
      if (typeof res.data.data === 'string') {
        const responseData = JSON.parse(res.data.data);
        imageUrl = responseData.output;
      } else if (res.data.data && res.data.data.output) {
        imageUrl = res.data.data.output;
      }
      
      console.log('解析到的图片URL：', imageUrl);
      
      if (imageUrl) {
        this.setData({
          loading: false,
          imageUrl: imageUrl,
          showResult: true,
          progress: 100,
          progressText: '生成完成！',
          imageLoaded: false  // 重置图片加载状态
        });
        console.log('图片生成成功：', imageUrl);
        
        // 显示成功提示
        wx.showToast({
          title: '图片生成成功！',
          icon: 'success',
          duration: 2000
        });
      } else {
        console.error('API返回的数据格式异常：', res.data);
        this.handleAPIError('API返回的数据中没有找到图片URL');
      }
    } catch (parseError) {
      console.error('解析API响应失败：', parseError, 'Original data:', res.data);
      this.handleAPIError('解析API响应失败: ' + parseError.message);
    }
  },

  /**
   * 处理API错误
   */
  handleAPIError: function(message) {
    this.setData({
      loading: false,
      errorMsg: message || '生成图片失败，请重试'
    });
    console.error('API调用失败：', message);
  },

  /**
   * 图片加载完成
   */
  onImageLoad: function(e) {
    console.log('图片加载成功', e.detail);
    this.setData({
      imageLoaded: true
    });
    wx.showToast({
      title: '图片加载完成',
      icon: 'success',
      duration: 1500
    });
  },

  /**
   * 图片加载失败
   */
  onImageError: function(e) {
    console.error('图片加载失败', e.detail);
    wx.showModal({
      title: '图片加载失败',
      content: '无法显示生成的图片，可能的原因：\n1. 网络连接问题\n2. 图片链接已失效\n\n请尝试重新生成',
      confirmText: '重新生成',
      cancelText: '取消',
      success: (modalRes) => {
        if (modalRes.confirm) {
          this.regenerateImage();
        }
      }
    });
  },

  /**
   * 预览图片
   */
  previewImage: function() {
    const { imageUrl } = this.data;
    if (imageUrl) {
      wx.previewImage({
        urls: [imageUrl],
        current: imageUrl
      });
    }
  },

  /**
   * 保存图片
   */
  saveImage: function() {
    const { imageUrl } = this.data;
    if (!imageUrl) {
      wx.showToast({
        title: '没有可保存的图片',
        icon: 'none'
      });
      return;
    }

    // 显示保存提示蒙版
    wx.showModal({
      title: '保存图片',
      content: '图片保存功能演示\n实际使用时将保存到相册',
      confirmText: '确定',
      showCancel: false,
      success: () => {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        });
      }
    });
  },

  /**
   * 执行保存图片操作
   */
  doSaveImage: function() {
    const { imageUrl } = this.data;
    
    wx.showLoading({
      title: '保存中...'
    });

    // 先下载图片
    wx.downloadFile({
      url: imageUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          // 保存到相册
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              wx.hideLoading();
              wx.showToast({
                title: '保存成功',
                icon: 'success',
                duration: 2000
              });
            },
            fail: (err) => {
              wx.hideLoading();
              console.error('保存图片失败：', err);
              
              if (err.errMsg.includes('auth deny') || err.errMsg.includes('authorize')) {
                wx.showModal({
                  title: '保存失败',
                  content: '需要授权访问相册才能保存图片，请点击确定去开启权限',
                  confirmText: '去设置',
                  cancelText: '取消',
                  success: (modalRes) => {
                    if (modalRes.confirm) {
                      wx.openSetting();
                    }
                  }
                });
              } else {
                wx.showToast({
                  title: '保存失败',
                  icon: 'error',
                  duration: 2000
                });
              }
            }
          });
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '图片下载失败',
            icon: 'error',
            duration: 2000
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('下载图片失败：', err);
        wx.showToast({
          title: '网络错误，下载失败',
          icon: 'error',
          duration: 2000
        });
      }
    });
  },

  /**
   * 清除错误信息
   */
  clearError: function() {
    this.setData({
      errorMsg: ''
    });
  },

  /**
   * 显示错误信息
   */
  showError: function(message) {
    this.setData({
      errorMsg: message
    });
  },

  /**
   * 返回输入页面
   */
  backToInput: function() {
    this.setData({
      showResult: false,
      imageUrl: '',
      errorMsg: '',
      imageLoaded: false
    });
  },

  /**
   * 重新生成图片
   */
  regenerateImage: function() {
    this.generateImage();
  },

  /**
   * 重试生成（错误时使用）
   */
  retryGenerate: function() {
    this.setData({
      errorMsg: ''
    });
    this.generateImage();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    console.log('页面初次渲染完成');
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('页面显示');
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    console.log('页面隐藏');
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    console.log('页面卸载');
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    // 可以在这里添加刷新逻辑
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    // 页面触底逻辑
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: 'AI图片生成器',
      path: '/pages/index/index'
    };
  }
});