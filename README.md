# 申论规范词训练

一个面向公务员考试/申论备考的移动端训练工具，帮助考生掌握规范词表达、提升公文写作能力。

## 功能

| 模块 | 说明 |
|------|------|
| 📚 **规范词训练** | 题库训练 + AI 出题，判断你的答案与参考答案的语义相似度 |
| ✏️ **句子改写** | 将口语化句子改写为规范公文表达，AI 自动评判 |
| 📖 **规范词库** | 浏览/搜索/收藏词条，支持自定义添加 |
| 📊 **学习统计** | 训练次数、正确率、连续打卡天数 |
| 📥 **Excel 导入导出** | 批量导入自定义词库，导出全部数据 |

## 技术栈

- **框架**: [Expo](https://expo.dev/) (React Native) SDK 56
- **路由**: Expo Router
- **UI**: React Native Paper (Material Design 3)
- **状态管理**: Zustand
- **AI**: DeepSeek API（出题 + 答案评判）
- **数据存储**: AsyncStorage（本地持久化）

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start
```

使用 Expo Go 扫码即可在手机上预览。

## AI 功能配置

AI 出题和评判需要 DeepSeek API Key：

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/) 注册并获取 API Key
2. 在 App 首页「设置」中输入 API Key
3. API Key 存储在手机本地，不上传服务器

## 构建 APK

```bash
npm install -g eas-cli
eas login
npx eas build --platform android --profile preview
```

构建完成后在 [Expo 控制台](https://expo.dev) 下载 APK。

## 项目结构

```
├── app/                  # 页面路由 (Expo Router)
│   ├── (tabs)/           # 底部 Tab 页：首页/训练/改写/统计
│   └── vocab/            # 词库页：列表/详情/添加
├── src/
│   ├── components/       # 可复用组件
│   ├── data/             # 内置题库数据
│   ├── services/         # AI 服务、存储服务、Excel 服务
│   ├── stores/           # Zustand 状态管理
│   ├── types/            # TypeScript 类型定义
│   └── constants/        # 配置常量
├── assets/               # 图标资源
├── app.json              # Expo 配置
└── eas.json              # EAS Build 配置
```

## License

MIT
