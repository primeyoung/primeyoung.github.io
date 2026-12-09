/* ============================================================
   导航主页脚本
   ------------------------------------------------------------
   旧版是完全空白的（文件已损坏），所以「内网 / 外网」开关一直没有反应。
   这里补上：
   · 开关切换：外网 ⇄ 内网，带错峰入场动画
   · 记住上次选择（localStorage）
   · 键盘可达（方向键 / 回车）
   · 鼠标光斑跟随（GPU 合成层，只在指针为精确设备时启用）
   全部零依赖，不加载任何外部库。
   ============================================================ */
(function () {
	'use strict';

	var STORAGE_KEY = 'py-nav-side';
	var LAN_KEY = 'py-lan-addr';
	/* 内网入口的默认局域网地址：本机 IP 加当前站点端口。
	   想换成具体设备（NAS / 路由器）的 IP，改这一行或页面上的「改地址」即可。 */
	var DEFAULT_LAN = '192.168.1.10';
	var appOut = document.getElementById('app');
	var appIn = document.getElementById('app1');
	var toggle = document.getElementById('qieh');
	var netLine = document.getElementById('net-line');
	var netAddr = document.getElementById('net-addr');

	if (!appOut || !appIn || !toggle) return;

	/* ---------- 地址显示 ---------- */
	function lanAddr() {
		var saved = '';
		try { saved = localStorage.getItem(LAN_KEY) || ''; } catch (e) { /* ignore */ }
		if (saved) return saved;
		var port = location.port ? ':' + location.port : '';
		return DEFAULT_LAN + port;
	}

	function renderAddr(side) {
		if (!netLine || !netAddr) return;
		var inner = side === 'inner';
		var host = location.hostname || 'localhost';
		netAddr.textContent = inner ? lanAddr() : host;
		netLine.dataset.side = inner ? 'inner' : 'outer';
		netLine.title = inner
			? '内网入口：局域网地址，仅在家庭网络中可访问。双击可修改'
			: '外网入口：当前访问域名，公网可访问。双击可修改';
		/* 重放一次淡入，避免地址静默变化 */
		netLine.classList.remove('swap');
		void netLine.offsetWidth;
		netLine.classList.add('swap');
	}

	if (netLine) {
		/* 双击：允许自定义当前入口的显示地址（只存在本机） */
		netLine.addEventListener('dblclick', function () {
			var inner = netLine.dataset.side === 'inner';
			var cur = inner ? lanAddr() : (location.hostname || 'localhost');
			var v = window.prompt(
				inner ? '内网入口显示成哪个地址？（如 192.168.1.10:5000）'
					: '外网入口显示成什么？（留空则用当前域名 ' + cur + '）',
				inner ? cur : ''
			);
			if (v === null) return;
			v = v.trim();
			try {
				if (!inner || !v) localStorage.removeItem(LAN_KEY);
				else localStorage.setItem(LAN_KEY, v);
			} catch (err) { /* 隐私模式忽略 */ }
			renderAddr(netLine.dataset.side);
		});
	}

	/* ---------- 切换内外网 ---------- */
	function syncPanel(side) {
		var showInner = side === 'inner';
		appOut.style.display = showInner ? 'none' : 'block';
		appIn.style.display = showInner ? 'block' : 'none';
		toggle.checked = showInner;
		renderAddr(showInner ? 'inner' : 'outer');

		var active = showInner ? appIn : appOut;
		// 重启动画：移除 class → 强制回流 → 加回 class
		active.classList.remove('panel-in');
		void active.offsetWidth;
		active.classList.add('panel-in');

		try {
			localStorage.setItem(STORAGE_KEY, showInner ? 'inner' : 'outer');
		} catch (e) {
			/* 隐私模式下忽略 */
		}
	}

	var saved = 'outer';
	try {
		saved = localStorage.getItem(STORAGE_KEY) || 'outer';
	} catch (e) { /* ignore */ }

	syncPanel(saved);

	toggle.addEventListener('change', function () {
		syncPanel(toggle.checked ? 'inner' : 'outer');
	});

	/* 键盘：左右方向键也能切换 */
	toggle.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			syncPanel('outer');
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			syncPanel('inner');
		}
	});

	/* ---------- 指针光斑 ---------- */
	var precise = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (precise && !reduced) {
		var halo = document.createElement('div');
		halo.setAttribute('aria-hidden', 'true');
		halo.style.cssText = [
			'position:fixed', 'top:0', 'left:0', 'width:340px', 'height:340px',
			'margin:-170px 0 0 -170px', 'border-radius:50%', 'pointer-events:none',
			'z-index:0', 'opacity:0', 'transition:opacity .35s ease',
			'background:radial-gradient(circle, rgba(69,243,255,.16) 0%, rgba(255,39,112,.08) 42%, transparent 70%)',
			'will-change:transform', 'transform:translate3d(-9999px,-9999px,0)'
		].join(';');
		document.body.appendChild(halo);

		var raf = 0;
		var tx = 0, ty = 0, cx = 0, cy = 0, running = false;

		function loop() {
			// 缓动跟随，止于 ~0.5px 以内，避免空转
			cx += (tx - cx) * 0.16;
			cy += (ty - cy) * 0.16;
			halo.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
			if (Math.abs(tx - cx) < 0.5 && Math.abs(ty - cy) < 0.5) {
				running = false;
				return;
			}
			raf = requestAnimationFrame(loop);
		}

		window.addEventListener('pointermove', function (e) {
			tx = e.clientX;
			ty = e.clientY;
			halo.style.opacity = '1';
			if (!running) {
				running = true;
				raf = requestAnimationFrame(loop);
			}
		}, { passive: true });

		window.addEventListener('pointerleave', function () {
			halo.style.opacity = '0';
		});

		document.addEventListener('visibilitychange', function () {
			if (document.hidden && raf) {
				cancelAnimationFrame(raf);
				running = false;
			}
		});
	}

	/* ---------- 点击即时反馈（避免 target=_blank 无感知） ---------- */
	document.querySelectorAll('.app ul li a').forEach(function (a) {
		var href = a.getAttribute('href') || '';
		if (href === '#' || href === '') {
			a.addEventListener('click', function (e) {
				e.preventDefault();
				a.animate(
					[{ transform: 'scale(1)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }],
					{ duration: 240, easing: 'ease-out' }
				);
			});
		}
	});
})();
