<template>
  <div :style="{ 'background-image': 'url(' + contentBg.href + ')' }" class="login-register-content">
    <number-code-dialog v-model="numberCodeVisible" @done="vcodeSuccess" />
    <agree-dialog v-model="agreeVisible" @done="agreeChecked = true" />
    <Vcode :successText="t('vertifyPass')" :failText="t('vertifuFail')" :sliderText="t('vertifyTips')" :imgs="vcodeImgs"
      :show="vcodeShow" @success="vcodeSuccess" />

    <div class="login-overlay"></div>

    <div class="header-content">
      <h2>{{ getSiteTitle() }}</h2>
      <div class="language" :class="{ 'is-ar': isArLang }" @click="router.push('/language')">
        <img :src="langIcon.href" alt="">
        <img :src="arrowIcon.href" alt="">
      </div>
    </div>

    <div class="seller-center">
      <div class="seller-center-content">
        <div class="logo-icon">
          <van-icon name="shop-o" />
        </div>
        <h1>{{ t('卖家中心') }}</h1>
        <p>{{ isRegisterMode ? $t('欢迎注册卖家管理平台') : $t('欢迎登录卖家管理平台') }}</p>
        <div class="decorative-line"></div>
      </div>
    </div>

    <div class="login-container">
      <!-- 登录表单 -->
      <div v-if="!isRegisterMode">
        <div class="login-title">
          <h2>{{ t('login') }}</h2>
          <p>{{ t('登录您的账户') }}</p>
        </div>

        <div class="security-banner">
          <van-icon name="shield-o" />
          <!-- <span>{{ t('您正在访问 WorldMall卖家中心') }}</span> -->
          <span>{{ t('您正在访问') }} {{ appData.name }} {{ t('卖家中心') }}</span>
        </div>

        <div class="login-tabs">
          <div v-for="(item, index) in typeTab" :key="index" :class="{ 'active': index === activeType }"
            class="tab-item" @click="typeChange(index)">
            {{ t(item) }}
          </div>
        </div>

        <div class="login-form">
          <div v-if="activeType === 0" class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="envelop-o" />
              </div>
              <input-item v-model="formData.username" type="text" :placeholder="t('entryEmail')" clear />
            </div>
            <div class="email-icon-hint">
              <div class="email-icons">
                <div class="email-icon-item" @click="appendEmailSuffix('@qq.com')">@qq.com</div>
                <div class="email-icon-item" @click="appendEmailSuffix('@gmail.com')">@gmail.com</div>
                <div class="email-icon-item" @click="appendEmailSuffix('@163.com')">@163.com</div>
                <div class="email-icon-item" @click="appendEmailSuffix('@outlook.com')">@outlook.com</div>
              </div>
            </div>
          </div>

          <div v-if="activeType === 1" class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="phone-o" />
              </div>
              <input-item v-model="formData.username" v-model:codeNum="codeNum" type="tel"
                :placeholder="t('entryPhone')" clear area-code />
            </div>
          </div>

          <div class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="lock" />
              </div>
              <input-item v-model="formData.password" type="password" :placeholder="t('entryPassword')" clear
                show-password />
            </div>
          </div>

          <div class="forget-password">
            <span @click="goForgetPassword">{{ t('forgetPassword') }}?</span>
          </div>

          <div v-if="showAgree" class="agree-content" :class="{ 'is-ar': isArLang }">
            <div class="check" @click="agreeChecked = !agreeChecked">
              <van-icon v-if="agreeChecked" name="success" :size="12" />
            </div>
            <p><span @click="agreeChecked = !agreeChecked">{{ t('readAgree') }}</span><span class="link"
                @click="agreeVisible = true">《{{ t('用户协议') }}》</span></p>
          </div>

          <div class="login-btn">
            <van-button type="custom" :loading="submitLoading" :class="{ 'btn-loading': submitLoading }" block
              @click="submitHandle">
              <span class="btn-text">{{ t('login') }}</span>
            </van-button>
          </div>

          <div class="register-link">
            {{ t('如果您没有账号') }}, <span class="link" @click="toggleRegisterMode">{{ t('点击注册') }}</span>
          </div>

          <div class="security-tips">
            <!-- <p>• 请确保您在访问 <span class="highlight">demo1.demo-shop.pro</span> 的网站</p> -->
            <p>• {{ t('我们绝不会要求您提供支付卡的安全码') }}</p>
            <p>• {{ t('请勿与任何人分享您的登录信息') }}</p>
          </div>
        </div>
      </div>

      <!-- 注册表单 -->
      <div v-else>
        <div class="login-title">
          <h2>{{ t('注册账户') }}</h2>
          <p>{{ t('创建您的卖家账户') }}</p>
        </div>

        <div class="security-banner">
          <van-icon name="shield-o" />
          <!-- <span>{{ t('您正在访问 WorldMall卖家中心') }}</span> -->
          <span>{{ t('您正在访问') }} {{ appData.name }} {{ t('卖家中心') }}</span>
        </div>

        <div class="login-tabs">
          <div v-for="(item, index) in typeTab" :key="index" :class="{ 'active': index === registerType }"
            class="tab-item" @click="registerTypeChange(index)">
            {{ t(item) }}
          </div>
        </div>

        <div class="login-form">
          <div v-if="registerType === 0" class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="envelop-o" />
              </div>
              <input-item v-model="registerData.username" type="text" :placeholder="t('entryEmail')" clear />
            </div>
            <div class="email-icon-hint">
              <div class="email-icons">
                <div class="email-icon-item" @click="appendRegisterEmailSuffix('@qq.com')">@qq.com</div>
                <div class="email-icon-item" @click="appendRegisterEmailSuffix('@gmail.com')">@gmail.com</div>
                <div class="email-icon-item" @click="appendRegisterEmailSuffix('@163.com')">@163.com</div>
                <div class="email-icon-item" @click="appendRegisterEmailSuffix('@outlook.com')">@outlook.com</div>
              </div>
            </div>
          </div>

          <div v-if="registerType === 1" class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="phone-o" />
              </div>
              <input-item v-model="registerData.username" v-model:codeNum="registerCodeNum" type="tel"
                :placeholder="t('entryPhone')" clear area-code @countrySelect="selectedCountry = $event" />
            </div>
          </div>

          <div class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="lock" />
              </div>
              <input-item v-model="registerData.password" type="password" :placeholder="t('请设置6-20位密码')" clear
                show-password />
            </div>
          </div>

          <div class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="passed" />
              </div>
              <input-item v-model="registerData.confirmPassword" type="password" :placeholder="t('请确认密码')" clear
                show-password />
            </div>
          </div>

          <div class="form-item">
            <div class="input-wrapper">
              <div class="input-icon">
                <van-icon name="gift-o" />
              </div>
              <input-item v-model="registerData.inviteCode" type="text" :placeholder="t('请输入邀请码')" clear />
            </div>
          </div>

          <div class="agree-content" :class="{ 'is-ar': isArLang }">
            <div class="check" @click="registerAgreeChecked = !registerAgreeChecked">
              <van-icon v-if="registerAgreeChecked" name="success" :size="12" />
            </div>
            <p><span @click="registerAgreeChecked = !registerAgreeChecked">{{ t('readAgree') }}</span><span class="link"
                @click="agreeVisible = true">《{{ t('用户协议') }}》</span></p>
          </div>

          <div class="login-btn">
            <van-button type="custom" :loading="registerLoading" :class="{ 'btn-loading': registerLoading }" block
              @click="registerHandle">
              <span class="btn-text">{{ t('立即注册') }}</span>
            </van-button>
          </div>

          <div class="register-link">
            {{ t('已有账号?') }} <span class="link" @click="toggleRegisterMode">{{ t('返回登录') }}</span>
          </div>

          <div class="security-tips">
            <!-- <p>• 请确保您在访问 <span class="highlight">demo1.demo-shop.pro</span> 的网站</p> -->
            <p>• {{ t('强密码应包含字母、数字和特殊字符') }}</p>
            <p>• {{ t('我们不会向您收取任何账户创建费用') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Toast } from 'vant'
import { langData } from '@/views/language/config'
import { logoData } from './config'
import InputItem from '@/components/input-item/index.vue'
import Vcode from 'vue3-puzzle-vcode'
import AgreeDialog from './components/AgreeDialog.vue'

import { GET_USERINFO } from '@/store/types.store'
import { useUserStore } from '@/store/user'
import { useSystemStore } from '@/store/system.js'
import { arLangCheck } from '@/utils/arLangCheck'

import { newLoginUser } from '@/service/login.api'
import { sellerInfo } from '@/service/shop.api.js'
import { openService, trim } from '@/utils/index.js'
import NumberCodeDialog from '@/components/number-code-dialog/index.vue'

import { useChatStore } from "@/store/chat.js";

const selectedCountry = ref(null)
const getDynamicTitle = computed(() => {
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
  return titleMap[mode] || 'WorldMall'
})

const getSiteTitle = () => {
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
  return titleMap[mode] || 'WorldMall'
}
const isArLang = arLangCheck()

const { t, locale } = useI18n()
const userStore = useUserStore()
const systemStore = useSystemStore()
const router = useRouter()
const mode = import.meta.env.MODE

// 是否处于注册模式
const isRegisterMode = ref(false)

// 切换注册/登录模式
const toggleRegisterMode = () => {
  isRegisterMode.value = !isRegisterMode.value
}

const contentBg = ref(new URL('@/assets/image/login/bg.png', import.meta.url))
if (mode === 'familyShop') {
  contentBg.value = new URL('@/assets/image/login/bg_familyShop.png', import.meta.url)
}

if (mode === 'sm') {
  contentBg.value = new URL('@/assets/image/login/bg_sm.png', import.meta.url)
}

const showAgree = computed(() => {
  return ['familyMart'].includes(mode)
})

const arrowIcon = new URL('@/assets/image/icon/icon_arrow_down.png', import.meta.url)

const langIcon = computed(() => {
  const key = locale.value || 'en'
  const langObj = langData.find(item => item.key === key)
  return langObj.image
})

const appData = computed(() => {
  // const appObj = logoData.find(item => item.key === mode)
  const appObj = logoData.find(item => {
    const key = item.key === 'mbuy' ? 'argos' : item.key
    return key === mode
  })
  return appObj ? appObj : logoData[0]
})

const img1 = new URL('@/assets/image/verify/01.png', import.meta.url)
const img2 = new URL('@/assets/image/verify/02.png', import.meta.url)
const img3 = new URL('@/assets/image/verify/03.png', import.meta.url)
const img4 = new URL('@/assets/image/verify/04.png', import.meta.url)
const img5 = new URL('@/assets/image/verify/05.png', import.meta.url)
const vcodeImgs = [img1.href, img2.href, img3.href, img4.href, img5.href]
const vcodeShow = ref(false)

// 登录相关
const typeTab = ['email', 'phoneNum']
const activeType = ref(0)
const submitLoading = ref(false)
const storeAreaCode = localStorage.getItem('areaCode') ? localStorage.getItem('areaCode') : 44
const codeNum = ref(storeAreaCode)
const formData = reactive({
  username: '',
  password: ''
})

// 注册相关
const registerType = ref(0)
const registerLoading = ref(false)
const registerCodeNum = ref(storeAreaCode)
const registerAgreeChecked = ref(false)
const registerData = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  inviteCode: '' // 移除默认邀请码，改为空字符串
})

