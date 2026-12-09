# primeyoung.github.io

个人导航站：登录门 → 主页（内网 / 外网两套入口）→ 各功能页。

## 目录结构

```
index.html            登录门（纯前端）
shouye.html           主页，内外网切换
css/
  styles2.css         登录页样式
  style.css           主页样式
js/
  login.js            登录校验（SHA-256 摘要）
  index.js            内外网切换、指针光斑、点击反馈
pages/
  build_pages.py      14 个功能页的生成脚本（数据驱动，改这里而不是改 HTML）
  page.css            功能页统一样式
  *.html              生成产物
wenjian/
  index.html          「小熊的藏宝库」环形放射菜单
  css/tooldesk.css    宝库样式
  js/tooldesk.js      环形菜单 + 背景粒子（零依赖）
  xt.html             系统镜像页（Vue）
  html/               镜像子页与设备页
```

## 改内容时的正确姿势

- 功能页的文案、链接、表格在 `pages/build_pages.py` 的 `PAGES` 里改，
  然后跑 `python pages/build_pages.py` 重新生成。直接改 `pages/*.html`
  会在下次生成时被覆盖。
- 入口卡片的 `entry(标题, 描述, 链接, 状态, 颜色)`：第三个参数传 `None`
  会渲染成「待填写地址」的灰色卡片，连通后填上真实地址即可。

## 关于「登录」这件事，必须说清楚

`index.html` 的账号密码校验**只是页面门面，不是安全边界**。

- 校验逻辑和摘要都跑在浏览器里，任何人打开 DevTools 就能看到、跳过；
- 直接访问 `shouye.html`、`pages/*.html`、`wenjian/` 下的文件完全不需要登录；
- 这些文件都在公开仓库里，GitHub Pages 会把它们原样发给任何访问者。

所以：**不要往这个仓库放任何真实账号、密码、内网地址、令牌、私钥。**
`js/login.js` 里的 `AUTH.hash` 是占位值 `DEMO_REPLACE_ME`，需要自己算一个
摘要替换，用法见文件内注释。

如果确实需要「外人看不到」，只有三条路，都跟前端无关：

1. 把站点放到内网，只通过 VPN / 内网 DNS 访问；
2. 前面挂一层会鉴权的反向代理（Nginx `auth_basic`、OAuth2 Proxy、Cloudflare Access）；
3. 把敏感内容放到需要登录的后端服务里，静态站只放公开的导航。

## 已修掉的历史问题

- **特效全失效**：多个 css/js 文件在提交时被企业加密软件（SafeNet/Esafenet）
  加密，浏览器读到的是二进制。已全部改写为明文。
- `wenjian/` 原依赖 `jq22.com` 的 jQuery 1.10.2 和百度统计，外部域名早失效，
  内网环境更不可能加载。已改成本地 `wenjian/js/jquery-1.11.1.min.js`。
- `wenjian/html/device/*.html` 里写死了 `D:\app_box\images\...` 本机路径和
  `/images/...` 根路径，部署后必然破图。已改为相对路径。
- `wenjian/html/home.html` 引用的 `./icos/*.png` 目录在仓库中不存在，
  已改用已有的 iconfont 图标和 `img/png/` 图片。
- 主页图标的 `loading="lazy"` 导致首屏后半数图标空白，已改为 `eager`。
- 删除了与站点无关的 `indexddd.html`（表白页）和百度统计脚本。
- 内页步骤文字里的 `<code>` 被 HTML 转义成字面量显示，已改用白名单还原。

## 本地预览

```bash
python -m http.server 8765
# 打开 http://127.0.0.1:8765/
```

不要直接双击 HTML 打开，`file://` 协议下相对路径和部分 API 行为与线上不一致。
