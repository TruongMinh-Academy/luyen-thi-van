/* SỔ CỦA CÔ: lưu trên máy trước (mở là thấy ngay), rồi đồng bộ với máy chủ qua hàng đợi. Chưa nối máy chủ thì chạy riêng trên máy. */
const KHO = 'lopvan2', KHO_CU = 'truongminh_hocphi_gh_v1', MC = (window.CAU_HINH || {}).mayChu || '';
let HOM_NAY = ngayS(new Date()), THANG = HOM_NAY.slice(0, 7);
const dungKho = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
// K = { S, ver, hang: thay đổi chờ gửi, dang: gói đang gửi, tk: phiên đăng nhập, ng: người dùng, rong: sổ trên mạng còn trống, gop: thay đổi ghi ở app cũ trên máy này mà sổ trên mạng chưa có, luc, xem: đã xem tiền về tới lúc nào }
let K = { ver: 0, hang: [], ...dungKho(KHO) }, S = K.S || null; delete K.S;
const luuKho = () => { try { localStorage.setItem(KHO, JSON.stringify({ ...K, S })); } catch (e) { bao('Máy đã hết chỗ lưu. Cô xoá bớt dữ liệu rồi mở lại app.'); } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

async function goi(viec, p = {}, giay = 30) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), giay * 1000);
  try { return await (await fetch(MC, { method: 'POST', body: JSON.stringify({ viec, tk: K.tk, ...p }), signal: c.signal })).json(); }
  catch (e) { return { ok: false, code: 'MANG' }; } finally { clearTimeout(h); }
}
let dangDB = false, henDB;
const henDongBo = (ms = 500) => { clearTimeout(henDB); henDB = setTimeout(dongBo, ms); };
function xepHang(td) { if (MC && !K.rong) K.hang.push(...td); luuKho(); henDongBo(); }
const coSoCu = () => { const cu = dungKho(KHO_CU); return !!(cu && cu.classes && !cu.demo && +cu.rev >= 3); };
// máy từng điểm danh bằng app cũ: phần ghi sau bản sổ 8/12 mà sổ trên mạng chưa có. cu: sổ đang có trên máy, S: sổ vừa lấy về
async function timGop(cu) {
  if (!cu || !cu.hs.length || !coSoCu()) return;
  let goc; try { goc = await (await fetch('goc.json')).json(); } catch (e) { return; }
  const tim = (b, k) => DANH_SACH.includes(b) ? S[b].find(o => o.id === k) : S[b][k], c0 = soSanh(sTrong(), cu), co = new Set(c0.map(t => t.b + '|' + t.k));
  for (const m in goc) if (!co.has(m)) { const i = m.indexOf('|'); c0.push({ b: m.slice(0, i), k: m.slice(i + 1), v: null }); }
  const td = c0.filter(({ b, k, v }) => b !== 'cd' && (v == null ? 'x' : dauVet(b, v)) !== goc[b + '|' + k] && dauVet(b, tim(b, k)) !== dauVet(b, v)).map(t => { const l = t.b === 'lop' && t.v && tim('lop', t.k); return l ? { ...t, v: { ...t.v, k: l.k, thu: l.thu } } : t; });
  if (td.length) K.gop = td;
}
// chìa khoá riêng của lớp, nằm cuối link gửi phụ huynh. Lớp thử dùng chìa khoá cố định vì không hiện trong app
const taoKhoa = id => id === 'THU' ? 'LOPTHU' : [...crypto.getRandomValues(new Uint8Array(6))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
function capKhoa() { const td = S.lop.filter(c => !c.k).map(c => { c.k = taoKhoa(c.id); return { b: 'lop', k: c.id, v: c }; }); if (td.length) K.hang.push(...td); }
async function dongBo() {
  if (!MC || !K.tk || dangDB) return;
  dangDB = true; let r;
  try {
    if (!K.ver) { // máy mới đăng nhập: lấy sổ trên mạng về, bản đang có trên máy cất sang chỗ khác
      r = await goi('dongBo', { ver: 0, td: [] });
      if (r.ok && r.rong) { const moi = !K.rong; K.rong = 1; luuKho(); if (moi) veT(); return; }
      if (r.ok) { const cu = S; K.rong = 0; if (S && S.hs.length) try { localStorage.setItem(KHO + '_luu', JSON.stringify({ v: 2, S })); } catch (e) { /* bỏ qua */ } S = apDung(sTrong(), r.td); K.ver = r.ver; K.hang = []; await timGop(cu); }
    } else {
      const g = K.dang || (K.hang.length ? (K.dang = { rid: uid(), n: Math.min(400, K.hang.length) }) : null); luuKho();
      r = await goi('dongBo', { ver: K.ver, td: g ? K.hang.slice(0, g.n) : [], rid: g && g.rid });
      if (r.ok) { if (g) { K.hang = K.hang.slice(g.n); delete K.dang; } apDung(S, r.td); apDung(S, K.hang); K.ver = r.ver; }
    }
    if (r.ok) { K.luc = Date.now(); capKhoa(); if (r.ng) K.ng = r.ng; luuKho(); if (r.td.length) khiDoi(r.td); } else if (r.code === 'AUTH') { K.tk = null; luuKho(); veT(); }
  } finally { dangDB = false; }
  if (K.hang.length && r && r.ok) henDongBo(0); else if (K.hang.length) henDongBo(15000);
}
async function duaLen() { // lần đầu: đưa toàn bộ sổ lên máy chủ
  while (dangDB) await new Promise(r => setTimeout(r, 150));
  const r = await goi('dongBo', { ver: 0, td: [] }); if (!r.ok) return 'MANG';
  if (!r.rong) { K.rong = K.ver = 0; await dongBo(); return 'CO'; } // máy khác vừa đưa lên: lấy sổ đó về
  while (dangDB) await new Promise(r => setTimeout(r, 150));
  K.hang = soSanh(sTrong(), S); K.rong = 0; delete K.dang; K.ver = 1; luuKho(); await dongBo();
}
async function moSo() {
  if (S) return;
  const cu = dungKho(KHO_CU);
  if (cu && cu.classes && !cu.demo && +cu.rev >= 3) S = chuyenSoCu(cu, HOM_NAY); // điểm danh, khoản thu cô đã nhập ở app cũ trên máy này
  else if (!MC) try { S = chuyenSoCu(await (await fetch('data.json?t=' + Date.now())).json(), HOM_NAY); } catch (e) { /* mất mạng */ }
  if (S) luuKho(); else S = sTrong();
}
const sangNgay = () => { const n = ngayS(new Date()); if (n === HOM_NAY) return false; HOM_NAY = n; THANG = n.slice(0, 7); return true; };