// 添加邮箱后缀 - 登录
const appendEmailSuffix = (suffix) => {
  const currentValue = formData.username;
  if (currentValue.includes('@')) {
    formData.username = currentValue.split('@')[0] + suffix;
  } else {
    formData.username = currentValue + suffix;
  }
}

// 添加邮箱后缀 - 注册
const appendRegisterEmailSuffix = (suffix) => {
  const currentValue = registerData.username;
  if (currentValue.includes('@')) {
    registerData.username = currentValue.split('@')[0] + suffix;
  } else {
    registerData.username = currentValue + suffix;
  }
}

// 登录选项卡切换
const typeChange = (index) => {
  if (index !== activeType.value) {
    activeType.value = index
    const storeName = activeType.value == 0 ? 'storeUserName' : 'storeMobile'
    const storeUserName = localStorage.getItem(storeName)
    formData.username = storeUserName || ''
    formData.password = ''
  }
}

// 注册选项卡切换
const registerTypeChange = (index) => {
  if (index !== registerType.value) {
    registerType.value = index
    registerData.username = ''
  }
}

const numberCodeVisible = ref(false)

// 处理登录
const submitHandle = () => {
  const nameTips = activeType.value === 0 ? 'entryEmail' : 'entryPhone'
  formData.username = trim(formData.username)
  if (formData.username === '') {
    Toast(t(nameTips))
    return false
  }
  if (formData.password === '') {
    Toast(t('entryPassword'))
    return false
  }

  if (formData.password.length < 6 || formData.password.length > 20) {
    Toast(t('setPasswordTips'))
    return false
  }

  if (showAgree.value && !agreeChecked.value) {
    Toast(`${t('readAgree')}《${t('用户协议')}》`)
    return false
  }

  if (['tiktokMall'].includes(mode)) {
    vcodeSuccess()
  } else {
    if (['argos'].includes(mode)) {
      numberCodeVisible.value = true
    } else {
      vcodeShow.value = true
    }
  }
}

