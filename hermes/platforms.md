# 平台适配手册

## 编译边界

根工程使用 HBuilderX 内置的 uni-app x Vapor 编译器。页面和组件是 `.uvue`，根 [App.uvue](../App.uvue) 和 [main.ts](../main.ts) 是入口，不维护独立子工程。

| 标识 | 使用场景 |
| --- | --- |
| `VUE3-VAPOR` | Vapor 特有行为，例如显式请求准备和样式隔离；HBuilderX 5.39 的 `mp-*` 恒为 false（小程序强制关闭 Vapor） |
| `APP` | 原生请求、文件系统和原生 CSS |
| `APP-ANDROID` | 仅 Android 行为 |
| `H5` | Web DOM、浏览器事件和代理 |
| `MP-WEIXIN` | 微信 `chooseMedia`、`virtualHost` 和请求差异 |
| `MP-ALIPAY` | 支付宝小程序 tabbar/style isolation 分支 |

使用 `// #ifdef` / `// #endif`，模板和样式使用对应注释。只在编译期无法确定的设备差异处读取运行时能力。不要把浏览器 API 放进原生代码。

## 当前适配点

| 差异点 | 实现与约束 |
| --- | --- |
| 编译器 | [vite.config.ts](../vite.config.ts) 与 CLI 入口均检查同一标准 HBuilderX.app 安装，最低版本为 5.34 |
| Web 路由 | [manifest.config.ts](../manifest.config.ts) 使用 `web.router`；环境目录从项目根解析 |
| HTTP 请求 | [http.ts](../http/http.ts) 在 Vapor 显式准备 URL、query 和 Authorization；APP 分支移除 `dataType` / `responseType` |
| 普通文件选择 | [uploadShared.ts](../utils/uploadShared.ts) 使用 `chooseFile.tempFiles[0].path`，Android 不支持 `tempFilePaths` |
| 图片选择 | 微信使用 `chooseMedia`，其他端使用 `chooseImage`，选择结果先校验路径和大小 |
| 直接路径上传 | APP/小程序通过 FileSystemManager 获取大小；H5 读取 Blob 大小，不可读取时失败，不跳过限额 |
| 组件与 layout | 当前不启用自动 layout 包装或组件自动注册，显式导入并渲染 |
| 原生图标 | 不生成 UnoCSS icon utility；prepare 明确提示，tabbar 使用本地图片 fallback |
| 原生样式 | 静态类和字面动态类、safelist、`rem` 转换；不支持的 variant `@apply` 会拒绝生成；原生 CSS 不支持 flex `gap`、`min-height: 100%`、`display: block` |
| Wot UI X | `@wot-ui/x@2.5.1` 仅在 Vapor 目标（App/Web）导入渲染，独立 `.vue` 显式导入；easycom 用 `wot.config.ts` 的精确清单；小程序端通过 `VUE3-VAPOR` 条件编译改用原生组件，画廊显示仅 Vapor 可用提示；Android 编译会忽略画廊的 `gap-2`/`gap-4` 间距 |
| 小程序 | HBuilderX 5.39 的 uni-app x 仅支持 `mp-weixin`、`mp-alipay` 小程序编译，且强制关闭 Vapor（`VUE3-VAPOR=false`，走 uni-app x VDOM）。`fg-page`、`useWotPage`、tabbar `WdIcon` 和 Wot 画廊按平台条件编译；依赖全局 UnoCSS 的组件无条件声明 `styleIsolation: 'app'`，使组件样式引入 `app.wxss`/`app.acss`。其它小程序平台和 quickapp 被 5.39 CLI 判定为 uni-app x 暂不支持 |
| 登录页 ARIA | H5 专用的 `v-bind="webStatusAttributes"` 用 `#ifdef H5` 包裹；uni-app x 小程序编译器不支持对象 `v-bind` |
| Android 系统 | 最低 API 23（Android 6），目标 API 36；最终打包和插件兼容性尚需单独验收 |

## 多环境请求地址

[env/.env](../env/.env) 的 `VITE_SERVER_BASEURL` 是默认后端。微信开发、体验、正式版可配置 `VITE_SERVER_BASEURL__WEIXIN_DEVELOP` / `TRIAL` / `RELEASE`。H5 代理只适用于开发服务器；正式部署的 API 来源需要独立配置。

## 验证范围

```sh
pnpm vapor:open
pnpm vapor:check:web
pnpm vapor:check:android
pnpm vapor:check:mp-weixin
pnpm vapor:check:mp-alipay
```

编译成功只证明编译检查成功。登录、上传、Token 刷新、浏览器自动填充、布局、真机和小程序运行时须另行验证。Vitest 使用 Vue/jsdom，不执行 uni-app 条件编译。HBuilderX 5.39 下仅微信/支付宝小程序完成编译检查；其它小程序平台、快应用、iOS、HarmonyOS 尚未验收，快应用需要传统 uni-app（非 uni-app x）工程/工具链。
