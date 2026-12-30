// Ghép chung.js + may-chu/nguon.js thành một tệp may-chu/Code.gs để dán vào Apps Script. Chạy: node tools/dung-may-chu.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const g = new URL('../', import.meta.url), doc = t => readFileSync(new URL(t, g), 'utf8');
writeFileSync(new URL('may-chu/Code.gs', g), doc('may-chu/nguon.js') + '\n\n/* ═════════ PHÉP TÍNH DÙNG CHUNG (chép từ chung.js, không sửa ở đây) ═════════ */\n' + doc('chung.js'));
console.log('Đã ghép may-chu/Code.gs');
