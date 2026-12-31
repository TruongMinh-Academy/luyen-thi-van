/* Chuyển sổ kiểu cũ (data.json rev 3 và sổ lưu trong máy cô trước 12/2026) sang sổ mới. Giữ nguyên mã học sinh, mã lớp, link cũ. */
const LOP_CU = { '12T2': 'Lớp 12 ôn luyện', '12DGNLT2': 'Lớp 12 ĐGNL', '11T3': 'Lớp 11 sáng', '10T3': 'Lớp 10', '12DGNLT3': 'Lớp 12 ĐGNL', '11T4': 'Lớp 11 sáng', '12T4C': 'Lớp 12 chiều', '12T4T': 'Lớp 12 tối', '9T5': 'Lớp 9', '11T6': 'Lớp 11 sáng', '12DGNLT7': 'Lớp 12 ĐGNL', '11T7': 'Lớp 11 chiều' };
const VT_CU = { '12DGNLT2': '12N2', '12DGNLT3': '12N3', '12DGNLT7': '12N7', '12T4C': '12C4', '12T4T': '12T4' };
function chuyenSoCu(d, nay) {
  if (d && d.v === 2) return d.S; // đã là sổ mới
  const S = sTrong(), st = d.settings || {}, ngay = d.sessions.map(x => x.date).sort(), dau = (ngay[0] || nay).slice(0, 8) + '01';
  S.cd.tk = { bin: st.bankBin || '970407', so: st.acc || '', ten: st.accName || '', nganHang: st.bankName || 'Techcombank', ma: st.bankCode || 'tcb' };
  for (const c of d.classes) {
    const cua = d.sessions.filter(x => x.cls === c.id), cuoi = cua.map(x => x.date).sort().pop() || '', khoi = +(c.name || c.id).match(/\d+/)?.[0] || 0;
    const l = { id: c.id, ten: LOP_CU[c.id] || String(c.name || c.id).split(/ [–-] /)[0], khoi, lich: c.sched.map(x => ({ d: +x.d, s: x.s, e: x.e })), phi: +c.fee || 0, tu: dau, thu: c.billYm || nay.slice(0, 7) };
    if (VT_CU[c.id]) l.vt = VT_CU[c.id]; if (c.hide) l.an = 1; S.lop.push(l);
    const co = new Set(cua.map(x => x.date)), lich = new Set(); // ngày có trong lịch tuần
    if (cuoi) for (let n = dau; n <= cuoi; n = congNgay(n, 1)) if (l.lich.some(x => x.d === ngayD(n).getDay())) { lich.add(n); if (!co.has(n)) S.nghiLop[c.id + '|' + n] = 'Không có buổi'; }
    for (const x of cua) {
      if (!lich.has(x.date)) S.bu.push({ id: 'b' + x.id, lop: c.id, ngay: x.date, s: x.s, e: x.e });
      if (x.off) S.nghiLop[c.id + '|' + x.date] = x.note || 'Lớp nghỉ';
      for (const h of x.absent || []) S.vang[`${h}|${c.id}|${x.date}`] = 1;
    }
  }
  for (const s of d.students) S.hs.push({ id: s.id, ma: s.code, ten: s.name.trim(), lop: s.cls.filter(id => lopCua(S, id)), tu: s.from ? Object.fromEntries(s.cls.map(id => [id, s.from])) : {}, thoi: s.active === false ? Object.fromEntries(s.cls.map(id => [id, nay])) : {}, phi: Object.fromEntries(Object.entries(s.fees || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, +v])), sdt: s.phone || '' });
  for (const p of [...d.payments].sort((a, b) => (a.src === 'tick') - (b.src === 'tick') || (a.date < b.date ? -1 : 1))) {
    const x = S.hs.find(x => x.id === p.sid); if (!x) continue;
    const ym = p.ym || p.date.slice(0, 7), goc = { ngay: p.date, gio: '', kieu: p.src === 'tick' ? 'tm' : 'ck', nd: p.src === 'tick' ? '' : String(p.note || '').replace(/^Sao kê: /, ''), luc: 0 };
    if (p.src === 'tick') { for (const id of x.lop) { const k = soBuoi(S, x, id, ym); if (k.con) S.thu.push({ id: p.id + (id === x.lop[0] ? '' : '-' + id), hs: x.id, lop: id, muc: [{ ym, n: k.con }], tien: k.con * k.phi, ...goc }); } continue; }
    const { r, du } = chiaTien(S, x, [ym], +p.amount);
    if (!r.length) S.thu.push({ id: p.id, hs: x.id, lop: x.lop[0], muc: [{ ym, n: 0 }], tien: +p.amount, ...goc, xem: 'tien' });
    r.forEach((o, i) => S.thu.push({ id: p.id + (i ? '-' + i : ''), hs: x.id, ...o, tien: o.tien + (i ? 0 : du), ...goc, ...(du && !i ? { xem: 'tien' } : {}) }));
  }
  return S;
}
// Dấu vết từng mục của bản sổ 8/12/2026 (goc.json chỉ có mã và dấu vết, không có tên hay số tiền): để biết máy cô ghi thêm gì sau bản đó
function dauVet(b, v) {
  const t = JSON.stringify(v == null ? null : b === 'lop' ? { ...v, thu: 0, k: 0 } : b === 'hs' ? { ...v, ten: 0, sdt: 0 } : v); let a = 0xdeadbeef, c = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const m = t.charCodeAt(i); a = Math.imul(a ^ m, 2654435761); c = Math.imul(c ^ m, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(c ^ (c >>> 13), 3266489909); return (a >>> 0).toString(36);
}
