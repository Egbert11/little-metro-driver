# 海外地铁数据

当前快照覆盖东京、大阪、首尔、新加坡、香港、台北、伦敦、巴黎、柏林、纽约、华盛顿、多伦多、墨西哥城、圣保罗、莫斯科、伊斯坦布尔、迪拜、曼谷、新德里、雅加达，共 20 城、220 条线路和 5,071 个站点记录。线路数按导入源中的运营线路/分支统计，不代表各城市统一口径的官方线路总数。

## 来源与处理

- 多数城市使用 [Citylines 公共交通线路数据](https://www.citylines.co/data)，以线路和站点坐标生成线路快照。部分源数据没有明确站序，生成脚本按站点坐标推断顺序；站序和分支可能需要后续按运营方地图复核。
- 东京、新加坡、纽约、华盛顿、多伦多、迪拜和圣保罗使用 GTFS 静态数据。GTFS 镜像目录来自 [Mobility Database](https://mobilitydatabase.org/)，纽约数据来自 [MTA GTFS feed](https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip)。多伦多完整官方 feed 为 [TTC GTFS（mdb-732）](https://mobilitydatabase.org/feeds/gtfs/mdb-732)，包含 5、6 号线；两线分别于 2026 年 2 月和 2025 年 12 月载客运营，依据 [TTC 线路 6 公告](https://www.ttc.ca/news/2025/December/Line-6-Finch-West-officially-opened-to-customers-December-7) 和 [Metrolinx 线路 5 公告](https://www.metrolinx.com/en/news/line-5-eglinton-now-open)。
- 柏林数据取自 [VBB 数据集说明](https://unternehmen.vbb.de/en/digital-services/datasets/) 所提供的开放时刻表生态及其 `vbb-lines`、`vbb-stations` 数据包；只导入 U-Bahn U1–U9。
- 导入时优先采用英文站名；没有英文名的站点按脚本规则转写为拉丁字符。非中国城市的到站、下站和欢迎播报使用英语。

## 重新生成

需要 Python 3 和网络连接：

```bash
python -m pip install -r scripts/requirements-world-metro.txt
python scripts/build-world-metro-data.py
```

脚本会覆盖 `src/logic/data/international-routes.json`。Mobility Database 的 `latest.zip` 和 npm `latest` 都会随上游更新，重新生成的快照可能改变；提交前应检查线路数量、站序、站名、运营状态和来源许可。

Citylines 快照中的推断站序不是运营方公布的时刻表顺序。各城市的线路覆盖范围也会受源数据系统分类影响，例如机场接驳、轻轨、单轨和在建线路是否纳入，需按项目范围人工核对。
