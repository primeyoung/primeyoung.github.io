#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成 pages/*.html —— 首页每个功能项对应的独立页面。

为什么要用脚本：19 个页面共用同一套骨架（顶栏、面包屑、页头、
提示条、区块、页脚），手写会漂移；这里用数据驱动，改一处全站生效。

用法： python build_pages.py
"""
import os
import html

OUT = os.path.dirname(os.path.abspath(__file__))

ARROW = ('<svg class="arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" '
         'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
         '<path d="M4 12L12 4M12 4H5.5M12 4v6.5"/></svg>')

BACK = ('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" '
        'stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3.5L5 8l4.5 4.5"/></svg>')

INFO = ('<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" '
        'stroke-linecap="round"><circle cx="10" cy="10" r="7.2"/><path d="M10 9.2v4.1"/>'
        '<circle cx="10" cy="6.6" r=".9" fill="currentColor" stroke="none"/></svg>')


ALLOW_TAGS = ("code", "b", "em", "kbd")


def esc(s):
    return html.escape(s, quote=False)


def rich(s):
    """转义用户文本，但放行少量行内标签（code/b/em/kbd）。

    直接 esc() 会把 <code> 当成字面量显示成 &lt;code&gt;，
    直接放行原文又有注入风险，所以走白名单还原。
    """
    out = html.escape(s, quote=False)
    for tag in ALLOW_TAGS:
        out = out.replace(f"&lt;{tag}&gt;", f"<{tag}>")
        out = out.replace(f"&lt;/{tag}&gt;", f"</{tag}>")
    return out


def entry(title, desc, url=None, status=None, dot="cyan"):
    """一张入口卡片。url 为空时渲染成不可点击的占位说明。"""
    if url:
        inner = (
            f'<a class="entry" href="{url}" target="_blank" rel="noopener noreferrer">'
            f'<div class="row"><h3>{esc(title)}</h3>{ARROW}</div>'
            f'<p class="desc">{rich(desc)}</p>'
            f'<code class="url">{url.replace("<","&lt;")}</code>'
            + (f'<span class="status"><span class="dot {dot}"></span>{esc(status)}</span>' if status else '')
            + '</a>'
        )
    else:
        inner = (
            f'<div class="entry">'
            f'<div class="row"><h3>{esc(title)}</h3></div>'
            f'<p class="desc">{rich(desc)}</p>'
            + (f'<span class="status"><span class="dot {dot}"></span>{esc(status)}</span>' if status else '')
            + '</div>'
        )
    return inner


def section(title, body_html):
    return f'<section class="section"><h2>{esc(title)}</h2>{body_html}</section>'


def grid(*items):
    return '<div class="grid">' + "".join(items) + "</div>"


def steps(*items):
    body = "".join(
        f'<div class="step"><h4>{esc(h)}</h4><p>{rich(p)}</p></div>' for h, p in items
    )
    return f'<div class="steps">{body}</div>'


def plain(*items):
    return '<ul class="plain">' + "".join(f"<li>{rich(i)}</li>" for i in items) + "</ul>"


def table(headers, rows):
    head = "".join(f"<th>{esc(h)}</th>" for h in headers)
    body = "".join(
        "<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows
    )
    return (
        f'<div class="table-wrap"><table><thead><tr>{head}</tr></thead>'
        f"<tbody>{body}</tbody></table></div>"
    )


def empty(title, desc):
    return f'<div class="empty"><strong>{esc(title)}</strong>{esc(desc)}</div>'


def notice(text, warn=False):
    cls = "notice warn" if warn else "notice"
    return f'<div class="{cls}">{INFO}<p>{rich(text)}</p></div>'


def page(meta):
    """meta: slug, title, h1, sub, icon, tags[(text, klass)], notices[html], sections[html]"""
    tags = "".join(
        f'<span class="tag {k}">{esc(t)}</span>' if k else f'<span class="tag">{esc(t)}</span>'
        for t, k in meta.get("tags", [])
    )
    doc = f"""<!DOCTYPE html>
<html lang="zh-CN">

