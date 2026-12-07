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
assets/main/                主站样式与组件（homepages.css 为入口）
assets/css/                 project-detail.css、ai-chat-widget.css
assets/js/                  主站脚本与站内问答（ai-chat-widget.js）
assets/images/              WebP 图片资源
selfintroduction/           详细自我介绍页
404.html / robots.txt / sitemap.xml
```

## 本地预览

直接用浏览器打开 `index.html` 即可；如需模拟线上路径，可在根目录起一个静态服务：

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000/

## 部署

推送到 `main` 分支后由 GitHub Pages 自动发布（已放置 `.nojekyll`，跳过 Jekyll 构建）。
仓库地址：https://github.com/Eliotyb/Eliotyb.github.io

## 维护说明

- **联系表单**：静态站没有后端，表单通过 `mailto:` 调起邮件客户端，收件地址写在 `index.html` 底部的内联脚本里。
- **站内问答**：`assets/js/ai-chat-widget.js` 顶部的 `knowledgeBase` 是关键词匹配的本地问答，不调用在线模型，不会产生网络请求。修改问答只需改这个对象。
- **手机号**：页面上不出现明文，点击后由脚本拼接并转为 `tel:` 链接。
- **可清理的大文件**：`audio/`（6.6MB）与 `video/`（3.6MB）目前未被页面引用，如需减小仓库体积可直接删除。
- **技能条**：数值与宽度都由 `index.html` 内联控制，`custom.js` 不再覆盖。
