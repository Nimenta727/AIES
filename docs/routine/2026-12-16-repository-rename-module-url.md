# 2026-12-16 23:00 — 仓库更名后的安装入口修复

## 原因与改动

- 原仓库 Nimenta727/Apple-Intelligence-Exchange-Secure API 返回 Moved Permanently。通过账号仓库列表核实相同 repository ID 1462303812 的当前仓库为 Nimenta727/AIES，public。
- 当前 main 原仍保留旧仓库名的 raw script-path；更新至 https://raw.githubusercontent.com/Nimenta727/AIES/e131a98de68fc2abadf2bf77ee1cedc04908a23c/scripts/aies_deepseek_v1.js 。当前模块安装入口同时更新为 https://raw.githubusercontent.com/Nimenta727/AIES/main/shadowrocket/AIES-DEEPSEEK-V1.sgmodule 。
- 同步当前安装文档、中英文首页、变更记录及 v1 静态模块检查。历史模块与协议引擎保持不变。

## 结果与下一步

- 核对新仓库模块和固定提交脚本均可通过已连接 GitHub 读取；未验证 Shadowrocket 真机执行及匿名网络下载。用户此前反馈无 AIES 标记，旧脚本地址是确定需要修正的问题，但不是已经证明唯一根因。
- 删除旧 URL 来源的模块并从新 URL 安装；如仍无 AIES 入口日志，再依据实际模块加载状态及网络路径定位，不盲目扩大 MITM 或改写全局路由。
