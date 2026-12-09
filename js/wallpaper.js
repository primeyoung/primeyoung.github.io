/* ============================================================
   壁纸切换
   ------------------------------------------------------------
   两种来源：
   · 3 套预设 —— 纯 CSS 渐变，写在 style.css 里，不占图片请求
   · 用户上传 —— FileReader 读成 dataURL，存 localStorage

   为什么不用后端：这是纯静态站，没有服务器可存文件；
   localStorage 只存在本机浏览器，刷新不丢，也不会流到仓库里。
   代价是换设备不共享，且受浏览器配额限制（这里压到 ≤3MB）。
   ============================================================ */

(function () {
	'use strict';

	var btn = document.getElementById('wall-btn');
	var panel = document.getElementById('wall-panel');
	var presets = document.getElementById('wall-presets');
	var file = document.getElementById('wall-file');
	var upload = document.getElementById('wall-upload');
	var msg = document.getElementById('wall-msg');
	var reset = document.getElementById('wall-reset');

	if (!btn || !panel) return;

	var KEY = 'py-wallpaper';
	var MAX = 3 * 1024 * 1024; // 3MB，粗略压一下避免超出浏览器配额

	/* 三套预设的背景，和 style.css 里的 .preset.pN 保持一致 */
	var PRESETS = {
		aurora: 'radial-gradient(ellipse at 20% 0%, rgba(69,243,255,.55), transparent 60%),' +
			'radial-gradient(ellipse at 85% 100%, rgba(255,39,112,.5), transparent 60%),' +
			'linear-gradient(160deg, #1b2b38, #101820)',
		forest: 'radial-gradient(circle at 70% 30%, rgba(127,198,166,.6), transparent 55%),' +
			'linear-gradient(200deg, #20303c, #16202a)',
		ember: 'radial-gradient(ellipse at 50% 110%, rgba(245,185,66,.55), transparent 62%),' +
			'linear-gradient(180deg, #241f2c, #131018)'
	};

	var DEFAULT_IMAGE =
		'radial-gradient(ellipse at 20% 0%, rgba(69,243,255,.18), transparent 55%),' +
		'radial-gradient(ellipse at 85% 100%, rgba(255,39,112,.16), transparent 55%),' +
		'url("./img/bg.jpg")';

	var DEFAULT_SIZE = 'cover, cover, cover';
	var DEFAULT_POS = 'center top, center bottom, center center';

	/* ---------- 应用 ---------- */
	function applyWall(value) {
		var b = document.body;

		if (!value || value.type === 'default') {
			b.style.backgroundImage = DEFAULT_IMAGE;
			b.style.backgroundSize = DEFAULT_SIZE;
			b.style.backgroundPosition = DEFAULT_POS;
			b.classList.remove('wall-custom');
			markPreset('default');
			return;
		}

		if (value.type === 'preset' && PRESETS[value.name]) {
			b.style.backgroundImage = PRESETS[value.name];
			b.style.backgroundSize = 'cover';
			b.style.backgroundPosition = 'center center';
			b.classList.remove('wall-custom');
			markPreset(value.name);
			return;
		}

		if (value.type === 'image' && value.data) {
			// 上传的图整体铺满，单张渐变
			b.style.backgroundImage = 'url("' + value.data + '")';
			b.style.backgroundSize = 'cover';
			b.style.backgroundPosition = 'center center';
			b.classList.add('wall-custom');
			markPreset(null);
		}
	}

	function markPreset(name) {
		if (!presets) return;
		var all = presets.querySelectorAll('.preset');
		for (var i = 0; i < all.length; i++) {
			var key = all[i].getAttribute('data-preset');
			all[i].setAttribute('aria-pressed', key === name ? 'true' : 'false');
		}
	}

	/* ---------- 读写 localStorage ---------- */
	function save(value) {
		try {
			localStorage.setItem(KEY, JSON.stringify(value));
			return true;
		} catch (e) {
			return false;
		}
	}

	function load() {
		try {
			var raw = localStorage.getItem(KEY);
			if (!raw) return null;
			return JSON.parse(raw);
		} catch (e) {
			return null;
		}
	}

	/* 首次进入：先套用上次的选择 */
	applyWall(load());

	/* ---------- 面板开关 ---------- */
	function setOpen(open) {
		panel.hidden = !open;
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');
	}

	btn.addEventListener('click', function (e) {
		e.stopPropagation();
		setOpen(panel.hidden);
	});

	// 点面板外或按 Esc 收起
	document.addEventListener('click', function (e) {
		if (panel.hidden) return;
		if (panel.contains(e.target) || btn.contains(e.target)) return;
		setOpen(false);
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !panel.hidden) {
			setOpen(false);
			btn.focus();
		}
	});

	/* ---------- 预设点击 ---------- */
	if (presets) {
		presets.addEventListener('click', function (e) {
			var b = e.target.closest('.preset');
			if (!b) return;

			var name = b.getAttribute('data-preset');
			var value = name === 'default'
				? { type: 'default' }
				: { type: 'preset', name: name };

			applyWall(value);

			var ok = save(value);
			say(ok ? '已切换背景' : '切换成功，但浏览器不允许保存，刷新后会回到默认', ok ? 'ok' : 'err');
		});
	}

	/* ---------- 上传 ---------- */
	function say(text, kind) {
		if (!msg) return;
		msg.textContent = text || '';
		msg.className = kind || '';
	}

	function readFile(f) {
		if (!f) return;

		if (!/^image\//.test(f.type)) {
			say('只能选图片文件（jpg / png / webp 等）', 'err');
			return;
		}

		if (f.size > MAX) {
			say('图片 ' + (f.size / 1024 / 1024).toFixed(1) + 'MB，超过 3MB。' +
				'换张小一点的，或先压缩再传。', 'err');
			return;
		}

		var reader = new FileReader();

		reader.onload = function () {
			var data = String(reader.result);

			var value = { type: 'image', data: data, name: f.name };
			applyWall(value);

			if (save(value)) {
				say('已设为背景：' + f.name, 'ok');
			} else {
				// 图太大塞不进 localStorage：先让它生效，但说明刷新会丢
				say('背景已应用，但这张图太大存不下，刷新后会恢复原样', 'err');
			}
		};

		reader.onerror = function () {
			say('读取失败，换一张试试', 'err');
		};

		reader.readAsDataURL(f);
	}

	if (upload && file) {
		upload.addEventListener('click', function () {
			file.click();
		});

		file.addEventListener('change', function () {
			readFile(file.files && file.files[0]);
			// 清空，方便同一个文件再选一次也能触发 change
			file.value = '';
		});

		// 拖拽上传
		['dragenter', 'dragover'].forEach(function (ev) {
			upload.addEventListener(ev, function (e) {
				e.preventDefault();
				upload.classList.add('is-drag');
			});
		});

		['dragleave', 'drop'].forEach(function (ev) {
			upload.addEventListener(ev, function (e) {
				e.preventDefault();
				upload.classList.remove('is-drag');
			});
		});

		upload.addEventListener('drop', function (e) {
			var dt = e.dataTransfer;
			if (dt && dt.files && dt.files[0]) readFile(dt.files[0]);
		});
	}

	/* ---------- 恢复默认 ---------- */
	if (reset) {
		reset.addEventListener('click', function () {
			try {
				localStorage.removeItem(KEY);
			} catch (e) { /* 隐私模式下会抛，忽略即可 */ }
			applyWall(null);
			say('已恢复默认背景', 'ok');
		});
	}
})();
