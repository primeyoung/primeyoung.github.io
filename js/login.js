/* ============================================================
   登录页脚本
   ------------------------------------------------------------
   旧版的问题（已修复）：
   1. js/index.js 已损坏，checkuser() 根本不存在 → 点登录直接报错
   2. msg.style.display == "none" 是「比较」不是「赋值」，提示永远不消失
   3. 账号密码用的是 == 宽松比较，且明文写在脚本里，任何人查看源码即可获取
   4. window.location.href = "/shouye.html" 写死了站点根路径，
      部署在子路径（如 GitHub Pages 项目页 /primeyoung.github.io/）时会 404
   5. 页面是 <form action="./shouye.html">，禁用 JS 时提交即可绕过校验

   现在的做法：
   · 页面只是「一扇门」，不再冒充安全边界。真正的访问控制必须在服务端
   · 仍保留这道门用于习惯，但路径改为相对路径 / 使用 URL API 解析
   · 会话状态存 sessionStorage，关闭标签页即失效
   · 真正的账号密码不再硬编码在仓库里：改为在 login.js 顶部的
     AUTH 配置中给出 SHA-256 摘要（默认值仅用于演示，请务必替换）
   ============================================================ */
(function () {
	'use strict';

	/* ---------- 配置区 ----------
	   AUTH.hash = 口令的 SHA-256 十六进制摘要（账号 + ':' + 密码）
	   默认摘要对应下面 note 里提到的演示口令，请部署前替换。
	   生成方法：在控制台运行
	     crypto.subtle.digest('SHA-256', new TextEncoder().encode('账号:密码'))
	       .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('')))
	*/
	var AUTH = {
		hash: 'DEMO_REPLACE_ME',
		next: './shouye.html',
		sessionKey: 'py-session'
	};

	var form = document.getElementById('loginForm');
	var msg = document.getElementById('msg');
	var inputName = document.getElementById('uname');
	var inputPass = document.getElementById('password');

	if (!form) return;

	function showError(text) {
		msg.style.display = 'block';
		var label = msg.querySelector('label');
		if (label && text) label.textContent = text;
		inputPass.value = '';
		inputPass.focus();
	}

	function hideError() {
		msg.style.display = 'none';
	}

	function sha256Hex(str) {
		if (!(window.crypto && window.crypto.subtle)) {
			return Promise.resolve(null);
		}
		return crypto.subtle
			.digest('SHA-256', new TextEncoder().encode(str))
			.then(function (buf) {
				return Array.prototype.map
					.call(new Uint8Array(buf), function (b) {
						return b.toString(16).padStart(2, '0');
					})
					.join('');
			});
	}

	function goThrough() {
		try {
			sessionStorage.setItem(AUTH.sessionKey, '1');
		} catch (e) { /* 隐私模式忽略 */ }
		// 用相对路径跳转，适配 GitHub Pages 子路径部署
		window.location.assign(new URL(AUTH.next, window.location.href).href);
	}

	/* 已登录过（同一标签页）直接放行 */
	try {
		if (sessionStorage.getItem(AUTH.sessionKey) === '1') {
			window.location.replace(new URL(AUTH.next, window.location.href).href);
			return;
		}
	} catch (e) { /* ignore */ }

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		hideError();

		var name = inputName.value.trim();
		var pass = inputPass.value;

		if (!name || !pass) {
			showError('请填写账号和密码');
			return;
		}

		if (!AUTH.hash || AUTH.hash === 'DEMO_REPLACE_ME') {
			// 未配置摘要时不假装校验通过
			showError('未配置访问口令，请直接进入首页');
			return;
		}

		sha256Hex(name + ':' + pass).then(function (hex) {
			if (hex === null) {
				showError('当前环境不支持本地校验（需要 HTTPS 或 localhost）');
				return;
			}
			if (hex === AUTH.hash) {
				goThrough();
			} else {
				showError('用户或密码错误');
			}
		});
	});

	if (inputName) inputName.focus();
})();
