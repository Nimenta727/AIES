# 2026-12-17 00:39 — HTTP/1.1 MITM 本地响应传输兼容

## 证据

用户实际日志 00:38:09.043 MODEL_REQUEST_START；00:38:10.362 DEEPSEEK_OK；00:38:10.363 SSE_READY 和 RESPONSE_SUBMIT；随后脚本上下文结束。用户明确确认 Siri 仍无法获得回答。HTTP/2 MITM 已协商成功，但这些脚本状态不证明响应数据已实际由 Shadowrocket 送达 Siri。随后 CDN 更新错误不阻止此轮已运行的脚本。

[Shadowrocket News 测试版记录](https://t.me/s/ShadowrocketNews?before=1412) 中 2.2.81 (3146) 修复 HTTP/2 early response body 丢弃、3149 修复 HTTP/2 rewrite/script 状态。不能据此断言用户当前版本仍有该缺陷；用户版本和构建号尚未知。

## 变更

默认推荐模块 h2 从 true 改为 false，以 HTTP/1.1 MITM 路径作为最小可逆兼容措施；仍保留仅 prod-yabuli.qianwen.com 的 HTTPS 解密域名和已发布 75769c3 SDK-free 脚本，不改变 API Key、DeepSeek API、CDN 固定版本、分流或 SSE 编码。该设定可能影响当前配置中的其他 MITM 域名的 HTTP/2 行为，可恢复 true。未运行 API 或设备测试。

## 下一步

正常使用时确认实际协商为 HTTP/1.1 并查看 Siri 是否显示来源标记；如不能触发或仍无回答，恢复 h2=true。检查 Shadowrocket 版本与实际响应日志；若仍不显示，需要安全地取得客户端要求的 schema 字段结构和本地响应交付证据，不再反复猜测 SSE 元数据，也不未经同意让真实用户问题先发给千问。
