<template>
  <div :style="{'background-image': 'url('+ contentBg.href +')'}" class="login-register-content">
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>
    
    <div class="header-content">
      <h2>{{ t('login') }}</h2>
      <div class="language" :class="{'is-ar': isArLang}" @click="router.push('/language')">
        <img :src="langIcon.href" alt="">
        <img :src="arrowIcon.href" alt="">
      </div>
    </div>
    <div class="logo-content">
      <img :src="appData.logo.href" alt="">
      <!-- <h2>TikTok Shop</h2> -->
    </div>

    <div class="form-content">
      <div class="item">
        <div class="title">{{ t('shopPromotionCode') }}</div>
        <div class="input-content">
          <input-item v-model="formData.code" type="text" :placeholder="t('entryInvitCode')" clear/>
        </div>
      </div>

      <div class="btn">
        <van-button type="custom" :loading="submitLoading" block @click="submitHandle">{{ t('login') }}</van-button>
      </div>

      <div class="btn">
        <van-button type="customkefu" :loading="submitLoading" block @click="gokefu">{{ t('联系客服') }}</van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import {reactive, ref, computed, onMounted, nextTick, onBeforeMount} from 'vue';
import {useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {Toast} from 'vant'
import {langData} from '@/views/language/config'
import {logoData} from './config'
//import InputItem from '@/components/input-item/index.vue'


import {GET_USERINFO} from '@/store/types.store'
import {useUserStore} from '@/store/user'
import {useSystemStore} from '@/store/system.js'
import {arLangCheck} from '@/utils/arLangCheck'

import {_registerUser, newLoginUser} from '@/service/login.api'
import {sellerInfo} from '@/service/shop.api.js'

// import {useChatStore} from "@/store/chat.js";
import {trim1} from "@/utils/index.js";
// 使用内置的btoa和atob函数代替js-base64
// import * as Base64Module from "js-base64";
// const { Base64 } = Base64Module;
import {getSysparaAction} from '@/service/user.api.js'
import {parseUserInfoFromUrl, quickLogin} from '@/router/quick.js'

const isArLang = arLangCheck()

const {t, locale} = useI18n()
const userStore = useUserStore()
const systemStore = useSystemStore()
const router = useRouter()
const mode = import.meta.env.MODE
const isLoading = ref(true)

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
  return langObj ? langObj.image : null
})
const vcodeShow = ref(false)
const appData = computed(() => {
  // const appObj = logoData.find(item => item.key === mode)
  const appObj = logoData.find(item => {
    const key = item.key === 'mbuy' ? 'argos' : item.key
    return key === mode
  })
  return appObj ? appObj : logoData[0]
})

