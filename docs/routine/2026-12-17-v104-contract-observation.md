# 2026-12-17 00:44 — v1.0.4 有界响应契约观察

## 证据

用户 00:43:35–36 真机日志：HTTP/1.1 MITM，VERSION_103，MODEL_REQUEST_START、DEEPSEEK_OK、SSE_READY、RESPONSE_SUBMIT；00:43:36.955 Shadowrocket 打印 send early response to client，用户仍确认 Siri 无回答。因此 HTTP/1.1 没有解决原生显示，需区分实际响应 schema 和客户端语义检查；不能断言唯一根因。原截图含认证头，未复制或提交原始日志。

## 修改

- v1.0.4 只新增 SCHEMA_CONTRACT、SCHEMA_FIELD、SCHEMA_OUTPUT_MISSING，输出有界的响应正文键、声明字段名、类型、必填标志及基础约束；敏感命名脱敏，枚举仅数量、const 仅存在性。不记录用户输入、输出、认证头、请求体或 schema 描述与默认值。不传输这些诊断信息。
- 仍使用同一 DeepSeek API、SSE 编码、会话处理、HTTP/1.1 MITM 和固定 CDN，无千问推理回退。当前版本只是定位增强，不宣称 Siri UI 修复。
- 更新固定脚本提交 644684759cad802981958e8283a6ed2fb0d79817、安装说明、版本与模块。node --check 已通过；未发起 API 或设备实验。

## 下一步

正常问一次即可从常规日志读取上述固定字段结构；不要发送 Authorization、X-Private-Access-Token 或整份 HTTP/1.1 日志。确认缺失的原生字段后才设计确切兼容输出。若字段均匹配仍不显示，将需独立核实实际返回协议及状态，不未经用户同意发送真实问题给千问。
