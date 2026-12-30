/* DỮ LIỆU MẪU cho bản duyệt. Lịch, học phí, sĩ số giống thật; TÊN HỌC SINH LÀ TÊN GIẢ, sinh ngẫu nhiên. */
const HOM_NAY = '2026-12-30';
const THANG = '2026-12';

// mã, tên, khối, [thứ (0 = CN), vào, ra], học phí mỗi buổi, sĩ số
const LOP_GOC = [
  ['12T2', 'Lớp 12 ôn luyện', 12, [1, '14:20', '16:20'], 170000, 13],
  ['12N2', 'Lớp 12 ĐGNL', 12, [1, '18:00', '20:00'], 170000, 10],
  ['11T3', 'Lớp 11 sáng', 11, [2, '09:20', '11:10'], 180000, 13],
  ['10T3', 'Lớp 10', 10, [2, '18:00', '20:00'], 180000, 7],
  ['12N3', 'Lớp 12 ĐGNL', 12, [2, '20:00', '22:00'], 170000, 6],
  ['11T4', 'Lớp 11 sáng', 11, [3, '09:00', '11:00'], 180000, 19],
  ['12C4', 'Lớp 12 chiều', 12, [3, '14:30', '16:30'], 170000, 8],
  ['12T4', 'Lớp 12 tối', 12, [3, '17:45', '19:45'], 170000, 15],
  ['9T5', 'Lớp 9', 9, [4, '18:15', '20:15'], 180000, 5],
  ['11T6', 'Lớp 11 sáng', 11, [5, '08:30', '10:30'], 180000, 21],
  ['12N7', 'Lớp 12 ĐGNL', 12, [6, '08:30', '10:30'], 170000, 16],
  ['11T7', 'Lớp 11 chiều', 11, [6, '15:00', '17:00'], 180000, 4],
];

// số tài khoản nhận tiền: lấy đúng cấu hình đang dùng ở app thật để quét thử mã QR
const TAI_KHOAN = { bin: '970407', so: '2412198900', ten: 'NGUYEN DOAN TRUONG GIANG', nganHang: 'Techcombank' };