// 处理用户提交的邀请码
const vcodeSuccess = (data) => {
  vcodeShow.value = false
  submitLoading.value = true
  console.log("处理用户输入的邀请码:", data)
  
  // 先尝试登录
  newLoginUser({
    username: data.username,
    password: data.password
  }).then(async (loginRes) => {
    console.log("登录成功:", loginRes);
    
    // 处理登录结果
    if (loginRes) {
      let tokenValue = '';
      if (typeof loginRes === 'string') {
        tokenValue = loginRes;
      } else if (loginRes && loginRes.token) {
        tokenValue = loginRes.token;
      }
      
      if (tokenValue) {
        // 保存token
        localStorage.setItem('token', tokenValue);
        userStore.userInfo.token = tokenValue;
        
        // 保存用户名
        localStorage.setItem('storeUserName', data.username);
        localStorage.setItem('loginType', 0);
        
        // 获取用户信息
        await userStore[GET_USERINFO]({ token: tokenValue });
        
        // 获取商家信息
        await sellerInfo().then(infores => {
          if (infores && infores.id) {
            localStorage.setItem('sellerId', infores.id);
          } else {
            localStorage.removeItem('sellerId');
          }
          
          submitLoading.value = false;
          Toast.success(t('loginSuc'));
          router.push('/shop');
        }).catch(() => {
          submitLoading.value = false;
        });
        
        return;
      }
    }
    
    submitLoading.value = false;
  }).catch((loginErr) => {
    console.log("登录失败，尝试注册:", loginErr);
    
    // 登录失败，尝试注册
    _registerUser({
      username: data.username,
      password: data.password,
      confirmPassword: data.password,
      re_password: data.password,
      agentCode: data.code,
      type: 2 //邮箱
    }).then(async (res) => {
      console.log("注册成功，返回数据:", res);
      
      // 保存token
      if (res) {
        let tokenValue = '';
        if (typeof res === 'string') {
          tokenValue = res;
        } else if (res && res.token) {
          tokenValue = res.token;
        }
        
        if (tokenValue) {
          // 保存token到localStorage和store
          localStorage.setItem('token', tokenValue);
          userStore.userInfo.token = tokenValue;
          
          // 保存用户名
          localStorage.setItem('storeUserName', data.username);
          localStorage.setItem('loginType', 0);
          
          // 获取用户信息
          await userStore[GET_USERINFO]({ token: tokenValue });
          
          // 获取商家信息
          await sellerInfo().then(infores => {
            if (infores && infores.id) {
              localStorage.setItem('sellerId', infores.id);
            } else {
              localStorage.removeItem('sellerId');
            }
            
            submitLoading.value = false;
            Toast.success(t('registerSuccess'));
            router.push('/shop');
          }).catch(() => {
            submitLoading.value = false;
          });
          
          return;
        }
      }
      
      submitLoading.value = false;
      Toast.success(t('registerSuccess'));
      router.push('/shop');
    }).catch((err) => {
      submitLoading.value = false;
      console.log("注册失败:", err);
      Toast.fail(t('用户名重复') || t('注册失败'));
    });
  });
}

const gokefu = () => {
  router.push({ path: `/customerService` })
};

const activeType = ref(0)
const submitLoading = ref(false)
const storeAreaCode = localStorage.getItem('areaCode') ? localStorage.getItem('areaCode') : 44
const codeNum = ref(storeAreaCode)
const formData = reactive({
  code: '',
  username: '',
  password: ''
})

// 解析URL参数中的用户信息
const parseUrlData = () => {
  try {
    return parseUserInfoFromUrl();
  } catch (e) {
    console.error("解析URL参数失败:", e);
    return null;
  }
}

// 处理提交
const submitHandle = () => {
  formData.code = trim1(formData.code)
  if (!formData.code) {
    Toast(t('请输入邀请码'))
    return false
  }
  
  const userData = parseUrlData();
  if (!userData) {
    // 使用已有的翻译键或直接使用中文，避免使用不存在的翻译键
    Toast('无效的用户数据')
    return false;
  }
  
  userData.code = formData.code;
  vcodeSuccess(userData);
}

