<template>
  <div class="audio-content">
    <audio :src="AudioSounds.chat" ref="AudioChatRef" muted></audio>
    <audio :src="AudioSounds.notify" ref="AudioNotifyRef" muted></audio>
    <audio :src="AudioSounds.chat" ref="AudioServiceRef" muted></audio>
    <audio :src="AudioSounds.order" ref="AudioOrderRef" muted></audio>
    <audio :src="AudioSounds.money" ref="AudioMoneyRef" muted></audio>
  </div>

  <!-- <transition :name="routerTransType">
    <router-view v-slot="{ Component }">
      <keep-alive :include="keepaliveData">
        <component :is="Component" :key="$route.fullPath"/>
      </keep-alive>
    </router-view>
  </transition> -->
  <router-view v-slot="{ Component }">
    <transition :name="routerTransType" mode="out-in">
      <keep-alive :include="keepaliveData">
        <component :is="Component" :key="$route.fullPath" />
      </keep-alive>
    </transition>
  </router-view>

  <fx-footer v-if="route.meta.tarbar" />
</template>

<script setup>
import fxFooter from '@/components/fx-footer/index.vue'
import { useRoute, useRouter } from 'vue-router'
import { usekeepAliveStore } from '@/store/keepAlive.js'
import { computed, onMounted, ref, watch, onBeforeMount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouterStore } from '@/store/router.js'
import { useOrderStore } from '@/store/order.js'
import { useSystemStore } from '@/store/system.js'
import { useChatStore } from "@/store/chat.js";
import { isPassPage } from '@/utils'
import { moneylogAddNotify, moneylogNotifyCallback } from '@/service/user.api.js'
import { loadJs } from "@/utils"
import { getSysparaAction } from '@/service/user.api.js'
// import { needChangeMode } from '@/config'
import { useRouter as useVueRouter } from 'vue-router'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

onMounted(() => {
  const mode = import.meta.env.MODE
  const titleMap = {
    'Tk-Shop': 'Tk-Shop',
    'familyShop': 'familyShop',
    'WorldMall': 'WorldMall',
    'sm': 'SM Platform',
    'shop2u': 'Shop2U',
    'FB-shop': 'FB-shop',
    'Msk-Shop': 'Msk-Shop',
  }

  document.title = titleMap[mode] || 'WorldMall'
})
const route = useRoute()
window.router = useRouter()

const routerStore = useRouterStore()
const orderStore = useOrderStore()
const systemStore = useSystemStore()

const { locale } = useI18n()
systemStore.setIsArLang(locale.value === 'ar')
systemStore.setNotCnLang(!['cn', 'tw'].includes(locale.value))

// 获取系统客服链接
if (!isPassPage()) {
  systemStore.getServeceUrl()
}

getSysparaAction('whatsapp_url,tg_url').then(res => {
  if (res) {
    window.whatsApp = res.whatsapp_url ? res.whatsapp_url : ''
    window.tg = res.tg_url ? res.tg_url : ''
  }
}).catch(error => {
  console.warn('获取系统参数失败，使用默认值:', error)
  // 设置默认值，避免应用崩溃
  window.whatsApp = ''
  window.tg = ''
})


const routerTransType = computed(() => {
  return routerStore.routerTransType
})

const usekeepAlive = usekeepAliveStore()
const keepaliveData = computed(() => {
  return usekeepAlive.keepaliveData || []
  // return []
})

const AudioSounds = {
  chat: new URL('@/assets/audio/chat.mp3', import.meta.url),
  notify: new URL('@/assets/audio/notify.mp3', import.meta.url),
  order: new URL('@/assets/audio/order.mp3', import.meta.url),
  money: new URL('@/assets/audio/money.mp3', import.meta.url),
}

// 请求未处理订单数
const orderInterval = ref(null)
const getNotDealOrder = () => {
  if (!orderInterval.value) {
    orderStore.getNoPushNum()
    orderInterval.value = setInterval(() => {
      orderStore.getNoPushNum()
    }, 60000)
  }
}

