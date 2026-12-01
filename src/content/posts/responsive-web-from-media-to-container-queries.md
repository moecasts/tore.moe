---
title: 现代 Web 响应式实现：媒体查询与容器查询实践
slug: responsive-web-from-media-to-container-queries
date: 2026-12-01 17:46:00
thumbnail: /images/cover/responsive-web-from-media-to-container-queries.jpg
description: 从固定宽度、流体布局、媒体查询一路聊到容器查询，结合最近在复杂 Web 应用里做响应式改造的经验，整理新版 @media、@container 的用法和落地时遇到的几个坑。
categories:
  - Coding
tags:
  - CSS
  - 响应式
  - 媒体查询
  - 容器查询
filters:
  - 前端
---

## 前言

最近在项目里做了一轮响应式改造。原本的页面不少还是老做法：PC 一套样式，移动端靠 UA 挂个 `ua-mobile` 覆写；到了宽窄屏切换、侧栏收起、右侧再展开一栏助手面板时，布局很容易打架。

改完一轮下来，有两个比较直接的感受：现在的 `@media` 早就不是当年只写 `min-width` / `max-width` 的样子了；`@container` 也已经可以在主流浏览器里落地上线，刚好补上了以前靠视口断点怎么都别扭的那一块。

下面按发展脉络，从早期的响应式做法聊起，重点整理新版 `@media`、`@container` 的用法，以及实际落地时踩过的几个坑。

## 一、Web 响应式的演进路线

回顾前端解决「不同屏幕怎么排」这件事，大概走了四个阶段：

1. **固定宽度与双端分离**：早期桌面分辨率就那么几种，页面定死 960px / 1024px 居中就行。智能手机普及后，常见做法是靠 UA 判断，手机直接跳 `m.` 子站或者给 `html` 挂移动端 class 维护两套样式。这套方式只认「手机 / 桌面」两档，碰到平板、分屏或者桌面拉窄窗口就捉襟见肘了。
2. **流体布局与 `@media`**：把宽度改成百分比可以让内容跟着窗口走，但窄到一定程度三栏还是挤成一团，得换布局结构。2010 年响应式网页设计（RWD）把流体网格、弹性图片和 CSS3 的 `@media` 组合起来，紧接着 Bootstrap 把 12 栏栅格和 Mobile First 的 `min-width` 断点普及开来，成了很长一段时间的标准答案。
3. **Flex 和 Grid 接管弹性排版**：很多以前靠断点硬切的换行、自适应列数，现在直接用 `flex-wrap` 或 `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))` 就能自动重排，媒体查询的负担轻了不少。
4. **组件化与多栏应用，视口断点不够用了**：到了复杂后台，浏览器窗口宽 1440px，扣掉左边一二级侧栏和右边展开的辅助面板，中间内容区可能只剩 700px。同一套模板列表组件，放进主区、抽屉和独立页时拿到的宽度也各不相同。只盯着视口宽度根本没法判断组件该排几列——以前只能靠 `ResizeObserver` 配合 JS 切 class，现在终于可以交给 CSS 的 `@container`。

## 二、新版 `@media`：不止是判断屏幕宽度

在聊容器查询之前，先看看 `@media` 这些年的进化。Media Queries Level 4 / 5 补齐了不少能力，而且很多场景本来就和元素宽度无关，`@container` 替代不了。

### 1. 范围语法

以前夹在两个断点之间要写 `(min-width: 721px) and (max-width: 1024px)`，既啰嗦又得自己算 `720 + 1`。现在可以直接用比较符号：

```css
@media (width <= 720px) {
  /* 紧凑布局 */
}

@media (721px <= width <= 1024px) {
  /* 中等宽度：比如把二级侧栏收进抽屉 */
}
```

读起来直觉很多，而且没有复杂打印需求时，前面的 `screen and` 也可以省掉，打印样式单独写 `@media print` 就行。

### 2. 交互能力：`hover` 与 `pointer`

以前习惯拿 UA 猜用户是不是在用手机，其实多数时候我们关心的是「用户用的是鼠标还是手指」。比如触屏上点完链接后 `:hover` 颜色会一直粘在上面，还有 PC 上鼠标移上去才出现的悬浮工具条，在触屏上根本用不了：

