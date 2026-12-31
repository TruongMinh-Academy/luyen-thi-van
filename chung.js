/* PHÉP TÍNH DÙNG CHUNG cho app của cô, trang phụ huynh và máy chủ.
   tools/dung-may-chu.mjs chép nguyên tệp này vào may-chu/Code.gs: sửa ở đây rồi chạy lại lệnh đó. Không dùng DOM.
   S = { lop[], hs[], bu[], thu[], nghiLop{}, vang{}, chinh{}, gui{}, cd{} } */
const DANH_SACH = ['lop', 'hs', 'bu', 'thu'], TRA_CUU = ['nghiLop', 'vang', 'chinh', 'gui', 'cd'];
const sTrong = () => ({ lop: [], hs: [], bu: [], thu: [], nghiLop: {}, vang: {}, chinh: {}, gui: {}, cd: {} });

/* ---------- ngày tháng, chữ ---------- */
const haiSo = n => String(n).padStart(2, '0');
const ngayD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const ngayS = d => `${d.getFullYear()}-${haiSo(d.getMonth() + 1)}-${haiSo(d.getDate())}`;
const congNgay = (s, n) => { const d = ngayD(s); d.setDate(d.getDate() + n); return ngayS(d); };
const congThang = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${haiSo(d.getMonth() + 1)}`; };
const khongDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const timHet = (t, re) => { const r = []; t.replace(re, (...m) => { r.push(m); return ''; }); return r; };
const tienChu = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, '.') + ' đ';

/* ---------- lớp, học phí, lịch theo thời gian ---------- */
const lopCua = (S, id) => S.lop.find(c => c.id === id);
const maLop = c => c.vt || c.id; // mã ngắn dùng trên màn hình, link và nội dung chuyển khoản
const timLop = (S, k) => { k = String(k || '').toUpperCase(); return S.lop.find(c => maLop(c).toUpperCase() === k) || S.lop.find(c => c.id.toUpperCase() === k); }; // link cũ (?lop=12T4T) vẫn mở được
const dangMo = c => !c.an && !c.dong;
// phiCu: [{ den: 'yyyy-mm', phi }] giá áp dụng tới hết tháng đó; tháng cũ luôn tính theo học phí của tháng đó
const giaThang = (cu, ym, nay) => { const g = (cu || []).filter(g => g.den >= ym).sort((a, b) => a.den < b.den ? -1 : 1)[0]; return g ? g.phi : nay; };
const phiLop = (c, ym) => +giaThang(c.phiCu, ym, c.phi) || 0;
const phiCua = (S, x, id, ym) => { const r = giaThang((x.phiCu || {})[id], ym, (x.phi || {})[id]); return r != null && r !== '' ? +r : phiLop(lopCua(S, id), ym); };
// lichCu: [{ den: 'yyyy-mm-dd', lich }] lịch áp dụng tới hết ngày đó
const lichNgay = (c, ngay) => { const g = (c.lichCu || []).filter(g => g.den >= ngay).sort((a, b) => a.den < b.den ? -1 : 1)[0]; return g ? g.lich : c.lich; };

// mọi buổi của lớp trong tháng: theo lịch tuần, cộng buổi bù, đánh dấu buổi cả lớp nghỉ
function buoiThang(S, id, ym) {
  const c = lopCua(S, id), r = []; if (!c) return r;
  for (let d = ngayD(ym + '-01'); ngayS(d).startsWith(ym); d.setDate(d.getDate() + 1)) {
    const n = ngayS(d); if (c.tu && n < c.tu || c.dong && n >= c.dong) continue;
    for (const l of lichNgay(c, n)) if (+l.d === d.getDay()) r.push({ ngay: n, s: l.s, e: l.e });
  }
  // buổi bù; có `thay` là buổi đổi từ ngày khác sang (buổi gốc biến mất, số buổi không đổi)
  const bu = S.bu.filter(b => b.lop === id), thay = new Set(bu.map(b => b.thay).filter(Boolean)), q = r.filter(b => !thay.has(b.ngay));
  for (const b of bu) if (b.ngay.startsWith(ym)) q.push({ ngay: b.ngay, s: b.s, e: b.e, bu: b.id, thay: b.thay });
  for (const b of q) b.nghi = S.nghiLop[id + '|' + b.ngay] || '';
  return q.sort((a, b) => (a.ngay + a.s < b.ngay + b.s ? -1 : 1));
}
// học phí = học phí mỗi buổi × (buổi theo lịch − buổi lớp nghỉ − buổi học sinh nghỉ)
function soBuoi(S, x, id, ym) {
  const b = buoiThang(S, id, ym).filter(b => (!(x.tu || {})[id] || b.ngay >= x.tu[id]) && (!(x.thoi || {})[id] || b.ngay < x.thoi[id]))
    .map(b => ({ ...b, tt: b.nghi ? 'nghi' : S.vang[`${x.id}|${id}|${b.ngay}`] ? 'vang' : 'co' }));
  const chinh = S.chinh[`${x.id}|${id}|${ym}`], dem = b.filter(b => b.tt === 'co').length, phi = phiCua(S, x, id, ym);
  const n = chinh != null ? Math.min(chinh, dem) : dem, da = S.thu.reduce((a, p) => a + (p.hs === x.id && p.lop === id ? p.muc.reduce((u, m) => u + (m.ym === ym ? m.n : 0), 0) : 0), 0);
  return { b, n, da, con: phi ? Math.max(0, n - da) : 0, vang: b.filter(b => b.tt === 'vang'), phi };
}
const theoTen = (a, b) => { const t = x => x.ten.replace(/ \d+$/, '').split(' ').pop(); return t(a).localeCompare(t(b), 'vi') || a.ten.localeCompare(b.ten, 'vi'); };
const trongLop = (S, id) => S.hs.filter(x => x.lop.includes(id) && !(x.thoi || {})[id]).sort(theoTen);

// danh sách tính học phí của tháng: em đang học, cộng em đã thôi học nhưng tháng đó còn buổi
const emThang = (S, id, ym) => trongLop(S, id).concat(S.hs.filter(x => x.lop.includes(id) && (x.thoi || {})[id] > ym && soBuoi(S, x, id, ym).n).sort(theoTen));

/* ---------- nội dung chuyển khoản: mã học sinh, mã lớp, tháng + số buổi, rồi tới tên (≤ 25 ký tự để app ngân hàng tự điền được) ---------- */
function noiDung(ma, ten, vt, muc) {
  const s = [ma, vt, ...muc.filter(m => m.n).map(m => `T${+m.ym.slice(5)}B${m.n}`)].join(' ');
  const tu = khongDau(ten).toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter(Boolean);
  while (tu.length && s.length + 1 + tu.join(' ').length > 25) tu.shift();
  return tu.length ? s + ' ' + tu.join(' ') : s;
}
const doanNam = (th, nay) => { const l = th - nay.slice(5, 7), y = +nay.slice(0, 4) + (l > 3 ? -1 : l < -8 ? 1 : 0); return `${y}-${haiSo(th)}`; };
// đọc nội dung chuyển khoản; ngân hàng có thể bỏ dấu cách hoặc thêm chữ hai đầu
function docNoiDung(S, t, nay) {
  t = khongDau(t).toUpperCase().replace(/[^A-Z0-9]+/g, ' ');
  const ma = [...new Set(S.lop.flatMap(c => [maLop(c), c.id]))].map(k => k.toUpperCase()).sort((a, b) => b.length - a.length).join('|');
  for (const m of ma ? timHet(t, new RegExp(`TM ?(\\d{3,4}) ?(${ma}) ?((?:T ?\\d{1,2} ?B ?\\d{1,2} ?)+)`, 'g')) : []) {
    const x = S.hs.find(x => x.ma === 'TM' + m[1]), c = timLop(S, m[2]);
    if (x && c && x.lop.includes(c.id)) return { hs: x.id, lop: c.id, muc: timHet(m[3], /T ?(\d{1,2}) ?B ?(\d{1,2})/g).map(k => ({ ym: doanNam(+k[1], nay), n: +k[2] })).filter(k => k.n) };
  }
  // mã QR kiểu cũ: "TM045 TEN T11"
  const c = t.match(/TM ?(\d{3,4})(?!\d)/), x = c && S.hs.find(x => x.ma === 'TM' + c[1]);
  return x ? { hs: x.id, cu: timHet(t.slice(c.index + c[0].length), /\bT(\d{1,2})\b/g).map(k => +k[1]).filter(k => k > 0 && k < 13).map(k => doanNam(k, nay)) } : null;
}
// chia một khoản tiền vào các lớp, các tháng còn chưa đóng của em (khoản không ghi rõ số buổi)
function chiaTien(S, x, yms, tien) {
  const can = [...yms].sort().flatMap(ym => x.lop.filter(id => lopCua(S, id)).map(id => ({ id, ym, k: soBuoi(S, x, id, ym) }))).filter(o => o.k.con);
  const r = []; let con = tien; const lay = (o, n) => { r.push({ lop: o.id, muc: [{ ym: o.ym, n }], tien: n * o.k.phi }); con -= n * o.k.phi; };
  const du = can.find(o => o.k.con * o.k.phi === tien);
  if (du) lay(du, du.k.con); else for (const o of can) { const n = Math.min(o.k.con, Math.floor(con / o.k.phi)); if (n) lay(o, n); }
  return { r, du: con };
}
// một khoản chuyển khoản ⇒ các dòng ghi sổ. xem: '' đã rõ · 'ai' chưa rõ học sinh · 'tien' số tiền không khớp số buổi · 'lech' ít buổi hơn sổ · 'thua' đã đóng đủ trước đó
function taoKhoan(S, g) {
  const nay = g.ngay, d = docNoiDung(S, g.nd, nay), goc = { ngay: g.ngay, gio: g.gio, kieu: g.kieu || 'ck', nd: g.nd, luc: g.luc };
  if (!d) return [{ id: g.id, hs: null, lop: null, muc: [], tien: g.tien, ...goc, xem: 'ai' }];
  const x = S.hs.find(x => x.id === d.hs);
  if (d.muc && d.muc.length) {
    const ks = d.muc.map(m => ({ m, k: soBuoi(S, x, d.lop, m.ym) })), dung = ks.reduce((a, o) => a + o.m.n * o.k.phi, 0), p = { id: g.id, hs: d.hs, lop: d.lop, muc: d.muc, tien: g.tien, ...goc };
    if (dung !== g.tien) p.xem = 'tien'; else if (ks.some(o => o.m.n > o.k.con)) p.xem = 'thua'; else if (ks[0].m.n < ks[0].k.con) p.xem = 'lech';
    if (p.xem === 'tien') { let con = g.tien; p.muc = ks.map(o => { const n = Math.min(o.m.n, Math.floor(con / (o.k.phi || 1))); con -= n * o.k.phi; return { ym: o.m.ym, n }; }); }
    return [p];
  }
  const yms = d.cu && d.cu.length ? d.cu : [nay.slice(0, 7), congThang(nay.slice(0, 7), -1)], { r, du } = chiaTien(S, x, yms, g.tien);
  if (!r.length) return [{ id: g.id, hs: null, lop: null, muc: [], tien: g.tien, ...goc, xem: 'ai' }];
  r[0].tien += du; return r.map((o, i) => ({ id: g.id + (i ? '-' + i : ''), hs: x.id, ...o, ...goc, ...(du && !i ? { xem: 'tien' } : {}) }));
}
// còn phải xem hay không: 'lech' tự hết khi cô sửa sổ cho khớp
const canXem = (S, p) => !!p.xem && (p.xem !== 'lech' || !S.hs.some(x => x.id === p.hs) || !lopCua(S, p.lop) || soBuoi(S, S.hs.find(x => x.id === p.hs), p.lop, p.muc[0].ym).con > 0);

/* ---------- mã VietQR (chuẩn EMVCo / NAPAS) ---------- */
const tlv = (id, v) => id + haiSo(v.length) + v;
function crc16(s) { let c = 0xffff; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function vietQR(tk, tien, nd) {
  const m = tlv('00', 'A000000727') + tlv('01', tlv('00', tk.bin) + tlv('01', tk.so)) + tlv('02', 'QRIBFTTA');
  const p = tlv('00', '01') + tlv('01', '12') + tlv('38', m) + tlv('53', '704') + tlv('54', String(Math.round(tien))) + tlv('58', 'VN') + tlv('62', tlv('08', nd)) + '6304';
  return p + crc16(p);
}

/* ---------- đồng bộ: so hai bản sổ, áp thay đổi ---------- */
// thay đổi = { b: tên bảng, k: khoá, v: giá trị | null (xoá) }
function soSanh(cu, moi) {
  const r = [], bang = (b, A, B) => { for (const k in B) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) r.push({ b, k, v: B[k] }); for (const k in A) if (!(k in B)) r.push({ b, k, v: null }); };
  const theoId = a => Object.fromEntries(a.map(o => [o.id, o]));
  for (const b of DANH_SACH) bang(b, theoId(cu[b]), theoId(moi[b])); for (const b of TRA_CUU) bang(b, cu[b], moi[b]);
  return r;
}
function apDung(S, td) {
  const o = {}; // chỉ mục từng bảng danh sách, dựng khi cần
  for (const { b, k, v } of td) {
    if (TRA_CUU.includes(b)) { if (v == null) delete S[b][k]; else S[b][k] = v; continue; }
    if (!DANH_SACH.includes(b)) continue;
    const m = o[b] || (o[b] = new Map(S[b].map((e, i) => [e.id, i]))), i = m.get(k);
    if (v == null) { if (i != null) { S[b][i] = null; m.delete(k); } } else if (i != null) S[b][i] = v; else { m.set(k, S[b].length); S[b].push(v); }
  }
  for (const b in o) S[b] = S[b].filter(Boolean);
  return S;
}

/* ---------- phần trang phụ huynh được xem: đúng một lớp, tháng đang thu và hai tháng trước ---------- */
const thangThu = (c, nay) => c.thu || (c.tu && c.tu.slice(0, 7) > nay.slice(0, 7) ? c.tu : nay).slice(0, 7);
// một lớp, chỉ có học sinh của lớp đó (khac để trống: bản trang cũ còn lưu trong máy vẫn đọc mục này)
function trangLop(S, k, nay, thang, rieng) {
  const c = timLop(S, k); if (!c || c.dong) return null;
  const ym = thang || thangThu(c, nay), b = buoiThang(S, c.id, ym), cu = [-1, -2].map(i => congThang(ym, i)).filter(t => !c.tu || t >= c.tu.slice(0, 7));
  const em = trongLop(S, c.id).concat(S.hs.filter(x => x.lop.includes(c.id) && (x.thoi || {})[c.id] && [ym, ...cu].some(t => soBuoi(S, x, c.id, t).con)).sort(theoTen)).map(x => {
    const g = soBuoi(S, x, c.id, ym), tt = b.map(d => { const y = g.b.find(z => z.ngay === d.ngay && z.s === d.s); return y ? y.tt[0] : '-'; }).join(''); // c có học, v con nghỉ, n lớp nghỉ, - chưa vào lớp
    return { ma: x.ma, ten: x.ten, n: g.n, da: g.da, con: g.con, phi: g.phi, tt, cu: cu.map(t => { const o = soBuoi(S, x, c.id, t); return [t, o.con, o.phi]; }), khac: [] };
  });
  const r = { lop: { id: c.id, vt: maLop(c), ten: c.ten, lich: c.lich }, ym, b: b.map(d => d.ngay), em, tk: S.cd.tk || {} }, g = !rieng && (c.gop || {})[ym];
  if (g) r.gop = trangLop(S, k, nay, g, 1); // lớp thu gộp hai tháng (c.gop = { tháng thu: tháng gộp vào }): kèm trang của tháng gộp vào
  return r;
}
