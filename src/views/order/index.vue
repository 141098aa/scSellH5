<template>
  <div>
    <!-- 一键采购按钮 -->
    <div v-if="activeName === '0'" class="batch-purchase-btn" @click="handleBatchPurchase">
      <van-icon name="shopping-cart-o" />
      <span>{{ t('一键采购') }}</span>
    </div>
    <!-- 密码输入弹窗 -->
    <van-action-sheet v-model:show="passwordDialogVisible" :title="t('请输入资金密码')">
      <div style="height: 22rem">
        <van-password-input :length="6" :value="passwordValue" :focused="showKeyboard" @focus="showKeyboard = true" />
        <van-number-keyboard v-model="passwordValue" :show="showKeyboard" @blur="showKeyboard = false" />
      </div>
    </van-action-sheet>
    <div id="order" :class="{ 'is-ar': isArLang }">
      <van-tabs v-model:active="activeName" @click-tab="tab">
        <van-tab :title="t('total')" name=""></van-tab>
        <van-tab :title="t('待采购')" name="0" :dot="hasNoPushNum"></van-tab>
        <van-tab :title="t('已采购')" name="1"></van-tab>
      </van-tabs>

      <div class="main">
        <div class="seach" style="border-radius: 25px">
          <van-search style="border-radius: 25px" readonly @click="onSearch" v-model="orderId" :placeholder="t('搜索')" />
        </div>

        <div class="dropdown">
          <div class="dropdownitem one h-10.5" @click="handleShow(1)">
            <div class="p-2.5 bg-white flex justify-between items-center w-full h-full">
              <span class="text-xs">{{ t(title1) }}</span>
              <div class="triangle"></div>
            </div>
          </div>

          <div class="dropdownitem one h-10.5" @click="handleShow(2)">
            <div class="p-2.5 bg-white flex justify-between items-center w-full h-full">
              <span class="text-xs">{{ t(title2) }}</span>
              <div class="triangle"></div>
            </div>
          </div>
        </div>
        <van-popup v-model:show="showCenter" round>
          <div @click="handleChoose(item)"
            class="font-3.5 w-72 h-12 flex justify-center items-center border-bottom relative"
            v-for="(item, index) in option1">
            {{ t(item.text) }}
            <van-icon v-if="item.isCurrent" name="success" class="yes" />
          </div>
        </van-popup>
        <van-popup v-model:show="showCenter2" round>
          <div @click="handleChoose2(item)"
            class="text-xs w-72 h-12 flex justify-center items-center border-bottom relative" :key="index + 'option2'"
            v-for="(item, index) in option2">
            {{ t(item.text) }}
            <van-icon v-if="item.isCurrent" name="success" class="yes" />
          </div>
        </van-popup>
        <div class="main-list">
          <van-pull-refresh v-if="list.length > 0" v-model="refreshing" @refresh="onRefresh" :loading-text="$t('加载中')"
            :loosing-text="$t('释放以刷新')" :pulling-text="$t('下拉以刷新')">
            <van-list :immediate-check="false" v-model:loading="loading" :loading-text="$t('加载中')" :finished="finished"
              :finished-text="$t('noMore')" @load="getOrderList">
              <div class="goods">
                <orderItem v-for="item in list" :info="item" />

              </div>
            </van-list>
          </van-pull-refresh>
          <van-empty v-else :description="$t('noData')" />
          <div class="safe-area-inset-bottom"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { orderlist } from "@/service/my.api";   //  接口地址
import orderItem from "./orderItem.vue";
import { useI18n } from 'vue-i18n';
import { Toast } from "vant";
import { ref } from "vue";
import { merchantGoodsList } from "@/service/product.api.js";
import { useOrderStore } from "@/store/order.js";
import { arLangCheck } from '@/utils/arLangCheck'
import { Dialog } from 'vant'
import { _buyOrder } from '@/service/order.api.js'
import { _getBalance } from '@/service/user.api.js'
import { useUserStore } from '@/store/user'
import { numberStrFormat } from '@/utils/index.js'
import { PasswordInput, NumberKeyboard, ActionSheet } from 'vant'

