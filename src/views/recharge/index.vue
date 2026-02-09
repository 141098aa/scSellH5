<template>
  <div>
    <fx-header fixed>
      <template #title>
        <div>{{ t('recharge') }}</div>
      </template>
      <template #right>
        <div @click="handleRecord">{{ t('rechargeRecord') }}</div>
      </template>
    </fx-header>
    <div style="height: 46px;" />

    <div class="recharge">
      <img :src="Banner" alt="" />

      <div class="tips">
        {{ t('rechargeDescribe') }}
      </div>

      <div class="content">
        <van-cell-group inset>
          <van-cell is-link v-for="item in list" :key="item.id" @click="handleClick(item)">
            <template #title>
              <div class="flex items-center content-item">
                <img :src="item.icon" alt="">
                <div class="color-333" :class="isArLang ? 'mr-2' : 'ml-2'">
                  {{ item.text }}
                </div>
              </div>
            </template>
          </van-cell>
          <!-- <div class="van-cell van-cell--clickable" role="button" tabindex="0" data-v-51bd7c18="">
            <div class="van-cell__title">
              <div class="flex items-center content-item" data-v-51bd7c18="" @click="gokefu">
                <img src="@/assets/image/exchange/card.png" alt="" data-v-51bd7c18="">
                <div class="color-333 ml-2" data-v-51bd7c18="">{{ t('银行卡') }}</div>
              </div>
            </div>
            <i class="van-badge__wrapper van-icon van-icon-arrow van-cell__right-icon">
            </i>
          </div> -->
        </van-cell-group>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { Toast } from 'vant'
import { useUserStore } from '@/store/user'
import {
  exchangeGetBlockChain,
  thirdPartyRecharge
} from '@/service/exchange.api'

import { arLangCheck } from '@/utils/arLangCheck'
import Banner from '@/assets/image/exchange/banner.png'
import USDT from '@/assets/image/exchange/usdt.png'
import USDC from '@/assets/image/exchange/usdc.png'
import ETH from '@/assets/image/exchange/eth.png'
import BTC from '@/assets/image/exchange/btc.png'
import BNB from '@/assets/image/exchange/bnb.png'
import CARD from '@/assets/image/exchange/card.png'
import GCASH from '@/assets/image/exchange/gcash.png'
import MAYA from '@/assets/image/exchange/maya.png'
import WISE from '@/assets/image/exchange/wise.png'

const router = useRouter();
const { t } = useI18n();
const userStore = useUserStore()

const isArLang = arLangCheck()
const mode = import.meta.env.MODE

const iconData = {
  'USDT': USDT,
  'USDC': USDC,
  'ETH': ETH,
  'BTC': BTC,
  'BNB': BNB
}

const list = ref([])

userStore.getUserInfo(true)

Toast.loading({ duration: 0, forbidClick: true })
exchangeGetBlockChain().then(async (res) => {
  const storeArr = []
  const data = res || []
  for (let i = 0; i < data.length; i++) {
    const iconName = data[i].coin
    console.log('处理币种:', iconName)
    if (!storeArr.includes(iconName)) {
      storeArr.push(iconName)
      list.value.push({
        icon: iconData[iconName],
        text: iconName,
        id: iconName.toLowerCase()
      })
    }
  }
  console.log('API返回的原始数据:', res)
  console.log('处理后的list数据:', list.value)
  // 在添加银行卡数据前检查
  console.log('添加银行卡前的list:', list.value)
  if (true) {
    const cardExists = list.value.some(item => item.id === 'card' || item.id === 'bank-card' || item.id === 'bank')
    if (!cardExists) {
      list.value.push({
        icon: CARD,
        text: ['sm'].includes(mode) ? t('银行卡1') : t('银行卡'),
        id: 'bank-card' // 使用不同的ID
      })
    }
  }
  // 添加银行卡数据后检查
  console.log('添加银行卡后的list:', list.value)

  if (['sm'].includes(mode)) {
    // 检查USDT是否已存在
    const usdtExists = list.value.some(item => item.id === 'usdt')
    console.log('USDT是否存在:', usdtExists)

    list.value.push({
      icon: WISE,
      text: 'Wise',
      id: 'wise'
    })
  }

  if (['shop2u'].includes(mode)) {
    await thirdPartyRecharge().then(res => {
      const data = res || []
      if (data.length) {
        for (let i = 0; i < data.length; i++) {
          const productType = data[i].productType.toLowerCase()
          let icon = GCASH
          let text = data[i].productType
          if (productType === 'bank') {
            icon = CARD
            text = t('银行卡')
          }
          if (productType === 'maya') {
            icon = MAYA
          }

          list.value.push({
            icon,
            text,
            id: 'bank'
          })
        }
      }
    })
  }

  // 最终验证
  console.log('=== 最终数据验证 ===')
  console.log('最终list:', list.value.map(item => ({ text: item.text, id: item.id })))
  console.log('USDT存在:', list.value.some(item => item.id === 'usdt'))
  console.log('Card存在:', list.value.some(item => item.id === 'card' || item.id === 'bank'))
  Toast.clear()
}).catch(() => {
  Toast.clear()
})

