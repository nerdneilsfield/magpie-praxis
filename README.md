# magpie-praxis

在 magpie 的 Agents 页连接 Praxis，选择新会话使用的聊天模型，并从 Library 同步指令、MCP 服务器和技能。

## 安装与连接

```sh
magpie plugin add /path/to/magpie-praxis
```

在 **Agents → Praxis** 选择聊天模型。插件管理 `~/.config/praxis/models.json` 的 `providers.magpie`，并将 `config.toml` 的 `[model].name` 设为 `magpie/<模型 ID>`。例如 `group/chat` 在 Praxis 中显示为 `magpie/group/chat`。已打开的会话可用 `/reload` 刷新目录，用 `/model` 切换模型。

插件只写默认配置目录。通过 `--config` 或 `PRAXIS_CONFIG` 选用其他目录时，magpie 不会同步到该目录。断开连接时 magpie 恢复它管理的连接字段。手动编辑 `providers.magpie.models` 的内容会被下一次目录同步覆盖。

## Fast 与生图

以下设置需要 magpie 支持 Agent 插件的 `settings`。会话 Fast 和图片目录需要包含这些功能的 Praxis 构建。已发布的 Praxis 0.8.4 尚未包含本次适配。

- **默认请求 Fast** 对应 `providers.magpie.fast`，默认关闭。打开后，使用该 provider 的聊天模型会请求加速。会话中用 `/fast` 开启、`/fast off` 关闭、`/fast default` 恢复继承。推理强度仍在 Praxis 中设置。上游决定实际档位和费用。
- **默认生图模型** 对应 `images.default`，作用于整个 Praxis。连接不会自动选择图片模型。若只想按次指定，可留空。设置项由用户管理，断开连接后若仍指向 magpie，请清空或改用其他可用路由。

插件在 `providers.magpie` 下声明 `magpieImages`，保留已有的 `images.magpie` 网关列表。聊天模型能理解图片并不代表它能生图。Praxis 按需读取 `/v1/models?kind=image`，单独列出生图模型。在允许联网的受信任原生会话里，可让 Agent 运行以下查询。

```python
await praxis.images.models()
```

若目录中有 `magpie/group/art`，可将这个完整 ID 填入默认生图模型，或在生成请求中指定它。实际生成可能收费。

## 聊天模型目录

- 优先使用 `/v1/responses`。若 `native_endpoints` 仅列出其他可用协议，依次考虑 `/v1/messages`、`/v1/chat/completions`。没有匹配项时沿用 Responses，由网关转换。
- 根据 `context` 和 `output` 设置窗口与输出预留。预留最多占窗口的一半，且不超过 128000 个 token。
- 将 `pricing` 提供的输入、输出、缓存读取和写入单价换算为美元／百万 token。未知价格留空。目录价格供估算，实际账单以上游为准。

## Library

- 指令追加在 `AGENTS.md` 的 `<!-- magpie:begin -->` 标记块中。
- MCP 服务器写入 `mcp.json` 的 `mcpServers`，支持 stdio 和 Streamable HTTP。
- 技能以符号链接放进 `skills/`，同名技能可覆盖 Praxis 内置版本。

从 Library 取消勾选时，magpie 删除对应的同步内容。

## 测试

```sh
bun test praxis.test.mjs
```
