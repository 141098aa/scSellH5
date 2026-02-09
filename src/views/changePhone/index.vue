<template>
    <div class="bindVerify h-full bg-white">
        <fx-header>
            <template #title>{{ t(pageTitle) }}</template>
        </fx-header>
        <div class="content">
            <div class="page-title">{{ t(pageTitle) }}</div>
            
            <div class="form-description">
                <p>{{ t('请输入您要绑定的手机号码和当前账户的登录密码') }}</p>
            </div>
            
            <div class="input-section">
                <ExInput :label="t('phoneNum')"
                    :placeholderText="t('entryPhone')" v-model="account" :area="true"
                    @selectArea="onSelectArea" :dialCode="dialCode" :icon="icon" />
            </div>
            
            <div class="input-section">
                <ExInput :label="$t('登录密码')"
                    :placeholderText="$t('请输入登录密码')" v-model="password" typeText="password" :clearBtn="false" />
            </div>
            
            <van-button class="submit-button" 
                        :class="{'active': account && password}"
                        :disabled="!account || !password"
                        :loading="submitLoading" 
                        @click="submit">{{ $t('confirm') }}</van-button>
                        
            <div class="security-notice">
                <i class="iconfont icon-tishi"></i>
                <p>{{ t('绑定手机号后，可用于登录和找回密码，保障账户安全') }}</p>
            </div>
        </div>
        <nationality-list ref='controlChildRef' :title="$t('selectArea')" @get-name="getName">
        </nationality-list>
    </div>
</template>

<script setup>
import ExInput from "@/components/ex-input/index.vue";
import { bindEmailOrPhoneSm } from "@/service/user.api.js";
import nationalityList from '../authentication/components/nationalityList.vue'
import { Toast } from 'vant';
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useUserStore } from '@/store/user';
import countryList from './../authentication/components/countryList.js'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const account = ref('')
const password = ref('')
const dialCode = ref(0) //电话号前缀
const icon = ref('')
const userStore = useUserStore()
const submitLoading = ref(false)
const pageTitle = ref('修改手机号码')

onMounted(() => {
    const phone = userStore.userInfo.phone

    if (phone && !userStore.phoneverif) {
        const phoneArr = phone.split(' ')
        pageTitle.value = 'bindPhone'
        dialCode.value = Number(phoneArr[0])
        account.value = phoneArr[1]

        for (const key in countryList) {
            if (countryList[key].dialCode === Number(phoneArr[0])) {
                icon.value = countryList[key].code
            }
        }
    }
})

const submit = () => {
    if (account.value == '') {
        Toast(t('entryPhone'));
        return
    }
    if (!/^[0-9]+$/.test(account.value)) {
        Toast(t('请输入正确的手机号码'));
        return
    }
    if (password.value == '') {
        Toast(t('请输入登录密码'));
        return
    }

    submitLoading.value = true
    bindPhone()
}

const bindSuccessHandle = async () => {
    await userStore.getUserInfo(true)
    Toast(t('bindSuccess'));
    submitLoading.value = false
    setTimeout(() => {
        const reset = route.query.reset
        reset ? router.go(-2) : router.back()
    }, 1000);
}
const bindPhone = () => {
    bindEmailOrPhoneSm({
        target: `${dialCode.value} ${account.value}`,
        phone: `${dialCode.value} ${account.value}`,
        password: password.value
    }).then((res) => {
        bindSuccessHandle()
    }).catch((err) => {
        console.log(err)
        submitLoading.value = false
    })
}

const getName = (childname, childcode, childdialCode) => {
    console.log(childcode)
    icon.value = childcode;
    dialCode.value = childdialCode;
}

const controlChildRef = ref(null)
const onSelectArea = () => {
    controlChildRef.value.open();
}

</script>

<style lang="scss" scoped>
.bindVerify {
    width: 100%;
    min-height: 100vh;
    box-sizing: border-box;
}

.content {
    padding: 0 16px;
    
    .page-title {
        font-size: 22px;
        font-weight: 600;
        color: #333;
        margin-bottom: 20px;
        margin-top: 10px;
    }
    
    .form-description {
        margin-bottom: 24px;
        
        p {
            font-size: 14px;
            color: #666;
            line-height: 1.5;
        }
    }
    
    .input-section {
        margin-bottom: 24px;
    }
    
    .submit-button {
        width: 100%;
        height: 50px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 500;
        background-color: #f5f7fa;
        color: #999;
        border: none;
        transition: all 0.3s;
        margin-bottom: 20px;
        
        &.active {
            background-color: #1552F0;
            color: #fff;
            box-shadow: 0 4px 12px rgba(21, 82, 240, 0.2);
        }
        
        &:active {
            opacity: 0.9;
            transform: translateY(1px);
        }
        
        &.van-button--loading {
            opacity: 0.8;
        }
    }
    
    .security-notice {
        display: flex;
        align-items: flex-start;
        padding: 15px;
        background-color: #f8f9fc;
        border-radius: 10px;
        border: 1px solid #e6e8f0;
        
        i {
            font-size: 18px;
            color: #1552F0;
            margin-right: 10px;
            margin-top: 2px;
        }
        
        p {
            flex: 1;
            font-size: 13px;
            color: #666;
            line-height: 1.5;
        }
    }
}
</style>
