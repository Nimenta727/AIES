# Changelog / 更新日志

## 2026-12-17 — v1.1.0 原生占位会话双钩子

- v1.0.5 的严格字段检查已通过且 HTTP 提前响应已送出，但仍无 Siri 界面回答。参考 SAIR 原生会话 SSE 重写方案，改为请求阶段调用 DeepSeek，再以固定占位句请求千问原生会话；响应阶段保留原生标识及事件外壳、替换正文。
- 重建占位请求，隔离真实问题、历史、工具与 DeepSeek Key；按事务标识或同 URL 精确时间关联，未匹配或协议失败不回退千问正文。
- 沿用模型、密钥、HTTP/1.1；双钩子指向同一固定提交。清理脚本覆盖新版存储。语法及无网络模拟验证通过，真机兼容性未确认。[维护记录](docs/routine/2026-12-17-v110-native-placeholder-carrier.md)

## 2026-12-17 — v1.0.5 修复实测 strict Siri schema

- 真机 00:48/00:49 确认 content、summary、isRequestingUserInput 三字段必填，禁止其他字段，旧输出缺失 isRequestingUserInput。
- 完成回答时明确 false，严格按客户端允许字段生成 JSON；拒绝未知必填字段，提交前检查缺失和额外字段。保留 SSE、CDN、HTTP/1.1、密钥、会话及 API 配置，原有 Compose refinements 按声明输出。离线结构回归通过，未真机验证。[维护记录](docs/routine/2026-12-17-v105-strict-siri-schema.md)

## 2026-12-17 — v1.0.4 有界 Schema 结构日志

- 00:43 真机 HTTP/1.1 明确出现 send early response to client，仍无 Siri 回答；原生协议或交付后验收未明。
- 正常请求加入脱敏 schema 字段类型、必填属性和缺失字段对比，不记录用户数据或头部；引擎行为保持 v1.0.3，暂不盲改输出。[维护记录](docs/routine/2026-12-17-v104-contract-observation.md)

## 2026-12-17 — v1.0.3 HTTP/1.1 MITM 兼容设置

- 真机 00:38 已完成 DEEPSEEK_OK、SSE_READY、RESPONSE_SUBMIT，但 Siri UI 仍失败。针对 Shadowrocket 已有 HTTP/2 本地提前响应缺陷修复记录，模块改用 h2=false；不改引擎、API、密钥、路由或脚本提交。尚未确认根因或真机效果。[维护记录](docs/routine/2026-12-17-http1-response-transport.md)

## 2026-12-16 — v1.0.3 对齐 Siri-LLM 文本 SSE 输出

- 23:50 真机日志 DeepSeek 成功返回，Siri UI 仍拒绝回答。对照 Siri-LLM 的 encoder / provider / completion 路径，调整固定文本 JSON、正文增量边界、独立元数据尾帧、续聊网址和 HTTP 缓存头。
- 保留同一 DeepSeek API、本地密钥、会话与 CDN；明确记录 SSE_READY / RESPONSE_SUBMIT，非 UI 验收。未确认额外 schema 元数据是否必须，未进行真机实验。[维护记录](docs/routine/2026-12-16-v103-native-output.md)

## 2026-12-16 — v1.0.2 动态响应 Schema 与 CDN 下载

- 真机日志 23:10 确认 HTTP/2 MITM、CDN 下载与 REQUEST_ENTER 已成功，旧引擎在 UNSUPPORTED_SCHEMA 退出。
- 响应正文按 content_property 选择；不硬编码 Siri 正文名称，兼容必填的基本 JSON 元数据，继续拒绝非文本及工具/操作类字段。不转发原始 schema 或认证头。
- 模块启用 HTTP/2 MITM，改用已经观察到可下载旧引擎的 jsDelivr CDN，并固定新引擎提交；未验证新提交 CDN 传播、API 调用和真机显示。[维护记录](docs/routine/2026-12-16-v102-dynamic-schema.md)