const handleRecord = () => {
  router.push({ name: 'RechargeRecord' })
}

const gokefu = () => {
  router.push({ path: `/customerService` })
}

// const handleClick = (data) => {
//   console.log('点击处理 - 数据:', data)
//   console.log('点击处理 - ID:', data.id)

//   // 添加更详细的判断
//   if (data.id === 'card' || data.id === 'bank-card') {
//     console.log('跳转到客服页面')
//     router.push({ path: `/customerService` })
//   } else {
//     console.log('跳转到充值详情页:', `/recharge/${data.id}`)
//     const queryObj = {
//       'GCash': 1,
//       'GCash2.0': 2,
//       'GCash3.0': 3,
//       'Maya': 4,
//       'GCash pay': 5,
//     }
//     const query = Object.keys(queryObj).includes(data.text) ? { g: queryObj[data.text], key: data.text } : {}
//     router.push({
//       path: `/recharge/${data.id}`,
//       query
//     })
//   }
// }
const handleClick = async (data) => {
  console.log('点击项目:', data.text, 'ID:', data.id)

  // 强制修复：明确指定数字货币的跳转
  const digitalCurrencies = ['usdt', 'btc', 'eth', 'usdc', 'bnb']
  const customerServiceIds = ['card', 'bank-card', 'bank']

  if (customerServiceIds.includes(data.id)) {
    console.log('识别为银行卡，跳转客服')
    await router.push({ path: `/customerService` })
  } else if (digitalCurrencies.includes(data.id.toLowerCase())) {
    console.log('识别为数字货币，跳转详情页')
    const queryObj = {
      'GCash': 1,
      'GCash2.0': 2,
      'GCash3.0': 3,
      'Maya': 4,
      'GCash pay': 5,
    }
    const query = Object.keys(queryObj).includes(data.text) ? { g: queryObj[data.text], key: data.text } : {}

    await router.push({
      path: `/recharge/${data.id}`,
      query
    })
  } else {
    // 默认情况也跳转到详情页
    console.log('默认跳转到详情页')
    await router.push({
      path: `/recharge/${data.id}`,
      query: {}
    })
  }
}
</script>

<style scoped lang="scss">
.recharge {
  padding: 25px 15px 0;
  min-height: calc(100vh - var(--van-nav-bar-height));
  background-color: $background-color;
  text-align: center;

  img {
    width: 100%;
    margin-bottom: 15px;
    max-width: 1000px;
  }

  .tips {
    background: #eff2f6;
    padding: 10px;
    font-size: 14px;
    line-height: 20px;
    color: $text-color-light;
  }

  .content {
    display: block;
    margin-top: 15px;

    .van-cell-group {
      margin: 0;

      :deep(.van-cell) {
        padding: 15px 10px;

        &::after {
          border-color: transparent;
        }
      }
    }

    &-item {

      img {
        width: 28px;
        height: 28px;
        margin-bottom: 0;
      }
    }
  }
}
</style>
