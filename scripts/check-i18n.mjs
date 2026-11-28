#!/usr/bin/env node
/**
 * Kiểm tra đa ngôn ngữ:
 *  1. Mọi namespace có đủ cả vi/ và en/, và cùng tập key (kể cả key lồng nhau, hậu tố _one/_other).
 *  2. Các key t("ns:key") / t("key") dùng trong code có tồn tại không (chỉ kiểm tra key là chuỗi cố định).
 *  3. Liệt kê dòng còn chữ tiếng Việt viết cứng trong code (bỏ qua comment, console.*,
 *     và dòng có comment "i18n-ignore").
 *
 * Dùng: node scripts/check-i18n.mjs [đường-dẫn-hoặc-thư-mục ...]   (mặc định: src)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const LOCALES = path.join(ROOT, "src", "i18n", "locales");
const LANGS = ["vi", "en"];
// Đủ mọi nguyên âm có dấu (kể cả ó, ò, ì, í, ú, ù, ọ, ủ, é, è...), không chỉ â/ă/ê/ô/ơ/ư
const VN_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
// Chuẩn hóa NFC trước khi kiểm tra: chữ Việt lưu dạng tổ hợp (NFD) không khớp regex trên
const VN = { test: (s) => VN_CHARS.test(String(s).normalize("NFC")) };

const flatten = (obj, prefix = "", out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flatten(v, key, out);
    else out[key] = v;
  }
  return out;
};

let problems = 0;
const report = (msg) => {
  problems++;
  console.log(msg);
};

// 1. Key parity
const bundles = {};
for (const lang of LANGS) {
  bundles[lang] = {};
  for (const file of fs.readdirSync(path.join(LOCALES, lang))) {
    if (!file.endsWith(".json")) continue;
    const ns = file.slice(0, -5);
    try {
      bundles[lang][ns] = flatten(JSON.parse(fs.readFileSync(path.join(LOCALES, lang, file), "utf8")));
    } catch (e) {
      report(`[json] ${lang}/${file}: ${e.message}`);
    }
  }
}
const allNs = new Set(LANGS.flatMap((l) => Object.keys(bundles[l])));
const baseKey = (k) => k.replace(/_(zero|one|two|few|many|other)$/, "");
for (const ns of allNs) {
  for (const lang of LANGS) {
    if (!bundles[lang][ns]) report(`[missing-file] ${lang}/${ns}.json`);
  }
  if (!bundles.vi[ns] || !bundles.en[ns]) continue;
  // Số nhiều: tiếng Việt chỉ cần _other, tiếng Anh cần _one + _other -> so sánh theo key gốc
  const vi = new Set(Object.keys(bundles.vi[ns]).map(baseKey));
  const en = new Set(Object.keys(bundles.en[ns]).map(baseKey));
  for (const k of vi) if (!en.has(k)) report(`[missing-key] en/${ns}.json: ${k}`);
  for (const k of en) if (!vi.has(k)) report(`[missing-key] vi/${ns}.json: ${k}`);
  for (const [k, v] of Object.entries(bundles.en[ns])) {
    // Tên ngôn ngữ viết bằng chính ngôn ngữ đó ("Tiếng Việt") là cố ý
    if (typeof v === "string" && VN.test(v) && !k.startsWith("language.")) report(`[untranslated] en/${ns}.json: ${k} = ${v}`);
  }
}

// 2 + 3. Quét code
const targets = process.argv.slice(2);
const files = [];
const walk = (p) => {
  const stat = fs.statSync(p);
  if (stat.isDirectory()) {
    for (const f of fs.readdirSync(p)) if (f !== "i18n" && f !== "node_modules") walk(path.join(p, f));
  } else if (/\.(jsx?|tsx?)$/.test(p)) files.push(p);
};
for (const t of targets.length ? targets : ["src"]) walk(path.resolve(ROOT, t));

const hasKey = (ns, key) => {
  const flat = bundles.vi[ns];
  if (!flat) return false;
  return key in flat || Object.keys(flat).some((k) => k.startsWith(`${key}_`) || k.startsWith(`${key}.`));
};

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  // namespace mặc định của file: useTranslation("ns") hoặc useTranslation(["ns", ...])
  const nsMatch = text.match(/useTranslation\(\s*(?:\[\s*)?["'`]([\w-]+)["'`]/);
  const defaultNs = nsMatch ? nsMatch[1] : "common";
  for (const m of text.matchAll(/\bt\(\s*["'`]([^"'`$]+)["'`]/g)) {
    let [ns, key] = m[1].includes(":") ? m[1].split(":") : [defaultNs, m[1]];
    if (!hasKey(ns, key) && !(ns === defaultNs && hasKey("common", key))) {
      const line = text.slice(0, m.index).split("\n").length;
      report(`[unknown-key] ${rel}:${line} ${ns}:${key}`);
    }
  }
  let inBlock = false;
  text.split("\n").forEach((line, i) => {
    const s = line.trim();
    if (inBlock) {
      if (s.includes("*/")) inBlock = false;
      return;
    }
    if (s.startsWith("/*") || s.startsWith("{/*")) {
      if (!s.includes("*/")) inBlock = true;
      return;
    }
    // Dòng cố ý giữ tiếng Việt (regex bỏ dấu, dữ liệu địa danh...): thêm comment "i18n-ignore"
    if (s.includes("i18n-ignore")) return;
    if (s.startsWith("//") || s.startsWith("*") || /^console\.|^\s*console\./.test(s)) return;
    const code = s.replace(/\/\/.*$/, "").replace(/\{\/\*.*?\*\/\}/g, "").replace(/console\.\w+\(.*\)/, "");
    if (VN.test(code)) report(`[hardcoded] ${rel}:${i + 1} ${s.slice(0, 120)}`);
  });
}

console.log(problems ? `\n${problems} vấn đề.` : "OK: không có vấn đề.");
process.exitCode = problems ? 1 : 0;
