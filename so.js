/* SỔ CỦA CÔ: lưu trên máy trước (mở là thấy ngay), rồi đồng bộ với máy chủ qua hàng đợi. Chưa nối máy chủ thì chạy riêng trên máy. */
const KHO = 'lopvan2', KHO_CU = 'truongminh_hocphi_gh_v1', MC = (window.CAU_HINH || {}).mayChu || '';
let HOM_NAY = ngayS(new Date()), THANG = HOM_NAY.slice(0, 7);
const dungKho = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
// K = { S, ver, hang: thay đổi chờ gửi, dang: gói đang gửi, tk: phiên đăng nhập, ng: người dùng, rong: sổ trên mạng còn trống, luc, xem: đã xem tiền về tới lúc nào }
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
async function dongBo() {
  if (!MC || !K.tk || dangDB || K.rong) return;
  dangDB = true; let r;
  try {
    if (!K.ver) { // máy mới đăng nhập: lấy sổ trên mạng về, bản đang có trên máy cất sang chỗ khác
      r = await goi('dongBo', { ver: 0, td: [] });
      if (r.ok && r.rong) { K.rong = 1; luuKho(); veT(); return; }
      if (r.ok) { if (S && S.hs.length) try { localStorage.setItem(KHO + '_luu', JSON.stringify({ v: 2, S })); } catch (e) { /* bỏ qua */ } S = apDung(sTrong(), r.td); K.ver = r.ver; K.hang = []; }
    } else {
      const g = K.dang || (K.hang.length ? (K.dang = { rid: uid(), n: Math.min(400, K.hang.length) }) : null); luuKho();
      r = await goi('dongBo', { ver: K.ver, td: g ? K.hang.slice(0, g.n) : [], rid: g && g.rid });
      if (r.ok) { if (g) { K.hang = K.hang.slice(g.n); delete K.dang; } apDung(S, r.td); apDung(S, K.hang); K.ver = r.ver; }
    }
    if (r.ok) { K.luc = Date.now(); if (r.ng) K.ng = r.ng; luuKho(); if (r.td.length) khiDoi(r.td); } else if (r.code === 'AUTH') { K.tk = null; luuKho(); veT(); }
  } finally { dangDB = false; }
  if (K.hang.length && r && r.ok) henDongBo(0); else if (K.hang.length) henDongBo(15000);
}
async function duaLen() { // lần đầu: đưa toàn bộ sổ trên máy này lên máy chủ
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
