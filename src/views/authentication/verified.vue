<template>
    <!-- 已验证 -->
    <div class="verified">
        <van-nav-bar :title="$t('身份验证')" left-arrow @click-left="onClickLeft" />
        <div class="flex flex-col px-30 justify-center items-center pt-124">
            <img src="../../assets/image/assets-center/small-success.png" alt="success img" class="w-122 h-122" />
            <div class="font-55 textColor mt-55">{{ $t('submitSuccess') }}</div>
            <div class="font-26 text-grey mt-23">{{$t('dataUploadedSuccessfully')}}</div>
            <div class="font-26 text-grey mt-20">{{$t('moderatedTips')}}</div>
            <button class="apply-btn w-full border-none rounded btnMain text-white font-35 h-100 rounded mt-193"
                @click="$router.go(-1)">{{ $t('back') }}</button>
        </div>
    </div>
</template>

<script>
export default {
    name:"verified",
    data() {
        return {

        }
    },
    created() {

    },
    methods:{
        onClickLeft() {
            this.$router.go(-1);
        },
    }
}
</script>
<style lang="scss" scoped>
.verified{
    width: 100%;
    box-sizing: border-box;
    ::v-deep .van-hairline--bottom::after {
            border-color: $border_color;
        }
}
</style>