// 修改注册处理函数
const registerHandle = () => {
  registerData.username = trim(registerData.username)
  if (registerData.username === '') {
    Toast(registerType.value === 0 ? t('请输入邮箱') : t('请输入手机号'))
    return false
  }

  if (registerData.password === '') {
    Toast(t('请设置密码'))
    return false
  }

  if (registerData.password.length < 6 || registerData.password.length > 20) {
    Toast(t('请设置6-20位密码'))
    return false
  }

  if (registerData.confirmPassword === '') {
    Toast(t('请确认密码'))
    return false
  }

  if (registerData.password !== registerData.confirmPassword) {
    Toast(t('两次输入的密码不一致'))
    return false
  }

  if (registerData.inviteCode.trim() === '') {
    Toast(t('请输入邀请码'))
    return false
  }

  if (!registerAgreeChecked.value) {
    Toast(`${t('readAgree')}《${t('用户协议')}》`)
    return false
  }

  registerLoading.value = true

  // 准备注册参数
  const params = new URLSearchParams();
  params.append('type', registerType.value === 0 ? 2 : 1); // 1-手机, 2-邮箱
  //params.append('username', registerData.username);
  const username = registerType.value === 0
    ? registerData.username
    : `${registerCodeNum.value}${registerData.username}`
  params.append('username', username)
  params.append('password', registerData.password);
  params.append('re_password', registerData.confirmPassword);
  params.append('lang', locale.value || 'cn');
  params.append('tz', 'Asia/Shanghai');
  params.append('name', registerData.username); // 使用用户名作为昵称
  params.append('sellerName', `${registerData.username}_shop`);
  params.append('idname', 'ID Card');
  params.append('idnumber', '000000000000');
  //params.append('nationality', '1');
  params.append('nationality', selectedCountry.value?.code ?? '1')
  //params.append('country', '1');
  const countryValue = registerType.value === 1 ? String(registerCodeNum.value) : '0'
  params.append('country', countryValue)
  params.append('sellerAddress', 'Default Address');

  // 确保邀请码正确设置 - 如果用户没有填写，则使用默认值"100025"
  const usercode = registerData.inviteCode && registerData.inviteCode.trim() ? registerData.inviteCode.trim() : '100025';
  params.append('usercode', usercode);

  console.log('注册参数:', Object.fromEntries(params));

  // 调用注册接口
  fetch('/wap/seller/version!register.action', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params
  })
    .then(response => {
      console.log('注册响应原始数据:', response);
      return response.json(); // 使用json()因为我们知道是JSON格式
    })
    .then(data => {
      console.log('注册响应数据:', data);
      registerLoading.value = false;

      // 根据后端返回的实际格式判断成功
      // 注册成功时 code: "0"
      if (data.code === "0" || data.code === 0) {
        Toast.success(t('registerSuccess'));

        // 如果后端返回了token和用户信息，直接保存
        if (data.data && data.data.token) {
          // 保存用户信息到本地
          localStorage.setItem('token', data.data.token);
          if (data.data.usercode) {
            localStorage.setItem('usercode', data.data.usercode);
          }

          // 自动登录
          userStore[GET_USERINFO](data.data);

          // 获取卖家信息
          sellerInfo().then(infores => {
            if (infores.id) {
              localStorage.setItem('sellerId', infores.id);
            } else {
              localStorage.removeItem('sellerId');
            }

            // 公告弹窗
            systemStore.setShowNotic(true);
            // 全局信息获取
            document.dispatchEvent(new CustomEvent('getMoneyInfoHandle'));

            // IM初始化
            const chatStore = useChatStore();
            chatStore.setChatHandle();

            // 登录后直接跳转到店铺页面，不再强制跳转到实名认证
            Toast.clear();
            router.push('/shop');
          }).catch(() => {
            Toast.clear();
            router.push('/shop');
          });
        } else {
          // 没有token则需要用户手动登录
          // 自动填充登录信息
          formData.username = registerData.username;
          formData.password = registerData.password;
          activeType.value = registerType.value;

          // 切换到登录页面，并提示用户登录后需要进行实名认证
          isRegisterMode.value = false;
          setTimeout(() => {
            Toast(t('登录后请完成实名认证，以确保账户安全'));
          }, 1000);
        }

        // 重置注册表单
        registerData.username = '';
        registerData.password = '';
        registerData.confirmPassword = '';
        registerData.inviteCode = ''; // 重置为空字符串
      } else {
        // 处理错误
        let errorMsg = t(data.msg) || t('注册失败，请稍后再试');

        // 特殊处理用户名已存在的情况
        if (errorMsg && (typeof errorMsg === 'string') &&
          (errorMsg.includes('已存在') || errorMsg.includes('exist'))) {
          errorMsg = t('用户名已存在');
          // 清空用户名，保留其他信息，方便用户修改
          registerData.username = '';
        }

        Toast.fail(errorMsg || data.msg || t('注册失败，请稍后再试'));
      }
    })
    .catch(error => {
      console.error('注册错误详情:', error);
      registerLoading.value = false;
      Toast.fail(t('注册失败，请稍后再试'));
    });
}