```css
/* 只在主输入设备支持真正悬停时生效，避免触屏点击后高亮残留 */
@media (hover: hover) {
  .title-link:hover {
    color: var(--text-primary);
  }
}

/* 触屏上直接隐藏纯 hover 触发的操作条 */
@media (hover: none) {
  .block-hover-toolbar {
    display: none;
  }
}

/* 主输入设备不支持悬停且指针较粗（手指），按触屏交互放大点击热区 */
@media (hover: none) and (pointer: coarse) {
  .toolbar-btn {
    min-width: 40px;
    min-height: 40px;
  }
}
```

这里顺便区分一下：`hover` 看的是**主输入设备**，`any-hover` 看的是**任意可用设备**。防止触屏残留或隐藏纯 hover 工具条用 `hover` 更稳妥，鼠标接入后的细节增强再考虑 `any-hover`。

### 3. 用户偏好与动态视口单位

`prefers-reduced-motion` 在实际项目里很值得加上。像骨架屏扫光、流式输出的光标闪烁这类持续动画，如果用户在系统里开了「减少动态效果」，就应该停掉：

```css
@media (prefers-reduced-motion: reduce) {
  .streaming-caret::after,
  .loading-pulse {
    animation: none;
  }
}
```

另外顺带提一个移动端常见坑：`100vh` 算的是地址栏收起后的高度，刚进页面时底部固定栏经常被遮住。新版 CSS 提供了随地址栏动态变化的 `dvh`，写两行就能无痛兼容：

```css
.drawer-sheet {
  height: 100vh;
  height: 100dvh;
}
```

## 三、`@container`：按组件自己的宽度排版

容器查询的思路很直接：先在父元素上声明容器，再在内部用 `@container` 查询它的尺寸。

```css
.page-header {
  /* container-name + container-type 的简写 */
  container: header / inline-size;
}

@container header (max-width: 760px) {
  .header-version,
  .header-help-text {
    display: none;
  }
}

@container header (max-width: 560px) {
  .header-search {
    min-width: 96px;
  }
}
```

用起来有几个关键点：

- **`container-type` 基本都选 `inline-size`**：只对行内宽度建立查询。另一个值 `size` 会把高度也锁进 containment，子内容撑不开容器高度，日常很少用。
- **建议给容器命名**：页面里容器一嵌套，不带名字容易查错祖先。把顶栏、主面板、抽屉分别命名为 `header`、`panel`、`detail`，样式归属一眼就清楚。
- **适合的场景**：被侧栏挤压的顶栏、同时嵌在主区/抽屉/落地页里的复用卡片列表、窄到一定宽度从左右分栏切上下堆叠的详情抽屉，或者编辑器里把顶栏和内容区拆成两个独立容器各自触发紧凑态。

上手时有两个地方比较容易踩到：

**第一，`@container` 作用不到容器自己。** 它只能命中容器内部的后代元素，如果在 `@container panel (...)` 里去改 `.panel` 自己的变量或样式，不会生效。所以像列表行高、操作列宽这类随档位变化的 CSS 变量，要挂在里面的行节点上：

```css
.panel {
  container: panel / inline-size;
}

.list-header,
.list-row {
  --acts-w: 144px;
  display: grid;
  grid-template-columns: minmax(0, 3fr) 80px 100px var(--acts-w);
  gap: 16px;
}

@container panel (max-width: 880px) {
  .list-header,
  .list-row {
    grid-template-columns: minmax(0, 1fr) 88px var(--acts-w);
  }
  .col-time {
    display: none;
  }
}

@container panel (max-width: 560px) {
  .list-header,
  .list-row {
    grid-template-columns: minmax(0, 1fr) var(--acts-w);
    gap: 10px;
  }
  .col-status {
    display: none;
  }
}
```

**第二，容器断点别直接照抄 768px。** 比如我们的工作台外壳在 720px 才切到移动端紧凑布局，当窗口停在 721px 时，扣掉 64px 一级侧栏、页面内边距和滚动条，主面板实际只有约 586px。如果把列表窄档设成 600px，就会出现外壳还是桌面态、列表先变窄的割裂感，所以得定在 560px 这种低于真实可用宽度的阈值。

## 四、项目落地踩过的几个坑

### 1. 老浏览器的回退

如果需要兼容不支持容器查询的老内核，可以用 `@supports not (container-type: inline-size)` 退回同条件的 `@media`，在 Less 里抽成 mixin 就不用写两遍：

```less
.container-query(@name; @condition; @rules) {
  @container @name @condition {
    @rules();
  }
  @supports not (container-type: inline-size) {
    @media screen and @condition {
      @rules();
    }
  }
}
```

