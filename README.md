# NanoClaw (feature-custom-security) 🛡️

A hardened, highly-isolated personal Claude assistant container hosting environment based on Node.js and Docker SDK. 

This branch implements strict security controls over execution sandboxes, safeguarding hosts against malicious or hallucinated command and filesystem escape patterns.

---

## 🏗️ Sandboxed Architecture

```
                                +-------------------+
                                |    Host Router    |
                                +---------+---------+
                                          |
                        Unidirectional SQLite Event Conduit
                                          |
                        +-----------------v-----------------+
                        |        data/v2-sessions/          |
                        |  inbound.db   |   outbound.db     | (One writer per file)
                        +--------+----------------+---------+
                                 |                ^
                                 v                |
                        +--------v----------------+---------+
                        |      Docker Sandbox Container     |
                        |      (Restricted Workdir)         |
                        |  +-----------------------------+  |
                        |  |      MCP Tool Executor      |  |
                        |  |  [isSafePath Jail Guard]    |  |
                        |  +-----------------------------+  |
                        +-----------------------------------+
```

---

## 🌟 Security Enhancements

### 1. Directory Traversal & Escapes Safeguard (CVE-style Fix)
The default MCP filesystem handlers allow raw path inputs which can lead to directory traversal escapes (`../../` or absolute path reading). 
We hardened `container/agent-runner/src/mcp-tools/core.ts` by developing a strict `isSafePath` checker:
```typescript
export function isSafePath(targetPath: string, rootDir: string = "/workspace/agent"): boolean {
  const relative = path.relative(rootDir, path.resolve(targetPath));
  return !relative.startsWith('..') && !path.isAbsolute(relative);
}
```
This forces all file readers to jail execution contexts exclusively under `/workspace/agent`.

### 2. Lock-free Conduit Performance
Instead of raw IPC or system-level watchers which trigger file-system lock contention under Linux mounts, the host communicates with sandbox runtimes via **unidirectional SQLite partitions**:
*   `inbound.db` — Host writes events, container reads.
*   `outbound.db` — Container writes logs and state, host reads.
This isolates disk access locks and prevents concurrency freezes.

---

## 📂 Project Structure

```
├── src/
│   ├── index.ts              # System entry point
│   ├── router.ts             # Inbound channel routing (VPC/Adapters)
│   ├── session-manager.ts    # Dual-DB lifecycle manager
│   ├── container-runner.ts   # Docker SDK runner setup
│   └── host-sweep.ts         # Heartbeat and stale session garbage collection
├── container/
│   └── agent-runner/
│       └── src/
│           ├── mcp-tools/    # Hardened filesystem & shell tools
│           └── core.ts       # isSafePath validator implementation
└── setup/                    # Pre-flight container bootstrap scripts
```

---

## 🚀 Quick Setup

### Prerequisites
- Node.js v20+
- Docker Engine running

### Install Dependencies & Build Container Image

```bash
pnpm install
# Pre-build sandbox and verify runtime settings
bash setup.sh
```

### Launch Service

```bash
pnpm start
```
Use `ncl` CLI tool inside the environment to inspect container allocation state and active memory sessions:
```bash
ncl session list
```
