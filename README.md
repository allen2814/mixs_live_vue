# 乐好课直播推流系统

基于 Vue 3 + TypeScript + Vite + Tailwind CSS + ZEGO 即构 Web SDK 构建的直播推流应用。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Vite** - 下一代前端构建工具
- **Vue Router** - Vue.js 官方路由管理器
- **Pinia** - Vue 的状态管理库
- **Tailwind CSS** - 实用优先的 CSS 框架
- **ZEGO Express Engine** - 即构科技的实时音视频 SDK
- **ESLint** - 代码质量检查工具
- **Prettier** - 代码格式化工具

## 项目结构

```
mixs_live_vue/
├── src/
│   ├── assets/          # 静态资源
│   ├── components/      # 组件
│   ├── router/         # 路由配置
│   ├── stores/         # Pinia 状态管理
│   ├── views/          # 页面视图
│   ├── App.vue         # 根组件
│   ├── main.ts         # 入口文件
│   └── style.css       # 全局样式
├── .eslintrc.cjs       # ESLint 配置
├── .prettierrc         # Prettier 配置
├── tailwind.config.js  # Tailwind CSS 配置
└── vite.config.ts      # Vite 配置
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 代码规范

### ESLint 检查

```bash
npm run lint
```

### Prettier 格式化

```bash
npm run format
```

## ZEGO 配置

在使用 ZEGO 功能前，需要在 `src/stores/zego.ts` 中配置你的 ZEGO 应用信息：

```typescript
const config = {
  appID: YOUR_APP_ID, // 你的 ZEGO AppID
  server: 'wss://wss-express-zego.im.zego.im/ws', // ZEGO 服务器地址
  token: YOUR_TOKEN, // 你的 Token
}
```

## 功能特性

- ✅ 直播推流界面
- ✅ 素材添加（摄像头、窗口共享、屏幕共享、媒体文件、图片、文字）
- ✅ 推流预览
- ✅ 音频设备管理
- ✅ 实时统计信息（网络状况、丢包率、分辨率、帧率、码率）
- ✅ 场景管理
- ✅ 产品设置
- ✅ 美颜特效

## 开发说明

### VS Code 配置

项目已配置 VS Code 设置，支持：

- 保存时自动格式化
- ESLint 自动修复
- Prettier 格式化

确保安装以下 VS Code 扩展：

- ESLint
- Prettier - Code formatter
- Volar (Vue 3 支持)

## 许可证

MIT
