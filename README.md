# Personal CMS

面向个人站点的内容管理系统。前台按语言路由展示页面，后台预留 `/admin` 入口。当前仓库处于起步阶段：框架、多语言路由、环境变量校验和 UI 基础已经搭好，内容模型与数据访问层尚未接入。

站点名称由环境变量 `NEXT_PUBLIC_APP_NAME` 提供，当前默认值为 `JoontL`。

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | [Next.js](https://nextjs.org/) 16.5（App Router） |
| UI | React 19、Tailwind CSS 4、[shadcn/ui](https://ui.shadcn.com/)（Base UI / Nova） |
| 语言 | TypeScript |
| 校验 | Zod 4 |
| 国际化 | `@formatjs/intl-localematcher`、`negotiator` |
| 包管理 | pnpm 11 |

Next.js 配置已开启 `cacheComponents` 与 `partialPrefetching`。开发时通过 Turbopack 处理 CSS。

## 功能现状

已实现：

- 前台与后台路由分组：`(site)`、`(admin)`
- 基于 `src/proxy.ts` 的多语言路由
- 客户端 / 服务端环境变量的 Zod 校验，配置对象深拷贝后冻结
- shadcn/ui 初始化，已生成 `Button` 组件
- 路径别名 `@/*` 指向 `src/*`

尚未接入：

- 数据库 ORM 与内容模型（环境变量中已预留 `DATABASE_URL`）
- 后台鉴权与内容编辑
- 语言切换组件（`src/components/toggle-local.tsx` 仍为空）

## 环境要求

- Node.js 20.9 及以上
- pnpm 11
- PostgreSQL（本地开发建议准备对应库；当前代码会校验 `DATABASE_URL` 是否为合法 URL）

## 快速开始

```bash
pnpm install
```

在项目根目录准备环境变量文件。`.env*` 已被 Git 忽略，请自行创建，不要提交真实凭据。

`.env`（各环境共用）：

```env
NEXT_PUBLIC_APP_NAME="JoontL"
```

按运行环境分别准备数据库地址，例如 `.env.development`：

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/personal_cms-dev"
```

`.env.test` 与 `.env.production` 使用各自的库名即可，例如 `personal_cms-test`、`personal_cms`。

服务端配置还会读取：

| 变量 | 来源 | 说明 |
| --- | --- | --- |
| `NODE_ENV` | Next.js 自动注入 | `development` / `test` / `production` |
| `isPro` | 进程环境 | 经 `z.coerce.boolean()` 转为布尔值；未设置时为 `false` |
| `DATABASE_URL` | `.env.*` | 必须是合法 URL |
| `NEXT_PUBLIC_APP_NAME` | `.env` | 站点名称，客户端可读 |

启动开发服务器：

```bash
pnpm dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。后台入口为 [http://localhost:3000/admin](http://localhost:3000/admin)。

`next.config.ts` 中的 `allowedDevOrigins` 当前包含局域网地址 `192.168.0.105`，便于从该主机访问开发服务。换机器时请改成自己的地址。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产服务 |
| `pnpm lint` | 运行 ESLint |

## 路由与语言

支持的语言：

| 语言 | 代码 | URL 规则 |
| --- | --- | --- |
| 简体中文 | `zh-cn` | 默认语言，路径不带前缀，例如 `/`、`/about` |
| 英语 | `en-us` | 带前缀，例如 `/en-us`、`/en-us/about` |
| 越南语 | `vi-vn` | 带前缀，例如 `/vi-vn`、`/vi-vn/about` |

`src/proxy.ts` 会拦截站点请求（排除 `_next`、`admin` 以及带扩展名的静态资源）：

1. 访问 `/zh-cn` 或 `/zh-cn/...` 时，重定向到去掉默认语言前缀的地址。
2. 路径已带 `en-us` 或 `vi-vn` 时，直接放行。
3. 路径第一段看起来像语言代码、但不在支持列表中时，交给页面处理为 404。
4. 其余请求根据 `Accept-Language` 协商语言；协商结果为默认语言时保持原路径，否则重定向到带语言前缀的地址。

页面侧由 `resolveSiteRoute()` 解析路径，得到当前语言与 slug。

示例：

| 请求 | 结果 |
| --- | --- |
| `/` | 中文首页 |
| `/about` | 中文 `about` 页 |
| `/en-us/about` | 英文 `about` 页 |
| `/zh-cn/about` | 重定向到 `/about` |
| `/admin` | 后台页，不走语言前缀 |

## 目录结构

```text
src/
  app/
    layout.tsx                 # 根布局
    (site)/                    # 前台
      page.tsx                 # 默认语言首页
      [...path]/page.tsx       # 带语言前缀或其余路径
    (admin)/admin/             # 后台
  components/
    ui/                        # shadcn/ui 组件
  config/                      # 环境变量配置
  constant/                    # 语言等常量
  lib/utils/                   # 工具函数
  schema/env/                  # 环境变量 Zod schema
  style/globals.css            # 全局样式
  proxy.ts                     # 请求代理（语言路由）
```

路径别名：`@/*` → `src/*`。新增 shadcn 组件：

```bash
pnpm dlx shadcn@latest add <component>
```

## 配置说明

- 客户端配置：`src/config/client-env.config.ts`，读取 `NEXT_PUBLIC_*`。
- 服务端配置：`src/config/server-env.config.ts`，标记了 `server-only`，仅可在服务端导入。
- 校验失败时进程会在启动阶段抛错，避免带着错误配置运行。

## 许可证

[MIT](./LICENSE) © 2026 JoontL
