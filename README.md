<p align="center"><img src="docs/icon.svg" width="64" alt=""></p>
<h1 align="center">陶仙居扫码点单</h1>

[手机点单](https://taoxianju.citygenius.top/m?table=A03) · [数命平台总站](https://hub.citygenius.top/) · [演示视频](https://c.wss.ink/f/rmkdqoehmei)（有效至 2026 年 12 月 26 日） · [架构图](docs/architecture.png)

![陶仙居扫码点单架构图](docs/architecture.png)

## 多人同时访问

购物车按页面分开保存，订单汇入同一后厨。请用不同桌号试单，改价和售罄由一人操作，变更会影响所有顾客。提交后若未看到回执，请先向后厨核对，避免重复下单。

## 顾客点单

顾客用微信扫桌码，点单页带入桌号。可以直接看菜单，也可以问“老人小孩吃，不辣，怎么搭配？”再选堂食或打包。长辈大字版放大菜名和价格，提交前可听取已点清单。

## 后厨接单

[店主后台](https://taoxianju.citygenius.top/) · [后厨接单](https://taoxianju.citygenius.top/?tab=kitchen)

顾客提交后，后厨页面自动收到小票，列出桌号、菜品、份数和口味备注。门店的目标是从扫码到收单不超过 1 分钟，可在手机和后厨屏幕上同步计时。

## 菜单与价格

店主可调整菜单、单价和在售状态。新订单按提交时的菜单计价，已售罄的菜品不能下单。示例菜单中，两份 18 元的招牌面加一份 3 元的小食，合计 39 元。

## 操作截图

[顾客点单](docs/screenshots/01.png) · [长辈大字版](docs/screenshots/02.png) · [核对订单](docs/screenshots/03.png) · [下单回执](docs/screenshots/04.png) · [后厨与菜单](docs/screenshots/05.png)

## 本地运行

使用 Python 3.12，在仓库根目录执行：

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
bash start.sh
```

打开[本地页面](http://127.0.0.1:4191/m?table=A03)。运行单元测试用 `pytest`，检查代码用 `ruff check .`。

[交互架构图](docs/architecture.html) · [网页](web/) · [接口](server/) · [业务规则](engine/) · [测试](tests/)