function taoDuLieu() {
  let h = 20261230;
  const rnd = () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chon = a => a[Math.floor(rnd() * a.length)];
  const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', 'Dương', 'Phan', 'Trịnh', 'Lương'];
  const DEM = ['Minh', 'Thu', 'Gia', 'Bảo', 'Khánh', 'Ngọc', 'Hà', 'Tuấn', 'Phương', 'Thanh', 'Hoàng', 'Đức', 'Mai', 'Quỳnh', 'Tường', 'Hải'];
  const TEN = ['An', 'Anh', 'Châu', 'Dương', 'Giang', 'Hân', 'Huy', 'Khoa', 'Linh', 'Long', 'My', 'Nam', 'Ngân', 'Nhi', 'Phong', 'Quân', 'Tâm', 'Trang', 'Vy', 'Yến', 'Chi', 'Đạt', 'Thảo', 'Uyên'];
  const S = {
    lop: LOP_GOC.map(([id, ten, khoi, l, phi]) => ({ id, ten, khoi, lich: [{ d: l[0], s: l[1], e: l[2] }], phi })),
    hs: [], nghiLop: {}, vang: {}, bu: [], chinh: {}, thu: [], gui: {}, nh: '',
  };
  const co = new Set(); let gap = 0;
  for (const [id, , khoi, , , n] of LOP_GOC) for (let i = 0; i < n; i++) {
    const cu = S.hs.filter(x => x.khoi === khoi && x.lop.length === 1 && !x.lop.includes(id));
    if (gap < 15 && cu.length && rnd() < .2) { chon(cu).lop.push(id); gap++; continue; }
    let ten; do ten = `${chon(HO)} ${chon(DEM)} ${chon(TEN)}`; while (co.has(ten)); co.add(ten);
    S.hs.push({ id: 'h' + (S.hs.length + 1), ma: 'TM' + String(S.hs.length + 1).padStart(3, '0'), ten, khoi, lop: [id], tu: {}, thoi: {}, phi: {}, sdt: '' });
  }
  S.nghiLop['9T5|2026-12-24'] = 'Giáng sinh';
  S.nghiLop['11T6|2026-12-25'] = 'Giáng sinh';
  S.nghiLop['10T3|2026-12-15'] = 'Cô bận';
  S.bu.push({ lop: '10T3', ngay: '2026-12-20', s: '09:00', e: '11:00' });
  // vắng rải rác những buổi đã qua của tháng 11, 12
  for (const x of S.hs) for (const id of x.lop) for (const ym of ['2026-11', THANG]) for (const b of buoiThang(S, id, ym)) if (!b.nghi && b.ngay < HOM_NAY && rnd() < .055) S.vang[`${x.id}|${id}|${b.ngay}`] = 1;
  // tháng 11 đa số đã đóng, tháng 12 mới thu được một phần
  const DA_GUI = ['12T2', '12N2', '11T3', '10T3', '12N3', '11T4', '12C4'];
  let k = 0;
  for (const x of S.hs) for (const id of x.lop) {
    const ghi = (ym, ngay, gio) => { const n = soBuoi(S, x, id, ym).n, phi = phiCua(S, x, id); if (n) S.thu.push({ id: 'p' + (++k), hs: x.id, lop: id, muc: [{ ym, n }], tien: n * phi, ngay, gio, kieu: rnd() < .86 ? 'ck' : 'tm', nd: '' }); };
    const g = () => `${String(7 + Math.floor(rnd() * 14)).padStart(2, '0')}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}`;
    if (rnd() < .9) ghi('2026-11', '2026-12-0' + (2 + Math.floor(rnd() * 6)), g());
    if (DA_GUI.includes(id) ? rnd() < .62 : rnd() < .06) ghi(THANG, '2026-12-' + (rnd() < .5 ? 28 : 29), g());
  }
  for (const id of DA_GUI) S.gui[THANG + '|' + id] = 1;
  // hai khoản cần xem: phụ huynh chọn ít buổi hơn sổ, và nội dung không rõ
  const it = S.hs.find(x => x.lop.includes('11T4') && !S.thu.some(p => p.hs === x.id && p.lop === '11T4' && p.muc[0].ym === THANG));
  const n4 = soBuoi(S, it, '11T4', THANG).n;
  S.thu.push({ id: 'p' + (++k), hs: it.id, lop: '11T4', muc: [{ ym: THANG, n: n4 - 1 }], tien: (n4 - 1) * 180000, ngay: HOM_NAY, gio: '08:12', kieu: 'ck', lech: n4, nd: noiDung(it, '11T4', [{ ym: THANG, n: n4 - 1 }]) });
  S.thu.push({ id: 'p' + (++k), hs: null, lop: null, muc: [], tien: 680000, ngay: HOM_NAY, gio: '09:40', kieu: 'ck', nd: 'ME CHAU NOP TIEN HOC VAN' });
  for (const p of S.thu) if (!p.nd && p.kieu === 'ck') p.nd = noiDung(S.hs.find(x => x.id === p.hs), p.lop, p.muc);
  return S;
}

