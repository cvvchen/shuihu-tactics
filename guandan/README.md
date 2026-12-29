# 雅集掼蛋

[进入游戏](https://cvvchen.github.io/shuihu-tactics/guandan/)

## 维护范围

掼蛋只使用本目录。仓库根目录的 `index.html` 是水浒战棋的独立入口，更新掼蛋时请保留它。两款游戏共享同一 GitHub Pages 站点，推送到 main 会触发整站发布。

- `index.html` 和 `style.css` 负责牌桌布局和外观。
- `game.js` 管理牌型判定、回合、升级、进还贡和三个难度的电脑策略。
- `ui.js` 负责操作、音效和本地续局。存档键为 `yaJiGDv1`，升级存档格式时应兼容旧版本。
- `lake.jpg` 和 `faces.jpg` 分别是背景和头像。引用本目录资源请使用相对路径。

## 发布与回滚

在仓库根目录运行 `python3 -m http.server 8000`，浏览器打开 `http://localhost:8000/guandan/`。检查发牌、难度切换、提示出牌及刷新续局。发布时只提交 `guandan/`，等待 Pages 工作流成功后，分别检查游戏入口和水浒首页。

回滚时在最新 main 上执行 `git restore --source=<掼蛋正常版本的提交号> -- guandan/`，确认差异仅在此目录内，再提交并推送。不要重置整个分支。
