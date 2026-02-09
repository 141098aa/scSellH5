// vite.config.js
import { defineConfig } from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/vite/dist/node/index.js";
import vue from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import legacy from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/@vitejs/plugin-legacy/dist/index.mjs";
import path from "path";
import Components from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/unplugin-vue-components/dist/vite.mjs";
import VueSetupExtend from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/vite-plugin-vue-setup-extend/dist/index.mjs";
import { VantResolver } from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/unplugin-vue-components/dist/resolvers.mjs";
import topLevelAwait from "file:///E:/code/%E9%A1%B9%E7%9B%AE/%E5%8D%96%E5%AE%B6wz/%E5%8D%96%E5%AE%B6h5/node_modules/vite-plugin-top-level-await/exports/import.mjs";
import { copyFileSync, existsSync, mkdirSync } from "fs";
var __vite_injected_original_dirname = "E:\\code\\\u9879\u76EE\\\u5356\u5BB6wz\\\u5356\u5BB6h5";
var scss_path = `@/assets/init.scss`;
var addScssPath = `@/assets/scss/theme.scss`;
var mode = process.env.flag || "test";
console.log("mode", mode);
var publicPath = process.env.NODE_ENV === "development" ? "/" : "./";
var vite_config_default = defineConfig({
  base: "/www/",
  // '/www/', 用于线上发布
  plugins: [
    vue(),
    /** setup 语法糖导出 vue 文件name 属性，用于页面 keepAlive */
    VueSetupExtend(),
    Components({
      resolvers: [VantResolver()],
      directoryAsNamespace: true
    }),
    topLevelAwait(),
    legacy({
      targets: ["defaults", "not IE 11"],
      additionalLegacyPolyfills: ["regenerator-runtime/runtime"],
      renderLegacyChunks: true,
      polyfills: [
        "es.symbol",
        "es.array.filter",
        "es.promise",
        "es.promise.finally",
        "es/map",
        "es/set",
        "es.array.for-each",
        "es.object.define-properties",
        "es.object.define-property",
        "es.object.get-own-property-descriptor",
        "es.object.get-own-property-descriptors",
        "es.object.keys",
        "es.object.to-string",
        "web.dom-collections.for-each",
        "esnext.global-this",
        "esnext.string.match-all"
      ]
    }),
    {
      name: "copy-favicon",
      closeBundle() {
        const sourceFile = path.resolve(__vite_injected_original_dirname, `src/assets/ico/${mode}.ico`);
        const targetFile = path.resolve(__vite_injected_original_dirname, `dist/${mode}/favicon.ico`);
        if (existsSync(sourceFile)) {
          const targetDir = path.dirname(targetFile);
          if (!existsSync(targetDir)) {
            mkdirSync(targetDir, { recursive: true });
          }
          copyFileSync(sourceFile, targetFile);
          console.log(`\u2713 Copied ${mode}.ico to dist/${mode}/favicon.ico`);
        } else {
          console.warn(`\u26A0 Warning: ${sourceFile} not found`);
        }
      }
    }
  ],
  css: {
    postcssOptions: {
      config: "./postcss.config.js"
    },
    loaderOptions: {
      scss: {
        additionalData: `@import "${scss_path}";`
      }
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@import "${addScssPath}";`
      }
    }
  },
  server: {
    open: true,
    port: 8080,
    hmr: true,
    host: "0.0.0.0",
    proxy: {
      "/wap/api": {
        target: "https://shopeee.piposocial.com",
        changeOrigin: true,
        secure: false
      },
      "/wap/seller": {
        target: "https://shopeee.piposocial.com",
        changeOrigin: true,
        secure: false
      },
      "/wap/public": {
        target: "https://shopeee.piposocial.com",
        changeOrigin: true,
        secure: false
      },
      "/api": {
        target: "https://shopeee.piposocial.com",
        changeOrigin: true,
        secure: false
      }
    }
  },
  resolve: {
    alias: {
      "vue-i18n": "vue-i18n/dist/vue-i18n.cjs.js",
      "~": path.resolve(__vite_injected_original_dirname, "./"),
      "@": path.resolve(__vite_injected_original_dirname, "src")
    }
  },
  build: {
    target: "es2015",
    assetsDir: "static",
    rollupOptions: {
      input: {
        index: path.resolve(__vite_injected_original_dirname, "index.html")
      },
      output: {
        dir: `dist/${mode}`,
        chunkFileNames: "js/[name]-[hash].js",
        entryFileNames: "js/[name]-[hash].js",
        assetFileNames: "[ext]/name-[hash].[ext]"
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJFOlxcXFxjb2RlXFxcXFx1OTg3OVx1NzZFRVxcXFxcdTUzNTZcdTVCQjZ3elxcXFxcdTUzNTZcdTVCQjZoNVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRTpcXFxcY29kZVxcXFxcdTk4NzlcdTc2RUVcXFxcXHU1MzU2XHU1QkI2d3pcXFxcXHU1MzU2XHU1QkI2aDVcXFxcdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0U6L2NvZGUvJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4RCU5NiVFNSVBRSVCNnd6LyVFNSU4RCU5NiVFNSVBRSVCNmg1L3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSdcbmltcG9ydCB2dWUgZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlJ1xuaW1wb3J0IGxlZ2FjeSBmcm9tICdAdml0ZWpzL3BsdWdpbi1sZWdhY3knXG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJ1xuaW1wb3J0IENvbXBvbmVudHMgZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvdml0ZSc7XG5pbXBvcnQgVnVlU2V0dXBFeHRlbmQgZnJvbSBcInZpdGUtcGx1Z2luLXZ1ZS1zZXR1cC1leHRlbmRcIlxuaW1wb3J0IHsgVmFudFJlc29sdmVyIH0gZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvcmVzb2x2ZXJzJztcbmltcG9ydCB0b3BMZXZlbEF3YWl0IGZyb20gJ3ZpdGUtcGx1Z2luLXRvcC1sZXZlbC1hd2FpdCc7XG5pbXBvcnQgeyBjb3B5RmlsZVN5bmMsIGV4aXN0c1N5bmMsIG1rZGlyU3luYyB9IGZyb20gJ2ZzJ1xuXG5jb25zdCBzY3NzX3BhdGggPSBgQC9hc3NldHMvaW5pdC5zY3NzYFxuXG5jb25zdCBhZGRTY3NzUGF0aCA9IGBAL2Fzc2V0cy9zY3NzL3RoZW1lLnNjc3NgXG5jb25zdCBtb2RlID0gcHJvY2Vzcy5lbnYuZmxhZyB8fCAndGVzdCdcbmNvbnNvbGUubG9nKCdtb2RlJywgbW9kZSlcblxuY29uc3QgcHVibGljUGF0aCA9IChwcm9jZXNzLmVudi5OT0RFX0VOViA9PT0gJ2RldmVsb3BtZW50JyA/ICcvJyA6ICcuLycpIC8vIFx1NzUyOFx1NEU4RVx1NjI1M1x1NTMwNTUrXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBiYXNlOiAnL3d3dy8nLCAvLyAnL3d3dy8nLCBcdTc1MjhcdTRFOEVcdTdFQkZcdTRFMEFcdTUzRDFcdTVFMDNcbiAgcGx1Z2luczogW1xuICAgIHZ1ZSgpLFxuICAgIC8qKiBzZXR1cCBcdThCRURcdTZDRDVcdTdDRDZcdTVCRkNcdTUxRkEgdnVlIFx1NjU4N1x1NEVGNm5hbWUgXHU1QzVFXHU2MDI3XHVGRjBDXHU3NTI4XHU0RThFXHU5ODc1XHU5NzYyIGtlZXBBbGl2ZSAqL1xuICAgIFZ1ZVNldHVwRXh0ZW5kKCksXG4gICAgQ29tcG9uZW50cyh7XG4gICAgICByZXNvbHZlcnM6IFtWYW50UmVzb2x2ZXIoKV0sXG4gICAgICBkaXJlY3RvcnlBc05hbWVzcGFjZTogdHJ1ZSxcbiAgICB9KSxcbiAgICB0b3BMZXZlbEF3YWl0KCksXG4gICAgbGVnYWN5KHtcbiAgICAgIHRhcmdldHM6IFsnZGVmYXVsdHMnLCAnbm90IElFIDExJ10sXG4gICAgICBhZGRpdGlvbmFsTGVnYWN5UG9seWZpbGxzOiBbJ3JlZ2VuZXJhdG9yLXJ1bnRpbWUvcnVudGltZSddLFxuICAgICAgcmVuZGVyTGVnYWN5Q2h1bmtzOiB0cnVlLFxuICAgICAgcG9seWZpbGxzOiBbXG4gICAgICAgICdlcy5zeW1ib2wnLFxuICAgICAgICAnZXMuYXJyYXkuZmlsdGVyJyxcbiAgICAgICAgJ2VzLnByb21pc2UnLFxuICAgICAgICAnZXMucHJvbWlzZS5maW5hbGx5JyxcbiAgICAgICAgJ2VzL21hcCcsXG4gICAgICAgICdlcy9zZXQnLFxuICAgICAgICAnZXMuYXJyYXkuZm9yLWVhY2gnLFxuICAgICAgICAnZXMub2JqZWN0LmRlZmluZS1wcm9wZXJ0aWVzJyxcbiAgICAgICAgJ2VzLm9iamVjdC5kZWZpbmUtcHJvcGVydHknLFxuICAgICAgICAnZXMub2JqZWN0LmdldC1vd24tcHJvcGVydHktZGVzY3JpcHRvcicsXG4gICAgICAgICdlcy5vYmplY3QuZ2V0LW93bi1wcm9wZXJ0eS1kZXNjcmlwdG9ycycsXG4gICAgICAgICdlcy5vYmplY3Qua2V5cycsXG4gICAgICAgICdlcy5vYmplY3QudG8tc3RyaW5nJyxcbiAgICAgICAgJ3dlYi5kb20tY29sbGVjdGlvbnMuZm9yLWVhY2gnLFxuICAgICAgICAnZXNuZXh0Lmdsb2JhbC10aGlzJyxcbiAgICAgICAgJ2VzbmV4dC5zdHJpbmcubWF0Y2gtYWxsJ1xuICAgICAgXVxuICAgIH0pLFxuICAgIHtcbiAgICAgIG5hbWU6ICdjb3B5LWZhdmljb24nLFxuICAgICAgY2xvc2VCdW5kbGUoKSB7XG4gICAgICAgIGNvbnN0IHNvdXJjZUZpbGUgPSBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBgc3JjL2Fzc2V0cy9pY28vJHttb2RlfS5pY29gKVxuICAgICAgICBjb25zdCB0YXJnZXRGaWxlID0gcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgYGRpc3QvJHttb2RlfS9mYXZpY29uLmljb2ApXG5cbiAgICAgICAgaWYgKGV4aXN0c1N5bmMoc291cmNlRmlsZSkpIHtcbiAgICAgICAgICBjb25zdCB0YXJnZXREaXIgPSBwYXRoLmRpcm5hbWUodGFyZ2V0RmlsZSlcbiAgICAgICAgICBpZiAoIWV4aXN0c1N5bmModGFyZ2V0RGlyKSkge1xuICAgICAgICAgICAgbWtkaXJTeW5jKHRhcmdldERpciwgeyByZWN1cnNpdmU6IHRydWUgfSlcbiAgICAgICAgICB9XG4gICAgICAgICAgY29weUZpbGVTeW5jKHNvdXJjZUZpbGUsIHRhcmdldEZpbGUpXG4gICAgICAgICAgY29uc29sZS5sb2coYFx1MjcxMyBDb3BpZWQgJHttb2RlfS5pY28gdG8gZGlzdC8ke21vZGV9L2Zhdmljb24uaWNvYClcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oYFx1MjZBMCBXYXJuaW5nOiAke3NvdXJjZUZpbGV9IG5vdCBmb3VuZGApXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIF0sXG4gIGNzczoge1xuICAgIHBvc3Rjc3NPcHRpb25zOiB7XG4gICAgICBjb25maWc6ICcuL3Bvc3Rjc3MuY29uZmlnLmpzJyxcbiAgICB9LFxuICAgIGxvYWRlck9wdGlvbnM6IHtcbiAgICAgIHNjc3M6IHtcbiAgICAgICAgYWRkaXRpb25hbERhdGE6IGBAaW1wb3J0IFwiJHtzY3NzX3BhdGh9XCI7YFxuICAgICAgfSxcbiAgICB9LFxuICAgIHByZXByb2Nlc3Nvck9wdGlvbnM6IHtcbiAgICAgIHNjc3M6IHtcbiAgICAgICAgYWRkaXRpb25hbERhdGE6IGBAaW1wb3J0IFwiJHthZGRTY3NzUGF0aH1cIjtgXG4gICAgICB9XG4gICAgfVxuICB9LFxuICBzZXJ2ZXI6IHtcbiAgICBvcGVuOiB0cnVlLFxuICAgIHBvcnQ6IDgwODAsXG4gICAgaG1yOiB0cnVlLFxuICAgIGhvc3Q6ICcwLjAuMC4wJyxcbiAgICBwcm94eToge1xuICAgICAgXCIvd2FwL2FwaVwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwczovL3Nob3BlZWUucGlwb3NvY2lhbC5jb21cIixcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxuICAgICAgICBzZWN1cmU6IGZhbHNlXG4gICAgICB9LFxuICAgICAgXCIvd2FwL3NlbGxlclwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwczovL3Nob3BlZWUucGlwb3NvY2lhbC5jb21cIixcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxuICAgICAgICBzZWN1cmU6IGZhbHNlXG4gICAgICB9LFxuICAgICAgXCIvd2FwL3B1YmxpY1wiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwczovL3Nob3BlZWUucGlwb3NvY2lhbC5jb21cIixcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxuICAgICAgICBzZWN1cmU6IGZhbHNlXG4gICAgICB9LFxuICAgICAgXCIvYXBpXCI6IHtcbiAgICAgICAgdGFyZ2V0OiBcImh0dHBzOi8vc2hvcGVlZS5waXBvc29jaWFsLmNvbVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICAgIHNlY3VyZTogZmFsc2VcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICByZXNvbHZlOiB7XG4gICAgYWxpYXM6IHtcbiAgICAgICd2dWUtaTE4bic6ICd2dWUtaTE4bi9kaXN0L3Z1ZS1pMThuLmNqcy5qcycsXG4gICAgICBcIn5cIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJy4vJyksXG4gICAgICBcIkBcIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJ3NyYycpLFxuICAgIH1cbiAgfSxcbiAgYnVpbGQ6IHtcbiAgICB0YXJnZXQ6ICdlczIwMTUnLFxuICAgIGFzc2V0c0RpcjogXCJzdGF0aWNcIixcbiAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICBpbnB1dDoge1xuICAgICAgICBpbmRleDogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgXCJpbmRleC5odG1sXCIpLFxuICAgICAgfSxcbiAgICAgIG91dHB1dDoge1xuICAgICAgICBkaXI6IGBkaXN0LyR7bW9kZX1gLFxuICAgICAgICBjaHVua0ZpbGVOYW1lczogJ2pzL1tuYW1lXS1baGFzaF0uanMnLFxuICAgICAgICBlbnRyeUZpbGVOYW1lczogXCJqcy9bbmFtZV0tW2hhc2hdLmpzXCIsXG4gICAgICAgIGFzc2V0RmlsZU5hbWVzOiBcIltleHRdL25hbWUtW2hhc2hdLltleHRdXCJcbiAgICAgIH1cbiAgICB9LFxuICB9XG59KVxuXG5jb25zdCBnbG9iYWxTYXNzID0gY29uZmlnID0+IHtcbiAgY29uc3Qgb25lT2ZzTWFwID0gY29uZmlnLm1vZHVsZS5ydWxlKCdzY3NzJykub25lT2ZzLnN0b3JlXG4gIG9uZU9mc01hcC5mb3JFYWNoKGl0ZW0gPT4ge1xuICAgIGl0ZW1cbiAgICAgIC51c2UoJ3Nhc3MtcmVzb3VyY2VzLWxvYWRlcicpXG4gICAgICAubG9hZGVyKCdzYXNzLXJlc291cmNlcy1sb2FkZXInKVxuICAgICAgLm9wdGlvbnMoe1xuICAgICAgICByZXNvdXJjZXM6ICdAL2Fzc2V0cy9pbml0LnNjc3MnXG4gICAgICB9KVxuICAgICAgLmVuZCgpXG4gIH0pO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUF3UyxTQUFTLG9CQUFvQjtBQUNyVSxPQUFPLFNBQVM7QUFDaEIsT0FBTyxZQUFZO0FBQ25CLE9BQU8sVUFBVTtBQUNqQixPQUFPLGdCQUFnQjtBQUN2QixPQUFPLG9CQUFvQjtBQUMzQixTQUFTLG9CQUFvQjtBQUM3QixPQUFPLG1CQUFtQjtBQUMxQixTQUFTLGNBQWMsWUFBWSxpQkFBaUI7QUFScEQsSUFBTSxtQ0FBbUM7QUFVekMsSUFBTSxZQUFZO0FBRWxCLElBQU0sY0FBYztBQUNwQixJQUFNLE9BQU8sUUFBUSxJQUFJLFFBQVE7QUFDakMsUUFBUSxJQUFJLFFBQVEsSUFBSTtBQUV4QixJQUFNLGFBQWMsUUFBUSxJQUFJLGFBQWEsZ0JBQWdCLE1BQU07QUFDbkUsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsTUFBTTtBQUFBO0FBQUEsRUFDTixTQUFTO0FBQUEsSUFDUCxJQUFJO0FBQUE7QUFBQSxJQUVKLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxNQUNULFdBQVcsQ0FBQyxhQUFhLENBQUM7QUFBQSxNQUMxQixzQkFBc0I7QUFBQSxJQUN4QixDQUFDO0FBQUEsSUFDRCxjQUFjO0FBQUEsSUFDZCxPQUFPO0FBQUEsTUFDTCxTQUFTLENBQUMsWUFBWSxXQUFXO0FBQUEsTUFDakMsMkJBQTJCLENBQUMsNkJBQTZCO0FBQUEsTUFDekQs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
