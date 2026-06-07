---
name: shenlun-standard-expression-app
overview: 构建一款 React Native（Expo）跨平台手机 App，包含规范词训练和句子改写两大模块，内置常用申论规范词库，使用大模型 API 智能判断用户答案的语义准确度。
design:
  styleKeywords:
    - Minimalism
    - Warm Academy
    - Clean Typography
    - Soft Shadows
    - Card Layout
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 24px
      weight: 700
    subheading:
      size: 18px
      weight: 600
    body:
      size: 16px
      weight: 400
  colorSystem:
    primary:
      - "#1A3A5C"
      - "#2B5A8C"
      - "#4A90D9"
    background:
      - "#FAF8F5"
      - "#FFFFFF"
      - "#F0EDE8"
    text:
      - "#1A1A2E"
      - "#5A5A7A"
      - "#8A8AA0"
    functional:
      - "#4CAF50"
      - "#FF5252"
      - "#FFC107"
      - "#2196F3"
todos:
  - id: init-project
    content: 初始化 Expo + React Native TypeScript 项目，安装 RN Paper、Zustand、AsyncStorage 等依赖，创建目录结构
    status: completed
  - id: build-types-data
    content: 定义全局 TypeScript 类型，编写内置规范词题库（50+ 组词汇训练 + 20+ 组句子改写），按分类组织
    status: completed
    dependencies:
      - init-project
  - id: build-stores-services
    content: 实现 Zustand 状态管理（trainStore、rewriteStore、statsStore）和服务层（DeepSeek API 评判封装、AsyncStorage 持久化）
    status: completed
    dependencies:
      - build-types-data
  - id: build-train-feature
    content: 实现规范词训练完整流程：分类筛选 Chip、随机出题卡片、输入提交、AI 评判反馈面板动画与错题记录
    status: completed
    dependencies:
      - build-stores-services
  - id: build-rewrite-feature
    content: 实现句子改写完整流程：原句展示含关键词标注、多行输入、提示标签、AI 评判反馈与答案对比
    status: completed
    dependencies:
      - build-stores-services
  - id: build-vocab-stats-nav
    content: 实现词库浏览页（搜索+分类+收藏）、学习统计页（趋势图+错题回顾）、Tab 导航布局和首页仪表盘
    status: completed
    dependencies:
      - build-train-feature
      - build-rewrite-feature
---

## 产品概述

一款面向公务员申论备考的移动端 App，帮助考生通过规范词训练和句子改写两大核心功能，系统提升申论规范表达能力。内置 50+ 组常用规范词对照库，接入大模型 API 智能评判答案准确性。

## 核心功能

### 1. 规范词训练

- App 随机展示常规表达（如"建立规章制度"），用户输入对应的规范词
- 调用大模型 API 判断语义准确度，返回 0-100 评分和点评建议
- 支持按分类（政府治理、经济民生、生态环保等）筛选训练范围
- 记录训练历史，追踪正确率趋势

### 2. 句子改写

- App 展示一句常规表达句子，用户用规范词进行改写
- 大模型判断改写质量和规范词使用准确性
- 提供参考答案对比，高亮句中可替换为规范词的关键词
- 提交后展示评分、反馈和参考改写

### 3. 规范词库浏览

- 内置 50+ 组申论规范词对照，按主题分类
- 每组含：常规表达、规范词、例句、使用场景
- 支持搜索和收藏

### 4. 自定义词库管理（可自行添加）

- 词库页右上角 "+" 按钮，打开新增表单
- 表单字段：常规表达（必填）、规范词（必填，支持多个用逗号分隔）、分类（下拉选择）、例句（选填）
- 用户新增的词条存入 AsyncStorage 持久化保存
- 用户可对自己添加的词条进行编辑和删除（内置词条不可删改）
- 训练和改写出题时，内置词库 + 自定义词库合并为总题库，统一随机抽取
- 自定义词条在列表中用标签标识"自定义"

### 5. 学习统计

- 展示累计训练次数、平均得分、正确率变化趋势
- 错题回顾，支持重做

## 技术选型

- **框架**: React Native 0.76+ with Expo SDK 52 (managed workflow, 跨平台 iOS/Android)
- **语言**: TypeScript
- **导航**: Expo Router (file-based routing)
- **UI 组件**: React Native Paper (Material Design, 成熟稳定)
- **状态管理**: Zustand (轻量、简洁)
- **本地存储**: @react-native-async-storage/async-storage
- **AI 接口**: DeepSeek API (deepseek-chat 模型, 中文能力强、成本低)
- **数据**: TypeScript 模块内嵌规范词库，编译时打包

## 系统架构

```mermaid
flowchart TB
    subgraph UI["UI 层"]
        Home["首页仪表盘"]
        Train["规范词训练"]
        Rewrite["句子改写"]
        Stats["学习统计"]
        VocabList["词库浏览"]
    end

    subgraph State["状态管理 (Zustand)"]
        TrainStore["trainStore"]
        RewriteStore["rewriteStore"]
        StatsStore["statsStore"]
        VocabStore["vocabStore"]
    end

    subgraph Service["服务层"]
        AIService["AI 评判服务"]
        Storage["AsyncStorage 持久化"]
    end

    subgraph Data["数据层"]
        VocabData["规范词题库编译内嵌"]
        DeepSeek["DeepSeek API"]
    end

    Home --> Train & Rewrite & Stats & VocabList
    Train --> TrainStore --> AIService --> DeepSeek
    Rewrite --> RewriteStore --> AIService --> DeepSeek
    Stats --> StatsStore --> Storage
    VocabList --> VocabStore --> Storage
    Train & Rewrite -.-> Storage
```

