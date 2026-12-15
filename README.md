# dsh-capability-sync

[中文](#中文) · [English](#english)

<a id="中文"></a>
## 中文

DeepSeek Harness（DSH）设置面板插件：在 **设置 → 能力同步** 新增一个侧边栏小节，把当前已配置的模型与 [models.dev](https://models.dev) 的能力声明对齐，并提供一键写入。

![能力同步设置面板](docs/screenshot.png)

### 功能

- 列出所有已配置路由（llm-pi-ai 自定义路由、各适配器插件路由）及其模型；
- 从 models.dev 拉取每个模型的能力声明：推理档位（reasoning options）与输入模态（text / image）；
- 逐行给出建议，可 **单条应用 / 按路由应用 / 一键全部匹配**；
- 写入走设置命名空间的 CAS 写接口，只改目标字段（`reasoningEfforts`、`input`），其余配置不动。

### 匹配规则

- 路由 id 与 models.dev 供应商 id 精确匹配，失败时按别名与小写包含关系回退（如 `zhipu → zhipuai`）；
- 模型 id 依次尝试原样、小写、去日期后缀、去 `:free`、去供应商前缀；路由未收录时按模型 id 全局扫描（家族偏好：`claude → anthropic`、`gpt → openai`、`grok → xai` 等）；
- effort 档位建议值 = 档位名自身（协议缺省行为）；仅开关型推理建议 `low/medium/high` 三档；声明不可推理则建议 `reasoningEfforts: false`；
- 图片识别 **只增不减**：仅当 models.dev 声明支持 image 而当前声明缺少 image 时补写 `input: ['text', 'image']`，永不收窄已生效的声明；
- 建议档位集会先与路由 schema 的合法键集求交，避免写出协议不接受的档位。

### 安全性

- 所有写入通过 `settings.mutate` 的 revision CAS 完成，并发修改会被拒绝并提示重试；
- 声明式路由（自带 `models` 列表）只改列表条目，绝不产生 `modelOverrides`；
- 不经设置文档的适配器路由（程序化供模）会被明确标记为「不经设置」，不提供写入。

### 安装

```sh
dsh plugin --profile web add dsh-capability-sync
```

或本地目录安装：**设置 → 插件 → 添加插件**，选择本仓库目录。要求 DSH `^0.3.0-rc.1`。

### 开发

```sh
npm run typecheck   # tsc --strict
npm test            # esbuild 打包 client.js，再跑纯函数回归
```

源码在 `src/`（TypeScript）。`client.js` 是打包产物，格式与 DSH 客户端模块加载器一致（`window.__ModuleLoader__.load`），`react` 由宿主模块表注入，不打进包内。

<a id="english"></a>
## English

A DeepSeek Harness settings-panel plugin that adds a **Capability Sync** sidebar section. It lists your configured model routes, matches them against [models.dev](https://models.dev) declarations (reasoning effort options and input modalities), and lets you write `reasoningEfforts` / `input` back with one click — per row, per route, or all at once.

Writes go through the settings namespace's CAS mutation and touch only the target fields. Vision matching is **add-only**: it fills in `image` input when models.dev declares it and your declaration lacks it, and never narrows a working declaration.

Install with `dsh plugin --profile web add dsh-capability-sync` (requires DSH `^0.3.0-rc.1`), or load the repository directory via **Settings → Plugins → Add plugin**. Run `npm test` for the offline regression suite.

## License

[MIT](./LICENSE)
