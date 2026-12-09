/* ============================================================
   软件门户 · 交互
   ------------------------------------------------------------
   用 apps.js 里的数据渲染卡片，支持分类筛选与关键词搜索。
   零依赖、无框架，整个页面只有一个 DOM 渲染函数。
   ============================================================ */

(function () {
	'use strict';

	var grid = document.getElementById('grid');
	var cats = document.getElementById('cats');
	var empty = document.getElementById('empty');
	var input = document.getElementById('q');

	if (!grid || typeof APPS === 'undefined') return;

	var icons = {
		arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
			'stroke-linecap="round" stroke-linejoin="round"><path d="M4 12L12 4M12 4H5.5M12 4v6.5"/></svg>',
		clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" ' +
			'stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.4"/></svg>'
	};

	function esc(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	/* ---------- 单张卡片 ---------- */
	function card(app) {
		var mark = app.mark || (app.name.charAt(0) || '?');

		var tags = (app.tags || []).map(function (t) {
			var cls = TAG_CLASS[t];
			return '<span class="tag' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
		}).join('');

		var go = app.url
			? '<a class="app-go" href="' + esc(app.url) + '" target="_blank" rel="noopener noreferrer">' +
			'下载 / 官网' + icons.arrow + '</a>'
			: '<span class="app-go pending" title="把 apps.js 里这条的 url 填上就会变成可点的链接">' +
			'待填写地址' + icons.clock + '</span>';

		// 搜索用的原始文本，预先拼好，筛选时不用再遍历 DOM 文本
		var hay = (app.name + ' ' + app.cat + ' ' + app.desc + ' ' + (app.tags || []).join(' ')).toLowerCase();

		return '<article class="app" data-cat="' + esc(app.cat) + '" data-hay="' + esc(hay) + '">' +
			'<div class="app-head">' +
			'<div class="app-icon">' + esc(mark) + '</div>' +
			'<div><div class="app-name">' + esc(app.name) + '</div>' +
			'<div class="app-cat">' + esc(app.cat) + '</div></div>' +
			'</div>' +
			'<p class="app-desc">' + esc(app.desc) + '</p>' +
			'<div class="app-foot">' + tags + go + '</div>' +
			'</article>';
	}

	/* ---------- 渲染全部 ---------- */
	grid.innerHTML = APPS.map(card).join('');

	var cards = Array.prototype.slice.call(grid.querySelectorAll('.app'));

	/* ---------- 分类按钮 ---------- */
	var current = '全部';

	var counts = { '全部': APPS.length };
	APPS.forEach(function (a) {
		counts[a.cat] = (counts[a.cat] || 0) + 1;
	});

	var btnsHtml = '<button type="button" class="cat" data-cat="全部" aria-pressed="true">全部' +
		'<span class="n">' + counts['全部'] + '</span></button>';

	CATS.forEach(function (c) {
		var name = c[0];
		var n = counts[name] || 0;
		if (!n) return; // 没有软件的分类不显示，避免点了是空的
		btnsHtml += '<button type="button" class="cat" data-cat="' + esc(name) + '" ' +
			'aria-pressed="false" title="' + esc(c[1]) + '">' + esc(name) +
			'<span class="n">' + n + '</span></button>';
	});

	if (cats) cats.innerHTML = btnsHtml;

	/* ---------- 筛选 ---------- */
	function apply() {
		var q = input ? input.value.trim().toLowerCase() : '';
		var shown = 0;

		cards.forEach(function (el) {
			var okCat = current === '全部' || el.getAttribute('data-cat') === current;
			var okQ = !q || el.getAttribute('data-hay').indexOf(q) > -1;
			var show = okCat && okQ;
			el.classList.toggle('is-hidden', !show);
			if (show) shown++;
		});

		if (empty) empty.hidden = shown > 0;
	}

	if (cats) {
		cats.addEventListener('click', function (e) {
			var btn = e.target.closest('.cat');
			if (!btn) return;
			current = btn.getAttribute('data-cat');

			var all = cats.querySelectorAll('.cat');
			for (var i = 0; i < all.length; i++) {
				all[i].setAttribute('aria-pressed', all[i] === btn ? 'true' : 'false');
			}
			apply();
		});
	}

	if (input) {
		input.addEventListener('input', apply);
		// 按 Esc 清空搜索
		input.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				input.value = '';
				apply();
			}
		});
	}

	apply();
})();
