import {GET_USERINFO} from "@/store/types.store.js";
// import {useChatStore} from "@/store/chat.js";
import {sellerInfo} from "@/service/shop.api.js";
import router from "@/router/index.js";
import {useUserStore} from "@/store/user.js";
import {_getBalance, _info} from "@/service/user.api.js";


export const quickLogin = async (data) => {
    try {
        console.log("快速登录", data)
        
        // 数据校验
        if (!data || !data.username) {
            console.error("快速登录数据无效", data)
            throw new Error("无效的登录数据")
        }
        
        // 保存用户信息
        localStorage.removeItem('storeUserName')
        localStorage.removeItem('storeMobile')
        const userStore = useUserStore()
        const storeName = 'storeUserName'
        localStorage.setItem(storeName, data.username)
        localStorage.setItem('loginType', 0)
        
        try {
            await userStore.GET_USERINFO(data)
            await userStore[GET_USERINFO](data)
        } catch (userInfoError) {
            console.error("获取用户信息失败:", userInfoError)
            throw userInfoError
        }
        
        try {
            await sellerInfo().then(infores => {
                if (infores.id) {
                    localStorage.setItem('sellerId', infores.id)
                } else {
                    localStorage.removeItem('sellerId')
                }
            }).catch(e => {
                console.error("获取商家信息失败:", e)
                // 继续执行，不中断流程
            })
        } catch (sellerError) {
            console.error("商家信息处理失败:", sellerError)
            // 继续执行，不中断流程
        }

        // 全局信息获取
        try {
            document.dispatchEvent(new CustomEvent('getMoneyInfoHandle'))
        } catch (eventError) {
            console.error("触发金额信息事件失败:", eventError)
            // 继续执行，不中断流程
        }

        // IM初始化
        // try {
        //     const chatStore = useChatStore()
        //     // chatStore.setChatHandle()
        // } catch (chatError) {
        //     console.error("初始化聊天功能失败:", chatError)
        //     // 继续执行，不中断流程
        // }

        // 根据菜单参数导航到不同页面
        let targetPath = '/shop'; // 默认路径
        
        // 检查menu是否存在
        if (data.menu) {
            // 转换为小写并检查包含关系
            const menuLower = String(data.menu).toLowerCase();
            console.log("处理菜单类型:", menuLower);
            
            if (menuLower.includes('shopcenter')) {
                targetPath = '/shop';
            } else if (menuLower.includes('goodslist')) {
                targetPath = '/product';
            } else if (menuLower.includes('orderlist')) {
                targetPath = '/order';
            }
        }
        
        console.log("快速登录成功，跳转到:", targetPath)
        await router.push(targetPath)
        return true
    } catch (error) {
        console.error("快速登录过程中出错:", error)
        throw error
    }
} 

// 检查用户是否已注册
export const checkUserExists = async (username) => {
    try {
        // 这里可以调用API检查用户是否存在
        // 返回true表示用户已存在，false表示用户不存在
        return true;
    } catch (error) {
        console.error("检查用户是否存在时出错:", error);
        return false;
    }
}

// 解析URL中的用户信息
export const parseUserInfoFromUrl = () => {
    try {
        // 获取完整URL以便更可靠地提取参数
        const fullUrl = window.location.href;
        console.log('完整URL:', fullUrl);
        
        // 使用正则表达式提取userinfo参数，不区分大小写
        const userinfoRegex = /[?&]userinfo=([^&#]+)/i;
        const userinfoMatch = fullUrl.match(userinfoRegex);
        
        if (!userinfoMatch || !userinfoMatch[1]) {
            console.error('userinfo参数不存在');
            return null;
        }
        
        const encodedUserInfo = userinfoMatch[1];
        console.log('提取到的userinfo:', encodedUserInfo);
        
        // 先进行URL解码
        const decodedParam = decodeURIComponent(encodedUserInfo);
        console.log('URL解码后:', decodedParam);
        
        try {
            // Base64解码，使用浏览器内置的atob函数
            const base64Decoded = atob(decodedParam);
            console.log('Base64解码后:', base64Decoded);
            
            // 解析JSON
            const userData = JSON.parse(base64Decoded);
            console.log('解析后的用户数据:', userData);
            
            // 标准化menu字段，确保大小写一致性
            if (userData.menu) {
                // 转换为小写并标准化menu名称
                const menuLower = userData.menu.toLowerCase();
                if (menuLower.includes('goodslist')) {
                    userData.menu = 'iosGoodsList'; // 标准化为iosGoodsList
                } else if (menuLower.includes('shopcenter')) {
                    userData.menu = 'iosShopCenter'; // 标准化为iosShopCenter
                } else if (menuLower.includes('orderlist')) {
                    userData.menu = 'iosOrderList'; // 标准化为iosOrderList
                }
            }
            
            return userData;
        } catch (decodeError) {
            console.error('Base64解码或JSON解析失败:', decodeError);
            return null;
        }
    } catch (error) {
        console.error('解析URL中的用户信息时出错:', error);
        return null;
    }
} 