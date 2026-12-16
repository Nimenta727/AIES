# 2026-12-17 00:49 — v1.0.5 修复实测 Siri strict schema

## 已确认的设备证据

用户 00:48:43、00:48:59 的 v1.0.4 AIES 日志：SCHEMA_CONTRACT 指明 contentKey=content、type=object、strictProperties=true、required=[content,summary,isRequestingUserInput]、propertyCount=3。SCHEMA_FIELD 表明 content/summary 是 string，isRequestingUserInput 是 boolean|null。DEEPSEEK_OK，随后 SCHEMA_OUTPUT_MISSING=[isRequestingUserInput]、SSE_READY、RESPONSE_SUBMIT 与 Shadowrocket send early response to client。由旧源码验证旧版另输出了未声明 suggestions，故确有违反客户端 schema 的错误。原截图包含认证头，未提交原始截图、问题、token、session 或任何密钥。

## 修复

- 按实际请求的属性声明输出，不再默认添加未声明的 suggestions；isRequestingUserInput 在完成回答时明确 false（不是此前任意 neutral 推导的 null）。
- 保留正文 marker、summary、已知可选 suggestions/refinements/title 的兼容逻辑；strictProperties 时仅发声明字段；未知必填属性拒绝而非伪造。生成后检查缺失和额外字段，通过打印 SCHEMA_OUTPUT_VALID，若违反则停止正常 SSE 提交。此检查不等于完整 JSON Schema 验证器。
- 保留 HTTP/1.1 MITM、已通的 DeepSeek API、本地存储和会话、现有 SSE 事件序列、CDN 路由；固定新脚本版本 c738d22410265d80586ac3496657155e1639c588。
- node --check 通过。基于此次真实三字段 schema 的本地模拟回归验证精确键集合、false 布尔值、Unicode/转义正文往返、200 结构，不使用实际用户数据、网络、真实密钥或真机实验。

## 下一步

只需正常使用 Siri，检查 SCHEMA_OUTPUT_VALID、SSE_READY、RESPONSE_SUBMIT 及实际 UI 来源标识。首轮显示成功后再验证同会话追问与 Compose。若显示仍失败，需要其他原生响应外壳证据，不把“schema 字段检查通过”等同于 UI 已验收。
