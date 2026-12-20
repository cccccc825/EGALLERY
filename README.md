# 文艺复兴艺术家图鉴 · Rinascimento

一个纯静态的文艺复兴艺术网站：25 位大师、142 幅传世名画、6 个历史分期、66 个时间线节点。
原生 HTML / CSS / JavaScript，零依赖、零构建、无任何外部网络请求，下载即可离线打开，也可直接托管到 GitHub Pages。

## 页面一览

| 页面 | 说明 |
| --- | --- |
| `index.html` | 首页：可翻转的「随机名片」，从 142 幅画作中随机抽取（一轮内不重复），翻面看画作解读 |
| `artists.html` | 艺术家名录：按 6 个分期筛选，支持关键词搜索 |
| `artist.html?id=<艺术家id>` | 艺术家专页：生平、绘画风格、奇闻异事、代表作列表 |
| `timeline.html` | 交互式时间线：从 1267 年乔托到 1614 年格列柯，66 个节点 |
| `gallery.html` | 名画长廊：142 幅作品，按画家 / 分期浏览，点击放大灯箱 |
| `about.html` | 资料与说明：分期介绍、使用方式、图片来源声明 |

## 目录结构

```
.
├── index.html          首页
├── artists.html        艺术家名录
├── artist.html         艺术家专页（按 ?id= 渲染）
├── timeline.html       时间线
├── gallery.html        名画长廊
├── about.html          资料与说明
├── assets/
│   ├── css/
│   │   ├── style.css   全站样式
│   │   └── fonts.css   自托管字体声明
│   ├── js/
│   │   ├── data.js     全部内容数据：ARTISTS / PERIODS / TIMELINE
│   │   ├── app.js      各页面渲染、翻名片、筛选、灯箱
│   │   └── search.js   全站搜索
│   ├── fonts/          26 个 woff2 子集字体文件（Cinzel / EB Garamond / Cormorant Garamond）
│   └── img/            167 张图片：142 幅画作 + 25 张肖像（长边 ≤ 1100px 的 WebP，单张约 30–300KB）
├── .nojekyll           让 GitHub Pages 跳过 Jekyll 处理，原样发布静态文件
└── README.md
```

## 部署到 GitHub Pages

1. 在 GitHub 新建一个 **Public** 仓库，例如 `renaissance`。
2. 把本目录里的**全部文件与 `assets` 文件夹**上传到仓库根目录（网页端 *Add file → Upload files* 直接拖入，或用下方命令行推送）。
   仓库根目录下应当能直接看到 `index.html`，**不要**再多套一层文件夹。
3. 打开仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，Branch 选 `main`、目录选 `/(root)`，点击 **Save**。
4. 等待 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

> 提示：GitHub 网页端一次最多上传 100 个文件、单文件不超过 25MB；本站共 200+ 个文件，建议用 GitHub Desktop（File → Add local repository → Publish repository）或下面的命令推送。
>
> 如果仓库名正好是 `<你的用户名>.github.io`，访问地址就是 `https://<你的用户名>.github.io/`。
> 站内所有链接与资源都使用相对路径，因此放在仓库根目录、任意子路径或绑定自定义域名都能正常工作。

命令行推送：

```bash
cd renaissance
git init
git add .
git commit -m "Renaissance artists site"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

## 本地预览

- 直接双击 `index.html` 即可打开；
- 或在本目录执行 `python -m http.server 8000`，然后访问 `http://localhost:8000/`。

## 修改内容

所有文案与作品数据都集中在 `assets/js/data.js`：

- `ARTISTS`：25 位艺术家，字段包括 `id / name / en / years / born / period / portrait / life / style / anecdotes[] / works[]`；
- `PERIODS`：6 个分期（前奏·黎明、早期、盛期、威尼斯画派、北方文艺复兴、样式主义）；
- `TIMELINE`：66 个历史节点。

改完保存刷新即可，无需构建。新增画作时把图片放进 `assets/img/`，在对应艺术家的 `works` 里加一条 `{ title, en, year, img, medium, size, museum, desc }`。

## 素材来源与声明

- **画作与肖像**：来自 WikiArt 收录的公共领域（Public Domain）馆藏作品图像，仅用于学习与展示，已转码为适合网页的 WebP（长边 ≤ 1100px），兼顾清晰度与加载速度。
- **字体**：Cinzel、EB Garamond、Cormorant Garamond，均以 SIL Open Font License 1.1 授权，已做子集化并自托管在 `assets/fonts/`。
- **文字内容**：为本项目整理撰写，欢迎用于学习交流。