<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#141d26">
	<meta name="description" content="{html.escape(meta['sub'])}">
	<link rel="shortcut icon" href="../favicon.ico">
	<link rel="stylesheet" href="./page.css">
	<title>{esc(meta['title'])} · Yang</title>
	<script>
		/* 这些页面可能被 wenjian/xt.html 的 iframe 嵌进去。
		   iframe 里的相对路径会解析成 wenjian/pages/xxx，是 404；
		   而且点「返回首页」只换右侧子页、左侧侧边框还留着。
		   所以检测到自己是被嵌进去的，就让最外层窗口接管导航。 */
		(function () {{
			var framed = false;
			try {{ framed = window.top !== window.self; }} catch (e) {{ framed = true; }}
			if (!framed) return;
			function bind() {{
				var links = document.querySelectorAll('a.back, .foot a');
				for (var i = 0; i < links.length; i++) {{
					links[i].addEventListener('click', function (ev) {{
						ev.preventDefault();
						try {{ window.top.location.href = '../shouye.html'; }}
						catch (e) {{ window.open('../shouye.html', '_blank'); }}
					}});
				}}
			}}
			if (document.readyState === 'loading') {{
				document.addEventListener('DOMContentLoaded', bind);
			}} else {{
				bind();
			}}
		}})();
	</script>

</head>

<body>
	<header class="topbar">
		<div class="topbar-inner">
			<a class="back" href="../shouye.html">{BACK}<span>返回首页</span></a>
			<nav class="crumb" aria-label="面包屑">
				<span>首页</span><span class="sep">/</span><b>{esc(meta['h1'])}</b>
			</nav>
		</div>
	</header>

	<main class="page">
		<div class="hero">
			<div class="badge"><img src="../img/png/{esc(meta['icon'])}" alt="" width="54" height="54"></div>
			<div>
				<h1>{esc(meta['h1'])}</h1>
				<p>{esc(meta['sub'])}</p>
				<div class="tagline">{tags}</div>
			</div>
		</div>

		{''.join(meta.get('notices', []))}
		{''.join(meta.get('sections', []))}
	</main>

	<footer class="foot">
		Yang · 个人导航 &nbsp;·&nbsp; <a href="../shouye.html">返回首页</a>
	</footer>
</body>

