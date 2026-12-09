/* ============================================================
   软件门户 · 数据
   ------------------------------------------------------------
   只改这个文件就能维护整站，不需要懂 HTML。

   每条记录：
     name   软件名
     cat    分类（要和 CATS 里的某一项一致）
     desc   一句话说明，说清「它是干嘛的」
     tags   标签，见下方 TAG_CLASS 里的键
     url    下载/官网地址；留 null 就显示「待填写」
     mark   图标里的字母标记（可选，默认取名字首字）

   替换 url 的写法：url: "https://example.com/download"
   ============================================================ */

var CATS = [
	["系统", "装系统、做启动盘、驱动与运行库"],
	["工具", "日常必备的小工具"],
	["开发", "编辑器、IDE、运行环境"],
	["网络", "下载、远程、内网穿透"],
	["影音", "播放、转码、字幕"],
	["图形", "看图、截图、图像编辑"],
	["安全", "杀毒、加密、密码管理"],
	["运维", "NAS、监控、服务器管理"]
];

var TAG_CLASS = {
	"Windows": "win",
	"开源": "oss",
	"免费": "oss",
	"付费": "paid",
	"跨平台": "",
	"绿色版": ""
};

var APPS = [
	/* ---------- 系统 ---------- */
	{
		name: "Rufus",
		cat: "系统",
		desc: "把 ISO 写进 U 盘做启动盘，速度比多数同类快，支持 UEFI 与 GPT。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "R"
	},
	{
		name: "Ventoy",
		cat: "系统",
		desc: "U 盘里放多个 ISO，启动时选哪个进哪个，不用反复重写。",
		tags: ["Windows", "开源"],
		url: null,
		mark: "V"
	},
	{
		name: "微PE工具箱",
		cat: "系统",
		desc: "国内常用的维护 PE，分区、备份、修复系统都能做。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "PE"
	},
	{
		name: "MAS 激活脚本",
		cat: "系统",
		desc: "开源的 Windows / Office 激活脚本，命令行一条指令完成。",
		tags: ["Windows", "开源"],
		url: "https://massgrave.dev/",
		mark: "M"
	},
	{
		name: "DirectX 修复工具",
		cat: "系统",
		desc: "补齐游戏和视频软件常缺的 DirectX 组件，报错少一半。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "DX"
	},
	{
		name: "Visual C++ 运行库合集",
		cat: "系统",
		desc: "一次性装齐 2005–2022 各版本 VC++ 运行库，解决「缺少 dll」。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "VC"
	},

	/* ---------- 工具 ---------- */
	{
		name: "Everything",
		cat: "工具",
		desc: "秒级全盘文件名搜索，比系统搜索快两个数量级。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "E"
	},
	{
		name: "7-Zip",
		cat: "工具",
		desc: "开源压缩解压，7z 格式压缩率很高，无广告。",
		tags: ["Windows", "开源"],
		url: null,
		mark: "7z"
	},
	{
		name: "PowerToys",
		cat: "工具",
		desc: "微软官方增强套件：窗口布局、批量重命名、颜色拾取、快速启动。",
		tags: ["Windows", "开源"],
		url: "https://learn.microsoft.com/zh-cn/windows/powertoys/",
		mark: "PT"
	},
	{
		name: "Snipaste",
		cat: "工具",
		desc: "截图后能贴回屏幕当参考层，写代码对照设计图很顺手。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "S"
	},
	{
		name: "AutoHotkey",
		cat: "工具",
		desc: "用几行脚本把重复操作绑成快捷键，老牌自动化工具。",
		tags: ["Windows", "开源"],
		url: "https://www.autohotkey.com/",
		mark: "AHK"
	},

	/* ---------- 开发 ---------- */
	{
		name: "VS Code",
		cat: "开发",
		desc: "轻量编辑器加插件生态，前端和脚本语言的主力。",
		tags: ["跨平台", "免费"],
		url: "https://code.visualstudio.com/",
		mark: "VS"
	},
	{
		name: "Git",
		cat: "开发",
		desc: "版本控制，仓库拉取提交推送都靠它。装完记得配 user.name / user.email。",
		tags: ["跨平台", "开源"],
		url: "https://git-scm.com/",
		mark: "G"
	},
	{
		name: "Node.js",
		cat: "开发",
		desc: "JavaScript 运行时，前端构建和后端脚本都依赖它。建议装 LTS 版。",
		tags: ["跨平台", "开源"],
		url: "https://nodejs.org/zh-cn",
		mark: "N"
	},
	{
		name: "Python",
		cat: "开发",
		desc: "装的时候务必勾选 Add to PATH，否则命令行里找不到 python。",
		tags: ["跨平台", "开源"],
		url: "https://www.python.org/downloads/",
		mark: "Py"
	},
	{
		name: "IntelliJ IDEA",
		cat: "开发",
		desc: "Java 开发主流 IDE，社区版免费够用，旗舰版支持更多语言。",
		tags: ["跨平台", "付费"],
		url: "https://www.jetbrains.com/idea/download/",
		mark: "IJ"
	},
	{
		name: "Docker Desktop",
		cat: "开发",
		desc: "本机跑容器，环境隔离省去「我这能跑」的扯皮。",
		tags: ["跨平台", "免费"],
		url: "https://www.docker.com/products/docker-desktop/",
		mark: "D"
	},

	/* ---------- 网络 ---------- */
	{
		name: "Motrix",
		cat: "网络",
		desc: "开源下载器，支持 HTTP / BT / 磁力，界面干净。",
		tags: ["跨平台", "开源"],
		url: "https://motrix.app/",
		mark: "M"
	},
	{
		name: "qBittorrent",
		cat: "网络",
		desc: "老牌 BT 客户端，无广告，支持 RSS 与远程 Web 控制。",
		tags: ["跨平台", "开源"],
		url: "https://www.qbittorrent.org/",
		mark: "qB"
	},
	{
		name: "WinSCP",
		cat: "网络",
		desc: "Windows 上的 SFTP / SCP 客户端，拖拽传文件，能存会话。",
		tags: ["Windows", "开源"],
		url: "https://winscp.net/",
		mark: "WS"
	},
	{
		name: "MobaXterm",
		cat: "网络",
		desc: "SSH 客户端带图形化 SFTP 和 X11，运维连多台机器方便。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "MX"
	},
	{
		name: "Tailscale",
		cat: "网络",
		desc: "组虚拟内网，不在同一局域网也能直连 NAS 和家里的机器。",
		tags: ["跨平台", "免费"],
		url: "https://tailscale.com/download",
		mark: "T"
	},

	/* ---------- 影音 ---------- */
	{
		name: "VLC",
		cat: "影音",
		desc: "什么格式都能放，实在不行还有它。自带网络串流。",
		tags: ["跨平台", "开源"],
		url: "https://www.videolan.org/vlc/",
		mark: "V"
	},
	{
		name: "PotPlayer",
		cat: "影音",
		desc: "Windows 上的播放器，硬件解码好，字幕和音轨切换顺手。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "P"
	},
	{
		name: "HandBrake",
		cat: "影音",
		desc: "开源转码工具，把大文件压小、统一格式都靠它。",
		tags: ["跨平台", "开源"],
		url: "https://handbrake.fr/",
		mark: "H"
	},
	{
		name: "OBS Studio",
		cat: "影音",
		desc: "录屏和直播，多场景切换，免费且插件多。",
		tags: ["跨平台", "开源"],
		url: "https://obsproject.com/",
		mark: "OBS"
	},

	/* ---------- 图形 ---------- */
	{
		name: "IrfanView",
		cat: "图形",
		desc: "极轻量的看图工具，批量改名和转换格式很快。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "IV"
	},
	{
		name: "GIMP",
		cat: "图形",
		desc: "开源图像编辑器，修图、抠图、简单排版都能顶。",
		tags: ["跨平台", "开源"],
		url: "https://www.gimp.org/downloads/",
		mark: "G"
	},
	{
		name: "Inkscape",
		cat: "图形",
		desc: "开源矢量绘图，做 SVG 图标和流程图比位图工具合适。",
		tags: ["跨平台", "开源"],
		url: "https://inkscape.org/",
		mark: "I"
	},

	/* ---------- 安全 ---------- */
	{
		name: "KeePassXC",
		cat: "安全",
		desc: "离线密码库，一个主密码管所有账号，不依赖云。",
		tags: ["跨平台", "开源"],
		url: "https://keepassxc.org/download/",
		mark: "K"
	},
	{
		name: "VeraCrypt",
		cat: "安全",
		desc: "创建加密磁盘，放敏感资料；卸载后未解密就打不开。",
		tags: ["跨平台", "开源"],
		url: "https://www.veracrypt.fr/",
		mark: "VC"
	},
	{
		name: "火绒安全",
		cat: "安全",
		desc: "国产杀毒里比较克制的一个，没有弹窗广告和捆绑。",
		tags: ["Windows", "免费"],
		url: null,
		mark: "火"
	},

	/* ---------- 运维 ---------- */
	{
		name: "RustDesk",
		cat: "运维",
		desc: "开源远程桌面，可自建中继，不想走第三方服务器时用它。",
		tags: ["跨平台", "开源"],
		url: "https://rustdesk.com/zh/",
		mark: "RD"
	},
	{
		name: "Synology Assistant",
		cat: "运维",
		desc: "局域网内查找群晖设备、装 DSM、做网络唤醒。",
		tags: ["跨平台", "免费"],
		url: null,
		mark: "SA"
	},
	{
		name: "Frigate",
		cat: "运维",
		desc: "开源的 NVR，接入摄像头做人形识别，和 Home Assistant 好配合。",
		tags: ["开源", "免费"],
		url: "https://frigate.video/",
		mark: "F"
	}
];