/* ---------- phép tính dùng chung ---------- */
const haiSo = n => String(n).padStart(2, '0');
const ngayD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const ngayS = d => `${d.getFullYear()}-${haiSo(d.getMonth() + 1)}-${haiSo(d.getDate())}`;
const congNgay = (s, n) => { const d = ngayD(s); d.setDate(d.getDate() + n); return ngayS(d); };
const congThang = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${haiSo(d.getMonth() + 1)}`; };
const khongDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const lopCua = (S, id) => S.lop.find(c => c.id === id);
const phiCua = (S, x, id) => x.phi[id] || lopCua(S, id).phi;

// mọi buổi của lớp trong tháng: theo lịch tuần, cộng buổi bù, đánh dấu buổi cả lớp nghỉ
function buoiThang(S, id, ym) {
  const c = lopCua(S, id), r = [];
  for (let d = ngayD(ym + '-01'); ngayS(d).startsWith(ym); d.setDate(d.getDate() + 1))
    for (const l of c.lich) if (l.d === d.getDay() && (!c.tu || ngayS(d) >= c.tu)) r.push({ ngay: ngayS(d), s: l.s, e: l.e });
  for (const b of S.bu) if (b.lop === id && b.ngay.startsWith(ym)) r.push({ ngay: b.ngay, s: b.s, e: b.e, bu: true });
  for (const b of r) b.nghi = S.nghiLop[id + '|' + b.ngay] || '';
  return r.sort((a, b) => (a.ngay + a.s).localeCompare(b.ngay + b.s));
}
// học phí = học phí mỗi buổi × (buổi theo lịch − buổi lớp nghỉ − buổi học sinh nghỉ)
function soBuoi(S, x, id, ym) {
  const b = buoiThang(S, id, ym).filter(b => (!x.tu[id] || b.ngay >= x.tu[id]) && (!x.thoi[id] || b.ngay < x.thoi[id]))
    .map(b => ({ ...b, tt: b.nghi ? 'nghi' : S.vang[`${x.id}|${id}|${b.ngay}`] ? 'vang' : 'co' }));
  const chinh = S.chinh[`${x.id}|${id}|${ym}`], dem = b.filter(b => b.tt === 'co').length;
  const n = chinh != null ? Math.min(chinh, dem) : dem, da = S.thu.reduce((a, p) => a + (p.hs === x.id && p.lop === id ? p.muc.reduce((u, m) => u + (m.ym === ym ? m.n : 0), 0) : 0), 0);
  return { b, n, da, con: Math.max(0, n - da), vang: b.filter(b => b.tt === 'vang'), phi: phiCua(S, x, id) };
}
const trongLop = (S, id) => S.hs.filter(x => x.lop.includes(id) && !x.thoi[id]).sort((a, b) => { const t = x => x.ten.split(' ').pop(); return t(a).localeCompare(t(b), 'vi') || a.ten.localeCompare(b.ten, 'vi'); });

/* ---------- nội dung chuyển khoản: mã học sinh, mã lớp, tháng + số buổi, rồi tới tên (≤ 25 ký tự để app ngân hàng tự điền được) ---------- */
function noiDung(x, id, muc) {
  let s = [x.ma, id, ...muc.filter(m => m.n).map(m => `T${+m.ym.slice(5)}B${m.n}`)].join(' ');
  const tu = khongDau(x.ten).toUpperCase().split(/\s+/);
  while (tu.length && s.length + 1 + tu.join(' ').length > 25) tu.shift();
  return tu.length ? s + ' ' + tu.join(' ') : s;
}
function docNoiDung(S, t) {
  t = khongDau(t).toUpperCase();
  const ma = (t.match(/TM\s?(\d{3,4})/) || [])[1], x = ma && S.hs.find(x => x.ma === 'TM' + ma), lop = S.lop.find(c => new RegExp(`\\b${c.id}\\b`).test(t));
  const muc = [...t.matchAll(/T(\d{1,2})B(\d{1,2})/g)].map(m => { const th = +m[1], l = th - THANG.slice(5), y = +THANG.slice(0, 4) + (l > 3 ? -1 : l < -8 ? 1 : 0); return { ym: `${y}-${haiSo(th)}`, n: +m[2] }; });
  return x && lop && muc.length ? { hs: x.id, lop: lop.id, muc } : null;
}

/* ---------- mã VietQR (chuẩn EMVCo / NAPAS), giữ nguyên cách tạo của app đang chạy ---------- */
const tlv = (id, v) => id + haiSo(v.length) + v;
function crc16(s) { let c = 0xffff; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function vietQR(tien, nd) {
  const m = tlv('00', 'A000000727') + tlv('01', tlv('00', TAI_KHOAN.bin) + tlv('01', TAI_KHOAN.so)) + tlv('02', 'QRIBFTTA');
  const p = tlv('00', '01') + tlv('01', '12') + tlv('38', m) + tlv('53', '704') + tlv('54', String(Math.round(tien))) + tlv('58', 'VN') + tlv('62', tlv('08', nd)) + '6304';
  return p + crc16(p);
}
function qrSvg(t, nhan = 'Mã QR chuyển khoản') {
  const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="${nhan}"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path d="${d}" fill="#0b1533"/></svg>`;
}
