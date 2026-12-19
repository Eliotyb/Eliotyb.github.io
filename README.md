# 阿彬学长的个人小站

Java 为主、Python 为辅的 Agent 开发者作品集。静态站点，托管在 GitHub Pages。

## 定位

- 主线：Java 后端（Spring Boot / Spring Cloud / MySQL / Redis）
- 侧翼：Python + 大模型 API，Agent 编排与 RAG
- 低代码：若依、JeecgBoot 二次开发
- 前端：Vue3 + Element Plus
- 工作方式：AI 辅助编码、测试与文档，接口边界与数据模型自己定

## 目录结构

```
index.html                  单页主站（关于 / 简历 / 项目 / 动态 / 联系）
projects/                   6 个项目详情页，共享 assets/css/project-detail.css
assets/css/                 portfolio.css、project-detail.css、ai-chat-widget.css
assets/js/                  主页交互 portfolio.js 和站内问答 ai-chat-widget.js
assets/images/              山水背景 moon.webp、river.webp、snow.webp 和标志 mark.svg
assets/fonts/               Ma Shan Zheng 题字子集与 OFL 许可
selfintroduction/           详细介绍与微信页
404.html / robots.txt / sitemap.xml
```

## 本地预览

可以直接用浏览器打开 `index.html`。要测试 404 页等使用绝对路径的页面，可在根目录启动静态服务。

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000/

## 部署

推送到 `main` 分支后由 GitHub Pages 自动发布（已放置 `.nojekyll`，跳过 Jekyll 构建）。
仓库地址：https://github.com/Eliotyb/Eliotyb.github.io

## 维护说明

- **首屏** 支持按钮、键盘左右键和触屏横滑切换山水背景。月夜有流星，点按江面会泛起涟漪，雪景中有飘雪。系统开启“减少动态效果”后会停用视差、粒子和过渡动画。
- **音乐** 首页引用 `audio/烟火里的尘埃.mp3`。首次访问默认静音，播放偏好保存在本地。
- **项目** 首页列表中每个链接的 `data-tech` 控制筛选，多个语言之间用空格分隔。
- **联系表单** 静态站通过 `mailto:` 打开邮件客户端，收件地址取自首页联系区的 `.email` 链接。首次点击“显示电话”后才会生成 `tel:` 链接。
- **站内问答** 在 `assets/js/ai-chat-widget.js` 的 `knowledgeBase` 中维护问题和答案。关键词匹配在本地完成，不调用在线模型。
- **技能条** 在 `index.html` 的 `.skills` 中同步调整显示百分比和 `meter` 的 `value`。
