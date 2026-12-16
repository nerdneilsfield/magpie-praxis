# magpie-praxis

把 Praxis 接进 [magpie](https://usemagpie.ai) 的 Agents 页。需要 Praxis 0.4。插件只写 Praxis 的默认配置目录 `~/.config/praxis`，涉及五类内容。

## 模型

在 Agents 页给 Praxis 选一个 magpie 的模型后，插件写入：

- `models.json`：`magpie` provider，内容是 magpie 网关地址、magpie 为 Praxis 分配的密钥（`magpie-praxis`）和 magpie 当前的模型列表。模型列表跟随 magpie 的模型目录变化。
- `config.toml`：把 `[model].name` 设为 `magpie/<模型 id>`，新开的 Praxis 会话从这个模型开始。Praxis 里的 `/model` 仍可切换。

关闭后，magpie 会把这两个文件恢复成连接前的内容。文件里的其他 provider、注释和设置都不会被改动。

## Library 内容

magpie Library 里勾选给 Praxis 的内容写进同一个目录：

- 指令：以 `<!-- magpie:begin -->` 块追加到 `AGENTS.md`。
- MCP 服务器：写进 `mcp.json` 的 `mcpServers`。Praxis 不支持 SSE，magpie 不会把 SSE 服务器发给它。
- 技能：以符号链接放进 `skills/`。

在 Library 里取消后，magpie 只删除自己写的部分。

Praxis 0.4 自带内置技能。`skills/` 里与内置技能同名的技能会覆盖内置的那一个，所以 Library 里的同名技能生效时，内置版本不再使用。

## 安装

```sh
magpie plugin add /path/to/magpie-praxis
```

## 限制

- 插件只认默认配置目录 `~/.config/praxis`。用 `--config` 或 `PRAXIS_CONFIG` 指向其他目录时，magpie 不会改那里的配置。
- 所有模型都通过 magpie 的 `/v1/responses` 访问，由 magpie 转换成各厂商自己的 API。

## 测试

```sh
bun test
```
