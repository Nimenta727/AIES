# 2026-12-16 23:50 — v1.0.3 原生文本 SSE 对齐

## 已确认的设备现象

用户截图：23:50:06.942 MODEL_REQUEST_START，23:50:08.086 DEEPSEEK_OK，间隔约 1.144 秒；CDN 固定提交 530ff7d 下载成功。用户确认 Siri 显示无法获得回答。旧版 log 在 encode 之前，不能将 DEEPSEEK_OK 解释为 UI 或 early response 成功。

历史 v0.7 也发生过已生成 SSE 但 Siri UI 无回答，见 [真机故障归档](2026-11-20-11-25-v07-synthetic-sse-real-device-failure.md)。不能把这次失败归因于 API Key、DNS 或模型本身。未看到足以明确唯一原生拒绝源的系统日志。

## 源码对比与修改

对照 [Siri-LLM siri.mjs](https://github.com/githubdulong/Script/blob/master/BabyBackup/siri-llm/src/siri.mjs)、[main.mjs](https://github.com/githubdulong/Script/blob/master/BabyBackup/siri-llm/src/main.mjs)、[providers.mjs](https://github.com/githubdulong/Script/blob/master/BabyBackup/siri-llm/src/providers.mjs) 及 [util done.mjs](https://github.com/NSNanoCat/util/blob/main/lib/done.mjs)。上游的 Shadowrocket 结束适配也是 $done(object)，所以不随意更换其外层响应格式。

- 先前 v1.0.2 动态填充未知 required 元数据且把整个 JSON 任意切成 40 字符；Siri-LLM 按正文转义分块、随后单独输出固定的文本元数据尾帧。本版对齐此行为，删掉未获验证的元数据中性值生成。保留动态正文键、拒绝工具类输入及文本上游限制。客户端若确实要求额外属性，仍可能拒绝，尚非通用 schema 合约实现。
- 继续对话 URL 对齐 DeepSeek provider 的 https://chat.deepseek.com，Cache-Control 对齐 no-cache，摘要保持简洁标题、来源标记保留在正文。保持原生 session/response/choice 事件骨架。
- 本地构造后检查可解析 JSON 和正文一致性；固定日志 VERSION_103、SSE_READY、RESPONSE_SUBMIT、SSE_BUILD_FAILED、RESPONSE_SUBMIT_FAILED。不打印请求、回答、ID、密钥或原始 schema。
- 固定 CDN 脚本提交 75769c3055612358ed0c4028a721052583e745d7；保留用户已经打通的 HTTP/2 MITM 和单 request hook，无静默千问回退或额外网络域名。
- node --check 通过；未执行真实 API 或真机实验，没有证据证明某个差异就是唯一失败原因。Siri-LLM 的正式文字真机记录主要为 Surge/Loon；Shadowrocket 有第三方成功反馈但非本机验收。

## 下一步

正常使用并确认 VERSION_103 > DEEPSEEK_OK > SSE_READY > RESPONSE_SUBMIT 后是否有 Siri 可见正文及来源标记。若已提交仍无法显示，不再盲目重复调格式；需确定系统要求的响应元数据或 Shadowrocket 交付路径。保留原有网络设置和安全约束。
