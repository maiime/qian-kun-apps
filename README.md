# qian-kun-apps

QK 应用市场索引仓库。Shell（桌面应用）通过此仓库获取可安装应用列表。

## 工作方式

- 每个应用一个目录 `apps/<id>/`，内含 `app.json`（展示元数据）
- GitHub Action（`.github/workflows/build-index.yml`）聚合所有 `app.json` 生成根目录 `index.json`
- Shell 客户端经 CDN 拉取 `index.json`（国外 jsDelivr / 国内 Gitee raw）
- **图标不在本仓库**——约定每个应用 npm 包根目录提供 `icon.png`，经 npm CDN 加载

## app.json 字段

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 应用运行时 id（不含 npm scope，如 `base64`） |
| `npm` | 是 | npm 包名（如 `@qian-kun/base64`） |
| `name` | 是 | 展示名称 |
| `description` | 否 | 一句话描述 |
| `category` | 否 | 分类 |
| `tags` | 否 | 标签数组 |
| `author` | 否 | 作者 |
| `homepage` | 否 | 主页 |

> 本仓库**不含** `icon` 字段。图标约定为应用 npm 包根目录的 `icon.png`，由客户端经 npm CDN 加载。

## 上架流程

1. 发布应用到 npm `@qian-kun/<id>`（包根目录含 `icon.png`）
2. 向 Gitee 仓库提 PR，新增 `apps/<id>/app.json`
3. PR 合并后，本地跑 `node scripts/build-index.mjs` 重建 `index.json` 并提交，CDN 刷新后商店可见

## index.json 结构

```json
{
  "version": 1,
  "apps": [
    { "id": "base64", "npm": "@qian-kun/base64", "name": "Base64 编解码", "description": "..." }
  ]
}
```

## 仓库与镜像

- **Gitee（主开发仓库）**：`gitee.com/maii/qian-kun-apps`——国内提交在此
- **GitHub（镜像，供 jsDelivr）**：`github.com/maiime/qian-kun-apps`——由 Gitee「仓库镜像管理」Push 同步

## 维护流程

1. 改 `apps/<id>/app.json`
2. 本地跑 `node scripts/build-index.mjs` 重新生成 `index.json`（Gitee 无 CI，须本地生成）
3. 一起 commit 到 Gitee
4. Gitee 镜像自动同步 GitHub，jsDelivr 刷新后生效
