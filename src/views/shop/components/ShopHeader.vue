<template>
  <div class="shop-header">
    <div class="decorative-circle"></div>
    <div class="decorative-circle circle-2"></div>
    <div class="sparkle-star star-1"></div>
    <div class="sparkle-star star-2"></div>
    <div class="sparkle-star star-3"></div>
    <div class="shop-header-content">
      <div class="avatar-content">
        <div class="avatar">
          <img v-if="sellerData && sellerData.avatar" :src="sellerData.avatar" alt="">
          <img v-else :src="images.logo.href" alt="">
          <div class="avatar-glow"></div>
        </div>
        <!-- <div class="level">
          <img v-if="currentLevel" :src="levleIcon[currentLevel]" alt="">
        </div> -->
      </div>

      <!-- <p class="name">{{ sellerData?.name || 'Store Name' }}</p> -->
      <div class="name-content">
        <p>{{ sellerData?.name || $t('storeName') }}</p>
        <div class="level-badge" v-if="currentLevel && showLevelIcon">
          <img :src="levleIcon[currentLevel]" alt="">
        </div>
      </div>
      <div class="enter" :class="{ 'is-ar': isArLang }">
        <div class="icon-wrapper">
          <img :src="images.service.href" alt="" @click="openService(false)">
          <div v-if="showChat && chatNum" class="count one">{{ chatNum }}</div>
          <div v-if="serviceUnread && !isMc && !showChat" class="count one">{{ serviceUnreadNum }}</div>
        </div>
        <div class="icon-wrapper">
          <img :src="images.message.href" alt="" @click="openPage('/message')">
          <div v-if="countNum" class="count">{{ countNum }}</div>
        </div>
      </div>
    </div>
    <div v-if="setStep && currentStepInfo" class="step-content">
      <div class="step-content-item">
        <div v-for="(item, index) in verifyStepDataRef" :key="index" :class="{ 'active': index < setStep - 1 }"
          class="item">
          <div class="icon"></div>
          <p>{{ t(item.name) }}</p>
        </div>
      </div>
      <div class="step-content-info">
        <p>{{ t(currentStepInfo.tips) }}</p>
        <div class="btn-content">
          <div class="btn" @click="handleBtnClick(currentStepInfo.href)">{{ t(currentStepInfo.btnTxt) }}</div>
        </div>
      </div>
    </div>
  </div>

</template>

<script setup>
import { ref, toRefs, computed, onMounted, nextTick } from 'vue'
import { openPage } from '@/utils'
import { useI18n } from 'vue-i18n'
import { verifyStepData } from './../config'
import {
  sellerInfo
} from '@/service/shop.api.js'
import { _getIdentify, unreadCount, countUnread } from '@/service/user.api.js'
import { _getUnreadMsg } from '@/service/im.api.js'
import { useShopInfoStore } from '@/store/user'
import { useChatStore } from '@/store/chat'
import { useRoute } from 'vue-router'
import { openService } from '@/utils/index.js'
import { arLangCheck } from '@/utils/arLangCheck'

const props = defineProps({
  sellerGoodsNum: {
    type: Number,
    default: 0
  }
})

const chatStore = useChatStore()
const showChat = computed(() => chatStore.showChat)
const chatNum = computed(() => chatStore.chatNum)

const isArLang = arLangCheck()

const { t } = useI18n()

const countNum = ref(0)
const countNumTotal = ref(0)

const { sellerGoodsNum } = toRefs(props)
const setStep = ref(0)
const sellerData = ref({})
const sellerLoading = ref(true)
const verifyStepDataRef = ref([...verifyStepData])

const levleIcon = {
  level1: new URL('@/assets/image/level/level_1.png', import.meta.url),
  level2: new URL('@/assets/image/level/level_2.png', import.meta.url),
  level3: new URL('@/assets/image/level/level_3.png', import.meta.url),
  level4: new URL('@/assets/image/level/level_4.png', import.meta.url),
  level5: new URL('@/assets/image/level/level_5.png', import.meta.url),
  level6: new URL('@/assets/image/level/level_6.png', import.meta.url),
  level7: new URL('@/assets/image/level/level_7.png', import.meta.url)
}

const currentLevel = ref('')

const tzshop = () => {

  window.location.href = '/wap';

}
// 平台客服
const isMc = computed(() => {
  const data = ['metashop']
  const mode = import.meta.env.MODE
  return data.includes(mode)
})

// 等级图片是否显示
const showLevelIcon = computed(() => {
  const mode = import.meta.env.MODE
  // return mode !== 'argos'
  return mode !== ''
})

const images = {
  logo: new URL('@/assets/image/shop/head_default.png', import.meta.url),
  service: new URL('@/assets/image/shop/service.png', import.meta.url),
  message: new URL('@/assets/image/shop/message.png', import.meta.url),
}

