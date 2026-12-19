(() => {
    // 本地示例。用同一份模拟工单生成流程图、处理结果和 HTTP 报文。
    const cases = {
        normal:  { id: '071', elapsed: 2 },
        overdue: { id: '072', elapsed: 5 },
        timeout: { id: '073', elapsed: null }
    };
    const limit = 3;
    const controls = document.querySelector('.scenarios');
    const flow = document.querySelector('.flow');
    const orderState = document.getElementById('order-state');
    const decision = document.getElementById('decision');
    const explanation = document.getElementById('explanation');

    function showCase(name) {
        const { id, elapsed } = cases[name];
        const ticket = 'T-' + id;
        const run = 'run_' + id;
        const timeout = elapsed === null;
        const overdue = !timeout && elapsed > limit;
        const progress = timeout ? '重试 2 次后仍超时' : '已等待 ' + elapsed + ' 个工作日';

        for (const button of controls.children) {
            button.setAttribute('aria-pressed', String(button.dataset.case === name));
        }
        orderState.textContent = progress;
        decision.textContent = timeout ? '转人工核查' : overdue ? '升级至支付专员' : '生成回复草稿';
        if (timeout) {
            explanation.textContent = '订单查询重试 2 次后仍超时。保留检索到的退款条款，转人工核查支付流水，暂不向客户承诺到账时间。';
        } else if (overdue) {
            explanation.textContent = progress + '，超过约定时限。将订单记录和适用条款附到工单，交由支付专员跟进。';
        } else {
            explanation.textContent = progress + '，仍在约定时限内。生成一份附带退款进度和规则出处的回复，交由客服确认。';
        }

        const request = { ticket_id: ticket, task: 'refund_inquiry' };
        const response = {
            run_id: run,
            status: timeout ? 'partial' : 'completed',
            policy_ref: 'refund-policy#3',
            limit_business_days: limit,
            elapsed_business_days: elapsed
        };
        if (timeout) response.error = 'ORDER_TOOL_TIMEOUT';

        document.getElementById('submit-example').textContent = [
            'POST /v1/runs',
            'Content-Type: application/json',
            'Idempotency-Key: ' + ticket + '-v1',
            '',
            JSON.stringify(request, null, 2),
            '',
            'HTTP/1.1 202 Accepted',
            JSON.stringify({ run_id: run, status: 'queued' }, null, 2)
        ].join('\n');
        document.getElementById('result-example').textContent = [
            'GET /v1/runs/' + run,
            '',
            'HTTP/1.1 200 OK',
            JSON.stringify(response, null, 2)
        ].join('\n');
    }

    controls.addEventListener('click', event => {
        const choice = event.target.closest('button');
        if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
        showCase(choice.dataset.case);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        flow.querySelectorAll('.pulse').forEach((point, index) => {
            point.animate([
                { insetInlineStart: '0%', opacity: 0 },
                { opacity: 1, offset: .25 },
                { opacity: 1, offset: .75 },
                { insetInlineStart: '100%', opacity: 0 }
            ], { duration: 520, delay: index * 520, easing: 'ease-in-out' });
        });
    });

    showCase('normal');
    controls.hidden = false;
    document.querySelector('.exchange').hidden = false;
})();
