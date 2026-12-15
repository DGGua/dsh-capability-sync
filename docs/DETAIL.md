# Capability Sync

在 DSH 设置面板新增一个「能力同步」侧边栏小节：

1. 读取当前已配置的 pi-ai 路由与模型（来自宿主模型目录与各路由的设置命名空间）。
2. 从 <https://models.dev/api.json> 拉取对应模型的能力声明：是否支持推理、effort 档位、输入模态（text / image）。
3. 逐模型给出与 models.dev 一致的 `reasoningEfforts` 与 `input` 建议，可单条应用、按路由应用或一键全部匹配。

写入走设置命名空间的 CAS 写接口（`settings.mutate`），只改目标字段：目录模型写入 `modelOverrides.<modelId>`，手填模型改写其 `models` 数组条目；其余配置不动。每条路由写到它自己的设置命名空间（由 `llm.listConfigurableProviders` 提供），并按命名空间跟踪 revision。

匹配规则：

- 路由 id 与 models.dev 供应商 id 精确匹配，失败时经别名与小写包含关系回退（如 `zhipu→zhipuai`）。
- 模型 id 依次尝试原样、小写、去日期后缀、去 `:free`、去供应商前缀；路由未收录时按模型 id 全局兜底扫描。
- models.dev 声明 effort 档位时，建议值 = 档位名自身（协议缺省行为）；仅开关型推理则建议 `low/medium/high` 三档；声明不可推理则建议 `reasoningEfforts: false`。
- 图片识别匹配只增不减：models.dev 声明支持 image 输入而当前声明缺少 image 时，补写 `input: ['text', 'image']`；永不收窄已生效的声明。

数据仅在浏览器内存中缓存，刷新页面或点击「刷新」后重新拉取。