// const currentStepInfo = computed(() => {
//   let info = null
//   if (setStep.value && verifyStepDataRef.value && verifyStepDataRef.value.length > 0) {
//     const index = setStep.value - 1
//     const itemData = verifyStepDataRef.value[index]
//     if (itemData && itemData.tipsData && itemData.tipsData.length > 0) {
//       const itemIndex = index === 1 ? sellerData.value.authStatus : 0
//       info = itemData.tipsData[itemIndex]
//     }
//   }
//   return info || null // 确保返回 null 而不是 undefined
// })
const currentStepInfo = computed(() => {
  let info = null
  if (setStep.value && verifyStepDataRef.value && verifyStepDataRef.value.length > 0) {
    const index = setStep.value - 1
    const itemData = verifyStepDataRef.value[index]

    if (itemData && itemData.tipsData && itemData.tipsData.length > 0) {
      if (index === 1) { // 身份验证步骤
        const itemIndex = Math.min(sellerData.value.authStatus || 0, itemData.tipsData.length - 1)
        info = itemData.tipsData[itemIndex]
      } else {
        info = itemData.tipsData[0]
      }
    }
  }
  return info || null
})
const serviceUnread = ref(false)
const serviceUnreadNum = ref(0)
const unreadCountTotal = ref(0)
const unreadSysCountTotal = ref(0)
const getCount = async (flag) => {
  if (!isMc.value && !showChat.value) { // 跳美洽的就不请求
    _getUnreadMsg().then(res => { // 客服未读消息
      const hasMsg = Number(res)
      if (hasMsg !== serviceUnread.value) {
        serviceUnread.value = hasMsg
        if (hasMsg) {
          serviceUnreadNum.value = Number(res) > 99 ? '99+' : Number(res)
          document.dispatchEvent(new CustomEvent('servicePlay'))
        } else {
          serviceUnreadNum.value = ''
        }
      }
    })
  }


  let count = 0
  await unreadCount({
    loginType: 'shop'
  }).then(res => { // 聊天消息未读
    const resNum = res || 0
    count = Number(resNum)
    if (unreadCountTotal.value !== count) {
      unreadCountTotal.value = count
      if (count) {
        document.dispatchEvent(new CustomEvent('chatPlay'))
      }
    }
  })

  await countUnread({ // 系统消息未读
    type: 3,
    module: 1
  }).then(res => {
    const resNum = Number(res.count) || 0
    count += resNum
    const countR = count > 99 ? '99+' : count
    if (countNumTotal.value !== count) {
      countNum.value = countR
      countNumTotal.value = count
      if (resNum > unreadSysCountTotal.value) {
        document.dispatchEvent(new CustomEvent('notifyPlay'))
      }
      unreadSysCountTotal.value = resNum
    }
  })
}

// 轮巡获取未读消息数量
const interval = ref(null)
const getCountInterval = () => {
  if (interval.value || interval.value === 0) {
    clearInterval(interval.value)
  }

  sessionStorage.setItem('msgRequset', true)
  interval.value = setInterval(async () => {
    await getCount()
  }, 5000)
}

const clearMsgHandle = () => {
  if (interval.value || interval.value === 0) {
    sessionStorage.removeItem('msgRequset')
    clearInterval(interval.value)
  }
}

const getStoreInfo = async (flag = false) => {
  sellerLoading.value = true
  setStep.value = 0

  if (!flag) {
    nextTick(async () => {
      await getCount()
      getCountInterval()
    })
  }

  // 基础信息
  await sellerInfo().then(res => {
    sellerData.value = res || {}
    const level = res.mallLevel
    switch (level) {
      case 'C':
        currentLevel.value = 'level2'
        break
      case 'B':
        currentLevel.value = 'level3'
        break
      case 'A':
        currentLevel.value = 'level4'
        break
      case 'S':
        currentLevel.value = 'level5'
        break
      case 'SS':
        currentLevel.value = 'level6'
        break
      case 'SSS':
        currentLevel.value = 'level7'
        break
      case 'SSSS':
        currentLevel.value = 'level8'
        break
      default:
        currentLevel.value = 'level1'
    }
  })
  // 认证信息
  await _getIdentify().then(res => {
    const status = Number(res.status)
    let statusInfo = status
    if (status === 2) {
      statusInfo = 3
    } else if (status === 3) {
      statusInfo = 2
    }
    sellerData.value.authStatus = statusInfo
  })

  // 店铺信息
  const shopInfo = useShopInfoStore()
  shopInfo.setShopInfo(sellerData.value)

  const { avatar, name, authStatus } = sellerData.value
  // console.log('调试信息:', {
  //   avatar: !!avatar,
  //   name: !!name,
  //   sellerGoodsNum: sellerGoodsNum.value,
  //   setStep: setStep.value
  // })

  if (!avatar || !name) {
    setStep.value = 1  // 店铺设置
  } else if (sellerData.value.authStatus === 0) {
    setStep.value = 2  // 身份验证（未验证）
  } else if (sellerData.value.authStatus === 1) {
    setStep.value = 2  // 身份验证（审核中）
  } else if (sellerData.value.authStatus === 2) {
    setStep.value = 2  // 身份验证（审核失败）
  } else if (sellerGoodsNum.value === 0) {
    setStep.value = 3  // 上架商品
  } else {
    setStep.value = 0  // 所有步骤完成
  }
  sellerLoading.value = false
}
onMounted(() => {
  document.addEventListener('headerRefresh', () => {
    getStoreInfo(true)
  })
  document.addEventListener('clearMsgRequset', () => {
    clearMsgHandle()
  })

})