</html>
"""
    with open(os.path.join(OUT, meta["slug"] + ".html"), "w", encoding="utf-8") as f:
        f.write(doc)
    return meta["slug"] + ".html"


# ============================================================
# 页面数据
# ============================================================

PAGES = []

# ---------- 我的博客 ----------
PAGES.append(dict(
    slug="blog", title="我的博客", h1="我的博客", icon="AppStore.png",
    sub="记录前端学习路线、随手写的笔记，以及一些折腾过程的复盘。",
    tags=[("随笔", ""), ("前端", ""), ("工程化", "")],
    notices=[notice(
        "博客正文仍在整理中。下方列出的是已经可以直接打开的板块；"
        "还没写完的会明确标注「待补」，不会用空链接占位。")],
    sections=[
        section("已开放板块", grid(
            entry("前端学习路线", "从 HTML/CSS 到框架与工程化的完整学习顺序，含每个阶段的验收标准。",
                  "../Web/前端完整路线/路线图.md", "已整理"),
            entry("HTML / CSS 解析笔记", "标签合集、语法与选择器速查，适合边写边查。",
                  "../Web/HTML+CSS解析/标签合集.md", "已整理"),
            entry("HTML & CSS 练习模板", "20 组由易到难的手写练习，从注册表单到响应式布局。",
                  "../Web/HTML&&CSS练习模板/A1.注册表单html/index.html", "可直接运行"),
        )),
        section("待补板块", grid(
            entry("JavaScript 专题", "事件循环、闭包、原型链、异步编程的成体系梳理。", None, "规划中", "amber"),
            entry("React / Vue 对比", "同一个需求在两套框架下的实现差异与取舍。", None, "规划中", "amber"),
            entry("TypeScript 实践", "类型体操之外，真正影响可维护性的那部分用法。", None, "规划中", "amber"),
        )),
        section("写作原则", plain(
            "宁可标注未完，也不留 <code>href=\"#\"</code> 的假链接。",
            "每篇笔记要有可运行的最小示例，而不是只贴代码片段。",
            "踩坑复盘必须写清「当时以为是什么 / 实际是什么 / 怎么定位到的」。",
        )),
    ],
))

# ---------- 我的云盘 ----------
PAGES.append(dict(
    slug="cloud", title="我的云盘", h1="我的云盘", icon="iCloud-Drive.png",
    sub="个人文件的统一存放点：文档、备份、共享资料。",
    tags=[("文件同步", ""), ("版本保留", ""), ("配额 2TB", "")],
    notices=[notice(
        "<b>这里是导航页，不承载文件内容。</b>云盘服务需要登录后才能访问，"
        "把地址写进来即可；仓库里不会存放任何账号凭据。")],
    sections=[
        section("常用入口", grid(
            entry("云盘网页版", "在浏览器里浏览、上传、分享文件。", None, "待填写地址", "amber"),
            entry("桌面同步客户端", "本机与云端双向同步，支持选择同步目录。", None, "待填写地址", "amber"),
            entry("共享链接管理", "查看自己发出的外链，及时回收过期分享。", None, "待填写地址", "amber"),
        )),
        section("目录约定", table(
            ["目录", "用途", "保留策略"],
            [
                ["<code>/docs</code>", "合同、证件扫描件等长期留存材料", "永久"],
                ["<code>/backup</code>", "系统与站点配置备份", "保留最近 12 份"],
                ["<code>/media</code>", "照片与视频原始文件", "永久，按年分目录"],
                ["<code>/tmp</code>", "临时中转，可随时清理", "30 天自动清理"],
            ],
        )),
        section("把地址接进来", steps(
            ("找到服务地址", "登录云盘后台，复制访问域名（通常是 https:// 开头）。"),
            ("替换占位链接", "在 <code>pages/cloud.html</code> 里把 <code>entry(...)</code> 的第三个参数填上真实地址。"),
            ("本地验证", "打开页面点一下卡片，确认新标签页能正常打开且未要求重新登录。"),
        )),
    ],
))

# ---------- 音乐 ----------
PAGES.append(dict(
    slug="music", title="音乐", h1="音乐", icon="Music.png",
    sub="常听的歌单、本地曲库，以及几个可以安静写代码的背景音场景。",
    tags=[("在线曲库", ""), ("本地播放", ""), ("无损", "on")],
    notices=[notice(
        "音乐版权属于各平台，此页只做跳转入口，不托管也不转存任何音频文件。")],
    sections=[
        section("在线平台", grid(
            entry("网易云音乐", "歌单最全，适合按场景找灵感。", "https://music.163.com", "官方站点"),
            entry("QQ 音乐", "曲库覆盖广，版权相对完整。", "https://y.qq.com", "官方站点"),
            entry("Spotify", "推荐算法与跨设备续播体验好。", "https://open.spotify.com", "官方站点"),
        )),
        section("本地曲库", grid(
            entry("家庭 NAS 音乐库", "局域网内直连，无需外网带宽。", None, "待填写地址", "amber"),
            entry("本地播放器", "桌面端播放本地无损文件，支持独占输出。", None, "按需安装", "amber"),
        )),
        section("专注场景建议", table(
            ["场景", "类型", "建议时长", "说明"],
            [
                ["写代码 / 调试", "纯器乐、Lo-fi", "60–90 分钟", "有歌词会明显干扰阅读代码"],
                ["读文档 / 学习", "白噪音、雨声", "25 分钟一轮", "配合番茄钟效果更好"],
                ["整理文件", "轻电子", "30 分钟", "节奏稳定，适合机械性工作"],
            ],
        )),
    ],
))

# ---------- 相册 ----------
PAGES.append(dict(
    slug="photos", title="相册", h1="相册", icon="Photos.png",
    sub="按时间与地点归档的照片库，支持原图与缩略图分离加载。",
    tags=[("按年归档", ""), ("原图备份", "on"), ("人脸聚类", "")],
    notices=[notice(
        "<b>隐私提示：</b>照片属于高敏感数据。相册服务的访问地址请使用带鉴权的内网入口，"
        "不要把公网可读的直链放在导航页上。", warn=True)],
    sections=[
        section("相册入口", grid(
            entry("全部照片（按时间）", "最新的在前，支持按年月快速跳转。", None, "待填写地址", "amber"),
            entry("精选相册", "经过挑选、可作为壁纸或分享用的几十张。", None, "待填写地址", "amber"),
            entry("手机自动备份", "拍摄后自动上传原图，保留 EXIF。", None, "待开启", "amber"),
        )),
        section("归档规则", table(
            ["项目", "规则", "原因"],
            [
                ["目录结构", "<code>年份/月份/日期-事件</code>", "时间与事件双维度可检索"],
                ["文件命名", "保留原文件名，不批量改名", "避免破坏时间戳与重复检测"],
                ["存储", "原图一份 + WebP 缩略图一份", "浏览快，归档不损画质"],
                ["清理", "连拍只留最清晰的，其余归档到 <code>/_burst</code>", "节省空间又不误删"],
            ],
        )),
    ],
))

# ---------- 视频 ----------
PAGES.append(dict(
    slug="videos", title="视频", h1="视频", icon="Videos.png",
    sub="影视资料库与播放入口，按清晰度和体积分级存放。",
    tags=[("1080p 为主", ""), ("硬解播放", "on"), ("字幕外挂", "")],
    notices=[notice(
        "此页仅提供播放与整理入口。请在合法授权范围内使用影视资源。")],
    sections=[
        section("播放入口", grid(
            entry("影视库（NAS）", "通过 DLNA / SMB 在电视与电脑上直接播放。", None, "待填写地址", "amber"),
            entry("在线视频平台", "追更与临时观看，不需要下载。", "https://www.bilibili.com", "官方站点"),
            entry("弹幕与字幕站", "下载外挂字幕，解决内嵌字幕翻译不理想的问题。", "https://subhd.tv", "第三方站点"),
        )),
        section("转码与存储策略", table(
            ["环节", "做法", "收益"],
            [
                ["入库", "统一转 H.264 / AAC 封装 MP4", "几乎所有设备都能直接播"],
                ["多设备", "保留一份 720p 轻量版", "手机与平板播放不卡顿"],
                ["字幕", "外挂 SRT，文件名与视频一致", "可随时替换，不影响画面"],
                ["清理", "看完 90 天后归档到冷存储", "主盘只放正在看的"],
            ],
        )),
    ],
))

# ---------- 迅雷 ----------
PAGES.append(dict(
    slug="thunder", title="迅雷", h1="迅雷", icon="Thunder.png",
    sub="远程下载入口与离线任务管理，负责把资源拉回本地。",
    tags=[("远程下载", ""), ("离线任务", ""), ("限速管理", "")],
    notices=[notice(
        "远程下载需绑定账号，<b>不要把账号密码或令牌写进仓库</b>。"
        "正确做法是在服务端存凭据，前端只做跳转。", warn=True)],
    sections=[
        section("入口", grid(
            entry("迅雷远程下载面板", "添加任务、查看进度、管理已完成文件。", None, "待填写地址", "amber"),
            entry("迅雷网页版", "临时下载小文件时用，不需要装客户端。", "https://pan.xunlei.com", "官方站点"),
            entry("下载完成后归档目录", "任务完成后自动移动到媒体库对应目录。", "../pages/files.html", "见文件管理"),
        )),
        section("下载规范", steps(
            ("先判断来源", "优先选官方或已验证的分享，避免带捆绑安装包的可执行文件。"),
            ("限制带宽", "白天限速，避开视频会议与远程桌面时段，避免互相抢占。"),
            ("落盘位置", "系统盘只放临时文件，大文件一律落到数据盘 <code>/data/dl</code>。"),
            ("完成后处理", "校验哈希 → 移动到媒体库 → 清理临时目录，三步走完再删除任务。"),
        )),
        section("常见问题", table(
            ["现象", "可能原因", "处理方式"],
            [
                ["任务长期 0%", "种子无做种 / 源站限流", "换源；或改用离线下载"],
                ["速度忽高忽低", "路由器 QoS 抢占", "在路由器上给下载机留出固定带宽"],
                ["完成后文件损坏", "硬盘坏道 / 断电", "重新校验哈希，必要时换盘并做 SMART 检测"],
            ],
        )),
    ],
))

# ---------- 下载 ----------
PAGES.append(dict(
    slug="downloads", title="下载管理", h1="下载管理", icon="Downloads.png",
    sub="集中管理所有下载器的任务与归档规则，避免文件散落各地。",
    tags=[("统一归档", ""), ("哈希校验", "on"), ("自动分类", "")],
    notices=[notice(
        "所有下载器共用一套落盘规则，才能真正做到「下完就能找到」。")],
    sections=[
        section("下载器入口", grid(
            entry("迅雷远程", "主要用于 HTTP / BT 资源。", "./thunder.html", "站内页面"),
            entry("qBittorrent / Transmission", "PT 与长期种子，适合挂机。", "./bt.html", "站内页面"),
            entry("系统包管理器缓存", "<code>apt</code> / <code>npm</code> / <code>pip</code> 的缓存目录统一指向数据盘。",
                  None, "待填写地址", "amber"),
        )),
        section("统一落盘规则", table(
            ["类型", "目标目录", "保留期限"],
            [
                ["影视资源", "<code>/data/media/video</code>", "看完后 90 天转冷存储"],
                ["软件安装包", "<code>/data/soft</code>", "保留最新两个版本"],
                ["文档资料", "<code>/data/docs</code>", "永久"],
                ["临时文件", "<code>/data/tmp</code>", "7 天自动清理"],
            ],
        )),
        section("下载完成后必做", plain(
            "比对官方提供的 <code>SHA-256</code>，不一致直接删除重下，不要尝试修复。",
            "可执行文件先查签名，再放进隔离目录试运行一次。",
            "压缩包先看一眼目录结构再解压，避免解出一堆散落文件污染当前目录。",
        )),
    ],
))

# ---------- 设置 ----------
PAGES.append(dict(
    slug="settings", title="设置", h1="设置", icon="Settings.png",
    sub="本站与服务端的配置说明：主题、隐私、性能开关都集中在这里看。",
    tags=[("站点偏好", ""), ("隐私", "off"), ("性能", "")],
    notices=[notice(
        "设置项按「改一次、长期有效」来设计。凡是需要每次手动调整的，"
        "说明默认值没选对，应该改成默认。")],
    sections=[
        section("站点偏好", table(
            ["项目", "当前行为", "如何修改"],
            [
                ["内外网切换", "记住上次选择，存在浏览器 <code>localStorage</code>",
                 "改动 <code>js/index.js</code> 里的 <code>STORAGE_KEY</code>"],
                ["动效强度", "自动跟随系统「减少动态效果」设置", "系统设置里开关即可，无需改代码"],
                ["图标入场", "错峰淡入，最长延迟 0.35 秒", "调 <code>css/style.css</code> 中 <code>iconIn</code> 的 delay"],
            ],
        )),
        section("隐私与安全", plain(
            "本站为纯静态页面，不设置 Cookie、不接入第三方统计脚本。",
            "<code>wenjian/js/hm.js</code> 是早年遗留的百度统计脚本，已在本轮修复中移除引用。",
            "登录页仅作为习惯性入口，<b>真正的访问控制必须在服务端做</b>，详见 <a href=\"./about.html#access\">关于本站</a>。",
        )),
        section("性能开关", table(
            ["手段", "作用", "代价"],
            [
                ["<code>loading=\"lazy\"</code>", "首屏只加载 3 个图标，其余滚动时再取", "几乎无"],
                ["CSS 只留用到的动画", "样式体积从 78KB 降到 8KB", "无"],
                ["去掉 <code>background-attachment: fixed</code>", "避免整屏重绘", "背景不随滚动固定"],
                ["<code>prefers-reduced-motion</code>", "尊重用户系统偏好", "无"],
            ],
        )),
    ],
))

# ---------- 管理文件 ----------
PAGES.append(dict(
    slug="files", title="管理文件", h1="管理文件", icon="FontExplorer-X.png",
    sub="文件服务与目录规范：网页端浏览、批量重命名、跨盘同步。",
    tags=[("网页端浏览", ""), ("SMB / WebDAV", "on"), ("快照", "")],
    notices=[notice(
        "<b>不要直接暴露目录列表到公网。</b>文件服务应只在内网开放，或通过带鉴权的反向代理访问。", warn=True)],
    sections=[
        section("访问方式", grid(
            entry("WebDAV 网页端", "浏览器直接浏览与上传，适合临时取文件。", None, "待填写地址", "amber"),
            entry("SMB 共享", "在资源管理器里映射为网络驱动器，日常最顺手。", None, "待填写地址", "amber"),
            entry("SFTP", "命令行与自动化脚本使用，可配合密钥登录。", None, "待填写地址", "amber"),
        )),
        section("目录命名规范", table(
            ["层级", "规则", "示例"],
            [
                ["一级", "全小写英文，按用途划分", "<code>docs / media / backup / tmp</code>"],
                ["二级", "业务名或年份", "<code>docs/2026</code>"],
                ["文件名", "日期前缀 + 说明，不含空格", "<code>2026-03-01-站点配置备份.tar.gz</code>"],
                ["禁止", "中文路径混用、超长文件名、<code>新建文件夹(2)</code>", "—"],
            ],
        )),
        section("安全底线", plain(
            "关闭匿名访问，所有共享目录要求账号鉴权。",
            "定期做快照，至少保留最近 7 天的可回滚点。",
            "删除操作走「先移动到 <code>/trash</code>，7 天后再真删」的流程。",
        )),
    ],
))

# ---------- 管理路由器 ----------
PAGES.append(dict(
    slug="router", title="管理路由器", h1="管理路由器", icon="Podcats.png",
    sub="家庭网络中枢：出口线路、DHCP、端口映射与限速策略。",
    tags=[("双出口", ""), ("DHCP 保留", ""), ("端口映射", "off")],
    notices=[notice(
        "<b>端口映射是内网安全的最大风险点。</b>每加一条映射，就等于在公网上开了一扇门。"
        "非必要不开；确需外网访问时优先走 VPN 或内网穿透并加二次鉴权。", warn=True)],
    sections=[
        section("管理入口", grid(
            entry("路由器管理后台", "查看实时流量、线路状态与终端列表。", None, "仅在局域网内访问", "amber"),
            entry("爱快云平台", "在外网查看设备在线状态与告警。", "./ikuai.html", "站内页面"),
            entry("交换机 / AP 管理", "无线信道、漫游与 VLAN 划分。", None, "待填写地址", "amber"),
        )),
        section("网络安全自查清单", steps(
            ("改掉默认口令", "管理后台的默认账号密码必须更换，且不要与其他站点复用。"),
            ("关闭远程管理", "除非确有必要，公网方向的 Web / SSH 管理全部关闭。"),
            ("收紧端口映射", "逐条复核现有映射，删掉已经不再使用的规则。"),
            ("隔离 IoT 设备", "摄像头、扫地机等设备单独 VLAN，与内网主机互通但隔离访问。"),
            ("定期更新固件", "路由固件漏洞是内网被入侵的常见入口，至少每季度检查一次。"),
        )),
        section("常见内网地址", table(
            ["设备类型", "默认网段", "说明"],
            [
                ["路由器", "<code>192.168.1.1</code>", "以实际配置为准，建议固定"],
                ["NAS", "<code>192.168.1.10</code>", "在 DHCP 里做静态保留"],
                ["下载机", "<code>192.168.1.11</code>", "与媒体库同盘，便于本地播放"],
                ["监控 NVR", "<code>192.168.1.20</code>", "单独 VLAN，禁止外网直连"],
            ],
        )),
    ],
))

# ---------- 爱快云 ----------
PAGES.append(dict(
    slug="ikuai", title="爱快云", h1="爱快云", icon="iCloud-Drive.png",
    sub="路由器厂商提供的云端管理平台，用于外网查看设备状态。",
    tags=[("云端管理", ""), ("设备告警", ""), ("内网专用", "local")],
    notices=[notice(
        "该入口属于<b>内网资源</b>：关掉首页右上角的「内网」开关后，这里列出的地址不可达。")],
    sections=[
        section("入口", grid(
            entry("爱快云官网", "登录后在「网络管理」里查看所有设备。", "https://yun.ikuai8.com", "官方站点"),
            entry("本地管理后台", "局域网内直接访问，不依赖厂商云端。", None, "待填写内网地址", "amber"),
        )),
        section("提醒设置建议", table(
            ["事件", "建议动作", "原因"],
            [
                ["设备离线", "立即告警", "可能是停电或线路故障"],
                ["流量突增", "每小时汇总", "避免频繁打扰"],
                ["固件更新", "每周汇总", "及时修补漏洞"],
            ],
        )),
    ],
))

# ---------- BT ----------
PAGES.append(dict(
    slug="bt", title="BT 下载", h1="BT 下载", icon="Transmission.png",
    sub="Transmission / qBittorrent 远程管理，适合长时间挂机做种。",
    tags=[("远程管理", ""), ("限速规则", ""), ("仅内网", "local")],
    notices=[notice(
        "BT 客户端是常见攻击面：曾多次出现远程管理未鉴权导致被入侵的案例。"
        "务必设置强口令、关闭公网 WebUI，并保留 Windows 防火墙规则。", warn=True)],
    sections=[
        section("管理入口", grid(
            entry("Transmission WebUI", "轻量、稳定，长期挂机首选。", None, "待填写内网地址", "amber"),
            entry("qBittorrent WebUI", "队列与分类管理更细致。", None, "待填写内网地址", "amber"),
        )),
        section("安全配置要点", table(
            ["项目", "推荐值", "说明"],
            [
                ["WebUI 端口", "非默认端口", "默认 9091 是最先被扫描的目标"],
                ["访问来源", "仅局域网 / 白名单", "不要开放到公网"],
                ["鉴权", "强口令 + HTTPS", "即使在内网也不要用空密码"],
                ["做种限额", "按上传量或时长", "避免长期占用全部上行带宽"],
            ],
        )),
        section("常见问题", plain(
            "端口不可达：检查路由器映射与系统防火墙是否同时放行。",
            "下载快但上传为 0：多数是运营商封了入站连接，属正常现象。",
            "空闲时占满 CPU：多半在哈希校验，可放到夜间执行。",
        )),
    ],
))

# ---------- 监控系统 ----------
PAGES.append(dict(
    slug="nvr", title="监控系统", h1="监控系统", icon="FaceTime.png",
    sub="摄像头与录像机（NVR）的查看入口，以及隐私与存储策略说明。",
    tags=[("实时预览", ""), ("录像回放", ""), ("高敏感", "off")],
    notices=[notice(
        "<b>监控画面属于高敏感数据。</b>摄像头与 NVR 必须隔离在独立 VLAN，"
        "禁止任何形式的公网直连或端口映射；外网查看请走 VPN。", warn=True)],
    sections=[
        section("查看入口", grid(
            entry("NVR 网页端", "多画面预览与录像回放，需要账号登录。", None, "待填写内网地址", "amber"),
            entry("手机端（内网）", "在家时通过局域网 App 查看，不经过第三方云。", None, "仅内网", "amber"),
            entry("录像归档目录", "定时导出的关键片段，存放在文件服务上。", "./files.html", "站内页面"),
        )),
        section("部署安全基线", steps(
            ("先隔离网络", "摄像头与 NVR 接入独立 VLAN，只允许 NVR 出站，禁止摄像头主动外联。"),
            ("改掉默认凭据", "厂商默认口令是最大的漏洞来源，全部替换为独立强口令。"),
            ("关闭云服务", "出厂默认开启的 P2P / 云转发功能一律关闭，改走本地或 VPN。"),
            ("限制访问来源", "后台只允许固定内网网段访问，白名单之外直接拒绝。"),
            ("确认存储容量", "按码率估算：单路 2Mbps 录 30 天约 650GB，提前规划。"),
        )),
        section("隐私提示", plain(
            "摄像头不要对准邻居门窗、公共走廊等涉及他人隐私的区域。",
            "共享回放片段前，先确认画面中没有无关人员与敏感信息。",
            "定期检查在线设备列表，发现陌生访问立即改口令并排查。",
        )),
    ],
))

# ---------- 关于本站 ----------
PAGES.append(dict(
    slug="about", title="关于本站", h1="关于本站", icon="AppStore.png",
    sub="这是一个纯静态的个人导航站：没有后端、没有统计脚本、没有追踪。",
    tags=[("静态站点", "on"), ("零第三方脚本", "on"), ("GitHub Pages", "")],
    notices=[notice(
        "本站所有页面都是静态 HTML/CSS/JS，可以直接部署到任意静态托管。"
        "因此<b>它不构成任何安全边界</b>——隐藏页面不等于保护资源。", warn=True)],
    sections=[
        section("站点结构", table(
            ["路径", "作用", "说明"],
            [
                ["<code>index.html</code>", "入口页", "霓虹流光边框 + 本地口令校验"],
                ["<code>shouye.html</code>", "导航主页", "内网 / 外网两套入口，可切换"],
                ["<code>pages/*.html</code>", "功能说明页", "首页每个图标对应一个独立页面"],
                ["<code>wenjian/</code>", "软件宝库", "环形放射菜单，系统 / 文件 / 网络等分类"],
                ["<code>Web/</code>", "前端学习资料", "练习模板、路线图、语法笔记"],
            ],
        )),
        section("本次修复了什么", plain(
            "<b>特效全部失效</b>的原因：<code>css/style.css</code>、<code>css/styles2.css</code>、<code>js/index.js</code> "
            "三个文件在提交时被企业加密软件（SafeNet / Esafenet）加密，浏览器读到的是二进制乱码，"
            "于是样式与脚本整体失效、内外网开关完全没反应。现已重写为纯文本。",
            "去掉 780 行从未被使用的 Animate.css 关键帧，样式体积从 78KB 降到约 9KB。",
            "去掉 Google Fonts 阻塞式 <code>@import</code>，内网 / 断网环境不再卡顿数秒。",
            "移除遗留的百度统计脚本 <code>wenjian/js/hm.js</code> 及其引用。",
            "修正失效图片路径 <code>./imag/png/Downloads.png</code> → <code>./img/png/Downloads.png</code>。",
            "删除 <code>indexddd.html</code>（一份独立的表白互动页，与本站无关，且会干扰访问路径）。",
        )),
        section("访问控制该怎么真正做", (
            '<div id="access"></div>'
            + steps(
                ("认清定位", "静态站点上任何「密码门」都可以被查看源码绕过。它的作用只是挡住随手点进来的人，不是安全措施。"),
                ("敏感内容不要放这里", "云盘、监控、文件服务的地址可以放；账号、令牌、内网明文口令绝对不要放。"),
                ("用服务端鉴权", "真正需要保护的服务，在反向代理层做 Basic Auth / OAuth，或只允许 VPN 网段访问。"),
                ("开源仓库即公开", "推到 GitHub 的内容要当作已经公开。历史提交里的密码即使删除也能从提交历史找回。"),
                ("内网资源只在内网可达", "首页的「内网」入口本质是同一份静态页面。真正的隔离靠网络层：内网域名只在内网 DNS 里解析。"),
            )
        )),
        section("浏览器兼容", table(
            ["特性", "最低版本", "降级行为"],
            [
                ["<code>backdrop-filter</code>", "Chrome 76 / Safari 9", "顶栏退化为半透明纯色"],
                ["CSS <code>gap</code>（flex）", "Chrome 84 / Safari 14.1", "图标间距略紧，布局不乱"],
                ["<code>crypto.subtle</code>", "全现代浏览器", "非 HTTPS / 非 localhost 下不可用，会给出提示"],
                ["<code>prefers-reduced-motion</code>", "全现代浏览器", "老浏览器忽略，动画照常"],
            ],
        )),
    ],
))

# ============================================================
if __name__ == "__main__":
    made = [page(p) for p in PAGES]
    print("生成 %d 个页面：" % len(made))
    for m in made:
        print("  pages/" + m)
