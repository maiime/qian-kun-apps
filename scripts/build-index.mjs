#!/usr/bin/env node
/**
 * 聚合 apps/<id>/app.json 生成根目录 index.json。
 * @功能 读取所有应用的展示元数据，校验必填字段，输出聚合索引。
 *       图标不在本仓库（约定应用 npm 包根目录提供 icon.png），故 index.json 不含图标字段。
 */

import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(__dirname, '..')
const appsDir = join(root, 'apps')
const outPath = join(root, 'index.json')

/**
 * 读取并校验单个应用元数据。
 * @param {string} dir - apps/ 下的应用目录名
 * @returns {object|null} 合法则返回元数据对象；缺少必填字段(id/npm/name)或解析失败则返回 null
 */
function readApp(dir) {
  const manifestPath = join(appsDir, dir, 'app.json')
  try {
    const raw = JSON.parse(readFileSync(manifestPath, 'utf-8'))
    if (!raw.id || !raw.npm || !raw.name) {
      console.warn(`  ⚠️  ${dir}: 缺少必填字段(id/npm/name)，跳过`)
      return null
    }
    return raw
  } catch (e) {
    console.warn(`  ⚠️  ${dir}: 读取/解析 app.json 失败 — ${e.message}`)
    return null
  }
}

const dirs = readdirSync(appsDir).filter((d) => statSync(join(appsDir, d)).isDirectory())

console.log(`聚合 ${dirs.length} 个应用...\n`)
const apps = []
for (const dir of dirs.sort()) {
  const app = readApp(dir)
  if (app) {
    apps.push(app)
    console.log(`  ✓ ${app.id}`)
  }
}

const index = { version: 1, apps }
writeFileSync(outPath, JSON.stringify(index, null, 2) + '\n')
console.log(`\nindex.json 已生成，共 ${apps.length} 个应用 → ${outPath}`)