// 子组件传递数据
defineExpose({
  sellerData,
  getStoreInfo,
  getCount
})

const handleBtnClick = (href) => {
  console.log('点击按钮，跳转到:', href);
  openPage(href);
}
</script>

<style lang="scss" scoped>
.shop-header {
  width: 100%;
  background-color: #000000;
  border-bottom: 42px solid #000000;
  padding: 0 15px;
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
  background-image: linear-gradient(to right, #000000, #1a1a1a, #000000), url('@/assets/image/shop/bj.png');
  background-blend-mode: overlay;
  position: relative;
  z-index: 1;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  overflow: hidden;

  .decorative-circle {
    position: absolute;
    width: 100px;
    height: 100px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 70%);
    bottom: 20px;
    left: 10%;
    opacity: 0.5;
    z-index: 0;
    animation: float 8s ease-in-out infinite;

    &.circle-2 {
      width: 80px;
      height: 80px;
      top: 20%;
      right: 15%;
      left: auto;
      opacity: 0.3;
      animation-delay: 2s;
      animation-duration: 10s;
    }
  }

  .sparkle-star {
    position: absolute;
    width: 4px;
    height: 4px;
    background-color: rgba(255, 255, 255, 0.7);
    border-radius: 50%;
    z-index: 0;
    opacity: 0;
    animation: twinkle 4s ease-in-out infinite;

    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 50%;
      z-index: 0;
      transform: scale(0);
      animation: pulse 4s ease-in-out infinite;
    }

    &.star-1 {
      top: 25%;
      right: 25%;
      animation-delay: 0s;
    }

    &.star-2 {
      top: 40%;
      left: 20%;
      animation-delay: 1s;
    }

    &.star-3 {
      bottom: 30%;
      right: 10%;
      animation-delay: 2s;
    }
  }

  &::before {
    content: '';
    position: absolute;
    width: 150px;
    height: 150px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 70%);
    top: -50px;
    right: -50px;
    opacity: 0.6;
    z-index: 0;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 100%;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0) 100%);
    pointer-events: none;
  }

  .shop-header-content {
    height: 105px;
    display: flex;
    align-items: center;
    position: relative;
    z-index: 1;

    >.avatar-content {
      width: 56px;
      height: 56px;
      position: relative;
      margin-right: 5px;

      >.avatar {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.8);
        overflow: hidden;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        position: relative;

        &:hover {
          transform: scale(1.05);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);

          .avatar-glow {
            opacity: 0.8;
          }
        }

        >img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .avatar-glow {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 70%);
          border-radius: 50%;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
      }

      >.level {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        bottom: -2px;
        right: -2px;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        padding: 2px;
        border: 1px solid rgba(255, 255, 255, 0.6);
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);

        >img {
          width: 100%;
          height: auto;
        }
      }
    }

    >.name-content {
      flex: 1;
      padding: 0 10px;
      color: #fff;
      font-size: 16px;
      font-weight: bold;
      display: flex;
      align-items: center;
      min-width: 0;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 10px;
        width: 40px;
        height: 2px;
        background: linear-gradient(to right, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0));
        border-radius: 1px;
      }

      >p {
        word-break: break-all;
        padding-right: 8px;
        overflow: hidden;
        line-clamp: 2;
        -webkit-line-clamp: 2;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }

      .level-badge {
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 24px;
        height: 24px;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
        border-radius: 12px;
        padding: 2px 4px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        }

        >img {
          width: 20px;
          height: auto;
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
        }
      }
    }

    >.enter {
      display: flex;
      align-items: center;
      position: relative;

      &.is-ar {
        .icon-wrapper {
          margin-left: 0 !important;
          margin-right: 15px !important;

          &:first-child {
            margin-right: 0 !important;
          }
        }
      }

      .icon-wrapper {
        position: relative;
        margin-left: 15px;

        &:first-child {
          margin-left: 0;
        }

        >img {
          width: 28px;
          height: 28px;
          padding: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            background: rgba(255, 255, 255, 0.2);
          }
        }

        >.count {
          vertical-align: baseline;
          background: #ff3e3e;
          border-radius: 50%;
          line-height: 15px;
          font-size: 12px;
          padding: 1px 5px;
          border-radius: 10px;
          color: #fff;
          position: absolute;
          top: -8px;
          right: -10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);

          &.one {
            right: -8px;
          }
        }
      }
    }
  }

  .step-content {
    position: relative;
    z-index: 1;
    margin-top: 10px;

    >.step-content-item {
      width: 100%;
      display: flex;
      align-items: flex-start; // 改为顶部对齐
      padding: 0 8px;

      >.item {
        width: 50%;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 5px 0;
        transition: all 0.3s ease;
        min-height: 60px; // 增加最小高度适应换行

        &::before,
        &::after {
          content: '';
          display: block;
          width: calc((100% - 32px) / 2);
          height: 2px;
          background-color: rgba(255, 255, 255, .4);
          position: absolute;
          top: 12px; // 连线位置保持在图标高度
          transition: background-color 0.3s ease;
        }

        &::before {
          left: 0;
          border-top-right-radius: 2px;
          border-bottom-right-radius: 2px;
        }

        &::after {
          right: 0;
          border-top-left-radius: 2px;
          border-bottom-left-radius: 2px;
        }

        &:first-child {
          &::before {
            display: none;
          }
        }

        &:last-child {
          &::after {
            display: none;
          }
        }

        &.active {
          &::after {
            background-color: #fff;
            box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
          }

          >.icon {
            transform: scale(1.05);
            box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);

            &::after {
              background-color: #fff;
            }
          }

          +.item {
            &::before {
              background-color: #fff;
              box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
            }
          }
        }

        >.icon {
          width: 26px;
          height: 26px;
          background-color: rgba(255, 255, 255, .2);
          border-radius: 50%;
          position: relative;
          transition: all 0.3s ease;
          flex-shrink: 0; // 防止图标被压缩
          margin-bottom: 5px; // 增加图标和文字的间距

          &::after {
            content: '';
            display: block;
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background-color: rgba(255, 255, 255, .5);
            position: absolute;
            top: 6px;
            left: 6px;
            transition: background-color 0.3s ease;
          }
        }

        >p {
          width: 100%;
          padding: 0 5px;
          color: #fff;
          font-size: 11px; // 稍微减小字体大小
          margin-top: 0; // 移除上边距
          text-overflow: unset; // 移除省略号
          overflow: visible; // 允许溢出
          white-space: normal; // 允许换行
          text-align: center;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
          line-height: 1.3; // 增加行高
          word-break: break-word; // 允许单词内换行
          display: -webkit-box;
          -webkit-line-clamp: 2; // 限制最多2行
          line-clamp: 2; 
          -webkit-box-orient: vertical;
          max-height: 2.6em; // 根据行高限制高度
        }
      }
    }

    >.step-content-info {
      padding: 15px 25px;
      margin: 10px 0;
      border-radius: 12px;
      background-color: #fff;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 4px;
        background: linear-gradient(to right, var(--site-main-color, #000), rgba(0, 0, 0, 0.5));
      }

      >p {
        text-align: center;
        color: #333;
        font-size: 13px;
        line-height: 21px;
        font-weight: 500;
      }

      >.btn-content {
        display: flex;
        justify-content: center;
        margin-top: 12px;

        >.btn {
          min-width: 140px;
          padding: 0 16px;
          height: 36px;
          text-align: center;
          line-height: 36px;
          background: linear-gradient(to right, #000000, #333333);
          border-radius: 18px;
          margin: 0 auto;
          font-size: 13px;
          color: #fff;
          font-weight: 500;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 12px rgba(0, 0, 0, 0.3);
          }
        }
      }
    }
  }
}

@-webkit-keyframes fadeIn {
  0% {
    opacity: 0
  }

  to {
    opacity: 1
  }
}

@keyframes fadeIn {
  0% {
    opacity: 0
  }

  to {
    opacity: 1
  }
}

@keyframes float {
  0% {
    transform: translateY(0) rotate(0deg);
  }

  50% {
    transform: translateY(-10px) rotate(5deg);
  }

  100% {
    transform: translateY(0) rotate(0deg);
  }
}

@keyframes twinkle {
  0% {
    opacity: 0;
    transform: scale(1);
  }

  50% {
    opacity: 0.8;
    transform: scale(1.2);
  }

  100% {
    opacity: 0;
    transform: scale(1);
  }
}

@keyframes pulse {
  0% {
    transform: scale(0);
    opacity: 0.8;
  }

  50% {
    transform: scale(3);
    opacity: 0;
  }

  100% {
    transform: scale(0);
    opacity: 0;
  }
}
</style>
