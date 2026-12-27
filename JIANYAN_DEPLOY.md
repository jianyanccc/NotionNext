# Jianyan BLOG：NotionNext v4.11.1 升级分支

这是基于官方稳定发布 `v4.11.1` 的迁移分支，原 `main`（4.0.15）保留。旧站的 Next 主题、自动深色模式、作者简介、欢迎语及 Utterances 评论仓库已迁移；无效的邮箱/微博占位文案不生成链接。缓存采用新版 60 秒默认值。旧站地址仅用于保持原配置，部署时按实际域名覆盖。

## 环境配置（不提交密钥或个人 Notion ID）

先把 `.env.example` 复制为本地 `.env.local`，配置以下值：

```dotenv
NOTION_PAGE_ID=<用户确认可供发布的 Notion 数据库页面 ID>
NEXT_PUBLIC_THEME=next
NEXT_PUBLIC_LANG=zh-CN
NEXT_PUBLIC_LINK=https://<实际部署域名>
```

`NOTION_PAGE_ID` 不再默认指向官方示例，避免误部署别人的内容。不要将真实私有数据库 ID、Notion token、评论访问令牌等写入 Git 公开仓库。若需使用非公开 Notion 库，应通过私有部署配置及用户明确授权提供凭据，绝不公开原完整数据库；当前分支未改变任何 Notion 分享权限。老库的 Invisible 记录特意按 Draft 处理；此项只保证该站点不把这些旧记录作为未列出的文章路由，并不改变 Notion 自己的公开分享权限。

## 测试及上线顺序

1. 建议 Node.js 22（官方 engines >=22 <25）、Yarn 1.22.22；在私有环境运行 `yarn install --frozen-lockfile`、`yarn build`、`yarn start`。
2. 确认现有博客数据库的 title/type/status/slug/summary/category/date/tags 字段，无需迁移正文。核验所有已发布文章及单页可读，所有 Invisible 和 Draft 记录不能从站点列表、直接 URL、搜索和 RSS 访问。没有填日期的文章使用创建日期，没有填 slug 的文章使用已有生成规则；上线前核对旧 URL/重定向，避免影响旧链接。
3. 私有预览通过后才选择服务器。腾讯云轻量 Linux 建议 2 核 4GB、60GB SSD；先测试机器访问 Notion 和 GitHub 的能力。不要先购买长期套餐。
4. Docker 构建（仅对已确认可公开的发布库）：传入 `--build-arg NOTION_PAGE_ID=... --build-arg NEXT_PUBLIC_LINK=...`，将容器的 3000 端口绑定服务器回环地址；用 Nginx 或 Caddy 提供 80/443 及 HTTPS。`.dockerignore` 排除本地环境文件和 Git 目录，避免将凭据打进镜像。私库凭据需单独安全配置后再启用，不通过 Docker ARG 传递 token。
5. 通过实际发布地址测试后再切域名/DNS，保留旧 main 和旧部署回滚选项。`pushUrl` 搜索引擎提交只允许手动触发，避免测试阶段对外推送。本升级分支关闭 Vercel 的 Git 自动部署，待明确批准上线后再手动部署或解除对应分支限制。

