/* AI 聊天小部件脚本 */

(function () {
    'use strict';

    // 检查是否已经初始化过
    if (window.AIChatWidgetInitialized) return;
    window.AIChatWidgetInitialized = true;

    // ===== 站内问答知识库 =====
    // 说明：这是基于关键词匹配的本地问答，不调用任何在线模型，
    // 因此不会产生网络请求，也不会泄露访客输入。
    var knowledgeBase = {
        greetings: [
            '你好，我是阿彬。想了解技术栈、项目，还是合作方式？',
            '我是阿彬，Java 为主、Python 为辅的 Agent 开发者。有什么想知道的，直接问。'
        ],
        identity: {
            keywords: ['你是谁', '介绍', '自我', '你是做什么的', '干什么的', '阿彬'],
            answers: [
                '我是阿彬，一名以 Java 为主、Python 为辅的 Agent 开发者。主栈是 Spring Boot 与 Spring Cloud，Python 用来做模型接入与 Agent 编排，前端用 Vue3 收口，低代码项目基于若依和 JeecgBoot 交付。',
                '简单说：业务主干用 Java 写稳，模型能力用 Python 接进来，能用成熟低代码框架解决的就不重复造轮子。'
            ]
        },
        stack: {
            keywords: ['技术栈', '会什么', '技能', '掌握', '擅长', '语言'],
            answers: [
                '主栈：Java / Spring Boot / Spring Cloud / MyBatis-Plus / MySQL / Redis；辅栈：Python / FastAPI / 大模型 API / RAG；前端：Vue3 + Element Plus；低代码：若依、JeecgBoot。',
                '如果按权重排：Java 后端是主力，Python 与 Agent 是第二能力，Vue 能独立完成中后台，低代码负责把交付周期压下来。'
            ]
        },
        java: {
            keywords: ['java', 'spring', '后端', '微服务', '接口', '并发', '事务', 'jvm'],
            answers: [
                'Java 是我吃饭的本事：Spring Boot 写业务主干，Spring Cloud 做服务拆分，MyBatis-Plus 管数据访问，Redis 处理缓存与幂等，遇到性能问题会看慢查询和 GC 日志。',
                '后端我更在意三件事：接口契约先定、事务边界清楚、并发场景有兜底（幂等、限流、重试）。'
            ]
        },
        lowcode: {
            keywords: ['若依', 'jeecg', '低代码', 'ruoyi', '框架', '代码生成'],
            answers: [
                '若依和 JeecgBoot 我都做过二次开发。主要复用它们的权限模型、代码生成器和工作流引擎，业务差异部分再自研，交付周期通常能压到原来的三分之一。',
                '低代码不是能力不足的替代品。我的判断标准是：通用能力一律复用，只有框架边界之外的业务逻辑才值得自己写。'
            ]
        },
        agent: {
            keywords: ['agent', '智能体', '大模型', 'llm', 'rag', '知识库', '提示词', 'prompt', 'python'],
            answers: [
                'Agent 这块我用 Python 做：FastAPI 暴露接口，接大模型 API，配合工具调用和 RAG 检索，把多步任务拆开执行、失败重试。对 Java 主系统只暴露一个 REST 接口，模型层和业务层解耦。',
                '做 Agent 的难点不在调通接口，而在边界：哪些判断交给模型、哪些必须写成规则、检索不到时怎么兜底，这些要在设计阶段定死。'
            ]
        },
        vue: {
            keywords: ['vue', '前端', 'element', '页面', '管理端', '中后台'],
            answers: [
                '前端用 Vue3 + Element Plus，主要做中后台：表单校验、表格分页、权限路由、接口联调。风格上偏实用，不做多余动效。',
                '如果项目已有若依或 JeecgBoot 的前端骨架，我会直接在其上扩展，而不是另起一套工程。'
            ]
        },
        ai_assist: {
            keywords: ['ai 辅助', 'ai辅助', 'copilot', 'cursor', '提效', '效率', '工具'],
            answers: [
                'AI 已经进入我的日常流程：生成脚手架、补单元测试、做代码评审、写接口文档。但接口边界、数据模型和异常策略必须自己想清楚，AI 只负责提速。',
                '我的原则是：可以让 AI 写实现，不能让 AI 定契约。否则后面改起来，成本会翻倍。'
            ]
        },
        project: {
            keywords: ['项目', '作品', '案例', '做过什么', 'portfolio'],
            answers: [
                '项目区分两条线：Java 主干是订单、网关、任务调度；Python 侧翼是文本分类与推荐召回。每张卡片点进去都有技术方案和踩坑记录。',
                '如果你想看完整交付流程，建议先看低代码业务后台和 Agent 任务编排这两个，最能体现我的工作方式。'
            ]
        },
        resume: {
            keywords: ['简历', '学历', '学校', '经历', '几年', '经验', '在读'],
            answers: [
                '我目前在重庆机电大学读信息工程（2023–2027），技术以自学和项目驱动为主，简历页有完整时间线。',
                '实战集中在个人项目：低代码业务后台、Agent 任务编排服务、在线订餐系统的后端。'
            ]
        },
        contact: {
            keywords: ['联系', '合作', '报价', '价格', '接单', '外包', '微信', '邮箱', '电话'],
            answers: [
                '可以直接发邮件到 ybabcd2025@outlook.com，或者用页面底部的表单，提交后会调起你的邮件客户端。',
                '合作方式：远程优先，需求确认后给排期，按阶段交付可验证的版本。预算和周期说清楚，我会直接告诉你接不接。'
            ]
        },
        fallback: [
            '这个问题我可能答不上来。你可以问我技术栈、项目、低代码实践，或者直接发邮件到 ybabcd2025@outlook.com。',
            '我的知识库只覆盖技术栈、项目与合作方式。换个问法试试，或者直接发邮件给我。'
        ]
    };

    class AIChatWidget {
        constructor() {
            // 注入 HTML 结构
            this.injectHTML();

            // 获取 DOM 元素
            this.widget = document.getElementById('aiChatWidget');
            this.messagesContainer = document.getElementById('chatMessages');
            this.input = document.getElementById('chatInput');
            this.sendBtn = document.getElementById('chatSendBtn');
            this.header = document.getElementById('chatHeader');
            this.closeBtn = document.getElementById('chatCloseBtn');
            this.isCollapsed = false;

            this.initEventListeners();
            this.addWelcomeMessage();

            // 默认收起为小圆钮，避免遮挡页面内容；点击标题栏展开
            this.widget.classList.add('collapsed');
            this.isCollapsed = true;
            this.syncHeaderLabel();
        }

        syncHeaderLabel() {
            const label = this.widget.querySelector('.chat-header-title');
            if (label) label.textContent = this.isCollapsed ? '问答' : '站内问答';
        }

        injectHTML() {
            // 在页面底部注入 HTML
            const htmlContent = `
                <div class="ai-chat-widget" id="aiChatWidget">
                    <div class="chat-header" id="chatHeader">
                        <div>
                            <div class="chat-header-title">站内问答</div>
                            <div class="chat-header-subtitle">关于我，直接问</div>
                        </div>
                        <div class="chat-header-right">
                            <button class="chat-close-btn" id="chatCloseBtn">×</button>
                        </div>
                    </div>
                    <div class="chat-messages" id="chatMessages"></div>
                    <div class="chat-input-container">
                        <input 
                            type="text" 
                            class="chat-input" 
                            id="chatInput" 
                            placeholder="输入你的问题..." 
                            autocomplete="off"
                        >
                        <button class="chat-send-btn" id="chatSendBtn">↑</button>
                    </div>
                </div>
            `;

            const div = document.createElement('div');
            div.innerHTML = htmlContent;
            document.body.appendChild(div.firstElementChild);
        }

        initEventListeners() {
            this.sendBtn.addEventListener('click', () => this.handleSendMessage());
            this.input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleSendMessage();
                }
            });
            this.header.addEventListener('click', () => this.toggleCollapse());
            this.closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleCollapse();
            });
        }

        addWelcomeMessage() {
            const welcomeMessage = knowledgeBase.greetings[Math.floor(Math.random() * knowledgeBase.greetings.length)];
            this.addMessage(welcomeMessage, 'bot');
        }

        handleSendMessage() {
            const message = this.input.value.trim();
            if (!message) return;

            // 添加用户消息
            this.addMessage(message, 'user');
            this.input.value = '';

            // 显示"正在输入"指示器
            this.showTypingIndicator();

            // 模拟回复节奏，避免瞬间弹出一大段文字
            setTimeout(() => {
                const response = this.generateAIResponse(message);
                this.removeTypingIndicator();
                this.addMessage(response, 'bot');
            }, 420 + Math.random() * 320);
        }

        addMessage(text, sender) {
            const messageEl = document.createElement('div');
            messageEl.className = `message ${sender}`;
            messageEl.innerHTML = `<div class="message-content">${this.escapeHtml(text)}</div>`;
            this.messagesContainer.appendChild(messageEl);
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }

        generateAIResponse(userMessage) {
            const lowerCaseMessage = userMessage.toLowerCase();

            // 遍历知识库
            for (const category in knowledgeBase) {
                if (knowledgeBase.hasOwnProperty(category)) {
                    const item = knowledgeBase[category];
                    if (item.keywords && item.answers) {
                        // 处理项目详情
                        if (category === 'project_details') {
                            for (const project in item) {
                                if (item.hasOwnProperty(project)) {
                                    const projectItem = item[project];
                                    if (projectItem.keywords.some(keyword => lowerCaseMessage.includes(keyword))) {
                                        return projectItem.answers[Math.floor(Math.random() * projectItem.answers.length)];
                                    }
                                }
                            }
                        } else {
                            if (item.keywords.some(keyword => lowerCaseMessage.includes(keyword))) {
                                return item.answers[Math.floor(Math.random() * item.answers.length)];
                            }
                        }
                    }
                }
            }

            // 如果没有找到匹配项，返回一个兜底回复
            return knowledgeBase.fallback[Math.floor(Math.random() * knowledgeBase.fallback.length)];
        }

        showTypingIndicator() {
            const indicator = document.createElement('div');
            indicator.className = 'message bot';
            indicator.id = 'typingIndicator';
            indicator.innerHTML = `
                <div class="typing-indicator">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            `;
            this.messagesContainer.appendChild(indicator);
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }

        removeTypingIndicator() {
            const indicator = document.getElementById('typingIndicator');
            if (indicator) indicator.remove();
        }

        toggleCollapse() {
            this.isCollapsed = !this.isCollapsed;
            if (this.isCollapsed) {
                this.widget.classList.add('collapsed');
            } else {
                this.widget.classList.remove('collapsed');
                // 展开后把焦点给输入框，并滚到最新消息
                this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
                if (this.input) this.input.focus();
            }
            this.syncHeaderLabel();
        }

        minimizeWidget() {
            this.widget.style.display = 'none';
        }

        escapeHtml(text) {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return text.replace(/[&<>"']/g, m => map[m]);
        }
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            new AIChatWidget();
        });
    } else {
        new AIChatWidget();
    }
})();