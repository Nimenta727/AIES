# 2026-12-16 — DeepSeek 专用 v1.0 重建

## 修改内容

- 按用户要求仅接入 DeepSeek 官方 API，停止扩展实验模块、探针和其他模型。历史 60–64 留存归档，不作为新安装入口。
- 依据 Siri-LLM 的 main/session/siri/features 源码及维护文档，将此前失败的 request-first 实现替换为独立引擎；原生 session / session.response 对象、incomplete 初始状态、原生 model 标识、三项 suggestions、40 字符增量分帧、600 秒会话外壳。
- 统一初次请求和追问路径，URL session ID 作为本地线性上下文键，不再以 previous_choice_id 的格式或存在性拒绝同会话追问；缺失上下文只处理当前输入，不串接别的会话。
- User-Agent 优先识别场景，结合 compose group / content_property 识别写作；拒绝图片、工具结果和未知输入，不静默回退千问。
- 复用原 SAIRS_DEEPSEEK_API_KEY，固定 API 域名，采用 deepseek-flash 非思考模式（[官方模型说明](https://api-docs.deepseek.com/quick_start/pricing/)），本地存储有界会话；日志不输出输入及密钥。
- 单模块自动下载脚本，immutable pin: c38c56f840bdcf1f01b3710cb6382b25d9bb258a；无需手动安装运行引擎。更新说明、索引、版本号、仓库结构检查与第三方许可。
- [安装指南](../INSTALL_DEEPSEEK_V1_ZH.md)；[第三方许可](../THIRD_PARTY_SIRI_LLM_LICENSE.md)。

## 验证范围与限制

只完成新脚本的 node --check 静态语法校验；未发起真实请求、探针、真机或端到端实验，不声称已解决系统展示问题。Siri-LLM 的公开真机验证主要是 Surge/Loon 文字、部分 iOS/Mac 续聊；Shadowrocket 适配依据 AIES 已有本地响应 API。写作工具仍需正常使用中的兼容性确认；系统未路由到千问时，模块无法接管。

## 下一步规划

- 将 v1 作为唯一推荐安装入口；不追加实验性模块，按正常使用反馈修复具体问题。
- 后续必要时只更新同一引擎与模块的固定脚本版本，不扩大 MITM 域名或转发敏感元数据。
- 保持 DeepSeek 单提供商、本地凭据与明确失败行为；若苹果系统更新则同步维护公开协议兼容性。系统上游意图路由超出本模块的能力边界。
