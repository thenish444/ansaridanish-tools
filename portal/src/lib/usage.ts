import 'server-only';
import fs from 'fs';
import path from 'path';
import { CONFIG } from './config';

/** Tools that keep files store them under <TOOLS_DATA_ROOT>/<tool>/users/<user id>/. */
const TOOL_DIRS = ['studio', 'feed', 'analytics'];

function dirSize(dir: string): number {
  let total = 0;
  let entries: fs.Dirent[];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return 0; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) total += dirSize(p);
    else if (e.isFile()) { try { total += fs.statSync(p).size; } catch { /* removed meanwhile */ } }
  }
  return total;
}

const cache = new Map<string, { at: number; bytes: number; byTool: Record<string, number> }>();

export function usage(userId: string, fresh = false) {
  const hit = cache.get(userId);
  if (!fresh && hit && Date.now() - hit.at < 20_000) return hit;
  const byTool: Record<string, number> = {};
  for (const t of TOOL_DIRS) byTool[t] = dirSize(path.join(CONFIG.dataRoot, t, 'users', safeId(userId)));
  const v = { at: Date.now(), bytes: Object.values(byTool).reduce((a, b) => a + b, 0), byTool };
  cache.set(userId, v);
  return v;
}

/** Same rule the tools use to turn a user id into a folder name. */
export function safeId(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}
