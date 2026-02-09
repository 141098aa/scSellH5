<template>
  <div class="h-full w-full bg-white">
    <fx-header>
      <template #title>
        Mobile number
      </template>
    </fx-header>
    <div class="main">
      <div class="page-title">Mobile number</div>
      <div class="form-container">
        <div class="form-description">
          <p>Please enter your phone number with country code for verification and account recovery.</p>
        </div>
        <div class="input-section">
          <ExInput placeholderText="Please enter your number"
                  v-model="name" :dialCode="dialCode" @selectArea="onSelectArea" area :icon="icon" />
        </div>
        <van-button class="submit-button"
                  :class="{'active': name}"
                  :disabled="!name"
                  @click="changeName">Save</van-button>
        <div class="security-notice">
          <i class="iconfont icon-anquan"></i>
          <p>Your phone number is secure and will only be used for account-related communications.</p>
        </div>
      </div>
      <nationality-list ref='controlChildRef' :title="$t('selectArea')" @get-name="getName"></nationality-list>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import nationalityList from '../authentication/components/nationalityList.vue'

let name = ref(null);
let dialCode = ref(0)
const controlChildRef = ref(null)
let icon = ref('')
const changeName = () => {
  if (!name.value) return;
  console.log('changeName', name.value)
}
const onSelectArea = () => {
  controlChildRef.value.open();
}

//获取到当前选中国家的code值
const getName = (childname, childcode, childdialCode) => {
  icon.value = childcode;
  dialCode.value = childdialCode;
}
</script>

<style lang="scss" scoped>
.main {
  padding: var(--van-cell-group-inset-padding);
  
  .page-title {
    font-size: 22px;
    font-weight: 600;
    color: #333;
    margin-bottom: 20px;
  }
  
  .form-container {
    .form-description {
      margin-bottom: 20px;
      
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
}
</style>
