# 2026-12-17 00:55 — v1.1.0 原生 SSE 占位会话重构

## 证据
- 用户 00:53:44 与 00:53:53 的 v1.0.5 日志均显示 DEEPSEEK_OK、SCHEMA_OUTPUT_VALID（content、summary、isRequestingUserInput）、SSE_READY、RESPONSE_SUBMIT、send early response to client，Siri 仍无回答。
- 历史 v0.6 原生响应重写至少一次实际展示 DeepSeek 标记；纯合成会话的 v0.7 与 v1.0.x 未解决这次 UI 故障。
- 参考公开 SAIR 的原生会话响应重写思路；本项目不直接放行真实请求。用户明确同意固定无隐私占位句方案。

## 改动
- 两阶段同一固定 CDN 引擎；请求阶段真实文本送 DeepSeek，校验 JSON 契约，再发送重建的千问占位请求（Reply with OK.）；仅保留必要的协议、原千问认证元数据，不转发真实问题、历史、工具说明或 DeepSeek Key。
- 响应阶段事务关联使用独立标识或同 URL 与精确客户端开始时间，拒绝不明确匹配；保留原生会话/响应/选择标识与事件顺序，替换支持的文本增量和全部结束快照，拒绝未知协议/失败响应，不回退显示千问正文。
- 延续 DeepSeek 模型、密钥及 h2=false；更新安装说明、模块、版本、文档检查和本地清理脚本。
- 新增存储 AIES_V11_NATIVE_SESSIONS 和 AIES_V11_NATIVE_TRANSACTIONS，均有界逻辑过期；不额外加密。钩子缺失或网络绕行不在保证范围内。
- 本地 JS 语法检查、无网络模拟验证成功：占位请求不包含原问题及工具信息、关联标签/时间匹配、拒绝重复响应、保留原生 ID、正文替换和响应头清理。未进行真实 API 或设备实验。

## 下一步
- 真机首轮查看 NATIVE_PLACEHOLDER_FORWARD、NATIVE_TX_TAG_MATCH / NATIVE_TX_START_MATCH、NATIVE_SSE_REWRITTEN，最终以 Siri 实际显示回答为验收。
- 若失败，以固定错误状态判断占位请求是否被服务端接受、SSE 是否完整提供、关联元数据是否存在，而非再次改动 API 或猜测会话 ID。
- 首问成功后验证同一 session 追问与 Compose。不要分享原始 HTTP 认证头或敏感内容。