// 请求到账通知
const moneyInterval = ref(null)
moneylogAddNotify().then(async res => {
  const data = res || []
  if (data.length) {
    if (defaultPlayFlag.value) {
      try {
        await AudioMoneyRef.value.play()
      } catch (error) {
        // 如果播放失败（用户未交互），静默失败
        console.warn('音频播放失败，需要用户交互:', error)
      }
      await moneyLogHandle(data)
    }
  }
}).catch(error => {
  console.error('获取资金通知失败:', error)
})
// 处理到账通知
const moneyLogHandle = async (data) => {
  for (let i = 0; i < data.length; i++) {
    await moneylogNotifyCallback({
      moneyLogId: data[i]
    })
  }
}

const getMoneyInfo = () => {
  // if (!moneyInterval.value) {
  //   getMoneyInfoRequst()
  //   moneyInterval.value = setInterval(() => {
  //     getMoneyInfoRequst()
  //   }, 5000)
  // }
}

// 监听到账通知请求触发
document.addEventListener(
  'getMoneyInfoHandle',
  () => {
    getMoneyInfo()
    getNotDealOrder()
  },
  false
)

// 监听退出并停止请求未处理订单数的轮循请求
document.addEventListener(
  'logout',
  () => {
    clearInterval(orderInterval.value)
    orderInterval.value = null
    clearInterval(moneyInterval.value)
    moneyInterval.value = null
  },
  false
)

// 默认触发一次播放
const defaultPlayFlag = ref(false)
const AudioChatRef = ref(null)
const AudioNotifyRef = ref(null)
const AudioServiceRef = ref(null)
const AudioOrderRef = ref(null)
const AudioMoneyRef = ref(null)

// const defaultPlay = () => {
//   if (!defaultPlayFlag.value && !isPassPage()) {
//     AudioChatRef.value.play()
//     AudioNotifyRef.value.play()
//     AudioServiceRef.value.play()
//     AudioOrderRef.value.play()
//     AudioMoneyRef.value.play()
//     defaultPlayFlag.value = true

//     setTimeout(() => {
//       AudioChatRef.value.muted = false
//       AudioNotifyRef.value.muted = false
//       AudioServiceRef.value.muted = false
//       AudioMoneyRef.value.muted = false
//     }, 1500)

//     // 因为订单声音有3秒，在这里开启声音
//     setTimeout(() => {
//       AudioOrderRef.value.muted = false
//     }, 3500)
//   }
// }
const defaultPlay = () => {
  if (!defaultPlayFlag.value && !isPassPage()) {
    // 使用 Promise.all 并行播放，并捕获错误
    Promise.all([
      AudioChatRef.value.play().catch(() => { }),
      AudioNotifyRef.value.play().catch(() => { }),
      AudioServiceRef.value.play().catch(() => { }),
      AudioOrderRef.value.play().catch(() => { }),
      AudioMoneyRef.value.play().catch(() => { })
    ]).then(() => {
      defaultPlayFlag.value = true
    }).catch(() => {
      // 即使部分音频播放失败，也标记为已播放（避免重复尝试）
      defaultPlayFlag.value = true
    })

    setTimeout(() => {
      AudioChatRef.value.muted = false
      AudioNotifyRef.value.muted = false
      AudioServiceRef.value.muted = false
      AudioMoneyRef.value.muted = false
    }, 1500)

    // 因为订单声音有3秒，在这里开启声音
    setTimeout(() => {
      AudioOrderRef.value.muted = false
    }, 3500)
  }
}

// 系统点击默认触发一次声音播放
document.addEventListener('click', defaultPlay, false)
// 只触发一次默认播放
watch(defaultPlayFlag, (val) => {
  if (val) {
    document.removeEventListener('click', defaultPlay)
  }
})

// 播放
const playAudio = (dom) => {
  // if (defaultPlayFlag.value) {
  //   dom.play()
  // }
  if (defaultPlayFlag.value && dom) {
    dom.play().catch(error => {
      // 静默处理播放失败（用户未交互）
      console.warn('音频播放失败:', error)
    })
  }
}