const isArLang = arLangCheck()

export default {
  name: "Order",
  beforeRouteEnter(to, from, next) {
    console.log('beforeRouteEnter')
    next(vm => {
      // 回到原来的位置
      const position = JSON.parse(window.sessionStorage.getItem('position'))
      document.querySelector('.main-list').scrollTop = position
    })
  },
  beforeRouteLeave(to, from, next) {
    // 保存离开页面时的位置
    const position = document.querySelector('.main-list').scrollTop
    window.sessionStorage.setItem('position', JSON.stringify(position))
    next()
  },
  components: {
    orderItem
  },
  data() {
    return {
      loading: false,
      refreshing: false,
      finished: false,
      showCenter: false,
      showCenter2: false,
      t: useI18n().t,
      activeName: '',
      payStatus: "-1",
      showSeach: false,
      list: [],
      option1: [],
      option2: [],
      title1: "",
      title2: "",
      orderId: "",
      purchStatus: "",
      status: "-2",
      pageNum: 1,
      isArLang,
      batchPurchasing: false, // 是否正在批量采购中
      currentBalance: 0, // 当前余额
      passwordDialogVisible: false,  // 密码弹窗显示状态
      passwordValue: '',  // 密码输入值
      showKeyboard: false,  // 键盘显示状态
      pendingOrders: [],  // 待采购的订单列表
    }
  },
  // activated() {
  // },
  created() {
    const mode = import.meta.env.MODE

    window.sessionStorage.setItem('position', JSON.stringify(0))
    this.title1 = "支付状态"
    this.title2 = "物流状态"
    this.option1 = [
      { text: '全部', value: -1, isCurrent: true },
      { text: '未支付', value: 0, isCurrent: false },
      { text: '已支付', value: 1, isCurrent: false },
    ]
    this.option2 = [
      { text: '全部', value: -2, isCurrent: true },
      { text: '订单已取消', value: -1, isCurrent: false }, // 订单已取消
      { text: '等待买家付款', value: 0, isCurrent: false }, // 订单已取消
      { text: '买家已付款', value: 1, isCurrent: false }, // 买家已下单
      { text: '供应商已接单', value: 2, isCurrent: false }, // 供应商已接单
      { text: '物流运输中', value: 3, isCurrent: false }, // 物流已发货
      { text: '买家已签收', value: 4, isCurrent: false }, // 买家已签收
      { text: '订单已完成', value: 5, isCurrent: false }, // 订单已完成
      { text: '已退款', value: 6, isCurrent: false }, // 买家已退款
    ]

    if (['argos'].includes(mode)) {
      this.option2.forEach(item => {
        if (item.value === 4) {
          item.text = '订单已完成'
        }
        if (item.value === 5) {
          item.text = '买家已签收'
        }
      })
    }

    this.onRefresh()

    // 监听未处理订单请求触发
    document.addEventListener('reloadOrderList', () => {
      this.onRefresh()
    }, false)
  },
  computed: {
    hasNoPushNum: () => {
      const orderStore = useOrderStore()
      return Boolean(orderStore.num)
    }
  },
  methods: {
    onLoad() {

    },
    // 处理一键采购
    async handleBatchPurchase() {
      console.log('=== 一键采购开始 ===')
      console.log('当前订单列表数量:', this.list.length)
      console.log('当前 activeName:', this.activeName)

      let balance = 0
      let balanceError = false

      // 只获取余额，不筛选订单
      try {
        const balanceRes = await _getBalance()
        console.log('余额接口完整响应:', balanceRes)

        // 根据实际数据结构获取余额
        balance = balanceRes.money || balanceRes.data?.money || 0
        this.currentBalance = balance
        console.log('最终余额:', balance)
      } catch (error) {
        console.error('获取余额失败:', error)
        // 获取余额失败，尝试从用户信息中获取缓存的余额
        const userStore = useUserStore()
        balance = userStore.userInfo?.money || 0
        this.currentBalance = balance
        balanceError = true
      }

      // 不在这里筛选订单，只显示余额信息
      Dialog.confirm({
        title: this.t('是否一键采购') || '是否一键采购',
        message: balanceError
          ? `${this.t('余额获取失败，使用缓存余额') || '余额获取失败，使用缓存余额'}: $${numberStrFormat(balance)}`
          : `${this.t('balance')}: $${numberStrFormat(balance)}`,
        confirmButtonText: this.t('确定'),
        cancelButtonText: this.t('取消')
      }).then(() => {
        // 用户确认后，不立即筛选，直接用当前列表
        const allPendingOrders = this.list.filter(order => Number(order.purchStatus) === 0)
        console.log('确认一键采购，待采购订单数量:', allPendingOrders.length)

        if (allPendingOrders.length === 0) {
          Toast(this.t('没有可采购的订单'))
          return
        }

        // 弹出密码输入框（等密码验证后再筛选）
        this.showPasswordDialog(allPendingOrders)
      }).catch(() => {
        // 取消操作
      })
    },

    // 获取可购买的订单列表（根据余额筛选）
    getPurchasableOrders() {
      console.log('=== 开始筛选可采购订单 ===')
      console.log('当前订单列表数量:', this.list.length)
      console.log('当前余额:', this.currentBalance)

      const filteredOrders = this.list.filter(order => {
        // 只处理待采购的订单（purchStatus === 0）
        if (Number(order.purchStatus) !== 0) {
          console.log('订单', order.id, '不是待采购状态，purchStatus:', order.purchStatus)
          return false
        }

        // 排除已取消和已退款的订单
        if ([-1, 0, 6].includes(Number(order.status))) {
          console.log('订单', order.id, '状态异常，status:', order.status)
          return false
        }

        // 计算订单总价
        const orderTotal = Number(order.totalCost) || 0
        // console.log('订单', order.id, '总价:', orderTotal, '余额:', this.currentBalance)

        // 返回所有待采购订单，不限制余额（因为余额足够大）
        return true
      })

      // 按订单总价升序排序
      const sortedOrders = filteredOrders.sort((a, b) => {
        return (Number(a.totalCost) || 0) - (Number(b.totalCost) || 0)
      })

      console.log('筛选后的订单数量:', sortedOrders.length)
      return sortedOrders
    },
    // 显示密码输入对话框
    showPasswordDialog(purchasableOrders) {
      // 检查是否已设置资金密码
      const userStore = useUserStore()
      const hasSetSafePass = Boolean(Number(userStore.userInfo?.safeword))

      if (!hasSetSafePass) {
        // 未设置资金密码，和单个采购一样处理
        Toast(this.t('请设置资金密码'))
        setTimeout(() => {
          this.$router.push({
            path: '/fundsPasswordSettings'
          })
        }, 1500)
        return
      }

      // 已设置资金密码，显示密码输入弹窗
      this.pendingOrders = purchasableOrders
      this.passwordDialogVisible = true
      this.passwordValue = ''
      this.showKeyboard = true
    },
    // 密码确认处理
    handlePasswordConfirm() {
      // 先验证密码格式
      if (!this.passwordValue || this.passwordValue.length !== 6) {
        Toast.fail(this.t('请输入6位资金密码'))
        return
      }

      // 先验证是否有可采购的订单
      if (!this.pendingOrders || this.pendingOrders.length === 0) {
        Toast.fail(this.t('没有可采购的订单'))
        return
      }

      // 验证通过后，关闭弹窗
      this.passwordDialogVisible = false
      this.showKeyboard = false
      const password = this.passwordValue
      this.passwordValue = ''

      // 先验证资金密码是否正确
      this.verifyPassword(password)

    },
    async verifyPassword(safeword) {
      try {
        // 用一个空订单测试密码是否正确（不扣款）
        // 这里你可以调用 _buyOrder({ orderId: '', safeword })，或者封装一个 _checkSafeword 接口
        await _buyOrder({ orderId: '', safeword })

        // 密码正确后才筛选可采购订单并开始采购
        const purchasableOrders = this.getPurchasableOrders()
        this.startBatchPurchase(purchasableOrders, safeword)

      } catch (error) {
        console.error('资金密码验证失败:', error)

        // 获取错误信息
        let errorMsg = typeof error === 'string' ? error : error?.msg || error?.message || error
        const errorMsgLower = String(errorMsg).toLowerCase()
        const errorMsgStr = String(errorMsg)

        // 优先检查密码相关错误，统一使用国际化
        if (errorMsgLower.includes('密码输入错误次数过多') ||
          errorMsgLower.includes('too many wrong passwords') ||
          errorMsgStr.includes('密码输入错误次数过多')) {
          Toast.fail(this.t('密码输入错误次数过多，请明天再试'))
        } else if (errorMsgLower.includes('资金密码错误') ||
          errorMsgLower.includes('密码错误') ||
          errorMsgLower.includes('safeword') ||
          errorMsgLower.includes('password') ||
          errorMsgStr.includes('密码错误') ||
          errorMsgStr.includes('资金密码')) {
          // 统一使用国际化，不管后端返回什么语言
          Toast.fail(this.t('资金密码错误'))
        } else {
          // 尝试翻译，如果翻译不存在就显示原始错误
          const translatedMsg = this.t(errorMsg)
          Toast.fail(translatedMsg !== errorMsg ? translatedMsg : this.t('资金密码错误'))
        }
      }
    },
    // 开始批量采购
    async startBatchPurchase(orders, safeword) {
      if (!safeword || safeword.length !== 6) {
        Toast.fail(this.t('请输入6位资金密码'))
        return
      }

      if (!orders || orders.length === 0) {
        Toast.fail(this.t('没有可采购的订单'))
        return
      }

      // 先不设置采购状态
      let loadingTimeout = null

      try {
        // 先从上往下计算金额，筛选可采购的订单
        let remainingBalance = this.currentBalance
        const purchasableOrders = []

        // 按订单顺序遍历（已经是按总价升序排序的）
        for (let i = 0; i < orders.length; i++) {
          const order = orders[i]
          const orderTotal = Number(order.totalCost) || 0

          // 如果余额足够，加入采购列表
          if (orderTotal <= remainingBalance) {
            purchasableOrders.push(order)
            remainingBalance -= orderTotal // 更新剩余余额
            console.log(`订单 ${order.id} 可采购，总价: ${orderTotal}，剩余余额: ${remainingBalance}`)
          } else {
            console.log(`订单 ${order.id} 余额不足，跳过。订单总价: ${orderTotal}，剩余余额: ${remainingBalance}`)
          }
        }

        // 将所有可采购的订单ID用逗号连接
        const orderIds = purchasableOrders.length > 0
          ? purchasableOrders.map(order => order.id).join(',')
          : orders.map(order => order.id).join(',') 

        // 调用采购接口，一次性采购所有可采购的订单
        const data = {
          orderId: orderIds,  // 多个订单ID用逗号分隔
          safeword: safeword
        }

        console.log('批量采购请求参数:', {
          orderId: orderIds,
          orderCount: purchasableOrders.length,
          safeword: '******'
        })

        const purchasePromise = _buyOrder(data)

        // 只有在通过密码验证并筛选出订单后，才显示采购中
        Toast.loading({
          message: this.t('采购中...'),
          forbidClick: true,
          duration: 0
        })
        this.batchPurchasing = true


        await purchasePromise

        // 如果请求在200ms内完成，清除定时器
        clearTimeout(loadingTimeout)

        // 如果已经显示了loading，清除它
        if (this.batchPurchasing) {
          Toast.clear()
        }

        // 采购成功逻辑
        Toast.success(this.t('批量采购成功'))

        // 从列表中移除已采购的订单
        purchasableOrders.forEach(order => {
          this.list = this.list.filter(item => item.id !== order.id)
        })

        // 更新余额
        this.currentBalance = remainingBalance

        // 延迟刷新，确保成功提示能显示足够长时间
        setTimeout(() => {
          // 触发订单列表刷新事件（会刷新所有标签页）
          document.dispatchEvent(new CustomEvent('reloadOrderList'))
        }, 2000) //延迟改为 2 秒，让成功提示显示更久

      } catch (error) {
        // 清除可能的loading和定时器
        Toast.clear()
        if (loadingTimeout) {
          clearTimeout(loadingTimeout)
        }
        this.batchPurchasing = false

        // 处理错误
        let errorMsg = typeof error === 'string' ? error : error?.msg || error?.message || error

        // 添加调试日志
        console.log('采购接口错误:', error)
        console.log('错误信息:', errorMsg)

        // 尝试使用国际化翻译
        const translatedMsg = this.t(errorMsg)

        if (translatedMsg !== errorMsg) {
          Toast.fail(translatedMsg)

          // 如果错误是"请设置资金密码"，跳转到设置页面
          if (String(errorMsg).includes('请设置资金密码') ||
            String(errorMsg).includes('请先设置资金密码')) {
            setTimeout(() => {
              this.$router.push({
                path: '/fundsPasswordSettings'
              })
            }, 1500)
          }
        } else {
          const errorMsgLower = String(errorMsg).toLowerCase()
          const errorMsgStr = String(errorMsg)

          // 优先检查密码相关错误
          if (errorMsgLower.includes('密码输入错误次数过多') ||
            errorMsgLower.includes('too many wrong passwords') ||
            errorMsgStr.includes('密码输入错误次数过多')) {
            Toast.fail(this.t('密码输入错误次数过多，请明天再试'))
          } else if (errorMsgLower.includes('资金密码错误') ||
            errorMsgLower.includes('密码错误') ||
            errorMsgLower.includes('safeword') ||
            errorMsgLower.includes('password') ||
            errorMsgStr.includes('密码错误') ||
            errorMsgStr.includes('资金密码')) {
            //  密码错误优先级高于余额不足
            Toast.fail(this.t('资金密码错误'))
          } else if (errorMsgLower.includes('请设置资金密码') ||
            errorMsgLower.includes('请先设置资金密码')) {
            Toast.fail(this.t('请设置资金密码'))
            setTimeout(() => {
              this.$router.push({
                path: '/fundsPasswordSettings'
              })
            }, 1500)
          } else if (errorMsgLower.includes('余额不足') ||
            errorMsgStr.includes('余额不足')) {
            Toast.fail(this.t('余额不足'))
          } else {
            // 显示原始错误信息，便于调试
            console.error('未知错误:', errorMsg)
            Toast.fail(errorMsg || this.t('批量采购失败，请稍后重试'))
          }
        }
      } finally {
        this.batchPurchasing = false
      }
    },
    onRefresh() {
      this.init();
      this.getOrderList()
    },
    handleChoose(item) {
      let currentPayStatus = this.payStatus / 1
      let currentIndex = this.option1.findIndex(item2 => item2.value === currentPayStatus)
      this.option1.splice(currentIndex, 1, { ...this.option1[currentIndex], isCurrent: false })// 去掉原来的选中
      let index = this.option1.findIndex(item3 => item3.value === item.value)
      this.option1.splice(index, 1, { ...this.option1[index], isCurrent: true })// 现在的选中
      this.payStatus = item.value;
      this.title1 = item.text;
      this.showCenter = false;
      this.init();
      this.getOrderList();
    },
    handleChoose2(item) {
      let currentStatus = this.status / 1
      let currentIndex = this.option2.findIndex(item2 => item2.value === currentStatus)
      this.option2.splice(currentIndex, 1, { ...this.option2[currentIndex], isCurrent: false })// 去掉原来的选中
      let index = this.option2.findIndex(item3 => item3.value === item.value)
      this.option2.splice(index, 1, { ...this.option2[index], isCurrent: true })// 现在的选中
      this.status = item.value;
      this.title2 = item.text;
      this.showCenter2 = false;
      this.init();
      this.getOrderList();
    },
    handleShow(index) {
      if (index === 1) {
        this.showCenter = true;
      } else {
        this.showCenter2 = true;
      }
    },
    init() {  //  初始
      this.pageNum = 1
      this.list = []
      this.loading = false
      this.refreshing = false
      this.finished = false
    },
    getOrderList() {

      const data = {
        orderId: this.orderId,
        payStatus: this.payStatus,
        purchStatus: this.activeName,
        status: this.status,
        begin: "",
        end: "",
        pageNum: this.pageNum,
      }

      Object.keys(data).forEach(key => {
        if (!data[key] && data[key] !== 0) {
          delete data[key];
        }
      })
      if (data.payStatus / 1 === -1) {
        delete data.payStatus
      }
      if (data.status / 1 === -2) {
        delete data.status
      }

      Toast.loading({
        message: this.t('加载中'),
        forbidClick: true,
        duration: 0
      });
      orderlist(data).then((res) => {
        if (this.refreshing) {
          this.refreshing = false
        }
        this.pageNum++
        this.loading = false

        if (res.pageList.length == 0) {
          this.finished = true
        }

        const dataArr = this.list.concat(res.pageList)
        this.list = Number(data.purchStatus) === 0 ? dataArr.filter(item => Number(item.status) !== -1 && Number(item.status) !== 6) : dataArr
      }).catch(err => {
        console.log(err)
      })
    },
    // tab(name, title) {  //  标题
    //   this.activeName = name;
    //   console.log(this.activeName, 'activeName')
    //   this.onRefresh()
    // },
    tab(tabObj) {  //  @click-tab 事件传递的是对象
      // 兼容两种调用方式：事件对象或直接传 name
      if (typeof tabObj === 'object' && tabObj !== null) {
        this.activeName = tabObj.name;
      } else {
        this.activeName = tabObj;
      }
      console.log(this.activeName, 'activeName')
      this.onRefresh()
    },
    onSearch() {  // 搜索
      this.showSeach = true;
      this.$router.push('/order_search')
    },
    change(item) {  //  选择搜索
      this.value = item;
      this.showSeach = false;
    },
    onConfirm2(val) {
      this.title2 = this.option2[val].text; 
      this.getOrderList();
    },
  },
  // 监听密码输入，输入6位后自动提交
  watch: {
    passwordValue(newVal) {
      if (newVal && newVal.length === 6) {
        // 密码输入完成，自动提交
        this.handlePasswordConfirm()
      }
    }
  },
}
</script>