## 2026-12-16 — 仓库改名后修复模块下载 URL

- 仓库已公开并改名为 Nimenta727/AIES（GitHub repository ID 未变化）；更新当前模块的固定脚本 URL 和当前安装入口，避免旧 raw 域路径返回找不到文件。引擎保持 v1.0.1，无协议变化。
- [维护记录](docs/routine/2026-12-16-repository-rename-module-url.md)。

## 2026-12-16 — v1.0.1 来源标记与状态日志

- 恢复成功回答标记，新增无正文、无凭据的请求入口、场景、会话及模型调用状态日志。错误不冒充成功模型回答。
- 用户日志仅出现苹果服务器与 AnyTLS 连接，没有观察到千问扩展或 AIES 请求入口；未据此扩大域名拦截。
- 更新固定脚本版本与[维护记录](docs/routine/2026-12-16-v1-01-marker-and-entry-logs.md)。只做静态语法检查。

## 2026-12-16 — DeepSeek v1.0 专用模块

- 基于 Siri-LLM 的公开协议实现重建单请求钩子，支持 Siri 文本、Compose 和本地线性续聊。
- 采用 DeepSeek 官方 deepseek-flash 非思考模式；固定脚本版本，无千问推理回退。
- 历史 60–64 保留归档；[新安装指南](docs/INSTALL_DEEPSEEK_V1_ZH.md)。仅完成静态语法校验，尚无 Shadowrocket 原生界面验收。

## 2026-11-19 — 浏览器程序员社区 / Apple 请求结构调研，新增 WritingTools Compose Beta

- 同步为 61 只读诊断器增加独立、默认关闭的 **WritingTools group/请求字段类型/SSE 结构一次性探针**，仅采集 600 秒内授权的无隐私测试，不保存选中文本、答案、HTTP Header/密钥。新增独立 ONCE/STOP 本地脚本及正反面隐私测试。

- 查阅 SAIR 源码与协议逆向、Apple WWDC25/WWDC26 官方资料、Eclectic Light Company 对 Apple Intelligence Report 的技术实测、Lumia AppleStorm 安全分析、V2EX/LINUX DO 社区帖子；**已区分私有千问协议一手逆向与仅讨论 UI/端云行为的资料**。详见 [跨站分析文档](docs/COMMUNITY_APPLE_INTELLIGENCE_REQUESTS_2026-11-19_ZH.md)。
- 60 移除对 WritingTools 的无条件跳过，新增**精确 `compose_selectedAndAllText` + `WritingTools` UA + user/text** 的严格实验分支；Siri 原有独立解析不变。
- SSE 答案随场景分别构建 `{body,refinements}` 或 `{content,suggestions,summary}`，强制 `【DeepSeek · AIES】` 来源标记仅在有效模型回答后出现；按场景记录临时关联，防止跨 Siri / 写作工具串答。
- 拒绝未验证组、工具/非文本/媒体和非法结构；**本机尚未实测 WritingTools 的完整 JSON / SSE，不能宣布全部系统写作工具已切换**。保持 Qwen session guard 和相关 P0 请求标记丢失问题不变。
- [本次代码修改、判断、下一步计划](docs/routine/2026-11-19-AppleIntelligence-web-community-and-WritingTools-Compose.md)。



## 2026-11-19 17:12 — 复杂问题 text.annotations SSE 支持与 A/B 实验诊断

