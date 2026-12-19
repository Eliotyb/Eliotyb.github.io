(() => {
    'use strict';

    const hero = document.querySelector('.hero');
    const header = document.querySelector('.masthead');
    const menu = header.querySelector('.menu-toggle');
    const navigation = header.querySelector('nav');
    const links = [...navigation.querySelectorAll('a')];
    const sections = links.map(link => document.querySelector(link.hash));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    function toggleMenu(open) {
        header.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    }

    menu.hidden = false;
    menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
    document.addEventListener('click', event => {
        if (!menu.contains(event.target)) toggleMenu(false);
    });
    header.addEventListener('focusout', event => {
        if (!header.contains(event.relatedTarget)) toggleMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && header.classList.contains('open')) {
            toggleMenu(false);
            menu.focus();
        }
    });
    window.matchMedia('(max-width: 900px)').addEventListener('change', () => toggleMenu(false));

    function syncNavigation() {
        header.classList.toggle('scrolled', window.scrollY > 40);
        const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
        let active = links.length - 1;
        while (!atBottom && active > 0 && sections[active].getBoundingClientRect().top > window.innerHeight * .35) {
            active--;
        }
        if (!links[active].hasAttribute('aria-current')) {
            links.forEach(link => link.removeAttribute('aria-current'));
            links[active].setAttribute('aria-current', 'location');
        }
    }
    syncNavigation();
    window.addEventListener('scroll', syncNavigation, { passive: true });
    window.addEventListener('resize', syncNavigation);
    document.addEventListener('toggle', syncNavigation, true);

    const arrivals = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('arrived');
            arrivals.unobserve(entry.target);
        }
    });
    document.querySelectorAll('[data-reveal]').forEach(section => arrivals.observe(section));

    // 三景共用题字，切换时只替换背景、粒子和读屏提示。
    const scenes = hero.querySelectorAll('.scene');
    const controls = hero.querySelector('.scenery');
    const counter = controls.querySelector('.counter span');
    const caption = controls.querySelector('[role=status]');
    let scene = 0;
    function changeScene(step) {
        scenes[scene].classList.remove('current');
        scene = (scene + step + scenes.length) % scenes.length;
        scenes[scene].classList.add('current');
        controls.style.setProperty('--position', scene * 100 + '%');
        counter.textContent = String(scene + 1).padStart(2, '0');
        caption.textContent = scenes[scene].dataset.name + '，第 ' + (scene + 1) + ' 景';
    }
    controls.hidden = false;
    controls.querySelector('.previous').addEventListener('click', () => changeScene(-1));
    controls.querySelector('.next').addEventListener('click', () => changeScene(1));
    document.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
        if (event.target !== document.body && !hero.contains(event.target)) return;
        if (window.scrollY >= hero.clientHeight / 2 || header.classList.contains('open')) return;
        if (event.key === 'ArrowRight') changeScene(1);
        if (event.key === 'ArrowLeft') changeScene(-1);
    });
    let touch;
    hero.addEventListener('touchstart', event => {
        touch = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    hero.addEventListener('touchend', event => {
        if (!touch) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - touch.clientX;
        const dy = end.clientY - touch.clientY;
        if (Math.abs(dx) > Math.max(56, Math.abs(dy) * 2)) changeScene(dx > 0 ? -1 : 1);
        touch = null;
    }, { passive: true });

    function animateLandscape() {
        const canvas = hero.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const landscape = hero.querySelector('.landscape');
        let width, height, motes, frame, last = 0, visible = false;
        let targetX = 0, targetY = 0, x = 0, y = 0;
        let nextStar = 0;
        let rings = [];

        // 预绘柔光，逐帧仅移动光点。远处的星屑比近处的流萤更小、更慢。
        function sprite(color) {
            const stamp = document.createElement('canvas');
            stamp.width = stamp.height = 40;
            const brush = stamp.getContext('2d');
            const glow = brush.createRadialGradient(20, 20, 0, 20, 20, 20);
            glow.addColorStop(0, '#fffde3');
            glow.addColorStop(.13, color);
            glow.addColorStop(.23, color + '65');
            glow.addColorStop(.54, color + '23');
            glow.addColorStop(1, color + '00');
            brush.fillStyle = glow;
            brush.fillRect(0, 0, 40, 40);
            return stamp;
        }
        const gold = sprite('#ffbf59');
        const silver = sprite('#cee7ff');

        function drawStar(now) {
            const t = (now - nextStar) / 1250;
            if (t < 0) return;
            if (t > 1) {
                nextStar = now + 7000 + Math.random() * 5500;
                return;
            }
            const distance = Math.min(350, width * .39);
            const headX = width * .54 - t * distance;
            const headY = Math.max(74, height * .105) + t * distance * .42;
            const tail = distance * .47;
            const line = ctx.createLinearGradient(headX, headY, headX + tail, headY - tail * .42);
            line.addColorStop(0, '#fff9e6');
            line.addColorStop(1, 'rgba(209, 235, 255, 0)');
            ctx.globalAlpha = .82 * Math.sin(t * Math.PI);
            ctx.strokeStyle = line;
            ctx.beginPath();
            ctx.moveTo(headX, headY);
            ctx.lineTo(headX + tail, headY - tail * .42);
            ctx.stroke();
            ctx.drawImage(silver, headX - 7, headY - 7, 14, 14);
        }

        // 只在画面中的江面响应轻点。滑动、文字和操作按钮不触发水纹。
        hero.addEventListener('click', event => {
            if (!frame || scene !== 1 || event.target.closest('a, button, .intro, .scenery')) return;
            const bounds = hero.getBoundingClientRect();
            const py = event.clientY - bounds.top;
            const water = py / landscape.clientHeight;
            if (water < .69 || water > .92) return;
            rings.push({ left: event.clientX - bounds.left, top: py, start: performance.now() });
            if (rings.length > 5) rings.shift();
        });

        function drawRipples(now) {
            ctx.strokeStyle = '#ffe5b3';
            for (const ring of rings) {
                for (let i = 0; i < 3; i++) {
                    const t = (now - ring.start - i * 220) / 1600;
                    if (t <= 0 || t >= 1) continue;
                    const radius = Math.sqrt(t) * Math.min(110, width * .18);
                    ctx.globalAlpha = (1 - t) ** 2 * .8;
                    ctx.beginPath();
                    ctx.ellipse(ring.left, ring.top, radius, radius * .18, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            if (now - rings[0].start > 2040) rings.shift();
        }

        function resize() {
            width = hero.clientWidth;
            height = hero.clientHeight;
            const scale = Math.min(1.5, window.devicePixelRatio);
            canvas.width = width * scale;
            canvas.height = height * scale;
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            motes = Array.from({ length: Math.min(140, Math.ceil(width * height / 11500)) }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                depth: .12 + Math.random() ** 2,
                phase: Math.random() * 2 * Math.PI
            }));
        }

        function paint(now) {
            frame = requestAnimationFrame(paint);
            if (now - last < 32) return;
            const dt = Math.min(80, now - last) / 1000;
            last = now;
            x += (targetX - x) * dt * 4;
            y += (targetY - y) * dt * 4;
            if (Math.abs(targetX - x) + Math.abs(targetY - y) > .01) {
                landscape.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(1.018)';
            }
            ctx.clearRect(0, 0, width, height);
            if (scene === 0) drawStar(now);
            if (scene !== 1) rings.length = 0;
            if (rings.length) drawRipples(now);
            const snow = scene === 2;
            for (const mote of motes) {
                const { depth, phase } = mote;
                const t = now / 1000 * (.5 + depth) + phase;
                const breeze = snow ? Math.sin(now / 1300 + mote.y / height * 4) * 24 : 0;
                mote.y = (mote.y + height + dt * (snow ? 12 + depth * 42 : depth * -13)) % height;
                mote.x = (mote.x + width + dt * (Math.cos(t) * 6 - (9 + breeze) * depth)) % width;
                const far = !snow && mote.y < height * .45;
                const size = (far ? 3 : 5) + depth * (far ? 4 : 14);
                ctx.globalAlpha = (.55 + Math.sin(t * 1.65) * .4) * (far ? .68 : .95);
                ctx.drawImage(snow || far ? silver : gold, mote.x + x * depth * 3 - size / 2,
                    mote.y + y * depth * 3 - size / 2, size, size);
            }
        }

        function syncMotion() {
            const run = visible && !document.hidden && !reduced.matches;
            landscape.classList.toggle('moving', run);
            if (run && !frame) {
                resize();
                nextStar = performance.now() + 1300;
                frame = requestAnimationFrame(paint);
            } else if (!run && frame) {
                cancelAnimationFrame(frame);
                frame = 0;
                rings.length = 0;
                ctx.clearRect(0, 0, width, height);
                landscape.style.transform = '';
            }
        }

        hero.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || !frame) return;
            targetX = (width / 2 - event.clientX) * .012;
            targetY = (height / 2 - event.clientY) * .012;
        });
        hero.addEventListener('pointerleave', () => { targetX = targetY = 0; });
        new ResizeObserver(() => { if (frame) resize(); }).observe(hero);
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncMotion();
        }).observe(hero);
        document.addEventListener('visibilitychange', syncMotion);
        reduced.addEventListener('change', syncMotion);
    }
    animateLandscape();

    const filters = document.querySelector('.filters');
    const projects = document.querySelectorAll('.projects a');
    filters.hidden = false;
    filters.addEventListener('click', event => {
        const selected = event.target.closest('button');
        if (!selected) return;
        const filter = selected.dataset.filter;
        for (const button of filters.children) button.setAttribute('aria-pressed', String(button === selected));
        for (const project of projects) {
            project.hidden = filter !== 'all' && !project.dataset.tech.split(' ').includes(filter);
            project.classList.toggle('filtered', !project.hidden);
        }
        syncNavigation();
    });

    const phone = document.getElementById('phoneReveal');
    phone.hidden = false;
    phone.addEventListener('click', event => {
        event.preventDefault();
        const number = ['139', '9652', '6020'].join('');
        phone.textContent = number;
        phone.href = 'tel:' + number;
    }, { once: true });

    const form = document.getElementById('contactForm');
    const message = document.getElementById('formMessage');
    form.hidden = false;
    form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = new FormData(form);
        const name = fields.get('name').trim();
        const address = fields.get('contact').trim();
        const text = fields.get('message').trim();
        if (!name || !address || !text) {
            message.textContent = '请填写称呼、联系方式和留言。';
            return;
        }
        const body = '称呼：' + name + '\n联系方式：' + address + '\n\n' + text;
        location.href = document.querySelector('.email').href + '?subject=' +
            encodeURIComponent('[项目咨询] ' + name) + '&body=' + encodeURIComponent(body);
        message.textContent = '如果邮件客户端没有打开，请直接复制我的邮箱地址。';
    });

    const player = document.getElementById('bgMusic');
    const music = document.getElementById('musicToggle');
    music.hidden = false;
    player.volume = .35;
    function syncMusic() {
        const playing = !player.paused;
        music.setAttribute('aria-pressed', String(playing));
        music.title = playing ? '暂停背景音乐' : '播放背景音乐';
        music.setAttribute('aria-label', music.title);
        try { localStorage.setItem('site-music-on', playing ? '1' : '0'); } catch {}
    }
    player.addEventListener('playing', syncMusic);
    player.addEventListener('pause', syncMusic);
    music.addEventListener('click', () => {
        if (!player.paused) player.pause();
        else player.play().catch(() => {
            music.title = '播放失败，点击重试';
            music.setAttribute('aria-label', music.title);
        });
    });
    try {
        if (localStorage.getItem('site-music-on') === '1') player.play().catch(() => {});
    } catch {}
})();