## 数据流

1. 用户选择分类 → 从内置词库+自定义词库合并池中随机抽题 → 展示题目 → 用户输入 → 调用 DeepSeek API 评判 → 展示评分/反馈 → 记录到 AsyncStorage
2. 统计页面从 AsyncStorage 读取历史记录，计算正确率、趋势等指标
3. 用户自定义词条通过 AsyncStorage 持久化，与内置词库合并参与训练

## 实现要点

### 性能

- DeepSeek API 调用延迟约 1-3 秒，需展示加载状态
- 提交按钮加防抖（1 秒内禁止重复提交）
- 词库编译时内联，无运行时 I/O

### 错误处理

- API 超时 8 秒后提示重试
- 网络异常时禁用提交并提示
- AsyncStorage 操作全部 try-catch 包裹，异常时降级为内存模式

### 目录结构

```
shen-standard-expressions/
├── app/                        # Expo Router 页面
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Tab 导航布局
│   │   ├── index.tsx           # 首页仪表盘
│   │   ├── train.tsx           # 规范词训练
│   │   ├── rewrite.tsx         # 句子改写
│   │   └── stats.tsx           # 学习统计
│   ├── vocab/
│   │   ├── index.tsx           # 词库浏览列表
│   │   ├── add.tsx             # 添加自定义词条
│   │   └── [id].tsx            # 词条详情（含编辑/删除）
│   └── _layout.tsx             # 根布局
├── src/
│   ├── components/
│   │   ├── QuestionCard.tsx    # 题目展示卡片
│   │   ├── InputArea.tsx       # 答案输入区
│   │   ├── ScoreFeedback.tsx   # 评分反馈面板
│   │   ├── ProgressRing.tsx    # 进度环
│   │   └── VocabCard.tsx       # 词汇卡片
│   ├── stores/
│   │   ├── trainStore.ts       # 训练状态
│   │   ├── rewriteStore.ts     # 改写状态
│   │   ├── statsStore.ts       # 统计状态
│   │   └── vocabStore.ts       # 自定义词库管理
│   ├── services/
│   │   ├── aiService.ts        # DeepSeek API 封装
│   │   └── storageService.ts   # 本地存储封装
│   ├── data/
│   │   ├── vocab.ts            # 规范词题库 (50+ 组)
│   │   ├── rewrite.ts          # 句子改写题库 (20+ 组)
│   │   └── categories.ts       # 分类定义
│   ├── types/
│   │   └── index.ts            # 全局类型
│   └── constants/
│       └── config.ts           # API 配置
├── app.json
├── package.json
└── tsconfig.json
```

### 核心类型定义

```typescript
interface VocabItem {
  id: string;
  regular: string;        // 常规表达
  standard: string[];     // 规范词（多个同义）
  category: string;       // 分类
  example: string;        // 例句
}

interface RewriteItem {
  id: string;
  regularSentence: string;  // 待改写句子
  targetWords: string[];    // 目标规范词提示
  referenceAnswer: string;  // 参考答案
  category: string;
}

interface JudgeResult {
  score: number;          // 0-100
  isCorrect: boolean;     // >=60 合格
  feedback: string;       // 点评建议
  reference?: string;     // 参考答案
}

interface TrainRecord {
  id: string;
  vocabId: string;
  userAnswer: string;
  result: JudgeResult;
  timestamp: number;
}
```

## 设计风格

采用极简主义 + 暖色学术风。米白暖灰基调搭配沉稳深蓝主色，营造专注严肃的备考氛围。界面克制干净，减少视觉噪音，让注意力集中在题目与输入上。

## 页面设计

### 首页（仪表盘）

- **问候区**: 顶部暖色渐变背景，展示"早上好，今天也要加油备考"+ 日期
- **数据概览**: 居中进度环显示今日正确率，下方累计次数和平均分
- **快捷入口**: 两个大按钮——"开始训练"（深蓝）和"句子改写"（墨绿），带图标
- **底部导航**: 首页、训练、改写、统计四个 Tab

### 规范词训练页

- **分类筛选**: 横向滚动 Chip（全部、政治、经济、民生、生态...），选中态高亮
- **题目卡片**: 白色圆角卡片，居中大字号展示常规表达
- **输入区**: 单行输入框 + "提交评判"按钮，底部带 placeholder 提示
- **反馈面板**: 提交后从底部滑入，环形评分 + 文字点评 + 可展开参考答案

### 句子改写页

- **原句卡片**: 展示待改写句子，可替换关键词蓝色下划线标注
- **改写区**: 多行文本输入框（4-5行高度），placeholder 引导
- **提示标签**: 句子下方显示"可用规范词：建章立制、标本兼治…"，点击查看释义
- **反馈面板**: 评分环 + 点评 + 原句/改写对比展示

### 学习统计页

- **概览**: 环形图总正确率，下方三列（总题数、平均分、连续天数）
- **趋势**: 近 7 天正确率折线图
- **错题列表**: 可展开，支持一键重做

### 词库浏览页

- **搜索栏**: 顶部搜索，按规范词或常规表达查找
- **分类 Tab**: 横向切换
- **词汇列表**: 常规表达 → 规范词，点击展开例句和使用场景
- **收藏**: 右侧心形图标

## 代理扩展

### SubAgent

- **code-explorer**
- 用途：开发过程中跨文件搜索与验证，检查模块间类型引用、导入路径一致性
- 预期产出：确保代码结构完整，所有模块正确关联，无断链引用或类型不匹配