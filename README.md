<p align="center"><img src="docs/icon.svg" width="64" alt=""></p>
<h1 align="center">陶仙居扫码点单</h1>

顾客在桌边选好面和口味，后厨直接收到带桌号的小票，店主改价也不用重印桌码。

[▶ 在线体验](https://taoxianju.citygenius.top/m?table=A03) · [🏠 数命平台总站](https://hub.citygenius.top/) · 演示视频：待补

## 对照赛题

### #17 · 要做什么

| 要求 | 实现方式 | 状态 |
| --- | --- | :---: |
| 顾客微信扫码，问菜单、听推荐、下单（堂食或打包） | 桌码指向 `/m?table=A03`，手机网页按桌号点餐，支持询问搭配、堂食和打包。未在微信内实扫计时。 | ⚠️ |
| 订单自动发给后厨（打印或消息） | `POST /api/orders` 按在售菜单计价，落单后通过 `new_order` 事件通知后厨。 | ✅ |
| 店主在后台改菜单和价格、标记售罄 | 菜单台调用 `PATCH /api/admin/menu/{item_id}`，可调整价格和售罄状态。 | ✅ |

### 验收标准

| 标准 | 分值 | 实测证据 |
| --- | ---: | --- |
| 从扫码到后厨收单 ≤1 分钟 | 30 | `python tests/test_acceptance.py --only 17` 已核对后厨小票。微信扫码至收单是否在 60 秒内，需双端计时。 |
| 下单金额和菜单价格完全一致 | 25 | A05 桌 2 份 TXJ-01 加 1 份 TXJ-05，合计 3,900 分，即 39 元。 |
| 售罄、改价即时生效 | 20 | 测试改价后新单按 2,000 分计；已售罄的 TXJ-02 被拒绝。 |
| 老人也会用 | 15 | 有大字版，清淡需求测试返回至少 2 道推荐；未做老年用户实测。 |
| 说明完整 | 10 | 专项测试通过，覆盖 8 项示例菜单、推荐、价格和小票。 |

### 双端试单

将手机可访问的点单链接制成二维码，手机打开桌码链接，选择堂食或打包；另一窗口打开[后厨接单](http://127.0.0.1:4191/?tab=kitchen)。记录扫码时间和新单出现时间，核对桌号、数量及总价。若手机不在运行服务的电脑上，请用手机可达的地址。

## 架构

![陶仙居扫码点单架构图](docs/architecture.png)

- 前端：`web/index.html` 和原生 JavaScript 共用菜单数据，`/m` 为顾客端，`/` 为店主端。
- 后端：FastAPI + Uvicorn，`engine/ordering_agent.py` 计算价格；后厨通过 `EventSource` 订阅 `/api/kitchen/stream`。
- 存储：`data/taoxianju.db` 是 SQLite 数据库，菜单、订单和明细均以整数分计价。
- 模型：OpenDesign 的 `deepseek-v4.1-flash-eco` 可为已筛好的菜品写推荐理由，价格和库存由程序决定。

[下载交互架构图](docs/architecture.html)（保存后用浏览器打开）

## 快速开始

使用 Python 3.12，在仓库根目录执行：

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python tests/test_acceptance.py --only 17
bash start.sh
```

打开 [本地工作台](http://127.0.0.1:4191/m?table=A03)。端口可用 `PORT` 调整。

配置项见 [.env.example](.env.example)。可在运行脚本前设置 `HOST`、`PORT`、`OPENDESIGN_API_KEY`、`OPENDESIGN_BASE_URL`、`SAIG_OFFLINE`。不配置在线模型也能运行门店业务。

## 目录结构

<details>
<summary>展开两层源码目录（省略依赖、缓存和构建产物）</summary>

```text
.
├── .env.example
├── .gitignore
├── README.md
├── docs/
│   ├── architecture.html
│   ├── architecture.png
│   └── icon.svg
├── engine/
│   ├── __init__.py
│   ├── db.py
│   ├── membership.py
│   ├── ordering_agent.py
│   └── voice_bookkeeping.py
├── env.example
├── fixtures/
│   └── voice_cases_15.json
├── hub-plugin/
│   └── agents/
├── requirements.txt
├── server/
│   └── app.py
├── shared/
│   └── taoxianju.schema.json
├── start.sh
├── tests/
│   └── test_acceptance.py
└── web/
    ├── app.js
    ├── index.html
    ├── photos/
    └── styles.css
```

</details>

## 合规与红线

- **不写“最正宗”“第一”等极限词，不写功效类说法**：示例菜单有用词回归测试；推荐只围绕在售菜品生成，服务端检查用词。店主新增文案仍需人工核对。

## 截图

当前仓库未收录演示截图。可按上面的步骤在本地工作台复现。
