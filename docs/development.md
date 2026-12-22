[返回首页](../README.md) · [图文规则](guide.md) · [更新记录](changes.md)

# 运行与项目结构

## 直接运行

**同屏离线**　下载并完整解压项目，双击根目录的 `index.html`。它会打开 `src/index.html?local=1`。保留整个 `src/` 文件夹，游戏运行时需要其中的脚本、样式、卡图和声音。

**本地联机**　需要 Node.js 22 或更高版本，无需安装第三方依赖。在仓库根目录执行以下命令。

```sh
node src/server.js
```

打开 [本机大厅](http://localhost:8080/) 或 [本机同屏模式](http://localhost:8080/?local=1)。在 `src/` 目录中也可以使用 `npm start`。多人联机需要 Node.js 服务处理房间和同步请求，单独托管静态页面只能使用同屏玩法。

| 路径 | 内容 |
| --- | --- |
| [src/index.html](../src/index.html) · [app.js](../src/app.js) | 游戏入口、选牌和操作界面 |
| [engine.js](../src/engine.js) · [market.js](../src/market.js) | 回合、计分、纪元、契约、集市与任务 |
| [lobby.js](../src/lobby.js) · [online.js](../src/online.js) | 等候室、邀请、准备与重连 |
| [server.js](../src/server.js) · [match.cjs](../src/match.cjs) | 房间管理、行动校验和轮抽锁定 |
| [projection.js](../src/projection.js) · [wire.js](../src/wire.js) | 每位玩家可见的桌面和增量同步 |
| [guard.cjs](../src/guard.cjs) | 请求检查和频率限制 |
| [i18n.js](../src/i18n.js) | 中英文切换 |
| [src/assets/](../src/assets/) | 卡牌、背景、契约图和本地音频数据 |
| [archive/](../archive/) | 历史原型、备用图片和旧规则书。现行玩法见[图文规则](guide.md)。 |

## 联机服务

- 入口位于 `src/`。使用单个 Node.js 进程，默认端口为 `8080`。可通过 `HOST`、`PORT` 指定监听地址与端口。`GET /healthz` 可检查服务是否已启动。
- 房间默认写入 `src/.rooms/`。可用 `STARGAZING_DATA` 指向独立持久化目录。Azure App Service 默认使用 `/home/data/stargazing`。不要提交房间数据、玩家存档或环境变量文件。
- 房间状态在单进程内排队写入。扩展到多个实例前，需要另行解决共享状态、写入顺序和跨实例通知。
- 联机时，每台设备只接收公开桌面与本人私有信息。浏览器保存座位凭据，房间号或昵称不能代替凭据。邀请链接不含私人房间的口令。

## 断线与房间保留

短暂断线时会自动重试。请用原设备和原浏览器返回同一房间。不要在游戏结束前清除站点数据。需要离线玩家选牌、行动或确认时，对局会等待其重连。

| 房间状态 | 处理方式 |
| --- | --- |
| 等候室 | 主动退出即让座。仍有人在线时，离线座位约 2 分钟后可释放。全员离线的等候室约保留 30 分钟。 |
| 对局进行中 | 暂离保留座位。全员离线后，未结束的对局约保留 24 小时。 |
| 对局结束 | 结果保留 10 分钟。所有人共享同一个倒计时，刷新不会延长。 |

## 同屏存档

换版本或移动文件夹前，先在原版点「导出存档」。用新版进入同屏模式，再点「导入存档」。浏览器可能按文件路径隔离自动存档。若旧版已被替换，可从 [10 月版快照](https://github.com/stedocom-ai/game/tree/0d095e083868644366efa6d78edeb80410b21eb7) 找到当时的文件。

同屏存档包括所有玩家的私密手牌，进行中的对局请勿公开分享。联机房间由服务器保存，不能导入同屏存档。

## 声音素材

页头可切换完整演出、简短演出或关闭演出。「音效与音量」支持试听、替换音色、调整总音量和单项音量。点击特写或按 Esc 可以跳过。重播战报不会再次结算。

陨石撞击和格挡使用以下三段 Freesound 录音，项目记录的许可为 CC0 1.0。其他音效由程序合成。

| 场景 | 录音 | 作者 |
| --- | --- | --- |
| 撞击 | [Stone crash](https://freesound.org/people/discofield/sounds/711657/) | discofield |
| 碎裂 | [Strong Debris](https://freesound.org/people/Nox_Sound/sounds/554148/) | Nox_Sound |
| 格挡 | [Heavy Metal Impact 2](https://freesound.org/people/magnuswaker/sounds/614063/) | magnuswaker |
