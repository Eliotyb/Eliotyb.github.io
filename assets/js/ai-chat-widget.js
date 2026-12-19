/* 站内问答 */

(function () {
    'use strict';

    // 检查是否已经初始化过
    if (window.AIChatWidgetInitialized) return;
    window.AIChatWidgetInitialized = true;

    // ===== 站内问答知识库 =====
    // 说明：这是基于关键词匹配的本地问答，不调用任何在线模型，
    // 因此不会产生网络请求，也不会泄露访客输入。
    const knowledgeBase = {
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
        orchestration: {
            keywords: ['多 agent', '多agent', 'agent 项目', 'agent项目', 'agent 任务', 'agent任务', '编排平台', '项目 07', '项目07', 'http', '工单'],
            answers: [
                '项目 07「多 Agent 任务编排平台」用 Java 和 Spring Boot 管理工单及权限，通过 HTTP 调用 Python 的 FastAPI 服务。Agent 并行检索知识库和查询订单，Java 再读取结果，决定生成回复草稿还是转人工。详情页可以切换三种模拟工单。'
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
                '项目 07 是多 Agent 任务编排平台，Java 管理端和 Python Agent 端通过 HTTP 协作。其他项目包括订餐、文本分类、任务调度、推荐引擎、API 网关和微服务架构。',
                '对 Java 和 Python 如何配合感兴趣，可以看看多 Agent 任务编排平台。想了解并发下单和库存扣减，可以看在线订餐系统。'
            ]
        },
        resume: {
            keywords: ['简历', '学历', '学校', '经历', '几年', '经验', '在读'],
            answers: [
                '我目前在重庆机电大学读信息工程（2023–2027），技术以自学和项目驱动为主，简历页有完整时间线。',
                '我的个人项目包括低代码业务后台、多 Agent 任务编排平台和在线订餐系统。'
            ]
        },
        contact: {
            keywords: ['联系', '合作', '报价', '价格', '接单', '外包', '微信', '邮箱', '电话'],
            answers: [
                '可以直接发邮件到 3042366071@qq.com，或者用首页底部的表单，提交后会调起你的邮件客户端。',
                '我优先考虑远程协作。可以把需求、预算和期望周期发到 3042366071@qq.com，我会据此评估排期。'
            ]
        },
        fallback: [
            '这个问题我可能答不上来。你可以问我技术栈、项目、低代码实践，或者直接发邮件到 3042366071@qq.com。',
            '我的知识库只覆盖技术栈、项目与合作方式。换个问法试试，或者直接发邮件给我。'
        ]
    };

    function pick(items) {
        return items[Math.floor(Math.random() * items.length)];
    }

    function answer(question) {
        const text = question.toLowerCase();
        const topic = Object.values(knowledgeBase).find(item =>
            item.keywords?.some(keyword => text.includes(keyword))
        );
        return pick(topic ? topic.answers : knowledgeBase.fallback);
    }

    function initChat() {
        const widget = document.createElement('div');
        widget.id = 'aiChatWidget';
        widget.className = 'ai-chat-widget';
        widget.innerHTML = `
            <button type="button" class="chat-launch" aria-label="打开站内问答"
                title="站内问答" aria-controls="chatPanel" aria-expanded="false">
                <svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true" fill="none">
                    <path d="M4.7 16.7a8.3 8.3 0 0 1-2-5.4C2.7 6.5 6.6 3 12 3s9.3 3.5 9.3 8.3-3.9 8.4-9.3 8.4a11 11 0 0 1-3.5-.6L4 21z"
                        stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                    <g fill="currentColor">
                        <circle cx="8" cy="11.5" r="1"/>
                        <circle cx="12" cy="11.5" r="1"/>
                        <circle cx="16" cy="11.5" r="1"/>
                    </g>
                </svg>
            </button>
            <div class="chat-panel" id="chatPanel" role="region" aria-labelledby="chatTitle" hidden>
                <div class="chat-header">
                    <strong id="chatTitle">站内问答</strong>
                    <span>本地知识库</span>
                    <button type="button" id="chatCloseBtn" aria-label="收起站内问答">
                        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M4 4l12 12M4 16L16 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                        </svg>
                    </button>
                </div>
                <div class="chat-messages" id="chatMessages" role="log" aria-label="对话记录" tabindex="0"></div>
                <div class="chat-presets" role="group" aria-label="快捷提问">
                    <button type="button" data-question="你擅长哪些技术？">技术栈</button>
                    <button type="button" data-question="做过哪些项目？">项目经历</button>
                    <button type="button" data-question="怎样联系你合作？">合作方式</button>
                </div>
                <form class="chat-compose">
                    <input id="chatInput" type="text" aria-label="输入问题" maxlength="300"
                        placeholder="想了解什么？" autocomplete="off" enterkeyhint="send" required>
                    <button type="submit" id="chatSendBtn" aria-label="发送问题">
                        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none">
                            <path d="M10 16V4m-6 6 6-6 6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </form>
            </div>`;
        document.body.appendChild(widget);

        const launch = widget.querySelector('.chat-launch');
        const panel = widget.querySelector('#chatPanel');
        const close = widget.querySelector('#chatCloseBtn');
        const log = widget.querySelector('#chatMessages');
        const input = widget.querySelector('#chatInput');
        const viewport = window.visualViewport;

        function appendMessage(text, sender) {
            const bubble = document.createElement('div');
            bubble.className = 'chat-bubble ' + sender;
            bubble.textContent = text;
            log.appendChild(bubble);
        }

        function ask(question) {
            appendMessage(question, 'user');
            appendMessage(answer(question), 'bot');
            log.scrollTop = log.scrollHeight;
        }

        // 部分手机浏览器弹出键盘后只缩小可视区域，固定定位的输入框会被遮住。
        function fitViewport() {
            if (!viewport || panel.hidden || viewport.scale !== 1) return;
            const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
            widget.style.setProperty('--chat-inset', inset + 'px');
            widget.style.setProperty('--chat-height', viewport.height + 'px');
            widget.classList.toggle('chat-compact', viewport.height < 320);
        }

        function setOpen(open, restoreFocus = true) {
            launch.hidden = open;
            launch.setAttribute('aria-expanded', String(open));
            panel.hidden = !open;
            if (open) {
                fitViewport();
                viewport?.addEventListener('resize', fitViewport);
                viewport?.addEventListener('scroll', fitViewport);
                log.scrollTop = log.scrollHeight;
                // 触屏设备先展示快捷提问，避免键盘一打开就遮住对话。
                const target = window.matchMedia('(pointer: coarse)').matches ? close : input;
                target.focus({ preventScroll: true });
            } else {
                viewport?.removeEventListener('resize', fitViewport);
                viewport?.removeEventListener('scroll', fitViewport);
                widget.style.removeProperty('--chat-inset');
                if (restoreFocus) launch.focus({ preventScroll: true });
            }
        }

        appendMessage(pick(knowledgeBase.greetings), 'bot');
        launch.addEventListener('click', () => setOpen(true));
        close.addEventListener('click', () => setOpen(false));
        document.addEventListener('click', event => {
            if (!panel.hidden && !widget.contains(event.target)) setOpen(false, false);
        });
        widget.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !event.isComposing && !panel.hidden) {
                event.stopPropagation();
                setOpen(false);
            }
        });

        widget.querySelectorAll('[data-question]').forEach(button => {
            button.addEventListener('click', () => ask(button.dataset.question));
        });
        widget.querySelector('form').addEventListener('submit', event => {
            event.preventDefault();
            const question = input.value.trim();
            if (question) {
                ask(question);
                input.value = '';
            }
            input.focus({ preventScroll: true });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChat, { once: true });
    } else {
        initChat();
    }
})();