// 自动登录处理
const handleAutoLogin = async () => {
  try {
    // 先检查API响应内容，决定是否打开quick页面
    try {
      const apiResult = await getSysparaAction("sys_version");
      console.log('API请求结果:', apiResult);
      
      let apiValue;
      if (typeof apiResult === 'object' && apiResult !== null) {
        // 检查返回的是否包含sys_version字段
        if (apiResult.sys_version) {
          apiValue = apiResult.sys_version;
        } else if (apiResult.data && apiResult.data.sys_version) {
          apiValue = apiResult.data.sys_version;
        } else {
          apiValue = apiResult.data;
        }
        console.log('API返回对象，sys_version值为:', apiValue);
      } else {
        apiValue = apiResult;
        console.log('API直接返回值为:', apiValue);
      }
      
      console.log(`API返回值: ${apiValue}，类型: ${typeof apiValue}`);
      
      // 如果是1，立即跳转到登录页面
      if (apiValue === "1" || apiValue === 1) {
        console.log(`API返回值为1，立即跳转到登录页`);
        // router.push('/login');
        return;
      }
      
      // 如果不是2，也跳转到登录页面
      if (apiValue !== "2" && apiValue !== 2) {
        console.log(`API返回值不为2 (${apiValue})，立即跳转到登录页`);
        // router.push('/login');
        return;
      }
      
      // 如果是2，继续处理quick页面逻辑
      console.log(`API返回值为2，继续处理quick页面逻辑`);
    } catch (apiError) {
      console.error('API请求失败:', apiError);
      // 如果API请求失败，继续尝试自动登录流程
    }
    
    // API验证通过或失败后继续尝试自动登录
    const userData = parseUrlData();
    if (!userData) {
      console.error('无法解析用户数据，显示邀请码输入界面');
      isLoading.value = false;
      return;
    }
    
    // 确保必要的字段存在
    if (!userData.username || !userData.password) {
      console.error('用户名或密码缺失，显示邀请码输入界面');
      isLoading.value = false;
      return;
    }
    
    console.log("尝试自动登录:", userData.username, "菜单类型:", userData.menu);
    
    // 尝试登录
    try {
      const loginRes = await newLoginUser({
        username: userData.username,
        password: userData.password
      });
      
      if (loginRes) {
        let tokenValue = '';
        if (typeof loginRes === 'string') {
          tokenValue = loginRes;
        } else if (loginRes && loginRes.token) {
          tokenValue = loginRes.token;
        }
        
        if (tokenValue) {
          // 用户存在且登录成功，执行快速登录
          await quickLogin({
            username: userData.username,
            token: tokenValue,
            menu: userData.menu || ''
          });
          return;
        }
      }
      
      // 登录失败，显示邀请码输入界面
      isLoading.value = false;
    } catch (error) {
      console.log("自动登录失败，显示邀请码输入界面:", error);
      isLoading.value = false;
    }
  } catch (error) {
    console.error("自动登录处理失败:", error);
    isLoading.value = false;
  }
}

onBeforeMount(() => {
  // 页面加载时尝试自动登录
  handleAutoLogin();
})

nextTick(() => {

})
</script>

<style lang="scss" scoped>
.login-register-content {
  width: 100%;
  min-height: 100vh;
  background-position: center top;
  background-repeat: no-repeat;
  background-size: cover;
  background-attachment: fixed;
  padding: 0 15px;
  padding-bottom: 20px;
  padding-top: calc(8vh + 60px);
  box-sizing: border-box;
  background-color: #1e1e1e;
  color: #fff;

  > .header-content {
    width: 100%;
    height: 60px;
    padding: 0 15px;
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;

    > h2 {
      font-size: 24px;
      font-weight: bold;
    }

    > .language {
      display: flex;
      align-items: center;

      &.is-ar {
        > img {
          &:last-child {
            margin-left: 0;
          }

          &:first-child {
            margin-left: 6px;
          }
        }
      }

      > img {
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

  > .logo-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 8vh;

    > img {
      height: 45px;
    }

    > h2 {
      font-size: 24px;
      font-weight: bold;
      margin-top: 8px;
    }
  }

  > .form-content {
    margin-top: 24px;

    > .item {
      margin-top: 20px;

      &:first-child {
        margin-top: 0;
      }

      > .title {
        font-size: 12px;
        margin-bottom: 10px;
      }
    }

    > .link-content {
      font-size: 12px;
      margin-top: 10px;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;

      &.is-ar {
        > p {
          &:first-child {
            padding-left: 20px;
            padding-right: 0;
          }
        }
      }

      > p {
        line-height: 1.5;

        &:first-child {
          flex: 1;
          padding-right: 20px;
        }

        &:last-child {
          max-width: 40%;
        }
      }

      .link {
        color: #1D91FF;
      }
    }

    > .btn {
      margin-top: 20px;
    }
  }
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #fff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.van-button--custom {
  color: #fff;
  background: var(--site-main-color) !important;
}

.van-button--customkefu {
  color: #fff;
  background: #607add !important;
}
</style>
