# AIES DeepSeek v1.1.0 安装与使用（2026-12-17）

## 当前安装

1. 关闭旧 AIES 模块及同接口冲突规则，只启用本模块的请求和响应两个钩子。
2. 已安装、完全信任 Shadowrocket MITM 根证书并开启 MITM；保留 h2=false。
3. 导入 https://raw.githubusercontent.com/Nimenta727/AIES/main/shadowrocket/AIES-DEEPSEEK-V1.sgmodule 。两个钩子固定同一个 CDN 脚本版本。
4. 已保存的 SAIRS_DEEPSEEK_API_KEY 直接沿用；如缺失，使用 [本地配置脚本](../scripts/provision_key_ONCE.js)，勿公开 Key。
5. 使用 Siri 文字问题；如系统未自动选择第三方扩展，主动唤起千问。只有两钩子正常运行时才有替换保证。

## 当前架构及隐私

- DeepSeek 使用原问题和同一会话历史；原请求不直接放行。经用户同意，千问仅接收固定占位句 Reply with OK.、重建的文本结构与必要的原千问身份认证/协议元数据，真实问题、历史、工具说明不发送千问。千问实际提供原生占位会话和 SSE 外壳，不提供最终回答正文。
- 保留原生 session/response/choice ID 和事件顺序，替换所有已支持的文本快照。不符合已知协议、关联不明确、响应失败时拒绝，不静默显示千问答案。请求与响应按独立事务标识或同 URL 与精确客户端时间匹配。
- 仅支持已识别的 Siri 文本与 Compose；其他功能不保证。模型仍使用 deepseek-flash 非思考模式。日志不输出正文、原始头部或 Key。
- 本地历史与临时事务使用 Shadowrocket 持久化存储，非额外加密，逻辑有界过期；可用 [清理脚本](../scripts/clear_key_ONCE.js) 清除 Key、旧 v1 历史与当前会话及事务。禁用模块不会自动清理。
- 整个系统并不受模块控制；钩子缺失、设备绕过代理或未选中扩展时无法保证上述行为。

## 验收状态

00:53 的 v1.0.5 真机日志已验证 DEEPSEEK_OK、SCHEMA_OUTPUT_VALID 和发送 HTTP 提前响应，仍无 Siri UI 回答。新版对照已公开的 SAIR 原生会话重写思路，不再用本地伪造会话 ID 作为成功回答。只完成本地语法和无网络模拟检查，未真机验证；千问是否接受重建的占位请求、Shadowrocket 是否能向响应脚本提供完整 SSE 及关联元数据，仍待实际设备确认。

日志顺序：VERSION_110 → MODEL_REQUEST_START → DEEPSEEK_OK → NATIVE_PLACEHOLDER_FORWARD → NATIVE_TX_TAG_MATCH 或 NATIVE_TX_START_MATCH → NATIVE_SSE_REWRITTEN。最后应确认 Siri 实际显示 DeepSeek 标记，不能仅凭日志宣布成功。截图请遮挡 Authorization、X-Private-Access-Token 等凭据。

[本次维护记录](routine/2026-12-17-v110-native-placeholder-carrier.md)

---

## v1.0.x 历史记录（不再适用当前安装与行为）

# AIES DeepSeek v1.0.5 安装与使用（2026-12-16）

本版是面向国行 Apple 智能第三方扩展的 **DeepSeek 专用** Shadowrocket 适配器。它不是对 Siri 系统路由的修改，也不支持全部 Apple Intelligence 功能。

## 安装（仅一个模块）

1. Shadowrocket 中关闭或删除历史 AIES 模块 60–64、旧 REJECT 规则及其他会拦截同一千问接口的模块。
2. 确认 Shadowrocket 的 MITM 根证书已安装并在 iOS 设置中完全信任；MITM 功能已开启，模块的 hostname 只包括 prod-yabuli.qianwen.com。
3. 在配置 → 模块中，从 URL 添加：
   
   https://raw.githubusercontent.com/Nimenta727/AIES/main/shadowrocket/AIES-DEEPSEEK-V1.sgmodule

   该模块自动拉取固定提交的引擎，不需要手动安装 JS 到 Script 文件夹。
