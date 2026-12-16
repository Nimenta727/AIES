# 2026-12-16 23:11 — 动态 Schema 修复与 CDN 发布

## 真机证据

23:10:35：HTTP/2 SSL MITM 成功、Siri iPad 27.3.0 请求 /v1/sessions/responses、AIES REQUEST_ENTER，随即 UNSUPPORTED_SCHEMA；没有观察到 MODEL_REQUEST_START。23:10:37：jsDelivr 返回固定提交 e131a98 的 application/javascript。这证明流量匹配和旧脚本加载成功，当前明确的阻塞在请求格式判断，具体触发哪个旧 schema 分支尚未知。未记录私人问题或网络标识。

## 改动

- 参考 Siri-LLM detectRequest 动态 content_property，允许安全正文键；请求响应 schema 的 required 和 properties 做有界本地适配（基础元数据使用中性默认值，特定内容仍拒绝），不再仅许可固定三字段。额外字段与复杂约束并不保证完全支持。
- 首问与续聊保留单 Hook、来源标记、原先 Key 安全存储；非文本和工具/操作/凭据类型继续拒绝，不向 DeepSeek 发送 schema 或元数据。
- 新模块启用 HTTP/2 MITM，仅指定原千问域名；不写入 DIRECT / PROXY 分流规则，默认脚本地址采用已观测可用的 CDN，固定新引擎提交 530ff7d476fb3bdea46b3cfc419b4dbfa2c37caf。
- 静态 node --check 通过；未使用真实 API Key 或发起模型调用、抓包、新版本真机测试。新 CDN 提交的边缘传播仍未独立验证。

## 下一步

- 用户正常 Siri 使用后只看固定日志：REQUEST_ENTER → SCENE_SIRI → MODEL_REQUEST_START → DEEPSEEK_OK；出现更具体拒绝码时，依照已有结构调整，不猜测全局路由。
- 若 DeepSeek 成功而原生 UI 仍拒绝响应，再按已公开协议维护 SSE，不扩大拦截域名或自动回退千问。