// 监听客服信息
document.addEventListener(
  'servicePlay',
  () => playAudio(AudioServiceRef.value),
  false
)
// 监听系统消息
document.addEventListener(
  'notifyPlay',
  () => playAudio(AudioNotifyRef.value),
  false
)
// 监听聊天消息
document.addEventListener(
  'chatPlay',
  () => playAudio(AudioChatRef.value),
  false
)
// 监听订单消息
document.addEventListener(
  'orderPlay',
  () => playAudio(AudioOrderRef.value),
  false
)

const modeType = import.meta.env.MODE;
const mode = modeType === 'mbuy' ? 'argos' : modeType;
// console.log('mode', mode);
// console.log('VITE_TITLE', import.meta.env.VITE_APP_TITLE);

// const siteTitle = import.meta.env.VITE_APP_TITLE;
// document.title = siteTitle === 'Hlod Mall' ? 'WorldMall' : siteTitle;
// document.title = siteTitle === 'Hlod-Wholesale' ? 'Hlod Store' : document.title;
if (mode !== 'development' && mode !== 'production') {
  // 特殊的 mode 动态设置 ico
  console.log('动态 icon', mode);
  const link =
    document.querySelector("link[rel*='icon']") ||
    document.createElement('link');
  link.type = 'image/x-icon';
  link.rel = 'shortcut icon';
  link.href = new URL(`./assets/ico/${mode}.ico`, import.meta.url).href;
  document.getElementsByTagName('head')[0].appendChild(link);
}

onBeforeMount(async () => {
  const mode = import.meta.env.MODE
  if (['familyShop'].includes(mode)) {
    await loadJs(`https://lt.xhduh.com/im_create_iframe.js?router=client&id=${Math.random()}`)
    // IM初始化
    const chatStore = useChatStore()
    chatStore.setChatHandle()
  }
})

// 设置动态页面标题和meta标签
router.beforeEach((to, from, next) => {
  // 清除现有的meta标签
  document.querySelectorAll('meta[data-vue-router]').forEach(el => el.remove())

  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title
  } else {
    // 根据环境设置默认标题
    const mode = import.meta.env.MODE
    const titleMap = {
      'Tk-Shop': 'Tk-Shop',
      'familyShop': 'familyShop',
      'WorldMall': 'WorldMall',
      'sm': 'SM Platform',
      'shop2u': 'Shop2U',
      'FB-shop': 'FB-shop',
      'Msk-Shop': 'Msk-Shop',
    }
    document.title = titleMap[mode] || 'WorldMall'
  }

  // 添加meta标签 - 排除CSP相关标签
  if (to.meta.metaTags) {
    to.meta.metaTags.forEach(tagDef => {
      // 跳过任何CSP相关的meta标签
      if (tagDef.httpEquiv && tagDef.httpEquiv.includes('Content-Security-Policy')) {
        return;
      }

      const tag = document.createElement('meta')
      Object.keys(tagDef).forEach(key => {
        tag.setAttribute(key, tagDef[key])
      })
      tag.setAttribute('data-vue-router', true)
      document.head.appendChild(tag)
    })
  }

  next()
})

// 主题色
// const themeName = needChangeMode.includes(modeType) ? modeType : 'main'
// import(`./assets/theme/${themeName}.scss`).then(() => {
//     app.mount('#app')
// })

dayjs.extend(utc)
dayjs.extend(timezone)

// 2023-01-01 00:00:00 假设是北京时间
const offset = dayjs().utcOffset() / 60;
console.log('当前时区UTC偏移量', offset);
let hour
if (offset <= 8) {
  hour = 8 - offset
  console.log('转换后的时间', dayjs('2023-01-01 00:00:00').add(hour, 'hour').format('YYYY-MM-DD HH:mm:ss'));
} else {
  hour = 8 - offset;
  console.log('转换后的时间', dayjs('2023-01-01 00:00:00').add(hour, 'hour').format('YYYY-MM-DD HH:mm:ss'));
}
</script>
<style lang="scss">
@import './assets/css/border.css';

.van-toast {
  word-break: break-word !important;
}

.audio-content {
  width: 0;
  height: 0;
  overflow: hidden;
}

.nationList {
  .van-action-sheet {
    height: 80%;
  }
}

.van-search__content {
  background: #fff !important;
}

.van-dropdown-menu__bar {
  height: 44px !important;
}
</style>
