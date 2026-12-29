[English](README.md) | [Русский](README.ru.md) | [**简体中文**](README.zh-CN.md)

# romantrnt <img width="56" height="56" align="middle" src="docs/readme/mascot.png" alt="">

我开发桌面工具、Web 应用和语音界面。

[↗ 关于我 · 个人网站](https://romantrnt.github.io/romantrnt/about/)

<p align="center"><img src="docs/readme/profile-reel-cut.gif" width="440" alt="公开项目插画动画：MISHKA、Metuxa、Wwatcher、ZipSearch 与 Koala。"></p>

## 公开项目

<table>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/mishka-s2s"><img src="docs/readme/phone.png" width="36" height="36" alt=""> MISHKA</a></h3>
<p><a href="https://github.com/romantrnt/mishka-s2s"><img src="https://img.shields.io/badge/Python-58636f?style=flat-square" alt="Python"></a></p>
<p>面向儿童诊所的俄语电话，带有语音游戏、故事、七个发光按键和操作员控制台。曾在 MedTravelExpo 2026 展出。</p>
<p><a href="https://romantrnt.github.io/mishka-s2s/docs/expo/">电话演示</a> · <a href="https://romantrnt.github.io/mishka-s2s/docs/expo/operator.html">操作员控制台</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/frame"><img src="docs/readme/frame.svg" width="36" height="36" alt=""> FRAME</a></h3>
<p><a href="https://github.com/romantrnt/frame"><img src="https://img.shields.io/badge/TypeScript-58636f?style=flat-square" alt="TypeScript"></a></p>
<p>部署在自有服务器上的影院：影片目录、场景导航、播放控制和个人片单。采用 Node.js 与 SQLite，并提供独立的静态演示构建。</p>
<p><a href="https://github.com/romantrnt/frame#быстрый-старт">本地运行</a> · <a href="https://github.com/romantrnt/frame/blob/main/docs/DEPLOY.md">部署说明</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/kriv"><img src="docs/readme/kriv.svg" width="36" height="36" alt=""> Kriv</a></h3>
<p><a href="https://github.com/romantrnt/kriv"><img src="https://img.shields.io/badge/C%2B%2B%20%C2%B7%20Qt%206-58636f?style=flat-square" alt="C++ · Qt 6"></a></p>
<p>在同一个原生工作空间中完成房间测量建模、约束 CAD、家具布置和材质节点编辑，并使用本地 Cycles CPU 渲染。</p>
<p><a href="https://github.com/romantrnt/kriv/releases/latest">下载</a> · <a href="https://github.com/romantrnt/kriv/blob/main/qt/README.md">操作与构建</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/metuxa"><img src="docs/readme/tux.png" width="36" height="36" alt=""> Metuxa</a></h3>
<p><a href="https://github.com/romantrnt/metuxa"><img src="https://img.shields.io/badge/C%2B%2B%20%C2%B7%20GTK-58636f?style=flat-square" alt="C++ · GTK"></a></p>
<p>将 Linux 桌面共享到 Quest 的可调整大小窗口中。原生 GTK 与 Horizon 客户端，支持局域网、USB 和私人 VPN 连接。</p>
<p><a href="https://github.com/romantrnt/metuxa/releases/latest">AppImage + APK</a> · <a href="https://github.com/romantrnt/metuxa#whats-new">连接说明</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/wwatcher"><img src="docs/readme/pop.png" width="36" height="36" alt=""> Wwatcher</a></h3>
<p><a href="https://github.com/romantrnt/wwatcher"><img src="https://img.shields.io/badge/TypeScript%20%C2%B7%20Qt-58636f?style=flat-square" alt="TypeScript · Qt"></a></p>
<p>在同一房间中一起观看：浏览器或原生应用内的同步播放、聊天和可选语音。房间服务器需自行部署；原生版本仍为候选发布版。</p>
<p><a href="https://github.com/romantrnt/wwatcher/releases/tag/v0.3.0-rc.1">原生候选版</a> · <a href="https://github.com/romantrnt/wwatcher/blob/main/DEPLOY.md">自行部署</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/object-tracking"><img src="docs/readme/tracking.svg" width="36" height="36" alt=""> Object Tracking</a></h3>
<p><a href="https://github.com/romantrnt/object-tracking"><img src="https://img.shields.io/badge/Rust%20%C2%B7%20WebAssembly-58636f?style=flat-square" alt="Rust · WebAssembly"></a></p>
<p>交互式 6DoF 跟踪研究：在遮挡条件下融合 IMU、光学与 UWB 传感器，提供 Rust/WebAssembly 仿真和三种语言的研究文档。</p>
<p><a href="https://romantrnt.github.io/object-tracking/">交互实验室</a> · <a href="https://romantrnt.github.io/object-tracking/research/">研究文档</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/zipsearch"><img src="docs/readme/zip.png" width="36" height="36" alt=""> ZipSearch</a></h3>
<p><a href="https://github.com/romantrnt/zipsearch"><img src="https://img.shields.io/badge/Python%20%C2%B7%20CLI%20%2F%20TUI-58636f?style=flat-square" alt="Python · CLI / TUI"></a></p>
<p>无需批量解压即可搜索 ZIP 内的文本、电子表格和 SQLite。通过终端界面浏览结果，或使用命令行导出。</p>
<p><a href="https://github.com/romantrnt/zipsearch#install">安装</a> · <a href="https://github.com/romantrnt/zipsearch#tui">终端界面</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="https://github.com/romantrnt/koala-clash-neutral"><img src="docs/readme/koala.png" width="36" height="36" alt=""> Koala</a></h3>
<p><a href="https://github.com/romantrnt/koala-clash-neutral"><img src="https://img.shields.io/badge/CSS-58636f?style=flat-square" alt="CSS"></a></p>
<p>Koala Neutral：为 Koala Clash 提供灰度浅色与深色主题，同时保留连接状态颜色。安装前请检查版本兼容性。</p>
<p><a href="https://github.com/romantrnt/koala-clash-neutral/releases/latest/download/neutral.css">下载 CSS</a> · <a href="https://github.com/romantrnt/koala-clash-neutral#compatibility">兼容性</a></p>
</td>
</tr>
</table>
