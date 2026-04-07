<template>
    <div class="overflow-hidden" style="position: relative;">
      <!-- 主体 -->
      <video
        id="qrcode-scanner"
        class="h-full"
      ></video>
      <!-- 扫描框 -->
      <div class="scan-box rounded-20 absolute-center" style="height: 400px;width: 400px;">
        <!-- 扫描动画 -->
        <div
          v-if="!loading && !errorText && !qrcodeText"
          class="absolute top-0 h-full w-full overflow-hidden rounded-20"
        >
          <div class="scanning absolute inset-x-0 inset-y-0 z-2" style="height: 400px;"></div>
        </div>
        <!-- loading加载 -->
        <div v-if="loading" class="absolute-center">加载中...</div>
        <!-- 异常信息 -->
        <div v-if="errorText" class="absolute-center">{{ errorText }}</div>
        <!-- 切换摄像头 -->
        <button type="button" class="button" @click="changeVideoInputDevice">
          切换摄像头
        </button>
      </div>
    </div>
  </template>
  
  <script>
  import { BrowserMultiFormatReader } from '@zxing/library'
  
  export default {
    props: {
      videoListIndex: {
        type: Number,
        default: 0
      }
    },
    data() {
      return {
        render: null,
        loading: false,
        errorText: '',
        qrcodeText: '',
        deviceId: '',
        videoInputDeviceList: []
      }
    },
    mounted() {
      this.render = new BrowserMultiFormatReader()
      this.openScan()
    },
    beforeDestroy() {
      if (this.render) {
        this.render.reset()
      }
    },
    methods: {
      openScan() {
        this.loading = true

        // 初始化
        this.render
          .listVideoInputDevices()
          .then(videoInputDevices => {
            if (videoInputDevices.length) {
              this.videoInputDeviceList = videoInputDevices
              // 0 前置摄像头  1 后置摄像头
              this.deviceId = videoInputDevices[this.videoListIndex]?.deviceId
              if (!this.deviceId) {
                this.deviceId = videoInputDevices[0]?.deviceId
              }
              this.decodeFromInputVideo()
            } else {
              // 未检测到摄像头
              this.loading = false
              this.errorText = '未检测到摄像头'
            }
          })
          .catch(err => {
            this.handleError(err)
          })
      },
      decodeFromInputVideo() {
        this.render
          .decodeFromVideoDevice(this.deviceId, 'qrcode-scanner', result => {
            if (result) {
              const resultText = result.getText()
              this.render.stopContinuousDecode()
              this.qrcodeText = resultText
              this.$emit('scaned', this.qrcodeText)
            }
            if (this.loading) this.loading = false
          })
          .catch(err => {
            this.handleError(err)
          })
      },
      handleError(err) {
        this.loading = false
        if (err.message === 'Permission denied') {
          this.errorText = '授权失败'
        } else {
          this.errorText = '初始化异常请重试'
        }
      },
      // 切换摄像头
      changeVideoInputDevice() {
        let newIndex = this.videoListIndex < this.videoInputDeviceList.length - 1 
          ? this.videoListIndex + 1 
          : 0
        
        this.$emit('update:videoListIndex', newIndex)
        this.openScan()
      }
    }
  }
  </script>
  
  <style lang="less">
// 视频容器居中并占满父元素
#qrcode-scanner {
  width: 100%;
  object-fit: cover; // 保持视频比例并覆盖容器
}

// 扫描框居中且层级高于视频
.scan-box {
  box-shadow: rgba(0, 0, 0, 0.5) 0px 0px 0px 500px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10; // 确保扫描框在视频上方
}

// 扫描动画区域样式调整
.scanning {
  background: linear-gradient(
    rgba(255, 255, 255, 0),
    80%,
    rgba(96, 165, 250, 0.8)
  );
  animation: move 2s linear infinite;
  -webkit-animation: move 2s linear infinite;
  height: 30px; /* 添加固定高度让扫描线更清晰 */
}

@keyframes move {
  0% {
    transform: translateY(-100%); /* 从扫描框顶部外开始 */
  }
  100% {
    transform: translateY(100%); /* 到扫描框底部外结束 */
  }
}

// 按钮位置调整到扫描框下方
.button {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  background-color: rgba(0, 0, 0, 0.5);
  cursor: pointer;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  z-index: 10;
}

.button:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

// 加载和错误提示居中
.absolute-center {
  position: absolute !important;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  font-size: 30px;
}

// 原样式保留（按需调整）
.rounded-20 {
  border-radius: 20px;
}
.overflow-hidden {
  overflow: hidden;
}
.z-2 {
  z-index: 2;
}
.inset-y-0 {
  top: 0;
  bottom: 0;
}
.inset-x-0 {
  left: 0;
  right: 0;
}
.color-white {
  color: white;
}
.color-blue {
  color: #60a5fa;
}
  </style>