<template>
  <div class="inputCom" :class="{'is-ar': isArLang}">
    <!-- <span class="label textColor">{{ label }}</span> -->
    <div :class="{'form-item-title': required, 'is-ar': isArLang}" class="label textColor">{{ label }}</div>
    <form class="iptbox">
      <div class="areaCode" v-if="area" @click="selectArea">
        <span class="icon iti-flag" :class="icon"></span>
        <span class="textColor">+{{ dialCode }}</span>
        <i class="iconfont icon-xiangxiajiantou"></i>
      </div>
      <!-- <p>{{ passwordType }} {{ props.value }}</p> -->
      <input
        autocomplete="off"
        name="username"
        class="input-style"
        v-if="typeText == 'password'"
        :type="passwordType"
        :maxlength="maxLength"
        :placeholder="placeholderText"
        :value="modelValue"
        @input="onInput"
        :disabled="disabled"
        :readonly="readonly"
      />
      <van-field
        v-else-if="typeText === 'number'"
        type="number"
        :placeholder="placeholderText"
        :maxlength="maxLength"
        :model-value="modelValue"
        :readonly="readonly"
        :disabled="disabled"
        @input="onInput"
      />
      <input
        autocomplete="off"
        class="input-style"
        v-else
        :type="typeText"
        :disabled="disabled"
        :placeholder="placeholderText"
        :maxlength="maxLength"
        :value="modelValue"
        :readonly="readonly"
        @input="onInput"
      />
      <div class="rightCon">
        <div class="closeBox" v-if="clearBtn && modelValue" @click="clear">
          <i class="iconfont icon-guanbi2fill"></i>
        </div>
        <div class="eyeBox" v-if="typeText == 'password'" @click="changeType">
          <i v-if="passwordType == 'password'" class="iconfont icon-denglu-mimabukejian"></i>
          <i v-else class="iconfont icon-denglu-mimakejian"></i>
        </div>
        <slot name="rightBtn"></slot>
      </div>
    </form>
    <div v-if="tips" class="tips">{{ tips }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { arLangCheck } from '@/utils/arLangCheck'
const passwordType = ref('password')
const $emit = defineEmits(['selectArea', 'update:modelValue'])

const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  placeholderText: {
    type: String,
    default: ''
  },
  typeText: {
    type: String,
    default: 'text'
  },
  clearBtn: {
    type: Boolean,
    default: true
  },
  area: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  // value: {
  //     type: [Number, String],
  //     default: '1',
  // },
  modelValue: {
    type: [Number, String],
    default: '1'
  },
  tips: {
    type: String,
    default: ''
  },
  dialCode: {
    type: Number,
    default: 0
  },
  icon: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  // 考虑去除输入框前后空格
  trim: {
    type: Boolean,
    default: true
  },
  // 输入框最大最大支持字符数
  maxLength: {
    type: Number,
    default: 50
  },
  required: {
    type: Boolean,
    default: false
  }
})

const isArLang = arLangCheck()

const selectArea = () => {
  console.log(1)
  $emit('selectArea', true)
}

const clear = () => {
  $emit('update:modelValue', '')
}

const onInput = (e) => {
  let val = e.target.value
  if (props.trim) {
    val = String(val).trim()
  }
  $emit('update:modelValue', val)
}

const changeType = () => {
  if (passwordType.value == 'password') {
    passwordType.value = 'text'
  } else {
    passwordType.value = 'password'
  }
}
</script>

<style lang="scss" scoped>
@import '@/views/authentication/components/intl.css';

.inputCom {
  color: #333;
  padding-bottom: 22px;
  &.is-ar {
    :deep(.van-field__control) {
      text-align: right;
    }
    .areaCode,
    input {
      padding-left: 0 !important;
      padding-right: 10px !important;
    }
  }

  .label {
    font-size: 15px;
    font-weight: 500;
    margin-bottom: 8px;
    color: #333;
    
    &.form-item-title::before {
      content: '*';
      color: #ff4d4f;
      margin-right: 4px;
    }
  }

  .iptbox {
    height: 52px;
    border: 1px solid #e6e8f0;
    background-color: #fff;
    padding: 0 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 10px;
    transition: all 0.3s ease;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    
    &:focus-within {
      border-color: #1552F0;
      box-shadow: 0 0 0 2px rgba(21, 82, 240, 0.1);
    }

    :deep(.van-cell) {
      padding: 0;
      height: 100%;
      background: transparent;

      &::after {
        border: none;
      }

      .van-field__body,
      .van-field__control {
        height: 100%;
        font-size: 16px;
      }

      input::-webkit-input-placeholder {
        color: #a0a8b8;
      }
    }
  }

  .areaCode {
    display: flex;
    align-items: center;
    padding-right: 12px;
    height: 100%;
    min-width: 80px;
    border-right: 1px solid #e6e8f0;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      background-color: rgba(0,0,0,0.02);
    }

    .icon {
      margin-right: 6px;
      transform: scale(1.2);
    }
    
    span {
      font-size: 15px;
      color: #333;
      font-weight: 500;
    }
    
    i {
      margin-left: 6px;
      font-size: 12px;
      color: #999;
    }
  }

  .input-style {
    flex: 1;
    height: 100%;
    border: none;
    padding-left: 16px;
    color: #333;
    font-size: 15px;
    
    &:focus {
      outline: none;
    }
    
    &::placeholder {
      color: #a0a8b8;
    }
  }

  .rightCon {
    display: flex;
    align-items: center;
    
    .closeBox, .eyeBox {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 4px;
      cursor: pointer;
      color: #999;
      border-radius: 50%;
      transition: all 0.2s;
      
      &:hover {
        background-color: #f5f7fa;
      }
      
      i {
        font-size: 18px;
      }
    }
  }
  
  .tips {
    margin-top: 6px;
    font-size: 13px;
    color: #ff4d4f;
  }
}

input:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 200px #f5f5f5 inset;
}

input::-webkit-input-placeholder {
  color: #868c9a;
}

.icon {
  transform: scale(1.3);
  display: inline-block;
}

.form-item-title {
  position: relative;
  padding-left: 10px;
  &.is-ar {
    padding-left: 0;
    padding-right: 10px;
    &::after {
      left: calc(100% - 4px);
    }
  }
  &::after {
    content: '*';
    display: block;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    color: red;
    left: 0;
  }
}
</style>