- 17:04 本地 DeepSeek 采样三次主请求均未调用模型；其中两次 Qwen SSE 因新增的 `text.annotations[].added` 等严格事件约束被拒绝，一次因为跨 Hook 关联丢失；旧短问答 13 事件和新复杂 24/26 事件不是相同协议实例。
- 60 仅允许新增注释事件出现在 `text.value.done` 与 `content.done` 之间，完全丢弃上游注释文本、引用网址，再从 DeepSeek 重建回答。并允许最终纯文本项中的有界注释数组，不复制它们。
- 61 `strict60Preflight` 与新 60 统一，新增复杂 SSE 安全通过与位置不合法时仍拒绝的离线测试；原生 pass-through 功能不变。
- 三份实验日志显示：A 组无 AIES 执行，第二份加载的是 61，第三份运行的是 60（却手动开启了 61 原生诊断），不能把这轮数据当成完整 A/B 模型文本对比。
- [本次 routine 记录与后续计划](docs/routine/2026-11-19-17-12-Siri-complex-annotations-ab-diagnosis.md)。**请求关联 P0 与完整真机兼容性仍未解决**。


## 2026-11-19 — 同题 A/B：原生 Qwen 与 DeepSeek 输出和 SSE 结构对照

- 16:15 最新真实 60 日志证实 4 次主请求、2 次 DeepSeek 提交、1 次关联缺失、1 次 SSE 不兼容，并记录 4 次会话级 Qwen SSE 被 Guard 主动阻断。相关代理数据库 175 条记录中有 4 条主接口与 4 条会话级 Siri 请求。
- 新增手动 600 秒原生 Qwen A/B 探针（61 仍只读放行，增加会话级 request/response Hook），本机保存 Qwen SSE 类型结构与非私密测试答案；DeepSeek 60 新增手动 A/B 探针，记录请求类型、阶段固定码、DeepSeek HTTP/finish_reason/usage/答案文本和合成 SSE 事件结构。
- 提供[同题 A/B 指南](docs/AB_SIRI_QWEN_DEEPSEEK_COMPARISON_ZH.md)，将完全停用 60/61 的纯原生对照与带只读观测的 Qwen A' 明确区分。仅本机主动授权采样且读取后逻辑清空；**这是诊断而非复杂问题的最终修复**。


## 2026-11-19 — Siri 可见 DeepSeek 成功样例与 Qwen 会话级 SSE 轻量防漏

- 新截图首次确认 Siri 正文出现 `【DeepSeek · AIES】`；下方 Qwen 服务品牌不受第三方提示词控制。`PacketTunnel-20261119155107.log` 中 5 次主接口请求有 2 次 DeepSeek 成功提交、2 次请求 Header 关联丢失、1 次原 SSE 不兼容。
- 本机代理数据库另外记录 2 次 Siri `/v1/sessions/{opaque-id}/responses` 访问；旧 60 只有主接口拦截规则。新增仅针对该会话级路径的 Siri HTTP 200 SSE **响应**的轻量 Guard，避免部分未验证 Qwen 原答案直出；不全域封锁，不影响非 Siri/非 SSE 流量，可能增加“无法获得回答”。
- DeepSeek 每次成功回答由**代码**强制添加且去重 `【DeepSeek · AIES】`，同步标记摘要字段；普通 SSE 注释、id/retry、换行和多行 data 的布局不再因两行格式假设而直接拒绝，但事件/关联/模型校验仍严格。
- DeepSeek token 上限由 500 提高至 1000，代理等待上限由 11s 提高至 15s（模块的 Hook 20s），改善部分复杂纯文本问题；跨 Hook 关联仍未有安全通用修复。**用户本轮不要求额外测试，尚未做人工或真机验收。**


## 2026-11-19 — 真实协议对齐的 60 合成 SSE、安全收紧与全量排障归档（PR #25）

