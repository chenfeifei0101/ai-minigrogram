// index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    inputText: '',        // 输入的文本
    imageUrl: '',         // 生成的图片URL
    loading: false,       // 加载状态
    errorMsg: ''          // 错误信息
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
      imageUrl: '' // 清除之前的图片
    });

    // 调用API生成图片
    this.callCozeAPI(inputText.trim());
  },

  /**
   * 调用Coze API (预留接口，等待具体API信息)
   */
  callCozeAPI: function(prompt) {
    // TODO: 这里将替换为实际的Coze API调用
    // 目前使用模拟数据进行演示
    
    console.log('正在调用Coze API，输入内容：', prompt);
    
    // 模拟API调用延迟
    setTimeout(() => {
      // 模拟成功响应
      const mockImageUrl = 'https://picsum.photos/400/400?random=' + Date.now();
      
      this.setData({
        loading: false,
        imageUrl: mockImageUrl
      });
      
      console.log('图片生成成功：', mockImageUrl);
    }, 2000);

    /* 
    实际API调用代码示例（等待具体API信息后替换）：
    
    wx.request({
      url: 'YOUR_COZE_API_ENDPOINT',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_API_KEY'
      },
      data: {
        prompt: prompt,
        // 其他API参数
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.success) {
          this.setData({
            loading: false,
            imageUrl: res.data.imageUrl
          });
        } else {
          this.handleAPIError(res.data.message || '生成失败');
        }
      },
      fail: (err) => {
        this.handleAPIError('网络请求失败');
      }
    });
    */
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
  },

  /**
   * 图片加载失败
   */
  onImageError: function(e) {
    console.error('图片加载失败', e.detail);
    this.showError('图片加载失败');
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
    if (!imageUrl) return;

    wx.showLoading({
      title: '保存中...'
    });

    wx.downloadFile({
      url: imageUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              wx.hideLoading();
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              });
            },
            fail: (err) => {
              wx.hideLoading();
              if (err.errMsg.includes('auth deny')) {
                wx.showModal({
                  title: '提示',
                  content: '需要授权访问相册才能保存图片',
                  confirmText: '去设置',
                  success: (modalRes) => {
                    if (modalRes.confirm) {
                      wx.openSetting();
                    }
                  }
                });
              } else {
                wx.showToast({
                  title: '保存失败',
                  icon: 'error'
                });
              }
            }
          });
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '下载失败',
            icon: 'error'
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({
          title: '下载失败',
          icon: 'error'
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