const vcodeSuccess = () => {
  vcodeShow.value = false
  submitLoading.value = true

  newLoginUser({
    username: activeType.value == 0 ? formData.username : `${codeNum.value} ${formData.username}`,
    password: formData.password
  }).then(async (res) => {
    // 保存用户信息
    localStorage.removeItem('storeUserName')
    localStorage.removeItem('storeMobile')

    const storeName = activeType.value == 0 ? 'storeUserName' : 'storeMobile'
    localStorage.setItem(storeName, formData.username)
    localStorage.setItem('loginType', activeType.value)

    await userStore[GET_USERINFO](res)
    await sellerInfo().then(infores => {
      if (infores.id) {
        localStorage.setItem('sellerId', infores.id)
      } else {
        localStorage.removeItem('sellerId')
      }
    }).catch(() => {
      submitLoading.value = false
    })

    submitLoading.value = false
    // 公告弹窗
    systemStore.setShowNotic(true)
    // 全局信息获取
    document.dispatchEvent(new CustomEvent('getMoneyInfoHandle'))

    // IM初始化
    const chatStore = useChatStore()
    chatStore.setChatHandle()

    Toast.success(t('loginSuc'))
    router.push('/shop')
  }).catch((err) => {
    submitLoading.value = false
    console.log(err)
    // err 可能是字符串或对象
    const errorMsg = typeof err === 'string' ? err : err?.msg || err
    Toast.fail(t(errorMsg) || errorMsg)
  })
}

