# NanoClaw - Security Enhanced Branch (feature-custom-security)

本项目基于原开源项目 [NanoClaw (https://github.com/nanocoai/nanoclaw)](https://github.com/nanocoai/nanoclaw) 进行安全加固与定制开发。

## 🔧 修复与改动说明 (Changes & Fixes)

我们在该分支中针对核心工具调用链引入了以下安全加固：

1. **路径穿越/目录逃逸漏洞修复 (Directory Traversal Fix)**:
   - **原版问题**: 原版在 `send_file` 工具处理器中，解析传入路径时，如果接收到绝对路径或者包含 `../` 的相对路径，未进行边界和作用域校验，存在越界读取容器或宿主机映射目录敏感文件的安全隐患。
   - **修复方案**: 在 `container/agent-runner/src/mcp-tools/core.ts` 中引入了 `isSafePath` 安全校验函数。利用 `path.relative` 计算目标路径与挂载基准工作空间 `/workspace/agent` 之间的相对关系，强制拦截任何企图向上逃逸或访问外部系统绝对路径的文件传输请求。
   
2. **安全事件结构化日志审计 (Security Auditing Logs)**:
   - 当发生越界访问企图时，控制台将输出 `[安全拦截]` 警告日志，并向 Agent 反馈标准的权限拒绝错误响应，确保执行链路的鲁棒性。

3. **代码注释规范化**:
   - 对新增的路径防御过滤逻辑、日志审计逻辑补充了**详尽的中文注释**，便于本地用 VSCode 打开时进行审计与二次开发。