4. 如果以前写入的 API Key 仍在 Shadowrocket 本地存储，不需要再次配置。否则下载 [provision_key_ONCE.js](../scripts/provision_key_ONCE.js)，只在设备临时副本中替换占位符，通过 Shadowrocket 本地脚本测试执行一次，然后移除含真实 Key 的临时文件；不要把 Key 粘贴到模块 URL、仓库或日志。
5. 启用 AIES DeepSeek v1.0.5，保留系统千问扩展的设置。在 Siri 中正常提问；如果系统没有自动选择扩展，用“请问千问……”唤起。无须运行协议探针。

## 行为

- Siri 首问与 session-scoped 追问共用唯一请求钩子。本地生成正确的 session/response/choice 外壳，沿用原生 model 标识作为协议兼容字段；实际上只请求 DeepSeek。Siri 系统品牌可能仍显示千问。
- 对话按 URL 的 session ID 恢复近期历史；不使用全局“上次提问”。没有历史时只回答当前问题，记录固定状态码。支持线性续聊，不实现多分支选择回溯。
- 支持写作工具“撰写”及已识别 Compose 分组；按 content_property 调整正文键，并返回三条固定的修改建议。其他校对、摘要、图片、附件、工具调用不属于已实现的功能。
- 默认模型 deepseek-flash，官方 HTTPS Chat Completions，关闭思考模式。限制输出为 Siri 1200 token、写作 4096 token，调用预算分别 25 秒、55 秒。SSE 由完整回答一次性构造，不是真正逐字透传；iOS 自身等待限制可能短于这些预算。
- 不向千问发送成功拦截的推理请求，不静默回退千问。无法解析或不支持的请求明确失败；API 失败显示本地错误说明。若 iOS 未触发扩展、代理关闭或流量没经过脚本，模块无法控制系统结果。
- 仅传用户/助手文本到 api.deepseek.com；不转发认证头、系统工具定义、附件或原始请求体。会话最多保留 6 段、每段 24 条/24,000 字符，读取时逻辑过期 10 分钟，下次成功写入清理过期内容；历史与 Key 使用 Shadowrocket 持久化存储，非额外加密。若需主动清除，使用更新后的 [clear_key_ONCE.js](../scripts/clear_key_ONCE.js)，会清除 Key 与 v1 历史。关闭模块不会自动清除存储。
- 日志仅输出固定状态，成功为 AIES V1 / DEEPSEEK_OK；不打印正文、密钥、完整 URL 或响应。

## 兼容性说明