<style lang="scss" scoped>
.batch-purchase-btn {
  position: fixed;
  right: 15px;
  bottom: 80px; // 根据底部导航栏高度调整
  z-index: 999;
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: #fff;
  padding: 12px 20px;
  border-radius: 25px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);

  .van-icon {
    font-size: 18px;
  }

  span {
    font-size: 14px;
    font-weight: 500;
  }

  &:active {
    opacity: 0.8;
  }
}

#order {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &.is-ar {
    :deep(.van-field__control) {
      text-align: right;
      padding-right: 10px;
    }
  }
}

.main-list {
  overflow: scroll;
}

.yes {
  color: var(--site-main-color);
  position: absolute;
  right: 30px;
  top: 50%;
  transform: translateY(-50%);
}

.triangle {
  width: 0;
  height: 0;
  border: 6px solid transparent;
  border-top-color: #000;
  position: relative;
  top: 3px;
}

.main {
  padding: 15px;
  box-sizing: border-box;
  height: calc(100vh - 95px);
  display: flex;
  flex-direction: column;
}

.van-search {
  padding: 0px !important;
  border-radius: 5px;
  height: 44px;
}

::v-deep {
  .van-search__content {
    border-radius: 20px;
  }
}

.seach {
  position: relative;

  .seach_list {
    position: absolute;
    top: 35px;
    left: 0px;
    z-index: 999;
    background: #fff;
    width: 100%;
    max-height: 200px;
    overflow-y: scroll;
    padding: 0px 10px;
    box-sizing: border-box;

    div {
      height: 25px;
      line-height: 25px;
    }
  }
}

.dropdown {
  margin: 10px 0px;
  justify-content: space-between;
  display: flex;

  .dropdownitem {
    width: 48%;
    border-radius: 5px;
    overflow: hidden;
  }
}

.cenger {
  display: inline-block;
  width: 50px;
}

.goods {
  height: calc(100% - 190px);
  overflow: auto;
}
</style>