参考：[NotionNext v4.11.1](https://github.com/notionnext-org/NotionNext/releases/tag/v4.11.1) · [部署文档](https://github.com/notionnext-org/NotionNext/blob/main/docs/user-guide/deploy/vps.md)

## 服务器与域名选型（人民币参考，2026-12-28）

个人博客先选一台轻量服务器即可，不需要 GPU、独立数据库或 Kubernetes。建议 Linux Ubuntu 24.04 LTS、2 vCPU、4 GB RAM、60 GB SSD 以上。仅在本机/CI 构建镜像再上传时可试 2GB 运行环境；大图、文章多或构建内存不足时再升级。选购前在候选机房试通 Notion、GitHub、npm 镜像，并从国内及手机网络实测页面响应、图片和 TLS。低价不一定代表跨境链路稳定。

| 方案 | 适合 | 参考月价 | 普通 .com 域名 88 元首年后的大致首年合计 |
| --- | --- | ---: | ---: |
| Vercel Hobby | 先验证个人非商业站，不需维护 VPS | 0 | 88 元，若用自带域名为 0 |
| 腾讯云中国内地轻量 2 核 4G / 60GB / 5 Mbps / 500GB 月流量 | 国内读者多，能办理备案 | 65 元 | 868 元（不计算优惠） |
| 腾讯云香港入门型 2 核 4G / 70GB / 30 Mbps / 2048GB 月流量 | 不使用中国内地机房，注意跨境丢包 | 90 元 | 1,168 元 |
| 腾讯云海外入门型 2 核 4G / 60GB / 30 Mbps / 1536GB 月流量（如新加坡，实际按可售地域） | 海外访问、试用跨境路线 | 42 元 | 592 元 |

腾讯云有 4 核 4GB / 3Mbps 新用户首年 109 元促销展示，是否符合条件、可选地域、实际流量和续费价格以结算页为准，不能把首年促销当作长期价格。网易数帆现有产品更偏企业解决方案，未核实个人轻量主机的可比公开报价；如果有特别优惠订单，再比较同规格、带宽、流量、续费和售后。腾讯云通常更方便集中管理域名、DNS、轻量服务器及备案。中国内地服务器对外开放域名网站，必须先办理相应 ICP 备案；腾讯云轻量备案要求购买时长至少 90 天等条件，具体按其官方说明和所在地管局要求。香港及海外机房不涉及腾讯云中国内地网站的此项备案要求，但仍应遵守实际适用规则。

普通 `.com` 腾讯云当前首年 88 元、常规续费 95 元；可先使用测试地址，正式发布再买自己可长期持有的域名。域名与服务器可以分开购买；A/AAAA 记录指向服务器，域名迁移时只需更改 DNS。避免只因首年便宜选择续费很贵的后缀。SSL 可以通过 Caddy 或 Let's Encrypt 免费签发，无需为基本个人站点另买收费证书。服务器另计超额流量、备份、可选增值服务；价格会变化，不要未经确认启用付费增值服务或自动续费。

官方链接（按实际结算价和可售配置核对）：
- https://cloud.tencent.com/document/product/1207/73452 （价格总览）
- https://cloud.tencent.com/act/pro/lhsale （活动）
- https://cloud.tencent.com/document/product/1207/50103/ （地域及跨境网络）
- https://cloud.tencent.com/document/product/1207/45756 （备案）
- https://buy.cloud.tencent.com/domain/price （域名价格）
- https://vercel.com/pricing （Vercel）

## 自建 VPS 上线清单

- 用户确认可公开的发布库，核对数据库页面 ID 和访问范围。不要将完整的私人 Notion 工作区开启网络分享，亦不要把 `Invisible` 当作 Notion 的访问控制。必要时使用独立发布库，并保留现有原始库；首次上线需要用户确认公开范围。
- 在服务器控制台选 Linux、SSH 密钥（不要把账号密码粘贴到聊天中）、开启安全更新，配置防火墙：公网只开放 80/443，SSH 限于可信来源；3000 仅监听回环地址。Git 仓库可只读拉取。
- 安装 Docker 官方稳定版本及 Compose，拉取经过验收的升级分支；`.env.local`、私有令牌、SSH 私钥保存在相应安全配置位置，不加入仓库，不发到日志或公开镜像。
- **仅对已确认可公开的 Notion 内容源**，例如：

```bash
# 在仓库根目录，先准备本地环境变量并确认实际值；不要把尖括号占位符直接执行。
docker build \
  --build-arg NOTION_PAGE_ID="$NOTION_PAGE_ID" \
  --build-arg NEXT_PUBLIC_LINK="$NEXT_PUBLIC_LINK" \
  -t jianyan-blog:v4.11.1 .
docker run -d --name jianyan-blog --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  --env-file .env.production.local jianyan-blog:v4.11.1
```

  `.env.production.local` 应保存在服务器上，不提交 Git，至少配置相同的 `NOTION_PAGE_ID` 和 `NEXT_PUBLIC_LINK`。私库若需运行时 token 与构建时访问，应另行在私密预发布环境处理安全凭据（如 BuildKit secret），配置前不要部署。本命令是部署示例，不表示服务器已购买或网站已上线。
- Caddy 示例（替换为已解析并确认的域名）：

```caddyfile
blog.example.com {
  reverse_proxy 127.0.0.1:3000
}
```

  让 Caddy 管理 HTTPS。域名和公开页面范围检查通过后再实际开放。访问旧文章、分类、标签、菜单、RSS、站内搜索、评论加载、移动端，检查图片/CDN、404、HTTPS 和站点地图；核实隐藏文章和未发布文章直接 URL 也返回不可访问，不泄露私人内容。

## 以后怎么更新博客

**只写文章：** 在 Notion 的发布库新建文章，`type=Post`；先 `Draft`，写完再设置 `Published`，检查日期、分类、封面和唯一 slug。已有 slug 不随便更改，防止外部旧链接失效。不需要每次修改 GitHub。默认 ISR 缓存 60 秒，内容刷新受访问、缓存和 Notion API 状态影响；若修改迟迟不生效，检查权限、缓存和服务日志，必要时手动发起受保护的重新验证（配置 `REVALIDATION_TOKEN` 后使用官方 `/api/revalidate` 文档）或重启/redeploy，勿将该密钥公开。

**改主题、菜单或功能：** 先修改独立测试分支的 `blog.config.js`、`conf/` 环境配置或对应主题文件；简单内容导航优先在 Notion 管理（先核对当前主题支持的字段）。测试通过再部署新的镜像标签；长期保持 `main` 或指定生产分支稳定，不直接在运行容器内永久改源码。

**升级代码：** 关注官方 Releases，优先稳定版而不是频繁同步未发布 main。先备份 Notion 数据、生产配置和镜像标签，创建新版分支，按需迁移个性化配置，执行依赖锁定、测试、构建、私有预览，审核新增权限/外部服务后才能上线。不要把部署密钥存进源码。若新站异常，切回之前已验证镜像/旧部署和 DNS（如果曾改变），保留旧版直到验收。

**备份与运营：** Notion 内容定期导出并妥善保存；GitHub 保留源码与历史，服务器备份私有环境文件、反向代理配置和必要数据（加密、权限限制），保留至少一个已验证可回滚的镜像/生产版本。定期检查磁盘、访问日志、SSL 自动续期、流量和费用；不要直接把全量私人数据库备份传到公开 GitHub。

## 依赖镜像兼容性

升级分支将上游 lockfile 的 npm 镜像地址统一为 npm 官方 Registry，依赖版本和完整性校验值保持不变。这便于海外机房及 CI 直接构建。若实际服务器不能稳定连接官方 Registry，应在合法、受信任的网络环境中选择经完整性验证的可用镜像或在可用构建机生成镜像后部署，不跳过锁文件校验。

## 本次升级验收（2026-12-28）

- 基线：官方发布标签 v4.11.1（Next.js 15.5.27），旧 `main` 保留；升级分支无自动部署。测试使用官方支持范围内的 Node.js 24.24.0、Yarn 1.22.22；正式 Dockerfile 使用 Node 22，尚未在目标服务器或 Docker 中运行。
- `yarn install --frozen-lockfile`、`yarn type-check`、`yarn lint`（存在非阻塞警告）、`yarn build` 全部退出码 0；全套单元测试 662 通过、1 跳过，93 套通过、1 套跳过。新版构建成功生成 43 个静态页面。
- 使用实际 Notion 发布库在云端仅回环启动。全部当前已发布文章及普通单页均返回 HTTP 200 并核对标题；外链导航配置存在。当前隐藏记录的短路径、UUID 路径均返回 404。站点地图与 RSS 返回 200，未发现已检查的隐藏记录；首页分页正常。网页视觉、真实域名 DNS、TLS、目标机房速度和外部评论服务仍需上线前单独验收。
- 此次没有购买服务器、域名或改动生产站点，也没有变更 Notion 的共享权限。必须在确认发布范围、域名与服务器后才能正式上线。