本版根据 [Siri-LLM 源码](https://github.com/githubdulong/Script/tree/master/BabyBackup/siri-llm) 的已公开实现及 AIES 历史抓包结构重建，参见 [维护记录](routine/2026-12-16-deepseek-v1-rebuild.md)。只进行 JavaScript 语法检查，未使用真实密钥、模型调用、抓包、端到端或 Shadowrocket 真机验收。上游报告 Surge/Loon 文字回答和 iOS/Mac 续聊验证，未声称 Shadowrocket 或写作工具真机已通过。系统意图路由无法由该 Qwen 入口钩子改变。

## v1.0.1 状态标记

成功模型回答正文（含 Compose）及 Siri 摘要添加 `【DeepSeek · AIES】`；错误不使用成功标记，历史存储及转发时移除自身标记。写作内容若需直接使用，可删除首行标识。日志首条为 `REQUEST_ENTER`，随后 `SCENE_SIRI` 或 `SCENE_WRITING`、`SESSION_INITIAL` 或 `SESSION_FOLLOWUP`、`MODEL_REQUEST_START`、成功 `DEEPSEEK_OK`。如无入口日志，应先确定系统确实调用千问扩展、模块及 MITM 生效，不应重写 guzzoni.apple.com 或 guzzoni.smoot.apple.com。

## v1.0.2 — 动态 Schema

23:10 真机日志已确认 HTTP/2 MITM、Siri 请求入口、CDN 脚本下载成功；旧引擎在 UNSUPPORTED_SCHEMA 退出。新引擎依据客户端声明的 content_property 生成正文并允许必要的追加元数据，安全支持基本 JSON 类型的中性值；不将 schema 或工具定义发送模型，拒绝凭据、操作、工具类必填字段。STATUS 日志只记录固定分类，不含正文或字段值。复杂 schema 约束仍非通用验证器，未完成新版本真机界面验收。

## v1.0.3 — Siri 原生输出契约对齐

用户 23:50 已观察到 MODEL_REQUEST_START、DEEPSEEK_OK，但 Siri UI 仍显示无法获得回答。新版按 Siri-LLM 的已公开文字响应方法输出固定正文 / suggestions / summary（Compose 为正文 / refinements），避免额外伪造未验证的必填元数据；分段按正文字符转义，然后单独结束 JSON，使用 DeepSeek 聊天站点作为继续对话 URL。保留正文来源标记，不修改 API 或会话路由。日志增加 VERSION_103 / SSE_READY / RESPONSE_SUBMIT，后两项分别表示本地 SSE 生成成功与准备交付给 Shadowrocket，不代表客户端已显示。若 Apple 客户端确实校验了额外必填字段，仍可能失败，需进一步获得真实响应结构证据。仅静态语法检查，未发起 API 或真机实验。

## 2026-12-17 — HTTP/1.1 MITM 兼容设置

00:38 真机日志确认 VERSION_103、DEEPSEEK_OK、SSE_READY、RESPONSE_SUBMIT，而 Siri UI 仍未显示。Shadowrocket News 2.2.81 (3146/3149) 更新说明曾涉及 HTTP/2 提前响应正文丢弃及脚本处理状态。当前模块仅将 h2 改为 false，保留 HTTPS 解密、已验证的 CDN pin、DeepSeek 密钥、路由和脚本。此项可能影响当前配置中其他 MITM 请求的 HTTP/2 协商；如不适用请恢复 h2=true。该兼容措施未真机验证，不代表确认唯一根因。请确认实际协商改为 HTTP/1.1、Siri UI 是否显示；若仍失败，需要明确设备版和实际 schema 额外字段，避免重复盲改。

## v1.0.4 — 响应 Schema 结构定位（未宣称修复）

00:43 HTTP/1.1 MITM 证明 Shadowrocket 已执行 send early response to client，但 Siri UI 仍没有回答。仅增加正常请求中的固定日志 SCHEMA_CONTRACT、SCHEMA_FIELD、SCHEMA_OUTPUT_MISSING，以确认 v1.0.3 的固定响应是否缺少客户端声明的字段。只记录有界键名、类型、必填标志、长度边界、枚举数量等；敏感键名脱敏，不记录任何值、原文、请求头或密钥。不改变 SSE、DeepSeek、会话或网络分流。日志筛选仅复制上述 AIES 行，务必不要分享完整 HTTP/1.1 请求头。该版本是定位增强，非真机已修复。

## v1.0.5 — 严格 Siri 响应字段修复

00:48/00:49 实际 iPad 27.3 请求要求 `content:string`、`summary:string`、`isRequestingUserInput:boolean|null`，三者必填，additionalProperties=false。v1.0.4 缺少第三项、包含未声明 suggestions。新版对完成的文字回答明确设置 isRequestingUserInput=false，仅当客户端允许才输出 suggestions/refinements；检查缺失及额外字段后才提交响应，未知必填字段不伪造。`SCHEMA_OUTPUT_VALID` 是本地字段检查通过，不代表 Siri 已展示。根据真实 schema 构造的无网络回归样例通过；未使用真实密钥或真机测试。