如果某个页面左右侧栏宽度固定，回退时还可以把侧栏和间距宽度加进 `@media` 的断点里（`@width + @sidebar-offset`），老浏览器也能贴近真实容器的切换时机。

### 2. 旧版浏览器里 `container-type` 会破坏 `position: fixed`

这是这次改造踩到的最大坑。在 **Chrome 129、Safari 18.4 之前**，`container-type: inline-size` 会隐式带上 layout containment，导致容器变成内部 `position: fixed` 元素的包含块——底栏、弹层不再相对视口固定，而是被锁进容器甚至跟着内容滚动。更麻烦的是，`CSS.supports('container-type: inline-size')` 在这些版本里照样返回 `true`。

解决办法是在初始化时跑一个小探针：建一个 `left: -200px` 的隐藏容器，里面塞一个 `position: fixed; left: 0` 的子元素，看它最终是不是贴在视口左边：

```ts
function detectContainerQuery(): boolean {
  if (typeof CSS === 'undefined' || !CSS.supports?.('container-type: inline-size')) {
    return false;
  }

  const container = document.createElement('div');
  container.style.cssText =
    'position:absolute;top:0;left:-200px;width:10px;height:1px;visibility:hidden;container-type:inline-size';

  const fixedChild = document.createElement('div');
  fixedChild.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px';

  container.appendChild(fixedChild);
  document.body.appendChild(container);
  const { left } = fixedChild.getBoundingClientRect();
  container.remove();

  // 相对视口时 left ≈ 0；被容器捕获时会掉到 -200 附近
  return Math.abs(left) < 1;
}
```

探测通过后给 `html` 挂上 `has-cq`，**只有这时才声明 `container-type`**；没通过的浏览器压根不建容器，样式通过 `:where(html:not(.has-cq))` 平滑退回 `@media`（完全不支持的老浏览器往往也不认 `:where()`，单独走 `@supports not` 兜底）：

```less
.declare-container(@name) {
  .has-cq & {
    container-name: @name;
    container-type: inline-size;
  }
}

.safe-query(@name; @condition; @media-condition; @rules) {
  @container @name @condition {
    @rules();
  }
  @supports (container-type: inline-size) {
    @media screen and @media-condition {
      :where(html:not(.has-cq)) & {
        @rules();
      }
    }
  }
  @supports not (container-type: inline-size) {
    @media screen and @media-condition {
      @rules();
    }
  }
}
```

如果容器内部压根没有 `position: fixed` 元素（比如纯卡片列表、顶栏），用前面的简单回退就够了；像编辑器这类容器里有 fixed 元素的页面，加上这层探针才稳。

### 3. Portal 浮层与 CSS / JS 的分工

弹窗、Dropdown 这类通过 Portal 挂到 `document.body` 下的浮层，脱离了业务容器，命中不了 `@container`。我们的做法是用 `ResizeObserver` 监听内容区，把紧凑态 class 或四边偏移量（`--inset-left` 等 CSS 变量）同步到 `html` 上，浮层直接读这些变量来对齐内容区。

整套做下来，各部分的边界也清晰了：

- **交互能力与用户偏好 → `@media`**（`hover`、`pointer`、`prefers-reduced-motion`）
- **组件与区块内部排版 → `@container`**（表格藏列、卡片换列数、顶栏收文案、抽屉变上下排）
- **整页换壳 → JS 状态**（二级侧栏收抽屉、切换移动端底栏等依赖路由和面板状态的逻辑，断点常量与 CSS 保持同步）
- **UA 判断尽量收口**：只留给框选、端内引导这类纯设备能力差异，不再拿它控制页面布局。

至于同期常被提到的容器单位（`cqi` / `cqw`）和样式查询（`@container style(...)`），前者适合配合 `clamp()` 做流式字号，后者浏览器支持还偏新，后台排版里常规断点配合 class 基本都够用，不必为了用而用。

## 总结

一路看下来，Web 响应式其实是在从「猜设备（UA）」走到「看视口（`@media`）」，再走到「看组件自己（`@container`）」。

如果是官网、博客这类结构单纯的页面，`@media` 配合 Flex / Grid 依然是最省心的选择；但在多栏工作台、编辑器和跨场景复用的组件里，引入容器查询，再把 `@media`、JS 状态和回退边界划清楚，维护起来会顺手很多。