- 重新审计设备上传的 15 份 PacketTunnel（含一份重复）、13:50 与 14:49 两次 61 SSE 采样，以及 PR #17–24 的代码/诊断演进；证据、不能推断的内容与遗漏问题分别归档，不提交原始包或 Token。
- 60 的 SSE 重建器从“极简模拟事件”升级为**字段结构与已观测真机 Qwen SSE 对齐**：Session 创建/过期元数据、Response 元数据、Choice ID/输出状态、Item/Content 索引、文本 annotations、Choices 完成和 Response 完成全部重建。原 Qwen 的回答字符串不会进入任何合成输出字段；仅使用有界非答案元数据。
- 增加工具调用、媒体内容及通知/审核分支的前后期安全校验，不将非文本上游流伪装成 DeepSeek 回答；补充多 delta、真实字段键名、Qwen 文本排除、并发隔离与失败关闭回归测试。
- 历史的 Siri.tqa 分支也会拒绝非用户角色、函数调用和非消息类型；DeepSeek Flash 使用[官方支持的非思考配置](https://api-docs.deepseek.com/api/create-chat-completion/)以降低短问答延迟，不保证固定响应时长。
- 归档[真实请求 JSON](docs/OBSERVED_SIRI_QWEN_REQUEST_PROTOCOL_ZH.md)、[13 事件 SSE](docs/OBSERVED_QWEN_SSE_RESPONSE_PROTOCOL_ZH.md)、[全日排障史](docs/DEBUG_HISTORY_2026-11-19_ZH.md)、[根因及限制](docs/ROOT_CAUSE_DECISIONS_2026-11-19_ZH.md)与[真机验收/回滚](docs/VALIDATION_AND_ROLLBACK_2026-11-19_ZH.md)。
- **P0 请求关联偶发丢失仍未解决**；无 Request-ID 且无同事务 Request body 时继续 502，不冒险用“最新问题”关联。合成 SSE 的 Siri 原生 UI 验收仍未完成。


## 2026-11-19 — 真实 Qwen SSE 与 60 模块预检差异诊断

- 13:50 真机 61 被动探针记录 Qwen HTTP 200、13 个可解析 SSE 数据事件（两次文本 delta），事件顺序符合当前 60 代码的预期；原 SSE 确认没有多行 data、SSE id/comment/retry。
- 发现 60 生成的模拟 SSE 多处嵌套字段与真机 Qwen 正常返回的结构不一致，可能影响 Siri 是否接受替换后的正文，但尚不能证明哪个字段是强制性的。
- 61 新增只返回**固定类别**的 `strict60Preflight`：分别验证 SSE 格式、事件列表/顺序、封装、ID 字符格式/关联和过期字段；不保存任何 ID、回答、问题或认证值、不调用 DeepSeek、不修改原生 Qwen 请求/响应。包含真实结构对照和离线负测试。


## 2026-11-19 — 独立 Qwen 原生通行与 SSE 被动协议诊断（61）

- 新增和 DeepSeek 60 改写模块严格互斥的 `61-AIES-QWEN-PASSIVE-DIAG.sgmodule`，请求与响应钩子都只调用 `$done({})`，无改写、无阻断、无 DeepSeek API 调用。
- 首次要求停用 60/旧 REJECT 并测试原生 Qwen 基线；之后可开启需手动授权的 600 秒一次性协议采集。只保存 Siri 请求 JSON 的类型结构、OS 白名单字段，以及 Qwen SSE 事件名、数量、顺序、嵌套类型、分帧信息；不会保存问题/答案原文、请求头或认证信息。
- 新增本地检查和 STOP 脚本、独立安全测试、模块 pin 验证与设备操作指南。**MITM/响应缓冲仍可能影响流式行为，需真机确认**。


## 2026-11-19 — DeepSeek 可视来源标签与响应关联诊断

- 用户反馈一次 Siri 原生 Qwen 界面标识、约三次无回答；不能仅凭品牌图标确定正文来源。
- 仅当 DeepSeek HTTP 成功、答案验证通过、SSE 重写可提交时，由代码为正文加上 **`【DeepSeek · AIES】`**，并在模型提示词中要求如实回答来源；失败时禁止误标。
- 新增 `RESPONSE_TAG_*`、`RESPONSE_PROMPT_*`、`SSE_PREFLIGHT_PASSED`、`DEEPSEEK_LABEL_APPLIED` 固定日志码，协助区分响应关联故障、SSE 故障与 DeepSeek 完成但 UI 未显示；不记录问题正文、令牌和请求关联 ID。
- 保留严格的模型/原始 SSE 校验；**不能修改 Siri 上游 Qwen 品牌或保证系统级不会回退显示 Qwen 内容。**


## 2026-11-19 — 输入提示字段与 Siri→Qwen 一次性请求正文探针

- iPad 第二轮结构采样新增根级 `input_hint:string`，严格允许该键的字符串类型，但不将值转发 DeepSeek。
- 新增手动 opt-in 的 600 秒、一次性本地 JSON 请求正文脱敏采集，针对真实 Siri→Qwen POST 路径，保留受限文本内容和 JSON 结构，敏感元数据遮挡；结果仅在设备本地 Script Test 手动读取一次并清空。
- 新增手动 STOP、相关隐私回归测试、部署固定脚本同步。**不代表 Qwen 实际收到请求、DeepSeek 已调用或 Siri 原生回答成功。**


## 2026-11-19 — 真机 noRTI 字段结构精确兼容

- 11:54 本机结构探针确认 `client_tools:array`、`response_format:object`、`server_tools:array`、`stream:boolean`，输入外层 `type:string`，内部 `content:array`、`role:string`。PacketTunnel 固定诊断码也印证了这两处原有阻塞。
- 只允许已确认的额外根级键和 JSON 类型，且不向 DeepSeek 传输工具/格式元数据；消息包装 `type` 值只有精确 `message` 才允许；未知媒体、工具调用和额外字段仍拒绝。
- 新增 `NORTI_CONTENT_*` 固定内容结构诊断码及离线正/负回归测试；模块双钩子更新为相同的不可变提交。**真实的 `type` 值和 content 元素仍需设备确认，未宣称端到端成功。**


## 2026-11-19 — 真机 noRTI 结构键名本地探针

- 新日志显示 `NORTI_SHAPE_ROOT_FIELDS` 和 `NORTI_SHAPE_ITEM_WRAPPER_FIELDS`，既有安全诊断码无法判断具体键名，不能安全放宽原始 JSON 白名单。
- 新增**用户手动开启、10 分钟、仅设备本地**的 `siri_schema_probe_ONCE.js` 与独立 STOP，存储经过敏感名过滤、长度限制的字段**名称与数据类型**，不读取/保存字段值、问题正文、请求头、令牌或 DeepSeek Key。
- 捕获结果只在手动运行脚本时显示一次并清空；正常 HTTP 日志仍只有固定 `NORTI_SCHEMA_CAPTURED_LOCAL`。
- 增加自动化隐私/有效期/身份隔离测试，并更新双钩子不可变脚本 SHA。**真实 noRTI 字段尚未知，功能仍未通过真机端到端验证**。


## 2026-11-19 — noRTI 真机输入结构细分诊断

- Siri 组名已匹配，但新日志连续两次出现 `REQUEST_DIAG_INPUT_UNSUPPORTED`，并没有进入 DeepSeek。
- `NORTI_SHAPE_*` 将顶层字段、input 数组和消息包装异常拆分为固定分类码；严格拒绝行为保持不变，不记录字段名、字段值、Header、正文或 Key。
- 新增离线回归测试，模块双 Hook 固定到新的已审查脚本提交；下次只需问 Siri 一次并报告固定分类码。


## 2026-11-19 — 真机 Siri noRTI 标识确认与纯文本分支

- 用户通过 v2 本地探针确认真机 Siri 的 `response_configuration_group_id=siri.multimodal.noRTI`；主脚本原本返回 `REQUEST_DIAG_GROUP_UNSUPPORTED`，这是已证实的第一道阻塞。
- 仅对精确 `siri.multimodal.noRTI` 且 Siri User-Agent 的 POST 增加文本解析路径；对未知客户端、WritingTools、附件、媒体、未知输入字段和其他组名保持严格失败或旁路。
- 增加离线模拟的双钩子成功路径及拒绝样例，更新模块 Request/Response 的同一不可变脚本提交。
- 真实 noRTI 输入 JSON、上游 SSE、DeepSeek 账户 API 与 Siri 原生界面尚未实测成功；测试中仍只能反馈固定码，不可分享含凭据的完整抓包。


## 2026-11-19 — v0.6 Beta 组名诊断 v2（10 分钟，手动状态检查）

- 旧 180 秒探针的第二次运行会误取消采样。新版改为 **600 秒**，重复检查仅报告状态和剩余时间，不自动停止。
- 将旧版 ARM/RESULT 两键改成单个本机 v2 状态键，区分已开启、已观察 Siri、其他客户端、WritingTools、已捕获、已过期、存储写入失败。
- 只保存固定解析阶段、小型计数和受限格式的一个组名；组名仅在明确手动测试时本地展示并清理，普通网络日志不得输出正文/凭据/组名。
- 新增独立的本地 STOP 辅助脚本，刷新模块之外还必须更新 iPad 本地同名检查脚本；旧缓存键可由辅助工具逻辑清空。
- 扩充离线测试并在 CI 中检查两个辅助脚本语法；保持 Siri 场景白名单严格，真实 Siri 组名、DeepSeek 和 SSE 尚待真机验证。


## 2026-11-19 — v0.6 Beta 组名探针与 WritingTools 隔离

- 真机发现 Siri 两次、WritingTools 一次出现 `GROUP_UNSUPPORTED`，均为同一路径，无法凭 URL 判断应用场景。
- 新增严格的 WritingTools 请求/响应跳过逻辑，仅针对 User-Agent 符合已观察格式的范围，未知流量仍不放宽。
- 引入 `scripts/siri_group_probe_ONCE.js`：**必须通过 Script Test 手动运行两次**，180 秒内一次性采集 Siri POST 中格式受限的组名，仅保存在本机；主脚本只输出固定事件码。读取后清空逻辑存储，不保证物理删除。
- 不从日志读取/输出问题正文、Header、Authorization、Key，也不自动把采样组名加入允许列表。
- 增加 WritingTools、手动探针、有效期、只读/单次清除、响应阶段隔离等离线回归测试，更新脚本固定提交和安装/安全/调试说明。
- **真实 Siri 组名、DeepSeek API、SSE 与 Siri 原生界面结果仍待验收。**

## 2026-11-19 — v0.6 Beta 请求解析诊断修订

- 真机证据：目标 Siri HTTPS POST 命中 Shadowrocket Request hook，随后返回 `ERROR_UNSUPPORTED_SIRI_REQUEST`；未进入 DeepSeek 阶段。
- 增加固定 `REQUEST_DIAG_*` 细分原因码；仅输出常量，绝不输出用户问题、请求正文、Headers 或 Key。
- 在文本白名单内谨慎兼容单对象内容和 `text.value` 包装，未知 JSON 结构/媒体仍失败，不盲目允许任意格式。
- 增加安全回归测试并将模块双钩子 pin 到新脚本 commit；更新当前调试与维护文档。
- **真实 Siri 请求 JSON 内容、响应 SSE 和 DeepSeek 账户 API 调用仍须真机验收。**

## v0.6.0-beta — 初始当前主线版本

- 保留 Siri 原生界面文本问答的 DeepSeek 响应替换候选：一个 Shadowrocket 60 模块、一个双阶段运行脚本。
- 请求关联、固定 API、SSE 重建、基础错误处理和模拟测试已编码。
- 整理单一安装入口、使用/调试/架构/维护/安全/验收文档。
- 清理仓库中全部不再参与当前版本的实验代码、旧模块、旧测试、旧文档以及历史目录。早期内容仅通过 Git 历史可追溯，不再出现在主分支文件树中。
- 精简 CI，仅针对当前 Beta 的运行脚本、自动化回归和部署/文档一致性检查。
- **真实 Siri、DeepSeek API 模型支持、异常回退以及设备安全边界仍未验收；本版本不是稳定版。**