const gokefu = () => {
  router.push({ path: `/customerService` })
};
const goForgetPassword = () => {
  router.push('/forget')
}

const goRegister = () => {
  isRegisterMode.value = true;
}

const agreeChecked = ref(false)
const agreeVisible = ref(false)

onMounted(() => {
  userStore.logout()
})

nextTick(() => {
  const loginType = localStorage.getItem('loginType')
  activeType.value = loginType ? Number(loginType) : 0

  const storeName = activeType.value == 0 ? 'storeUserName' : 'storeMobile'
  const storeUserName = localStorage.getItem(storeName)
  formData.username = storeUserName || ''
})
</script>

<style lang="scss" scoped>
.login-register-content {
  width: 100%;
  min-height: 100vh;
  background: #1e1e1e;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
  padding: 0;
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .login-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.8));
    z-index: 1;
  }

  .header-content {
    width: 100%;
    height: 60px;
    padding: 0 15px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: transparent;
    position: relative;
    z-index: 2;

    >h2 {
      font-size: 18px;
      font-weight: bold;
      color: #fff;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: -5px;
        left: 0;
        width: 20px;
        height: 2px;
        background-color: #ff4d4f;
      }
    }

    >.language {
      display: flex;
      align-items: center;
      background-color: rgba(255, 255, 255, 0.1);
      padding: 6px 10px;
      border-radius: 20px;

      &.is-ar {
        >img {
          &:last-child {
            margin-left: 0;
          }

          &:first-child {
            margin-left: 6px;
          }
        }
      }

      >img {
        &:first-child {
          width: 24px;
          height: 24px;
        }

        &:last-child {
          width: 10px;
          margin-left: 6px;
        }
      }
    }
  }

  .seller-center {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 20px;
    margin-bottom: 40px;
    position: relative;
    z-index: 2;

    .seller-center-content {
      text-align: center;
      animation: fadeIn 1s ease-in-out;
      position: relative;

      .logo-icon {
        width: 70px;
        height: 70px;
        border-radius: 20px;
        background: linear-gradient(135deg, #ff6a6a, #ff4d4f);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
        box-shadow: 0 10px 20px rgba(255, 77, 79, 0.3);

        .van-icon {
          font-size: 40px;
          color: #fff;
        }
      }

      h1 {
        font-size: 32px;
        font-weight: bold;
        color: #fff;
        margin-bottom: 16px;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        letter-spacing: 2px;
      }

      p {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.9);
        font-weight: 300;
        margin-bottom: 24px;
      }

      .decorative-line {
        width: 60px;
        height: 3px;
        background: linear-gradient(to right, transparent, #ff4d4f, transparent);
        margin: 0 auto;
      }
    }
  }

  .login-container {
    background-color: #fff;
    border-radius: 24px 24px 0 0;
    margin-top: auto;
    padding: 32px 20px 40px;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
    position: relative;
    z-index: 2;

    &::before {
      content: '';
      position: absolute;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      width: 40px;
      height: 4px;
      background-color: #f0f0f0;
      border-radius: 2px;
    }

    .login-title {
      margin-bottom: 28px;

      h2 {
        font-size: 28px;
        font-weight: bold;
        color: #000;
        margin-bottom: 8px;
      }

      p {
        font-size: 14px;
        color: #666;
      }
    }

    .security-banner {
      display: flex;
      align-items: center;
      background-color: #e6f7ff;
      padding: 10px 15px;
      border-radius: 10px;
      margin-bottom: 20px;
      border-left: 3px solid #1890ff;

      .van-icon {
        color: #1890ff;
        font-size: 16px;
        margin-right: 8px;
      }

      span {
        font-size: 14px;
        color: #333;
        font-weight: 500;
      }
    }

    .login-tabs {
      display: flex;
      margin-bottom: 28px;
      border-bottom: 1px solid #f0f0f0;

      .tab-item {
        padding: 0 16px 12px;
        font-size: 16px;
        color: #666;
        position: relative;
        margin-right: 16px;
        transition: all 0.3s ease;

        &.active {
          color: #000;
          font-weight: 500;

          &::after {
            content: '';
            position: absolute;
            bottom: -1px;
            left: 0;
            width: 100%;
            height: 2px;
            background-color: #ff4d4f;
            animation: tabLineIn 0.3s ease;
          }
        }
      }
    }

    .login-form {
      .form-item {
        margin-bottom: 24px;
        position: relative;

        .input-wrapper {
          display: flex;
          align-items: center;
          border: 1px solid #eaeaea;
          border-radius: 12px;
          padding: 4px 16px;
          background-color: #f8f8f8;
          transition: all 0.3s ease;

          &:focus-within {
            border-color: #ff4d4f;
            box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
          }

          .input-icon {
            color: #999;
            margin-right: 12px;
            display: flex;
            align-items: center;

            .van-icon {
              font-size: 18px;
            }
          }

          :deep(.van-field__control) {
            height: 46px;
            font-size: 15px;
            background-color: transparent;
            color: #333;
          }

          :deep(.van-field) {
            color: #333;
          }

          :deep(.van-field__placeholder) {
            color: #999;
          }
        }

        .email-icon-hint {
          margin-top: 8px;

          .email-icons {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;

            .email-icon-item {
              background-color: #f0f0f0;
              padding: 6px 12px;
              border-radius: 20px;
              font-size: 13px;
              color: #666;
              transition: all 0.3s ease;

              &:active {
                background-color: #e0e0e0;
                color: #ff4d4f;
              }
            }
          }
        }
      }

      .forget-password {
        text-align: right;
        margin-bottom: 24px;

        span {
          font-size: 14px;
          color: #1D91FF;
          position: relative;

          &::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 0;
            height: 1px;
            background-color: #1D91FF;
            transition: width 0.3s ease;
          }

          &:active::after {
            width: 100%;
          }
        }
      }

      .login-btn {
        margin-bottom: 20px;

        .van-button--custom {
          height: 52px !important;
          border-radius: 12px !important;
          background: linear-gradient(135deg, #ff6a6a, #ff4d4f) !important;
          font-size: 17px !important;
          font-weight: 500;
          border: none;
          box-shadow: 0 6px 16px rgba(255, 77, 79, 0.3);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;

          &:active {
            transform: translateY(1px);
            box-shadow: 0 3px 8px rgba(255, 77, 79, 0.3);
          }

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            transition: all 0.5s ease;
          }

          &:active::before {
            left: 100%;
          }

          .btn-text {
            position: relative;
            z-index: 2;
            letter-spacing: 1px;
          }

          &.btn-loading::before {
            display: none;
          }
        }
      }

      .register-link {
        text-align: center;
        font-size: 14px;
        color: #666;

        .link {
          color: #1D91FF;
          font-weight: 500;
          position: relative;

          &::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 0;
            height: 1px;
            background-color: #1D91FF;
            transition: width 0.3s ease;
          }

          &:active::after {
            width: 100%;
          }
        }
      }
    }

    .security-tips {
      margin-top: 24px;
      padding: 16px;
      background-color: #f9f9f9;
      border-radius: 10px;

      p {
        font-size: 13px;
        color: #666;
        margin-bottom: 8px;
        position: relative;
        line-height: 1.5;

        &:last-child {
          margin-bottom: 0;
        }

        .highlight {
          color: #1890ff;
          font-weight: 500;
        }
      }
    }
  }

  .agree-content {
    display: flex;
    margin-bottom: 24px;

    .check {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      border: 1px solid #ddd;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 10px;
      background-color: #f8f8f8;
      transition: all 0.2s ease;

      &:active {
        background-color: rgba(255, 77, 79, 0.05);
      }

      .van-icon {
        color: #ff4d4f;
        font-size: 14px;
      }
    }

    p {
      font-size: 13px;
      color: #666;
      line-height: 1.5;

      .link {
        color: #1D91FF;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 0;
          height: 1px;
          background-color: #1D91FF;
          transition: width 0.3s ease;
        }

        &:active::after {
          width: 100%;
        }
      }
    }

    &.is-ar {
      flex-direction: row-reverse;

      .check {
        margin-right: 0;
        margin-left: 10px;
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes tabLineIn {
  from {
    width: 0;
    left: 50%;
  }

  to {
    width: 100%;
    left: 0;
  }
}
</style>
