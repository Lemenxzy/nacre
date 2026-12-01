# 设计 token

共享主题在 `theme.json` 的 `cssVars` 中声明 32 个结构值和 98 个浅深成对的颜色值。品牌皮肤位于 `theme/amber.json`、`theme/neutral.json`、`theme/whale.json`。圆角、字号与缓动预设在 `tailwind.json`。

| 角色 | 组件如何使用 |
| --- | --- |
| 表面 | `background` 用于页面，`plane` 托住内容卡，`tile` 和 `float` 配方提供对应的表面与投影。 |
| 主操作与品牌 | `primary` 用于主要动作。选中、进度和未读提示取 `brand` 系列。小字使用 `brand-text` 或适合背景的文字角色，图形指示用 `brand-strong`。 |
| 文字 | 正文用 `foreground`，说明用 `muted-foreground`，占位或禁用用 `text-tertiary`。字号从 `TEXT_SIZE` 选择。 |
| 焦点与状态 | 焦点环用 `ring`。错误、告警和成功状态配上文字或有意义的图形，同时使用对应的文字颜色。 |
| 尺寸 | `src/style.ts` 的 `structureTokens` 按密度和圆角生成控件尺寸。触控目标叠加 `touchStructureTokens()`。 |
| 动效 | 按钮按压、浮层进出、内容更替和面板收展使用 `src/motion.tsx`、`src/motionTokens.ts` 提供的配方。位移与缩放响应系统减少动效设置。 |

修改共享色源后运行 `node theme/theme-import.ts`，在消费应用运行同一命令并加 `--app <目录>`。生成器校验颜色对比度、派生色和各皮肤的结构，再同步 Tailwind 预设。CI 加 `--check` 逐键核对。

[组件标准的动效章节](component-standard.md#7-动效)规定时长选择、输入反馈和打断行为。[画廊动效示例](md/motion.md)提供可运行代码。
