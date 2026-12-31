/* APP CỦA CÔ: 5 mục. Mọi thao tác đổi ngay trên màn hình, có nút Hoàn tác; sổ lưu trên máy rồi tự đồng bộ (so.js). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = tienChu, gon = n => n >= 1e9 ? (Math.round(n / 1e7) / 100).toLocaleString('vi-VN') + ' tỷ' : n >= 1e6 ? (Math.round(n / 1e5) / 10).toLocaleString('vi-VN') + ' tr' : vnd(n);
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], THU_DAI = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'], THU_CHU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'], TUAN = [1, 2, 3, 4, 5, 6, 0];
const ngayGon = s => +s.slice(8) + '/' + +s.slice(5, 7), thuCua = s => ngayD(s).getDay();
const thangChu = ym => `tháng ${+ym.slice(5)}/${ym.slice(0, 4)}`, hoa = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const ve = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  lop: ve('<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  dd: ve('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
  phi: ve('<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  tien: ve('<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
  cai: ve('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  tim: ve('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), cong: ve('<path d="M12 5v14M5 12h14"/>'), x: ve('<path d="M6 6l12 12M18 6L6 18"/>'),
  trai: ve('<path d="M15 5l-7 7 7 7"/>'), phai: ve('<path d="M9 5l7 7-7 7"/>'), but: ve('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'), xong: ve('<path d="M5 12l5 5L20 7"/>'),
  gui: ve('<path d="M21 4L3 11l6 2.5L12 20z"/><path d="M9 13.5L21 4"/>'), nguoi: ve('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-4 3.4-6 7-6s6.3 2 7 6"/>'), copy: ve('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'),
  mail: ve('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'), dt: ve('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  may: ve('<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5 4.8 4.8 0 0 1 17.5 18z"/>'), thu: ve('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'), in: ve('<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>'), lop2: ve('<path d="M4 5h16v11H4z"/><path d="M8 20h8M12 16v4"/>'), ra: ve('<path d="M14 4h5v16h-5M4 12h10M10 8l4 4-4 4"/>'), tep: ve('<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>'),
};

const V = { muc: 'lop', nhom: 'thu', lop: null, ym: THANG, ngay: HOM_NAY, phiLop: null, loc: 'tat', q: '', mo: null, F: {}, chonEm: null, bot: false, nhieu: 0, may: null };
const MUC = [['lop', 'Tổng quan', 'lop'], ['dd', 'Điểm danh', 'dd'], ['phi', 'Học phí', 'phi'], ['tien', 'Tiền về', 'tien'], ['cai', 'Cài đặt', 'cai']];
const lop = id => lopCua(S, id), hs = id => S.hs.find(x => x.id === id), ma = id => { const c = lop(id); return c ? maLop(c) : id; };
// lớp đang mở, xếp theo thứ rồi giờ
const thuTu = c => { const l = c.lich[0]; return l ? ((+l.d + 6) % 7) + l.s : '9'; };
const lopMo = () => S.lop.filter(dangMo).sort((a, b) => thuTu(a) < thuTu(b) ? -1 : 1);
const lopEm = x => x.lop.filter(id => lop(id) && dangMo(lop(id)) && !(x.thoi || {})[id]);
const hsMo = () => S.hs.filter(x => x.lop.some(id => lop(id) && dangMo(lop(id))));

// so khớp tên: không dấu, gõ đầu chữ ("ngoc a") hoặc chữ cái đầu ("nha")
function khop(ten, q) {
  q = khongDau(q).toLowerCase().trim(); if (!q) return true; const w = khongDau(ten).toLowerCase().split(/\s+/);
  return q.split(/\s+/).every(t => w.some(x => x.startsWith(t))) || (q.length >= 3 && w.join(' ').includes(q)) || (q.length >= 2 && !q.includes(' ') && w.map(x => x[0]).join('').includes(q));
}

// tổng kết một lớp trong tháng
function tongLop(c, ym) {
  const em = emThang(S, c.id, ym).map(x => ({ x, k: soBuoi(S, x, c.id, ym) }));
  const phai = em.reduce((a, e) => a + e.k.n * e.k.phi, 0), thu = em.reduce((a, e) => a + Math.min(e.k.da, e.k.n) * e.k.phi, 0);
  return { em, si: trongLop(S, c.id).length, phai, thu, du: em.filter(e => e.k.n && !e.k.con).length, buoi: buoiThang(S, c.id, ym) };
}
/* ---- tin nhắn thu học phí: lời người dùng chốt 30/12/2026, gọn lại 31/12/2026 (số buổi, tháng chỉ nói một lần), không tự sửa câu chữ ---- */
const XUNG = { co: ['Cô Thảo xin chào các bác ạ!', 'cô', 'Cô nhờ'], em: ['Em Thảo kính chào các bác ạ!', 'em', 'Em xin nhờ'] };
const thangGop = (c, ym) => (c.gop || {})[ym] || ''; // lớp thu gộp: tháng ym thu luôn cả tháng này
const tinNhan = (id, ym) => {
  const c = lop(id), g = thangGop(c, ym), b = [...(g ? buoiThang(S, id, g) : []), ...buoiThang(S, id, ym)], hoc = b.filter(x => !x.nghi), nghi = g ? [] : b.filter(x => x.nghi), phi = phiLop(c, ym), T2 = g && `tháng ${+g.slice(5)} và tháng ${+ym.slice(5)}`;
  const [chao, x, nho] = XUNG[S.cd.xung || 'co'], X = hoa(x);
  return `${chao}\n\n${X} xin gửi lại các bác thông tin học phí ${T2 ? `gộp ${T2}/${ym.slice(0, 4)}` : thangChu(ym)} của lớp mình ạ:\n${hoa(tenLop(c))}\n${hoc.length} buổi × ${vnd(phi)}/buổi = ${vnd(hoc.length * phi)}${nghi.length ? `\nNgày ${nghi.map(b => ngayGon(b.ngay)).join(', ')} lớp nghỉ, ${x} không tính học phí ${nghi.length > 1 ? 'các buổi' : 'buổi'} đó.` : ''}\n\nCác bác chủ động trừ đi số buổi nghỉ của các con (nếu có) giúp ${x} ạ.\n\n${nho} các bác quét mã QR của lớp hoặc bấm vào link dưới đây, rồi chọn tên con để lấy mã QR chuyển khoản riêng của con.\n${linkLop(id)}\n\n${X} Thảo cảm ơn các bác nhiều!`;
};
// mỗi lớp một link cố định, không theo tháng: trang tự hiện tháng cô đang thu
const GOC = location.origin + location.pathname.replace(/[^/]*$/, '');
const linkLop = id => `${GOC}?lop=${ma(id)}${lop(id).k ? '-' + lop(id).k : ''}`, linkGon = id => linkLop(id).replace(/^https?:\/\//, '');
const lichGon = c => c.lich.map(l => `${hoa(THU_CHU[l.d])} ${l.s}`).join(', ');
const tenLop = c => (/^lớp/i.test(c.ten) ? 'l' + c.ten.slice(1) : 'lớp ' + c.ten) + (c.lich.length ? ` (${c.lich.map(l => `${THU_CHU[l.d]} ${l.s}`).join(', ')})` : '');
function qrSvg(t, nhan) {
  const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="${nhan}"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path d="${d}" fill="#0b1533"/></svg>`;
}
const anhQR = id => `<figure class="anhqr"><b>${esc(lop(id).ten)}</b><span>${lichGon(lop(id))}</span>${qrSvg(linkLop(id), 'Mã QR lớp ' + ma(id))}<figcaption>Lớp Văn cô Thảo</figcaption></figure>`;
const tinZalo = (id, ym) => `<div class="zalo"><p>${esc(tinNhan(id, ym)).replace(esc(linkLop(id)), t => `<u>${t}</u>`)}</p>${anhQR(id)}</div>`;
// ảnh QR lớp để gửi nhóm: vẽ sẵn khi mở ngăn, vì điện thoại chỉ cho gửi ngay lúc vừa bấm
const ANH = {};
function veAnh(id) {
  const c = lop(id), k = [id, c.ten, lichGon(c)].join('|'); if (ANH[id] && ANH[id].k === k) return ANH[id];
  const o = ANH[id] = { k }, W = 1080, H = 1360, v = document.createElement('canvas'), g = v.getContext('2d'); v.width = W; v.height = H;
  const q = qrcode(0, 'M'); q.addData(linkLop(id)); q.make(); const n = q.getModuleCount(), o1 = Math.floor(820 / n), w = o1 * n, x0 = (W - w) / 2, y0 = 300;
  o.xong = document.fonts.load('700 64px "Be Vietnam Pro"').catch(() => 0).then(() => new Promise(r => {
    const chu = (t, y, f, mau) => { g.font = f + ' "Be Vietnam Pro", sans-serif'; g.fillStyle = mau; g.fillText(t, W / 2, y, W - 100); };
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textAlign = 'center';
    chu(c.ten, 130, '700 76px', '#1b2f78'); chu(lichGon(c), 210, '500 44px', '#56607f');
    g.fillStyle = '#0b1533'; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect(x0 + b * o1, y0 + a * o1, o1, o1);
    chu('Các bác quét mã QR rồi chọn tên con ạ', y0 + w + 90, '600 46px', '#17224a'); chu('Lớp Văn cô Thảo', y0 + w + 165, '500 40px', '#56607f');
    v.toBlob(b => { o.tep = new File([b], `QR-lop-${ma(id)}.png`, { type: 'image/png' }); r(o.tep); }, 'image/png');
  }));
  return o;
}
const taiTep = (tep, ten) => { const u = URL.createObjectURL(tep), a = document.createElement('a'); a.href = u; a.download = ten || tep.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };

/* ---------- vẽ ---------- */
const T = $('#T');
T.innerHTML = '<header class="tb"></header><nav class="tn" aria-label="Mục chính"></nav><main class="tm"></main><div class="tq" hidden></div><div class="ts"></div><div class="tt" aria-live="polite"></div><div class="man"></div>';
const giuCho = f => { const a = document.activeElement, id = a && a.id, p = id && a.selectionStart; f(); if (id && document.activeElement !== a) { const b = document.getElementById(id); if (b) { b.focus({ preventScroll: true }); try { b.setSelectionRange(p, p); } catch (e) { /* ô số, ngày */ } } } };
const chuaXem = () => S.thu.filter(p => p.kieu === 'ck' && !p.bo && p.luc > (K.xem || 0)).length;
function veT() {
  if (!S) return;
  if (MC && !K.tk) { if (!V.mo) veNgan(); return veDN(); } $('.man', T).innerHTML = '';
  giuCho(() => {
    const can = S.thu.filter(p => !p.bo && (chuaRo(p) || canXem(S, p))).length, moi = V.muc === 'tien' ? 0 : chuaXem();
    $('.tn', T).innerHTML = `<div class="hieu"><b>Lớp Văn</b><span>cô Thảo</span></div>` + MUC.map(([k, l, i]) => `<button data-a="muc" data-k="${k}" class="${V.muc === k ? 'on' : ''}" ${V.muc === k ? 'aria-current="page"' : ''}>${IC[i]}<span>${l}</span>${k === 'tien' && (moi || can) ? `<i>${moi || can}</i>` : ''}</button>`).join('');
    if (!$('#timhs')) $('.tb', T).innerHTML = `<label class="tim">${IC.tim}<input id="timhs" type="search" autocomplete="off" placeholder="Tìm học sinh để báo nghỉ" aria-label="Tìm học sinh"></label><button class="nut tron" data-a="them" aria-label="Thêm">${IC.cong}<span>Thêm</span></button>`;
    $('.tm', T).innerHTML = { lop: V.lop ? vLop : vTong, dd: vDiemDanh, phi: vPhi, tien: vTien, cai: vCai }[V.muc]();
    veTim(); veNgan();
  });
}
const di = (muc, o = {}) => { Object.assign(V, { muc, lop: null, chonEm: null, bot: false, nhieu: 0, ym: muc === 'phi' ? kyThu() : THANG }, o); if (muc === 'tien') { K.xem0 = K.xem || Date.now(); K.xem = Date.now(); luuKho(); } V.q = ''; const q = $('#timhs'); if (q) q.value = ''; V.mo = null; veT(); $('.tm', T).scrollTop = 0; };

/* ---- 1. Tổng quan: mỗi ô vuông là một chỗ ngồi ---- */
const cho = em => `<span class="cho" role="img" aria-label="${em.filter(e => e.k.n && !e.k.con).length} em đã đóng, ${em.filter(e => e.k.con).length} em chưa đóng">${em.map(e => `<i class="${e.k.n && !e.k.con ? 'du' : e.k.da ? 'nua' : ''}"></i>`).join('')}</span>`;
function oLop(c) {
  const t = tongLop(c, kyThu()), nay = lopNgay(HOM_NAY).some(x => x.c === c);
  return `<button class="olop" data-a="molop" data-k="${c.id}"><span class="so">${t.si}</span><span class="ten"><b>${esc(c.ten)}</b><small>${c.lich.map(l => (V.nhom === 'khoi' ? THU[l.d] + ' ' : '') + l.s).join(', ')}${nay ? '<em>Hôm nay</em>' : ''}</small></span>${cho(t.em)}<span class="dong">Đã đóng đủ ${t.du}/${t.em.length}</span></button>`;
}
// thẻ đầu trang Tổng quan: đưa sổ lên mạng lần đầu, hoặc thêm phần cô đã ghi bằng app cũ trên máy này
const demGop = td => { const m = b => td.filter(t => t.b === b && t.v).length, a = [[m('vang'), 'lượt nghỉ'], [m('nghiLop'), 'buổi lớp nghỉ'], [m('bu'), 'buổi học bù'], [m('thu'), 'khoản đã đóng'], [m('hs'), 'học sinh']].filter(x => x[0]), n = a.reduce((t, x) => t + x[0], 0); if (td.length > n) a.push([td.length - n, a.length ? 'thay đổi khác' : 'thay đổi']); return a.map(x => x.join(' ')).join(', ').replace(/, ([^,]*)$/, ' và $1'); };
function theSo(si) {
  if (K.gop) return `<div class="moi3"><b>Phần ghi thêm</b><span>Trên máy này, cô đã ghi ${demGop(K.gop)} chưa có trong sổ trên mạng.</span><div class="hangnut0"><button class="nut" data-a="gop">Thêm vào sổ</button><button class="nut vien" data-a="bogop">Không thêm</button></div></div>`;
  if (!K.rong) return '';
  return `<div class="moi3"><b>Sổ trên mạng còn trống</b>${S.hs.length ? `<span>Máy này có ${si} học sinh, ${lopMo().length} lớp, ${S.thu.length} khoản đã đóng. Cô chỉ bấm nút dưới trên máy vẫn dùng để điểm danh hằng ngày.</span><button class="nut" data-a="dualen">Đưa sổ lên mạng</button>` : '<span>Máy này chưa có sổ. Cô mở app trên máy vẫn dùng để điểm danh hằng ngày rồi đưa sổ lên mạng từ máy đó.</span>'}</div>`;
}
function vTong() {
  const cs = lopMo(), si = new Set(cs.flatMap(c => trongLop(S, c.id).map(x => x.id))).size, ym = kyThu(), t = cs.map(c => tongLop(c, ym)), phai = t.reduce((a, x) => a + x.phai, 0), thu = t.reduce((a, x) => a + x.thu, 0), cho = cong(choRo(ym));
  const nay = lopNgay(HOM_NAY), nhom = V.nhom === 'thu' ? TUAN.map(d => ({ t: THU_DAI[d], nay: d === thuCua(HOM_NAY), c: cs.filter(c => c.lich.some(l => +l.d === d)).sort((a, b) => a.lich[0].s < b.lich[0].s ? -1 : 1) }))
    : [...new Set(cs.map(c => c.khoi))].sort((a, b) => b - a).map(k => ({ t: 'Khối ' + k, c: cs.filter(c => c.khoi === k) }));
  const chua = cs.filter(c => !c.lich.length); if (V.nhom === 'thu' && chua.length) nhom.push({ t: 'Chưa có lịch', c: chua });
  return `${theSo(si)}${theSua()}${DA_CAI || K.anCai ? '' : `<div class="moicai"><img src="icons/icon-192.png" alt="" width="44" height="44"><div><b>Cài app lên điện thoại</b><span>Mở nhanh từ màn hình chính</span></div><button class="nut nho" data-a="caiapp">Cài app</button><button class="xoa" data-a="ancai" aria-label="Ẩn">${IC.x}</button></div>`}
  <div class="dau"><div class="lon"><b>${si}</b><span>học sinh</span></div><div class="lon"><b>${cs.length}</b><span>lớp</span></div>
    <button class="thuve" data-a="muc" data-k="phi"><span>Học phí tháng ${+ym.slice(5)}</span><b>${gon(thu)} <small>/ ${gon(phai)}</small></b>${haiMau(thu, cho, Math.max(phai, thu + cho), `Đã thu <b>${gon(thu)}</b>`, cho ? `Cần xác định <b>${gon(cho)}</b>` : '')}</button></div>
  <div class="hangtd"><h2>Sĩ số từng lớp</h2><div class="chuyen" role="group" aria-label="Cách xếp"><button data-a="nhom" data-k="thu" aria-pressed="${V.nhom === 'thu'}">Theo thứ</button><button data-a="nhom" data-k="khoi" aria-pressed="${V.nhom === 'khoi'}">Theo khối</button></div></div>
  <p class="chugiai"><i class="du"></i> Đã đóng đủ <i class="nua"></i> Đã đóng một phần <i></i> Chưa đóng</p>
  <div class="bang ${V.nhom}">${nhom.filter(n => n.c.length).map(n => `<section class="${n.nay ? 'nay' : ''}"><h3>${n.t}<span>${n.c.reduce((a, c) => a + trongLop(S, c.id).length, 0)} em</span></h3>${n.c.map(oLop).join('')}</section>`).join('') || '<p class="trong">Chưa có lớp nào. Bấm nút + để tạo lớp.</p>'}</div>
  <div class="hangtd"><h2>Lớp học hôm nay</h2><button class="chu" data-a="muc" data-k="dd">Mở điểm danh</button></div>
  <div class="luoi">${nay.map(x => theBuoi(x.c, HOM_NAY)).join('') || '<p class="trong">Hôm nay không có lớp.</p>'}</div>`;
}

/* ---- 2. Điểm danh ---- */
function theBuoi(c, ngay) {
  const b = buoiThang(S, c.id, ngay.slice(0, 7)).find(b => b.ngay === ngay); if (!b) return '';
  const em = trongLop(S, c.id), v = em.filter(x => S.vang[`${x.id}|${c.id}|${ngay}`]), k = c.id + '|' + ngay, mo = V.chonEm === k;
  return `<section class="buoi${b.nghi ? ' nghi' : ''}"><div class="bd"><div><b>${esc(c.ten)}, ${b.s}${b.bu ? ` <em>${b.thay ? 'Buổi đổi' : 'Buổi bù'}</em>` : ''}</b><span>${b.nghi ? 'Cả lớp nghỉ: ' + esc(b.nghi) : `Có mặt ${em.length - v.length}/${em.length}`}</span></div>
    ${b.nghi ? `<button class="nut vien nho" data-a="mohoc" data-k="${k}">Mở lại buổi học</button>` : `<button class="nut ${mo ? '' : 'vien'} nho" data-a="chonem" data-k="${k}">${mo ? 'Xong' : 'Chọn em nghỉ'}</button><button class="nut mo nho" data-a="buoi" data-k="${k}">Báo nghỉ, đổi buổi</button>`}</div>
    ${b.nghi ? '' : mo ? `<div class="chon">${em.map(x => `<button class="em${v.includes(x) ? ' v' : ''}" data-a="vang" data-k="${x.id}|${k}" aria-pressed="${v.includes(x)}">${esc(x.ten)}</button>`).join('')}</div>` : v.length ? `<div class="chon">${v.map(x => `<button class="em v" data-a="vang" data-k="${x.id}|${k}" aria-label="Bỏ báo nghỉ ${esc(x.ten)}">${esc(x.ten)} ${IC.x}</button>`).join('')}</div>` : ''}</section>`;
}
const dauTuan = s => { const d = ngayD(s); return congNgay(s, -((d.getDay() + 6) % 7)); };
const lopNgay = ngay => lopMo().map(c => ({ c, b: buoiThang(S, c.id, ngay.slice(0, 7)).find(b => b.ngay === ngay) })).filter(x => x.b).sort((a, b) => a.b.s < b.b.s ? -1 : 1);
function vDiemDanh() {
  const w = dauTuan(V.ngay), ds = lopNgay(V.ngay);
  return `<div class="hangtd"><h1>Điểm danh</h1><div class="dieuhuong"><button class="nut mo tron" data-a="tuan" data-k="-7" aria-label="Tuần trước">${IC.trai}</button><b>${ngayGon(w)} đến ${ngayGon(congNgay(w, 6))}</b><button class="nut mo tron" data-a="tuan" data-k="7" aria-label="Tuần sau">${IC.phai}</button></div></div>
  <div class="tuan">${TUAN.map((d, i) => { const n = congNgay(w, i), l = lopNgay(n), v = l.reduce((a, x) => a + trongLop(S, x.c.id).filter(y => S.vang[`${y.id}|${x.c.id}|${n}`]).length, 0); return `<button data-a="ngay" data-k="${n}" aria-pressed="${n === V.ngay}" class="${n === HOM_NAY ? 'nay' : ''}"><span>${THU[d]}</span><b>${+n.slice(8)}</b><small>${l.length ? l.length + ' lớp' : ''}${v ? `<em>${v} nghỉ</em>` : ''}</small></button>`; }).join('')}</div>
  <h2 class="ngaychon">${THU_DAI[thuCua(V.ngay)]}, ${ngayGon(V.ngay)}${V.ngay === HOM_NAY ? ' (hôm nay)' : ''}</h2>
  ${ds.length ? `<div class="luoi">${ds.map(x => theBuoi(x.c, V.ngay)).join('')}</div>` : '<p class="trong">Không có lớp trong ngày này.</p>'}`;
}
// ô tìm nhanh ở đầu app: gõ vài chữ, bấm đúng buổi là xong
function buoiTuan(x, w) { return lopEm(x).flatMap(id => [...new Set([w.slice(0, 7), congNgay(w, 6).slice(0, 7)])].flatMap(ym => buoiThang(S, id, ym)).filter(b => b.ngay >= w && b.ngay <= congNgay(w, 6)).map(b => ({ ...b, id }))); }
function veTim() {
  const o = $('.tq', T), q = V.q.trim(); o.hidden = !q; if (!q) return;
  const w = dauTuan(V.muc === 'dd' ? V.ngay : HOM_NAY), r = hsMo().filter(x => khop(x.ten, q) || x.ma.toLowerCase() === q.toLowerCase()).slice(0, 8);
  o.innerHTML = `<p>Tuần ${ngayGon(w)} đến ${ngayGon(congNgay(w, 6))}. Chọn buổi để báo nghỉ.</p>` + (r.map(x => `<div class="kq"><button class="tenhs" data-a="hs" data-k="${x.id}"><b>${esc(x.ten)}</b><span>${lopEm(x).map(ma).join(', ') || 'Đã thôi học'}</span></button><div class="chon">${buoiTuan(x, w).map(b => { const k = `${x.id}|${b.id}|${b.ngay}`, v = S.vang[k]; return b.nghi ? `<span class="em nghi">${THU[thuCua(b.ngay)]} ${ngayGon(b.ngay)} lớp nghỉ</span>` : `<button class="em${v ? ' v' : ''}" data-a="vang" data-k="${k}" aria-pressed="${!!v}">${THU[thuCua(b.ngay)]} ${ngayGon(b.ngay)}, ${b.s}${v ? ': nghỉ' : ''}</button>`; }).join('') || '<span class="mo">Tuần này không có buổi</span>'}</div></div>`).join('') || '<p class="trong">Không có học sinh trùng tên này.</p>');
}

/* ---- Trang lớp: sổ điểm danh cả tháng ---- */
const oThang = () => `<div class="dieuhuong"><button class="nut mo tron" data-a="thang" data-k="-1" aria-label="Tháng trước">${IC.trai}</button><b>${hoa(thangChu(V.ym))}</b><button class="nut mo tron" data-a="thang" data-k="1" aria-label="Tháng sau">${IC.phai}</button></div>`;
const themNhanh = c => `<form class="themem" data-f="themnhanh" data-k="${c.id}"><input id="themnhanh" placeholder="Tên học sinh mới" autocomplete="off" aria-label="Tên học sinh mới"><button class="nut nho">Thêm</button></form>`;
const nutBot = () => `<button class="nut ${V.bot ? '' : 'vien'}" data-a="bot">${V.bot ? 'Xong' : 'Bớt học sinh'}</button>`;
function vLop() {
  const c = lop(V.lop); if (!c || c.dong) { V.lop = null; return vTong(); }
  const t = tongLop(c, V.ym), b = t.buoi, hoc = b.filter(x => !x.nghi).length, thoi = S.hs.filter(x => x.lop.includes(c.id) && (x.thoi || {})[c.id]);
  return `<button class="chu lui" data-a="lui">${IC.trai} Tất cả lớp</button>
  <div class="hangtd"><h1>${esc(c.ten)} <span class="ma">${maLop(c)}</span></h1><div class="hangnut0"><button class="nut nho" data-a="guizalo" data-k="${c.id}">${IC.gui} Thu học phí</button><button class="nut vien nho" data-a="sualop" data-k="${c.id}">${IC.but} Sửa lớp</button></div></div>
  <div class="thongso"><button data-a="themhs" data-k="${c.id}"><span>Sĩ số</span><b>${t.si}</b></button><button data-a="sualop" data-k="${c.id}"><span>Lịch học</span><b>${c.lich.map(l => `${THU[l.d]} ${l.s}`).join(', ') || 'Chưa có'}</b></button><button data-a="sualop" data-k="${c.id}"><span>Mỗi buổi</span><b>${vnd(phiLop(c, V.ym))}</b></button></div>
  <div class="hangtd"><h2>Sổ điểm danh</h2>${oThang()}</div>
  <p class="mo">Bấm ô để báo nghỉ cho từng em. Bấm ngày để báo nghỉ cả lớp hoặc đổi buổi.</p>
  <div class="so"><table><thead><tr><th>${hoc} buổi học</th>${b.map(x => `<th class="${x.nghi ? 'n' : ''}${x.ngay === HOM_NAY ? ' nay' : ''}"><button data-a="buoi" data-k="${c.id}|${x.ngay}" aria-label="Buổi ${ngayGon(x.ngay)}${x.nghi ? ', lớp nghỉ' : ''}"><small>${THU[thuCua(x.ngay)]}</small>${+x.ngay.slice(8)}<i>/${+x.ngay.slice(5, 7)}</i></button></th>`).join('')}<th class="s">Buổi</th><th class="s rong">Học phí</th></tr></thead>
  <tbody>${t.em.map(({ x, k }) => `<tr><th><button data-a="hs" data-k="${x.id}">${esc(x.ten)}${(x.thoi || {})[c.id] ? ' <small>thôi học</small>' : ''}</button>${V.bot && !(x.thoi || {})[c.id] ? `<button class="xoa" data-a="mobot" data-k="${x.id}|${c.id}" aria-label="Bớt ${esc(x.ten)}">${IC.x}</button>` : ''}</th>${b.map(d => { const y = k.b.find(z => z.ngay === d.ngay && z.s === d.s); return !y ? '<td></td>' : y.tt === 'nghi' ? '<td class="n"></td>' : `<td><button data-a="vang" data-k="${x.id}|${c.id}|${d.ngay}" class="${y.tt}" aria-pressed="${y.tt === 'vang'}" aria-label="${esc(x.ten)}, ${ngayGon(d.ngay)}: ${y.tt === 'vang' ? 'nghỉ' : 'có học'}">${y.tt === 'vang' ? 'N' : IC.xong}</button></td>`; }).join('')}<td class="s"><b>${k.n}</b></td><td class="s rong ${k.con ? '' : 'xanh'}">${k.con || !k.n ? vnd(k.n * k.phi) : 'Đã đóng'}</td></tr>`).join('')}</tbody></table></div>
  ${themNhanh(c)}
  <div class="hangnut">${nutBot()}<button class="nut vien" data-a="themhs" data-k="${c.id}">Thêm nhiều học sinh</button><button class="nut vien" data-a="buoibu" data-k="${c.id}">Thêm buổi bù</button><button class="nut vien" data-a="qrlop" data-k="${c.id}">Mã QR lớp</button></div>
  ${thoi.length ? `<details class="thoi"><summary>${thoi.length} em đã thôi học</summary>${thoi.map(x => `<div class="kq"><button class="tenhs" data-a="hs" data-k="${x.id}"><b>${esc(x.ten)}</b><span>Thôi học từ ${ngayGon(x.thoi[c.id])}</span></button><button class="nut vien nho" data-a="hoclai" data-k="${x.id}|${c.id}">Học lại</button></div>`).join('')}</details>` : ''}`;
}

/* ---- 3. Học phí theo tháng ---- */
function vPhi() {
  const cs = lopMo(), t = cs.map(c => ({ c, ...tongLop(c, V.ym) })), phai = t.reduce((a, x) => a + x.phai, 0), thu = t.reduce((a, x) => a + x.thu, 0), gui = cs.filter(c => S.gui[V.ym + '|' + c.id]).length, cho = cong(choRo(V.ym));
  const ch = V.phiLop && t.find(x => x.c.id === V.phiLop), hien = ch || t[0]; if (!hien) return '<h1>Học phí</h1><p class="trong">Chưa có lớp nào. Bấm nút + để tạo lớp.</p>';
  return `<div class="hangtd"><h1>Học phí</h1>${oThang()}<div class="hangnut0"><button class="nut vien nho" data-a="copybang" data-k="">${IC.copy} Chép bảng ${cs.length} lớp</button><button class="nut vien nho" data-a="taibang" data-k="">${IC.tep} Tải tệp Excel</button></div></div>
  <div class="ba"><div><span>Phải thu</span><b>${gon(phai)}</b></div><div><span>Đã thu</span><b class="xanh">${gon(thu)}</b></div><div><span>Chưa thu</span><b class="do">${gon(phai - thu)}</b></div></div>
  ${cho ? `<button class="thuve rong" data-a="muc" data-k="tien">${haiMau(thu, cho, Math.max(phai, thu + cho), `Đã thu <b>${gon(thu)}</b>`, `Cần xác định <b>${gon(cho)}</b>`)}</button>` : ''}
  <div class="hai ${ch ? 'chon1' : ''}"><div class="ds"><div class="hangtd"><h2>${cs.length} lớp</h2><button class="nut nho" data-a="guizalo" data-k="">${IC.gui} Thu học phí ${gui}/${cs.length}</button></div>
  ${t.map(x => { const n = x.buoi.filter(b => b.nghi).length; return `<button class="hanglop${hien === x ? ' on' : ''}" data-a="philop" data-k="${x.c.id}"><span class="ten"><b>${esc(x.c.ten)} <span class="ma">${maLop(x.c)}</span></b><small>${x.si} em, ${x.buoi.length - n} buổi${n ? `, nghỉ ${n}` : ''}</small></span><span class="tien"><b>${gon(x.thu)}</b> <small>/ ${gon(x.phai)}</small></span><span class="thanh"><i style="width:${x.phai ? x.thu / x.phai * 100 : 0}%"></i></span></button>`; }).join('')}</div>
  <div class="ct">${chiTietPhi(hien)}</div></div>`;
}
function chiTietPhi(x) {
  const { c, em, buoi } = x, nghi = buoi.filter(b => b.nghi), hoc = buoi.length - nghi.length, phi = phiLop(c, V.ym), loc = em.filter(e => V.loc === 'tat' || (V.loc === 'chua' ? e.k.con : e.k.n && !e.k.con));
  return `<button class="chu lui" data-a="philop" data-k="">${IC.trai} Tất cả lớp</button><div class="hangtd"><h2>${esc(c.ten)} <span class="ma">${maLop(c)}</span></h2><div class="hangnut0"><button class="nut nho" data-a="guizalo" data-k="${c.id}">${IC.gui} Thu học phí</button><button class="nut vien nho" data-a="sualop" data-k="${c.id}">${IC.but} Sửa lớp</button></div></div>
  <div class="phep">${nghi.length ? `<i>(</i><div><b>${buoi.length}</b><span>buổi theo lịch</span></div><i>−</i><div><b>${nghi.length}</b><span>buổi cả lớp nghỉ</span></div><i>)</i>` : `<div><b>${hoc}</b><span>buổi theo lịch</span></div>`}<div class="cum"><i>×</i><div><b>${vnd(phi)}</b><span>mỗi buổi</span></div></div><div class="cum"><i>=</i><div class="kqua"><b>${vnd(hoc * phi)}</b><span>em đi học đủ</span></div></div></div>
  ${thangGop(c, V.ym) ? `<p class="mo">Thu gộp tháng ${+thangGop(c, V.ym).slice(5)} và tháng ${+V.ym.slice(5)}, tổng ${hoc + buoiThang(S, c.id, thangGop(c, V.ym)).filter(b => !b.nghi).length} buổi.</p>` : ''}
  <div class="buoihoc">${buoi.map(b => `<button class="em${b.nghi ? ' nghi' : ''}" data-a="buoi" data-k="${c.id}|${b.ngay}"><small>${THU[thuCua(b.ngay)]} ${b.s}</small><b>${ngayGon(b.ngay)}</b></button>`).join('')}<button class="em cong" data-a="buoibu" data-k="${c.id}" aria-label="Thêm buổi bù">${IC.cong}</button></div>
  <div class="chuyen" role="group" aria-label="Lọc">${[['tat', 'Tất cả', em.length], ['chua', 'Chưa đóng', em.filter(e => e.k.con).length], ['du', 'Đã đóng', em.filter(e => e.k.n && !e.k.con).length]].map(([k, l, n]) => `<button data-a="loc" data-k="${k}" aria-pressed="${V.loc === k}">${l} ${n}</button>`).join('')}</div>
  <div class="dsem">${loc.map(({ x: s, k }) => { const p = S.thu.filter(p => p.hs === s.id && p.lop === c.id && p.muc.some(m => m.ym === V.ym)).pop(), th = (s.thoi || {})[c.id]; return `<div class="hangem"><button class="tenhs" data-a="hs" data-k="${s.id}"><b>${esc(s.ten)}</b><span>${k.n} buổi${k.vang.length ? `, đã trừ ${k.vang.length} buổi nghỉ` : ''}${k.phi !== phi ? `, ${vnd(k.phi)}/buổi` : ''}${th ? ', đã thôi học' : ''}</span></button><span class="tien"><b>${vnd(k.n * k.phi)}</b><small class="${k.con ? 'do' : 'xanh'}">${!k.n ? 'Không có buổi' : !k.con ? (p ? (p.kieu === 'tm' ? 'Tiền mặt ' : 'Chuyển khoản ') + ngayGon(p.ngay) : 'Miễn học phí') : k.da ? `Thiếu ${k.con} buổi` : 'Chưa đóng'}</small></span>${V.bot ? th ? '' : `<button class="xoa" data-a="mobot" data-k="${s.id}|${c.id}" aria-label="Bớt ${esc(s.ten)}">${IC.x}</button>` : k.con ? `<button class="nut vien nho" data-a="tienmat" data-k="${s.id}|${c.id}|${V.ym}">Ghi tiền mặt</button>` : `<span class="dau2">${IC.xong}</span>`}</div>`; }).join('') || '<p class="trong">Không có em nào.</p>'}</div>
  ${themNhanh(c)}<div class="hangnut">${nutBot()}<button class="nut vien" data-a="copybang" data-k="${c.id}">${IC.copy} Chép bảng lớp</button></div>`;
}

/* ---- 4. Tiền về ---- */
// tài khoản này chỉ nhận học phí nên mọi khoản tiền vào đều ghi. Khoản chưa biết của học sinh nào nằm ở Cần xác định; p.bo = 1 là đã loại, không phải học phí, không tính vào đâu
const chuaRo = p => !p.bo && (!hs(p.hs) || !lop(p.lop)), cong = ds => ds.reduce((a, p) => a + p.tien, 0);
// tháng đang thu: đầu tháng sau vẫn là tháng vừa gửi thông báo, cho tới khi cô gửi thông báo tháng mới hoặc qua ngày 20
const kyThu = () => { const tr = congThang(THANG, -1), co = ym => Object.keys(S.gui).some(k => k.startsWith(ym + '|')); return +HOM_NAY.slice(8) <= 20 && !co(THANG) && co(tr) ? tr : THANG; };
const choRo = ym => { const t = kyThu(); return S.thu.filter(p => { const m = p.ngay.slice(0, 7); return chuaRo(p) && (m > t ? t : m) === ym; }); };
const haiMau = (a, b, tong, na, nb) => `<span class="thanh doi">${a ? `<i style="width:${a / tong * 100}%"></i>` : ''}${b ? `<i class="cxd" style="width:${b / tong * 100}%"></i>` : ''}</span>${b || nb ? `<span class="haimau"><span><i></i>${na}</span><span><i class="cxd"></i>${nb}</span></span>` : ''}`;
// học phí còn phải đóng của một học sinh: mỗi lớp mỗi tháng một mục, lớp thu gộp hai tháng là một mục
function conDong(x, rieng) {
  const t0 = kyThu(), ys = rieng ? [rieng] : [...new Set([t0, THANG, congThang(THANG, -1), congThang(THANG, -2)])];
  return ys.flatMap(ym => x.lop.filter(id => lop(id) && dangMo(lop(id))).map(id => { const c = lop(id); if (Object.values(c.gop || {}).includes(ym)) return null;
    const g = thangGop(c, ym), muc = (g ? [g, ym] : [ym]).map(y => { const k = soBuoi(S, x, id, y); return { ym: y, n: k.con, phi: k.phi }; }).filter(m => m.n); return muc.length ? { id, ym, muc, n: muc.reduce((a, m) => a + m.n, 0), tien: muc.reduce((a, m) => a + m.n * m.phi, 0) } : null; }).filter(Boolean));
}
// các cách ghi một khoản cho học sinh: từng mục, và vài mục cộng lại vừa đúng số tiền; cách vừa đúng số tiền đứng trước
function cachGhi(x, tien) {
  const d = conDong(x), t0 = kyThu(), r = d.map(o => [o]), nay = d.filter(o => o.ym === t0); if (nay.length > 1) r.push(nay);
  for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { if (d[i].tien + d[j].tien === tien) r.push([d[i], d[j]]); for (let k = j + 1; k < d.length; k++) if (d[i].tien + d[j].tien + d[k].tien === tien) r.push([d[i], d[j], d[k]]); }
  if (!r.length) r.push(...conDong(x, congThang(t0, 1)).map(o => [o])); // đã đóng đủ: tính cho tháng sau
  const co = {}; return r.map(ds => ({ x, ds, k: `${x.id}|${ds.map(o => o.id + '~' + o.ym).join('+')}`, tien: cong(ds) })).filter(o => !co[o.k] && (co[o.k] = 1)).sort((a, b) => (b.tien === tien) - (a.tien === tien));
}
const dongGhi = (o, nut) => `<div class="hangem"><div class="tenhs"><b>${esc(o.x.ten)}</b>${o.ds.map(d => `<span>${hoa(tenLop(lop(d.id)))}, ${noiVa(d.muc.map(m => 'tháng ' + +m.ym.slice(5)))}: ${d.n} buổi</span>`).join('')}</div><span class="tien"><b>${vnd(o.tien)}</b></span>${nut(o)}</div>`;
// đoán học sinh từ nội dung chuyển khoản: tên, khối, số tiền, hoặc lần trước cô đã chọn cho nội dung giống vậy. Chỉ gợi ý, cô vẫn là người chọn
const CHU_CHUNG = /^(CHUYEN|TIEN|KHOAN|CK|HOC|PHI|VAN|THANG|CHO|CON|CHAU|BE|CO|THAO|NOP|DONG|GUI|LOP|EM|ME|BO|PH|TT|THANH|TOAN|NGAY|BUOI|FT|MB|VCB|TCB|BIDV|ACB|VPB|NAP|QUA|DEN|TU|VND|T|D|X)$/;
const chuNd = t => khongDau(t || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(), rieng = t => chuNd(t).replace(/[0-9]+/g, ' ').split(' ').filter(w => w && !CHU_CHUNG.test(w)).join(' ');
function doanEm(p) {
  const t = ' ' + chuNd(p.nd) + ' ', lien = t.replace(/ /g, ''), r0 = rieng(p.nd), khoi = [...t.matchAll(/ (?:LOP ?)?(9|1[0-2])(?=[ A-Z])/g)].map(m => +m[1]), hsa = /HSA|DGNL/.test(t);
  if (t.length < 4) return []; const goc = p.id.split('-')[0], da = new Set(S.thu.filter(q => q !== p && q.hs && q.id.split('-')[0] === goc).map(q => q.hs)); // phần còn lại của khoản đã chia: em đã ghi thì thôi gợi ý
  return hsMo().filter(x => !da.has(x.id)).map(x => { const w = chuNd(x.ten.replace(/\(.*?\)/g, ' ').replace(/ \d+$/, '')).split(' '), hai = w.slice(-2).join(' '), cs = lopEm(x).map(lop); let d = 0;
    if (w.length > 1) { if (t.includes(` ${w.join(' ')} `)) d = 3 + w.length; else if (t.includes(` ${hai} `)) d = 4; else if (hai.length > 7 && lien.includes(hai.replace(' ', ''))) d = 3; } else if (t.includes(` ${w[0]} `)) d = 1.5;
    if (r0.split(' ').length > 1 && S.thu.some(q => q !== p && q.hs === x.id && q.kieu === 'ck' && rieng(q.nd) === r0)) d += 6;
    if (!d) return null; const c = cachGhi(x, p.tien)[0]; if (!c) return null;
    if (khoi.length) d += cs.some(c => khoi.includes(+c.khoi)) ? 1 : -2; if (hsa && cs.some(c => /ĐGNL|HSA/i.test(c.ten))) d += 1; if (c.tien === p.tien) d += 1; return { ...c, d }; }).filter(o => o && o.d >= 3).sort((a, b) => b.d - a.d).filter((o, i, a) => o.d >= a[0].d - 2).slice(0, 3);
}
// ghi một khoản cho học sinh; nhiều mục thì tách thành nhiều dòng, tổng tiền giữ nguyên
function ganTien(i, x, ds) {
  const p = boXem(i); delete p.bo; Object.assign(p, { hs: null, lop: null, muc: [] }); const c = [...conDong(x), ...conDong(x, congThang(kyThu(), 1))], tong = p.tien; let con = tong; const ra = [];
  for (const [id, ym] of ds) { const o = c.find(o => o.id === id && o.ym === ym); if (!o) continue; let t = 0; const thieu = [], du = []; for (const m of o.muc) { const n = Math.min(m.n, Math.floor(con / (m.phi || 1))); con -= n * m.phi; t += n * m.phi; (n < m.n ? thieu : du).push({ ym: m.ym, n }); }
    ra.push({ lop: id, muc: [...thieu, ...du].filter((m, j, a) => m.n || a.length === 1 || !j), tien: t, thieu: thieu.length }); }
  if (!ra.length) { p.xem = 'ai'; return; } ra[0].tien += con;
  ra.forEach((o, j) => { const q = j ? { ...p, id: `${p.id}-${uid()}` } : p, { thieu, ...r } = o; Object.assign(q, { hs: x.id, ...r }); delete q.xem; if (!j && con) q.xem = 'tien'; else if (thieu) q.xem = 'lech'; if (j) S.thu.push(q); });
}
const duTien = p => p.tien - p.muc.reduce((a, m) => a + m.n * phiCua(S, hs(p.hs), p.lop, m.ym), 0);
const mucChu = p => p.muc.filter(m => m.n).map(m => `tháng ${+m.ym.slice(5)}: ${m.n} buổi`).join(', ') || 'chưa tính buổi nào';
function theCan(p) {
  const x = hs(p.hs), m = p.muc[0], k = x && lop(p.lop) ? soBuoi(S, x, p.lop, m.ym) : null, t = m ? +m.ym.slice(5) : 0;
  const dau = `<div class="hangem">${x ? `<button class="tenhs" data-a="hs" data-k="${p.hs}"><b>${esc(x.ten)}</b><span>${ma(p.lop)}, ${mucChu(p)}</span></button>` : `<div class="tenhs"><b class="nd">${esc(p.nd) || 'Không có nội dung'}</b></div>`}<span class="tien"><b class="xanh">+${vnd(p.tien)}</b><small>${[p.gio, ngayGon(p.ngay)].filter(Boolean).join(', ')}</small></span></div>`;
  const nut = (a, l, c = '') => `<button class="nut ${c} nho" data-a="${a}" data-k="${p.id}">${l}</button>`, bang = d => `<dl class="lechbuoi">${d.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  if (!k) { const g = doanEm(p); return `<section>${dau}${g.length ? `<div class="goiyhs"><span>Gợi ý học sinh</span>${g.map(o => dongGhi(o, o => `<button class="nut nho" data-a="gannhanh" data-k="${p.id}|${o.k}">Chọn</button>`)).join('')}</div>` : ''}<div class="hangnut">${nut('gan', g.length ? 'Chọn học sinh khác' : 'Chọn học sinh', g.length ? 'vien' : '')}${nut('loai', 'Không phải học phí', 'mo')}</div></section>`; }
  const du = duTien(p); if (p.xem === 'tien' && !k.con && du > 0) return `<section>${dau}${bang([['Tiền còn lại', vnd(du)]])}<div class="hangnut">${nut('chiatiep', `Chọn học sinh cho ${vnd(du)}`)}${nut('giuso', `Ghi hết cho ${esc(x.ten)}`, 'vien')}${nut('gan', 'Chọn lại học sinh', 'vien')}</div></section>`;
  const than = p.xem === 'lech' ? bang([['Phụ huynh đóng', k.da + ' buổi'], ['Sổ điểm danh', k.n + ' buổi']]) + `</div><div class="hangnut">` + nut('dongy', `Tính ${k.da} buổi`) + nut('giuso', `Giữ ${k.n} buổi, thiếu ${k.con} buổi`, 'vien')
      : p.xem === 'tien' ? bang([['Số tiền nhận', vnd(p.tien)], [`Học phí tháng ${t}`, `${k.n} buổi, ${vnd(k.n * k.phi)}`]]) + `</div><div class="hangnut">` + (k.con ? nut('tinhdu', `Tính đủ tháng ${t}`) + nut('giuso', `Tính ${m.n} buổi`, 'vien') : nut('giuso', 'Đã rõ')) + nut('gan', 'Chọn lại học sinh', 'vien')
        : `<p>Tháng ${t} đã đóng đủ trước khi nhận khoản này.</p></div><div class="hangnut">` + nut('sangthang', `Tính cho tháng ${+congThang(m.ym, 1).slice(5)}`) + nut('giuso', 'Giữ nguyên', 'vien');
  return `<section>${dau}<div class="${k ? '' : 'hangnut'}">${than}</div></section>`;
}
function vTien() {
  const trong = p => p.ngay.startsWith(V.ym), ro = S.thu.filter(p => !p.bo && !chuaRo(p) && trong(p)), cho = S.thu.filter(p => chuaRo(p) && trong(p)), t1 = cong(ro), t2 = cong(cho);
  const ds = ro.filter(p => !canXem(S, p)).sort((a, b) => (b.ngay + b.gio < a.ngay + a.gio ? -1 : 1)), moi = S.thu.slice().reverse(), chua = moi.filter(chuaRo), can = moi.filter(p => !p.bo && !chuaRo(p) && canXem(S, p)), bo = moi.filter(p => p.bo).slice(0, 60);
  const nay = ds.filter(p => p.ngay === HOM_NAY), cu = ds.filter(p => p.ngay !== HOM_NAY), hien = cu.slice(0, 25 + V.nhieu * 50);
  const dong = p => `<div class="hangem${p.luc > (K.xem0 || Infinity) ? ' moive' : ''}"><button class="tenhs" data-a="khoan" data-k="${p.id}"><b>${esc(hs(p.hs).ten)}</b><span>${ma(p.lop)}, ${mucChu(p)}</span></button><span class="tien"><b class="xanh">+${vnd(p.tien)}</b><small>${[p.gio, p.kieu === 'tm' ? 'tiền mặt' : 'chuyển khoản'].filter(Boolean).join(', ')}</small></span></div>`;
  const nhom = (t, ds) => ds.length ? `<h2>${t} <span class="dem">${ds.length}</span></h2><div class="can">${ds.map(theCan).join('')}</div>` : '';
  return `<div class="hangtd"><h1>Tiền về</h1>${oThang()}<div class="hangnut0"><button class="nut vien nho" data-a="saoke">Dán sao kê</button><button class="nut vien nho" data-a="ghitay">Ghi tiền mặt</button></div></div>
  <div class="tongve"><b>${vnd(t1 + t2)}</b>${haiMau(t1, t2, t1 + t2, `Đã xác định <b>${vnd(t1)}</b><small>${ro.length} khoản</small>`, `Cần xác định <b>${vnd(t2)}</b><small>${cho.length} khoản</small>`)}</div>
  <div class="hai2"><div>${nhom('Cần xác định', chua)}${nhom('Cần xem', can)}${chua.length || can.length ? '' : '<h2>Cần xác định</h2><p class="trong">Không có khoản nào.</p>'}
  ${bo.length ? `<details class="thoi"><summary>Đã loại (${bo.length})</summary>${bo.map(p => `<div class="kq"><div class="tenhs"><b>${vnd(p.tien)}</b><span>${[p.gio, ngayGon(p.ngay)].filter(Boolean).join(', ')}${p.nd ? ', ' + esc(p.nd) : ''}</span></div><button class="nut vien nho" data-a="dualai" data-k="${p.id}">Đưa lại</button></div>`).join('')}</details>` : ''}
  </div><div>${V.ym === THANG ? `<h2>Hôm nay</h2><div class="dsem">${nay.map(dong).join('') || '<p class="trong">Chưa có khoản nào.</p>'}</div>` : ds.length ? '' : '<p class="trong">Chưa có khoản nào.</p>'}
  ${[...new Set(hien.map(p => p.ngay))].map(n => `<h2>${THU_DAI[thuCua(n)]}, ${ngayGon(n)}</h2><div class="dsem">${hien.filter(p => p.ngay === n).map(dong).join('')}</div>`).join('')}${cu.length > hien.length ? '<button class="chu xem" data-a="xemthem">Xem thêm</button>' : ''}</div></div>`;
}

/* ---- 5. Cài đặt ---- */
const IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), TRONG_APP = /Zalo|FBAN|FBAV|Messenger/i.test(navigator.userAgent), DA_CAI = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const gioPhut = ms => { const d = new Date(ms); return `${haiSo(d.getHours())}:${haiSo(d.getMinutes())}${ngayS(d) === HOM_NAY ? '' : ', ' + ngayGon(ngayS(d))}`; };
function vCai() {
  const o = (i, t, d, n) => `<div class="hangcai">${IC[i]}<div><b>${t}</b><span>${d}</span></div>${n || ''}</div>`, nut = (a, l, k = '') => `<button class="nut vien nho" data-a="${a}" data-k="${k}">${l}</button>`;
  const tk = S.cd.tk || {}, m = V.may, dong = S.lop.filter(c => c.dong), an = S.lop.filter(c => c.an && !c.dong), bat = m && m.baoMay;
  return `<div class="hangtd"><h1>Cài đặt</h1></div><div class="dsem">
  ${o('may', 'Sổ trên mạng', !MC ? 'Chưa kết nối. Sổ đang lưu trên máy này.' : K.rong ? 'Còn trống' : K.hang.length ? `Còn ${K.hang.length} thay đổi chờ gửi` : K.luc ? `Đã lưu lúc ${gioPhut(K.luc)}` : 'Đang kết nối', MC ? nut('dongbo', 'Cập nhật') : '<span class="nhan xam">Chưa kết nối</span>')}
  ${o('phi', 'Tài khoản nhận tiền', tk.so ? `${esc(tk.nganHang)}, ${esc(tk.so)}, ${esc(tk.ten)}` : 'Chưa có', nut('suatk', 'Sửa'))}
  ${o('mail', 'Báo tiền về từ điện thoại', !MC ? 'Cần kết nối với sổ trên mạng trước.' : !m ? 'Đang chờ máy chủ trả lời' : m.bao ? `Điện thoại báo lần cuối lúc ${gioPhut(m.bao)}` : m.mail ? `Đọc email lần cuối lúc ${gioPhut(m.mail)}` : 'Chưa nhận được thông báo nào từ điện thoại', m && m.khoaBao ? nut('noibao', 'Cách nối') : `<span class="nhan ${m && (m.bao || m.mail) ? '' : 'xam'}">${m && (m.bao || m.mail) ? 'Đang bật' : 'Chưa bật'}</span>`)}
  ${o('dt', 'Thông báo trên điện thoại', IOS && !DA_CAI ? 'Trên iPhone, cần cài app lên màn hình chính trước.' : 'Báo ngay khi có tiền về', !MC ? '<span class="nhan xam">Chưa kết nối</span>' : bat ? nut('thubao', 'Thử') : nut('batbao', 'Bật'))}
  ${o('thu', 'Nhắc điểm danh', 'Đến giờ học, điện thoại nhắc cô chọn em nghỉ', !MC ? '<span class="nhan xam">Chưa kết nối</span>' : nut('nhac', S.cd.nhac ? 'Tắt' : 'Bật'))}
  ${o('nguoi', 'Người dùng', K.ng ? `Máy này: ${esc(K.ng.ten || K.ng.email)}` : 'Chưa cần đăng nhập', K.ng && K.ng.vai === 'admin' ? nut('nguoidung', 'Mở') : '')}
  ${DA_CAI ? '' : o('tep', 'Cài app lên điện thoại', 'Mở nhanh từ màn hình chính', nut('caiapp', 'Cài app'))}
  ${o('in', 'Lịch học các lớp', 'Khổ A4 ngang, không có tên học sinh', nut('inlich', 'In hoặc lưu PDF'))}
  ${an.map(c => o('lop2', esc(c.ten), `Lớp ẩn, dùng để chuyển thử ${vnd(phiLop(c, THANG))} mỗi buổi`, nut('cheplink', 'Chép link', c.id))).join('')}
  ${dong.length ? o('lop2', 'Lớp đã xoá', dong.map(c => esc(c.ten) + ' ' + maLop(c)).join(', '), nut('lopdong', 'Mở')) : ''}
  ${o('tep', 'Bản lưu của sổ', 'Tải bản lưu về máy hoặc khôi phục sổ', nut('banluu', 'Mở'))}
  ${K.tk ? o('ra', 'Đăng xuất', 'Máy này không xem được sổ nữa', nut('dangxuat', 'Đăng xuất')) : ''}</div>`;
}

/* ---------- ngăn trượt lên ---------- */
const tang = (id, v, nhan, b = 10000) => `<div class="tang"><button type="button" data-a="tang" data-k="${id}|${-b}" aria-label="Giảm">−</button><label><input id="${id}" data-f="${id}" inputmode="numeric" value="${(+v || 0).toLocaleString('vi-VN')}" aria-label="${nhan}"><span>đ/buổi</span></label><button type="button" data-a="tang" data-k="${id}|${b}" aria-label="Tăng">+</button></div>`;
const chipLop = (chon, a = 'chonlop') => `<div class="chon">${lopMo().map(c => `<button type="button" class="em${chon.includes(c.id) ? ' c' : ''}" data-a="${a}" data-k="${c.id}" aria-pressed="${chon.includes(c.id)}">${maLop(c)}</button>`).join('')}</div>`;
const demBuoi = (lich, ym) => { let k = 0; for (let x = ngayD(ym + '-01'); ngayS(x).startsWith(ym); x.setDate(x.getDate() + 1)) k += lich.filter(l => +l.d === x.getDay()).length; return k; };
const lichF = () => TUAN.filter(d => V.F.gio[d]).map(d => ({ d, ...V.F.gio[d] }));
const uocLop = () => { const t = V.F.id ? THANG : congThang((V.F.ftul || HOM_NAY).slice(0, 7), 1), n = demBuoi(lichF(), t); return `${hoa(thangChu(t))}: ${n} buổi theo lịch, ${vnd(n * V.F.fphi)}/em`; };
const NGAN = {
  them: () => `<h2>Thêm</h2><div class="lonnut"><button data-a="themhs" data-k="">${IC.nguoi}<b>Học sinh</b></button><button data-a="sualop" data-k="">${IC.lop}<b>Lớp</b></button><button data-a="ghitay">${IC.phi}<b>Tiền mặt</b></button><button data-a="muc" data-k="dd">${IC.dd}<b>Báo nghỉ</b></button></div>`,
  themhs: () => { const n = tenMoi().length; return `<h2>Thêm học sinh</h2><label class="o">Tên, mỗi dòng một em<textarea id="ften" data-f="ften" rows="4" placeholder="Nguyễn Minh An&#10;Trần Thu Hà">${esc(V.F.ften)}</textarea></label><div class="o">Lớp${chipLop(V.F.lop)}</div><label class="o">Học từ ngày<input id="ftu" data-f="ftu" type="date" value="${V.F.ftu}"></label><button class="nut to" data-a="luuhs" ${n && V.F.lop.length ? '' : 'disabled'}>Thêm ${n || ''} học sinh</button>`; },
  sualop: () => { const F = V.F, l = lichF(), c = F.id && lop(F.id), doiPhi = c && F.fphi !== phiLop(c, F.thang), doiLich = c && JSON.stringify(l.map(x => [+x.d, x.s, x.e])) !== JSON.stringify(TUAN.flatMap(d => c.lich.filter(x => +x.d === d)).map(x => [+x.d, x.s, x.e]));
    return `<h2>${F.id ? 'Sửa lớp ' + ma(F.id) : 'Thêm lớp'}</h2><label class="o">Tên lớp<input id="ftl" data-f="ftl" value="${esc(F.ftl)}" placeholder="Lớp 12 tối"></label>
    <div class="o">Khối<div class="chon">${[6, 7, 8, 9, 10, 11, 12].map(k => `<button type="button" class="em${F.khoi === k ? ' c' : ''}" data-a="fkhoi" data-k="${k}">${k}</button>`).join('')}</div></div>
    <div class="o">Ngày học, giờ học<div class="chon">${TUAN.map(d => `<button type="button" class="em${F.gio[d] ? ' c' : ''}" data-a="fthu" data-k="${d}" aria-pressed="${!!F.gio[d]}">${THU[d]}</button>`).join('')}</div>
    ${l.map(x => `<div class="gio"><b>${THU[x.d]}</b><input id="gs${x.d}" data-f="gs${x.d}" type="time" value="${x.s}" aria-label="Giờ vào ${THU_DAI[x.d]}"><input id="ge${x.d}" data-f="ge${x.d}" type="time" value="${x.e}" aria-label="Giờ ra ${THU_DAI[x.d]}"></div>`).join('')}</div>
    ${doiLich ? `<label class="o">Lịch mới tính từ ngày<input id="ftuL" data-f="ftuL" type="date" value="${F.ftuL}"></label>` : ''}
    <div class="o">Học phí${tang('fphi', F.fphi, 'Học phí mỗi buổi')}</div>
    <div class="o" id="apgia" ${doiPhi ? '' : 'hidden'}>Học phí mới tính từ<div class="chon">${[-1, 0, 1].map(i => congThang(THANG, i)).map(t => `<button type="button" class="em${F.thang === t ? ' c' : ''}" data-a="fthang" data-k="${t}">Tháng ${+t.slice(5)}</button>`).join('')}</div></div>
    ${F.id ? '' : `<label class="o">Ngày học đầu tiên<input id="ftul" data-f="ftul" type="date" value="${F.ftul}"></label><label class="o">Tên học sinh, mỗi dòng một em<textarea id="fds" data-f="fds" rows="4" placeholder="Nguyễn Minh An&#10;Trần Thu Hà">${esc(F.fds)}</textarea></label>`}
    <p class="mo" id="uoc">${uocLop()}</p>
    <button class="nut to" data-a="luulop">${F.id ? 'Lưu thay đổi' : 'Tạo lớp'}</button>${F.id ? `<button class="nut mo to do" data-a="xoalop" data-k="${F.id}">Xoá lớp</button>` : ''}`; },
  buoi: () => { const [id, n] = V.F.k.split('|'), c = lop(id), b = buoiThang(S, id, n.slice(0, 7)).find(b => b.ngay === n), F = V.F; if (!b) return '';
    return `<h2>${THU_DAI[thuCua(n)]}, ${ngayGon(n)}, ${b.s}</h2><p class="mo">${esc(c.ten)}, ${trongLop(S, id).length} em.${b.nghi ? ' Cả lớp nghỉ: ' + esc(b.nghi) + '.' : b.thay ? ` Đổi từ buổi ${ngayGon(b.thay)}.` : ''}</p>
    ${b.nghi ? `<button class="nut to" data-a="mohoc" data-k="${F.k}">Mở lại buổi học</button>` : `<div class="muc2"><h3>Cả lớp nghỉ</h3><p class="mo">Mỗi em trừ 1 buổi, ${vnd(phiLop(c, n.slice(0, 7)))}.</p><div class="lydo">${['Cô bận', 'Nghỉ lễ', 'Thời tiết', 'Lý do khác'].map(l => `<button class="nut vien to" data-a="chotnghi" data-k="${l}">${l}</button>`).join('')}</div></div>
    <div class="muc2"><h3>Đổi riêng buổi này</h3><p class="mo">Số buổi trong tháng giữ nguyên.</p><label class="o">Ngày học mới<input id="fngay" data-f="fngay" type="date" value="${F.fngay}"></label><div class="doi"><label class="o">Giờ vào<input id="fs" data-f="fs" type="time" value="${F.fs}"></label><label class="o">Giờ ra<input id="fe" data-f="fe" type="time" value="${F.fe}"></label></div><button class="nut to" data-a="doibuoi">Đổi buổi</button></div>`}
    ${b.bu ? `<button class="nut mo to do" data-a="xoabu" data-k="${b.bu}">${b.thay ? `Trả về buổi ${ngayGon(b.thay)}` : 'Xoá buổi bù'}</button>` : ''}`; },
  buoibu: () => `<h2>Thêm buổi bù ${ma(V.F.k)}</h2><label class="o">Ngày<input id="fngay" data-f="fngay" type="date" value="${V.F.fngay}"></label><div class="doi"><label class="o">Giờ vào<input id="fs" data-f="fs" type="time" value="${V.F.fs}"></label><label class="o">Giờ ra<input id="fe" data-f="fe" type="time" value="${V.F.fe}"></label></div><button class="nut to" data-a="luubu">Thêm buổi bù</button>`,
  bot: () => { const [h, id] = V.F.k.split('|'), x = hs(h), g = S.thu.some(p => p.hs === h && p.lop === id); return `<h2>Bớt ${esc(x.ten)}</h2><p class="mo">${esc(lop(id).ten)} ${ma(id)}</p><label class="o">Thôi học từ ngày<input id="fthoi" data-f="fthoi" type="date" value="${V.F.fthoi}"></label><button class="nut to" data-a="thoihoc" data-k="${V.F.k}">Cho thôi học</button><p class="mo">Các buổi trước ngày này vẫn tính học phí.</p>${g ? '' : `<div class="muc2"><h3>Thêm nhầm</h3><p class="mo">Xoá em khỏi lớp, không tính học phí buổi nào.</p><button class="nut vien to do" data-a="xoakhoilop" data-k="${V.F.k}">Xoá khỏi lớp</button></div>`}`; },
  hs: () => { const x = hs(V.F.id); if (!x) return ''; const ids = lopEm(x), ds = S.thu.filter(p => p.hs === x.id).sort((a, b) => (b.ngay + b.gio < a.ngay + a.gio ? -1 : 1));
    return `<label class="tenlon"><input id="fxten" data-f="fxten" value="${esc(x.ten)}" aria-label="Họ tên"><span>${x.ma}</span></label><div class="chinhtin">${oThang()}</div>
    ${ids.map(id => { const k = soBuoi(S, x, id, V.ym), c = lop(id); return `<section class="khoihs"><div class="hangtd"><h3>${esc(c.ten)} <span class="ma">${maLop(c)}</span></h3><button class="chu do" data-a="mobot" data-k="${x.id}|${id}">Thôi học</button></div><div class="chon">${k.b.map(b => b.tt === 'nghi' ? `<span class="em nghi">${ngayGon(b.ngay)} lớp nghỉ</span>` : `<button class="em${b.tt === 'vang' ? ' v' : ''}" data-a="vang" data-k="${x.id}|${id}|${b.ngay}" aria-pressed="${b.tt === 'vang'}">${ngayGon(b.ngay)}${b.tt === 'vang' ? ': nghỉ' : ''}</button>`).join('') || '<span class="mo">Tháng này không có buổi học</span>'}</div>
      <div class="hangem"><div class="tenhs"><b>Tháng ${+V.ym.slice(5)}: ${k.n} buổi</b><span class="${k.con ? 'do' : 'xanh'}">${k.con ? (k.da ? `Thiếu ${k.con} buổi` : 'Chưa đóng') : k.n ? (k.da ? 'Đã đóng' : 'Miễn học phí') : 'Không có buổi'}</span></div><span class="tien"><b>${vnd(k.n * k.phi)}</b></span>${k.con ? `<button class="nut vien nho" data-a="tienmat" data-k="${x.id}|${id}|${V.ym}">Ghi tiền mặt</button>` : ''}</div>
      <div class="o">Học phí riêng từ tháng ${+V.ym.slice(5)}${tang('fp_' + id, k.phi, 'Học phí riêng')}</div></section>`; }).join('')}
    <div class="o">Lớp đang học${chipLop(ids, 'doilop')}</div>
    ${ids.map(id => `<button class="nut vien to" data-a="linkrieng" data-k="${x.id}|${id}">${IC.copy} Chép link riêng${ids.length > 1 ? ', lớp ' + ma(id) : ''}</button>`).join('')}
    <h3>Lịch sử đóng học phí</h3><div class="dsem">${ds.map(p => `<div class="hangem"><button class="tenhs" data-a="khoan" data-k="${p.id}"><b>${hoa(mucChu(p))}</b><span>${ma(p.lop)}, ${ngayGon(p.ngay)} ${p.gio}, ${p.kieu === 'tm' ? 'tiền mặt' : 'chuyển khoản'}</span></button><span class="tien"><b class="xanh">${vnd(p.tien)}</b></span></div>`).join('') || '<p class="trong">Chưa có khoản nào.</p>'}</div>`; },
  khoan: () => { const p = S.thu.find(p => p.id === V.F.id); if (!p) return ''; const x = hs(p.hs); return `<h2>${vnd(p.tien)}</h2><p class="mo">${[p.gio, ngayGon(p.ngay) + '/' + p.ngay.slice(0, 4), p.kieu === 'tm' ? 'tiền mặt' : 'chuyển khoản'].filter(Boolean).join(', ')}</p><dl class="lechbuoi"><dt>Học sinh</dt><dd>${esc(x?.ten || 'Chưa rõ')}</dd><dt>Lớp</dt><dd>${esc(lop(p.lop)?.ten || '')} ${p.lop ? ma(p.lop) : ''}</dd><dt>Số buổi</dt><dd>${hoa(mucChu(p))}</dd></dl>${p.nd ? `<p class="mo">Nội dung: ${esc(p.nd)}</p>` : ''}${x ? `<button class="nut vien to" data-a="hs" data-k="${x.id}">Mở sổ của em</button>` : ''}<button class="nut vien to" data-a="gan" data-k="${p.id}">Đổi em hoặc tháng</button>${p.kieu === 'ck' ? `<button class="nut mo to do" data-a="loai" data-k="${p.id}">Không phải học phí</button>` : `<button class="nut mo to do" data-a="xoakhoan" data-k="${p.id}">Xoá khoản này</button>`}`; },
  zalo: () => { const id = V.F.id, c = lop(id), cs = lopMo(), i = cs.indexOf(c), da = cs.filter(c => S.gui[V.ym + '|' + c.id]).length, x = S.cd.xung || 'co', g = c => S.gui[V.ym + '|' + c.id]; veAnh(id);
    return `${V.F.moi ? `<h2>Đã tạo lớp ${ma(id)}</h2><p class="mo">Link, mã QR và tin nhắn đã sẵn sàng.</p>` : `<div class="hangtd"><h2>Thu học phí ${ma(id)}</h2><span class="mo">Đã gửi ${da}/${cs.length}</span></div><div class="chon ngang">${cs.map(c => `<button class="em${c.id === id ? ' c' : ''}${g(c) ? ' g' : ''}" data-a="guizalo" data-k="${c.id}">${maLop(c)}${g(c) ? IC.xong : ''}</button>`).join('')}</div>`}
    <div class="chinhtin">${oThang()}<button class="nut vien nho" data-a="xemph" data-k="${id}">Xem trước</button></div><div class="chinhtin"><div class="chuyen" role="group" aria-label="Cách xưng hô">${[['co', 'Xưng cô'], ['em', 'Xưng em']].map(([k, t]) => `<button data-a="xung" data-k="${k}" aria-pressed="${x === k}">${t}</button>`).join('')}</div>${V.F.moi || cs.length < 2 ? '' : `<button class="nut vien nho" data-a="guizalo" data-k="${cs[(i + 1) % cs.length].id}">Lớp tiếp theo</button>`}</div>
    ${tinZalo(id, V.ym)}
    <div class="daynut"><button class="nut to" data-a="guiqua">${IC.gui} Gửi qua Zalo</button>${V.F.da ? `<p class="mo">${V.F.da}</p>` : ''}
    <div class="ba3"><button class="nut vien" data-a="copytin">Chép tin nhắn</button><button class="nut vien" data-a="luuqr" data-k="${id}">Lưu ảnh QR</button><button class="nut vien" data-a="cheplink" data-k="${id}">Chép link</button></div></div>`; },
  qrlop: () => { const id = V.F.id; veAnh(id); return `<h2>Mã QR lớp ${ma(id)}</h2><div class="chon ngang">${lopMo().map(c => `<button class="em${c.id === id ? ' c' : ''}" data-a="qrlop" data-k="${c.id}">${maLop(c)}</button>`).join('')}</div>${anhQR(id)}<p class="mo">Mã QR và link của lớp không đổi theo tháng. Phụ huynh mở link hoặc quét mã QR, chọn tên con để lấy mã QR chuyển khoản riêng.</p><p class="linklop">${linkGon(id)}</p><div class="doi"><button class="nut to" data-a="luuqr" data-k="${id}">Lưu ảnh QR</button><button class="nut vien to" data-a="cheplink" data-k="${id}">Chép link</button></div>`; },
  gan: () => { const p = S.thu.find(p => p.id === V.F.id), q = V.F.fgan || ''; if (V.F.id && !p) return ''; const tien = p ? p.tien : 0, doan = p && !q ? doanEm(p).map(o => o.x) : [], dung = p && !q ? hsMo().filter(x => !doan.includes(x)).flatMap(x => cachGhi(x, tien).filter(o => o.tien === tien).slice(0, 1)) : [], ds = [...(q ? hsMo().filter(x => khop(x.ten, q)) : doan).flatMap(x => cachGhi(x, tien)), ...(dung.length > 8 ? [] : dung)].slice(0, 20); // nhiều em cùng mức học phí thì không gợi ý theo số tiền
    return `<h2>${p ? 'Khoản ' + vnd(p.tien) : 'Ghi tiền mặt'}</h2>${p ? `<p class="mo">${[p.gio, ngayGon(p.ngay)].filter(Boolean).join(', ')}</p>${p.nd ? `<p class="ndck">${esc(p.nd)}</p>` : ''}` : ''}<label class="o">Học sinh<input id="fgan" data-f="fgan" type="search" autocomplete="off" value="${esc(q)}" placeholder="Gõ tên"></label><div class="dsem">${ds.map(o => dongGhi(o, o => `<button class="nut nho" data-a="${p ? 'ganxong' : 'nhantm'}" data-k="${o.k}">${p ? 'Chọn' : 'Đã nhận'}</button>`)).join('') || (q ? '<p class="trong">Không tìm thấy học sinh tên này chưa đóng học phí.</p>' : '')}</div>`; },
  conlai: () => { const p = S.thu.find(p => p.id === V.F.id), x = p && hs(p.hs), du = x ? duTien(p) : 0; if (du <= 0) return ''; const nut = (a, l, c) => `<button class="nut ${c} to" data-a="${a}" data-k="${p.id}">${l}</button>`;
    return `<h2>Còn lại ${vnd(du)}</h2><dl class="lechbuoi"><dt>Tiền về</dt><dd>${vnd(p.tien)}</dd><dt>${esc(x.ten)}, ${mucChu(p)}</dt><dd>${vnd(p.tien - du)}</dd></dl>${p.nd ? `<p class="ndck">${esc(p.nd)}</p>` : ''}${nut('chiatiep', 'Chọn học sinh cho phần còn lại', '')}${nut('giuso', `Ghi hết cho ${esc(x.ten)}`, 'vien')}${nut('gan', 'Chọn lại học sinh', 'vien')}`; },
  saoke: () => { const r = V.F.r; return `<h2>Dán sao kê</h2><p class="mo">Chép các dòng tiền về từ sao kê hoặc tin nhắn ngân hàng rồi dán vào đây. App đọc mã học sinh, số buổi và số tiền.</p><label class="o">Nội dung<textarea id="fsk" data-f="fsk" rows="6" placeholder="+850.000 TM070 12T4 T12B5 AN">${esc(V.F.fsk || '')}</textarea></label>${r ? `<div class="kqsk">${r.map(o => `<div class="hangem"><div class="tenhs"><b>${o.trung ? 'Đã có trong sổ' : o.p[0].hs ? esc(hs(o.p[0].hs).ten) : 'Cần xác định'}</b><span>${esc(o.nd.slice(0, 90))}</span></div><span class="tien"><b class="${o.trung ? '' : 'xanh'}">${vnd(o.tien)}</b></span></div>`).join('') || '<p class="trong">Chưa đọc được khoản nào.</p>'}</div>` : ''}${r && r.some(o => !o.trung) ? `<button class="nut to" data-a="ghisaoke">Ghi ${r.filter(o => !o.trung).length} khoản</button>` : '<button class="nut to" data-a="docsaoke">Đọc</button>'}`; },
  suatk: () => `<h2>Tài khoản nhận tiền</h2><p class="mo">Techcombank. Mã QR của phụ huynh dùng tài khoản này.</p><label class="o">Số tài khoản<input id="fso" data-f="fso" inputmode="numeric" value="${esc(V.F.fso)}"></label><label class="o">Tên chủ tài khoản (không dấu)<input id="ftk" data-f="ftk" value="${esc(V.F.ftk)}"></label><button class="nut to" data-a="luutk">Lưu</button>`,
  lopdong: () => `<h2>Lớp đã xoá</h2><div class="dsem">${S.lop.filter(c => c.dong).map(c => `<div class="hangem"><div class="tenhs"><b>${esc(c.ten)}</b><span>${maLop(c)}, xoá ngày ${ngayGon(c.dong)}</span></div><button class="nut vien nho" data-a="molai" data-k="${c.id}">Mở lại</button></div>`).join('')}</div>`,
  banluu: () => `<h2>Bản lưu của sổ</h2><div class="chon2"><button data-a="taisao"><b>Tải bản lưu</b><span>Một tệp lưu tất cả các lớp, học sinh, điểm danh và học phí.</span></button><button data-a="napsao"><b>Khôi phục từ tệp</b><span>Thay toàn bộ sổ bằng bản lưu trong tệp.</span></button></div>`,
  noibao: () => `<h2>Cách nối điện thoại</h2><p class="mo">Điện thoại có app Techcombank sẽ tự gửi thông báo tiền về cho sổ. Cần một app chuyển tiếp thông báo, ví dụ MacroDroid trên Android.</p>
    ${[['Địa chỉ nhận', diaChiBao(), 'dc'], ['Nội dung gửi', NOI_BAO, 'nd']].map(([n, c, k]) => `<div class="odan"><b>${n}</b><code>${esc(c.replace(/(bao=).+/, '$1••••••••'))}</code><button class="nut vien nho" data-a="chepbao" data-k="${k}">Chép</button></div>`).join('')}
    <p class="mo">Chỉ cho MacroDroid quyền đọc thông báo. Không bật quyền trợ năng, vì Techcombank sẽ không cho đăng nhập.</p><p class="mo">Địa chỉ này là của riêng cô, không gửi cho người khác.</p>
    <div class="hainut"><button class="nut chinh" data-a="kiembao">Kiểm tra</button><button class="nut vien" data-a="doibao">Đổi địa chỉ</button></div>`,
  nguoidung: () => { const d = V.F.ds; return `<h2>Người dùng</h2><p class="mo">Mỗi người đăng nhập bằng email của mình.</p><div class="nguoidung">${!d ? '<p class="trong">Đang tải</p>' : d.map(u => `<div class="hangem"><div class="tenhs"><b>${esc(u.ten || u.email)}</b><span>${esc(u.email)}${u.vai === 'admin' ? ', quản lý' : ''}</span></div>${u.email === K.ng.email ? '' : `<button class="nut vien nho do" data-a="botnguoi" data-k="${esc(u.email)}">Bỏ</button>`}</div>`).join('')}</div><label class="o">Tên<input id="fnt" data-f="fnt" value="${esc(V.F.fnt || '')}" placeholder="Cô Thảo"></label><label class="o">Email<input id="fne" data-f="fne" type="email" autocomplete="off" value="${esc(V.F.fne || '')}"></label><button class="nut to" data-a="themnguoi">Thêm người dùng</button>`; },
  caiapp: () => { const b = d => `<ol class="buoccai">${d.map(x => `<li>${x}</li>`).join('')}</ol>`; return `<h2>Cài app lên điện thoại</h2>${TRONG_APP ? `<p class="mo">Cô đang mở app trong Zalo nên chưa cài được.</p>${b(['Chép link app.', `Mở ${IOS ? 'Safari' : 'Chrome'} rồi dán link.`, 'Bấm lại nút “Cài app”.'])}<button class="nut to" data-a="chepapp">Chép link app</button>` : IOS ? b(['Bấm nút Chia sẻ của Safari.', 'Chọn Thêm vào MH chính.', 'Bấm Thêm.']) : b(['Bấm nút ba chấm của trình duyệt.', 'Chọn Thêm vào màn hình chính hoặc Cài đặt ứng dụng.', 'Bấm Cài đặt.'])}`; },
};
const tenMoi = t => (t ?? V.F.ften ?? '').split('\n').map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
function veNgan() {
  const o = $('.ts', T); if (!V.mo) { o.innerHTML = ''; return; }
  const cu = $('.ngan', o), y = cu && cu.dataset.m === V.mo ? cu.scrollTop : 0, h = NGAN[V.mo](); if (!h) { V.mo = null; o.innerHTML = ''; return; }
  o.innerHTML = `<div class="phu" data-a="dong"></div><div class="ngan${cu ? '' : ' len'}" data-m="${V.mo}" role="dialog" aria-modal="true"><button class="nut mo tron dongx" data-a="dong" aria-label="Đóng">${IC.x}</button>${h}</div>`; $('.ngan', o).scrollTop = y;
  const c = $('.ngang .c', o); if (c) c.parentElement.scrollLeft = c.offsetLeft - 120;
}
const mo = (m, F = {}) => { V.mo = m; V.F = F; $('.tt', T).innerHTML = ''; veT(); const n = $('.ngan', T); if (n) n.scrollTop = 0; };

/* ---------- ghi + hoàn tác: mỗi thao tác là một nhóm thay đổi, hoàn tác chỉ trả lại đúng nhóm đó ---------- */
let hen, truoc;
function bao(t, ho, them) { const o = $('.tt', T); clearTimeout(hen); o.classList.toggle('len', !!V.mo); o.innerHTML = `<div class="toast"><span>${esc(t)}</span>${them || ''}${ho ? '<button data-a="hoantac">Hoàn tác</button>' : ''}</div>`; hen = setTimeout(() => { o.innerHTML = ''; }, ho ? 7000 : 5000); }
function ghi(t, f, giu, them) {
  const cu = JSON.parse(JSON.stringify(S)); f(); const td = soSanh(cu, S); truoc = { cu, td: soSanh(S, cu) };
  if (td.length) xepHang(td); if (!giu) V.mo = null; veT(); bao(t, td.length > 0, them);
}
const giuKhoa = ds => ds.forEach(c => { const l = lop(c.id); if (l && l.k) c.k = l.k; }); // hoàn tác hay khôi phục sổ thì link các lớp vẫn giữ nguyên
const maMoi = () => 'TM' + String(Math.max(0, ...S.hs.map(x => +x.ma.slice(2) || 0)) + 1).padStart(3, '0');
// trùng tên với em đang học lớp khác thì coi là cùng một em; bấm "Em khác" để tách
function themEm(ten, ids, tu, moi) {
  const cu = moi ? null : S.hs.find(x => x.ten.toLowerCase() === ten.toLowerCase() && !ids.some(id => lopEm(x).includes(id))), x = cu || { id: 'h' + uid(), ma: maMoi(), ten, lop: [], tu: {}, thoi: {}, phi: {}, sdt: '' };
  for (const id of ids) { if (!x.lop.includes(id)) x.lop.push(id); x.thoi = { ...x.thoi }; delete x.thoi[id]; x.tu = { ...x.tu, [id]: tu }; }
  if (!cu) S.hs.push(x); return cu ? ten : null;
}
const gioNay = () => { const d = new Date(); return haiSo(d.getHours()) + ':' + haiSo(d.getMinutes()); };
// địa chỉ và nội dung dán vào app chuyển tiếp thông báo
const NOI_BAO = '{not_title}\n{notification}', diaChiBao = () => `${new URL(MC, location.href).href}?bao=${V.may ? V.may.khoaBao : ''}`;
const saoChep = (t, ok) => { const f = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e) { /* bỏ qua */ } a.remove(); }; return (navigator.clipboard ? navigator.clipboard.writeText(t).catch(f) : Promise.resolve(f())).then(ok); };
const khoanMoi = (h, id, ym) => { const s = soBuoi(S, hs(h), id, ym); return { id: 'p' + uid(), hs: h, lop: id, muc: [{ ym, n: s.con }], tien: s.con * s.phi, ngay: HOM_NAY, gio: gioNay(), kieu: 'tm', nd: '', luc: 0 }; };
const boXem = k => { const p = S.thu.find(p => p.id === k); delete p.xem; return p; };
// đã gửi thông báo tháng nào thì trang phụ huynh của lớp chuyển sang tháng đó
const daGui = id => { const td = JSON.parse(JSON.stringify(S)); S.gui[V.ym + '|' + id] = 1; lop(id).thu = V.ym; const t = soSanh(td, S); if (t.length) xepHang(t); };
const bangPhi = k => { const d = [['Lớp', 'Mã', 'Học sinh', 'Tháng', 'Buổi theo lịch', 'Lớp nghỉ', 'Em nghỉ', 'Buổi tính tiền', 'Học phí/buổi', 'Phải đóng', 'Đã đóng', 'Còn lại']];
  for (const c of k ? [lop(k)] : lopMo()) for (const { x, k: n } of tongLop(c, V.ym).em) d.push([maLop(c), x.ma, x.ten, V.ym.slice(5) + '/' + V.ym.slice(0, 4), n.b.length, n.b.filter(b => b.tt === 'nghi').length, n.vang.length, n.n, n.phi, n.n * n.phi, Math.min(n.da, n.n) * n.phi, n.con * n.phi]); return d; };
// đọc sao kê dán vào: mỗi khoản là một dòng (hoặc một tin nhắn) có số tiền vào và nội dung
// chép từ màn Biến động số dư của app Techcombank: mỗi khoản nhiều dòng (tài khoản, số tiền GD, số dư, nội dung) ⇒ gom thành một dòng, chỉ lấy tiền vào
function gomKhoan(t) {
  const k = khongDau(t); if (!/So tien GD/i.test(k)) return t;
  return k.split(/(?=Tai khoan \d{6,})/i).flatMap(o => o.split(/(?=So tien GD)/i)).map(o => o.match(/So tien GD:?\s*\+\s*([\d.,]+\d)(?:\s*VND)?\s*(?:So du:?\s*[\d.,]+(?:\s*VND)?)?\s*([\s\S]*)/i)).filter(Boolean).map(m => `+${m[1]} ${m[2].replace(/Sao chep/gi, ' ').replace(/\s+/g, ' ').trim()}`).join('\n');
}
// khoản này sổ đã có chưa: cùng em cùng số tiền, cùng nội dung cùng số tiền, hoặc khoản cô tự ghi (không có nội dung) cho em có tên trong nội dung
const daCo = (nd, tien, ngay, x) => S.thu.some(p => p.kieu === 'ck' && Math.abs(ngayD(p.ngay) - ngayD(ngay)) < 2.6e8 && (x && p.hs === x.hs && p.tien === tien || giongNd(p, nd, tien) || (!p.nd && p.tien === tien && hs(p.hs) && ` ${chuNd(nd)} `.includes(` ${chuNd(hs(p.hs).ten)} `))));
const giongNd = (p, nd, tien) => { const a = chuNd(p.nd), b = chuNd(nd), g = p.id.split('-')[0]; return a.length > 5 && (b.includes(a) || (b.length > 5 && a.includes(b))) && cong(S.thu.filter(q => q.id.split('-')[0] === g)) === tien; };
function docSaoKe(t) {
  return gomKhoan(t).split(/\n+/).map(x => x.trim()).filter(Boolean).map(d => {
    let nd; const k = khongDau(d).toUpperCase(), i = k.search(/TM ?\d{3,4}/), so = [...(i < 0 ? d : d.slice(0, i)).matchAll(/(?:^|[^\d.,/])([+-])?\s*(\d{1,3}(?:[.,]\d{3})+|\d{5,8})(?![\d/])/g)].map(m => ({ dau: m[1], v: +m[2].replace(/\D/g, '') })), s = so.find(x => x.dau === '+') || so.find(x => x.dau !== '-' && x.v >= 10000);
    nd = k.slice(i); if (!s || !s.v) return null; const n = d.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/), ngay = n ? `${n[3]}-${haiSo(n[2])}-${haiSo(n[1])}` : HOM_NAY, x = docNoiDung(S, d, HOM_NAY);
    if (i < 0) nd = d.replace(n ? n[0] : '\0', ' ').replace(/[+]?\s*\d{1,3}(?:[.,]\d{3})+(?:\s*(?:VND|đ)(?![a-zà-ỹ]))?/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s;,|:-]+|[\s;,|:-]+$/g, '') || d;
    return { nd, tien: s.v, trung: daCo(nd, s.v, ngay, x), p: taoKhoan(S, { id: 'p' + uid(), ngay, gio: (d.match(/\b(\d{1,2}:\d{2})\b/) || [''])[0], tien: s.v, nd, luc: 0 }) };
  }).filter(Boolean);
}

const A = {
  muc: k => di(k), nhom: k => { V.nhom = k; veT(); }, molop: k => di('lop', { lop: k, ym: THANG }), lui: () => di('lop'),
  tuan: k => { V.ngay = congNgay(V.ngay, +k); V.chonEm = null; veT(); }, ngay: k => { V.ngay = k; V.chonEm = null; veT(); }, thang: k => { V.ym = congThang(V.ym, +k); V.F.da = ''; veT(); },
  chonem: k => { V.chonEm = V.chonEm === k ? null : k; veT(); }, bot: () => { V.bot = !V.bot; veT(); }, xemthem: () => { V.nhieu++; veT(); },
  vang: k => { const [h, id, n] = k.split('|'), co = S.vang[k]; ghi(co ? `${hs(h).ten}: có học ${ngayGon(n)}` : `${hs(h).ten}: nghỉ ${ngayGon(n)}, trừ ${vnd(phiCua(S, hs(h), id, n.slice(0, 7)))}`, () => { co ? delete S.vang[k] : S.vang[k] = 1; }, true); },
  buoi: k => { const [id, n] = k.split('|'), b = buoiThang(S, id, n.slice(0, 7)).find(b => b.ngay === n); mo('buoi', { k, fngay: n, fs: b.s, fe: b.e }); },
  chotnghi: l => { const k = V.F.k, [id, n] = k.split('|'); ghi(`${ma(id)}: cả lớp nghỉ ${ngayGon(n)}`, () => { S.nghiLop[k] = l; }); },
  mohoc: k => ghi(`${ma(k.split('|')[0])}: có học ${ngayGon(k.split('|')[1])}`, () => { delete S.nghiLop[k]; }),
  doibuoi: () => { const F = V.F, [id, n] = F.k.split('|'), b = buoiThang(S, id, n.slice(0, 7)).find(b => b.ngay === n); if (!F.fngay || !F.fs || (F.fngay === n && F.fs === b.s && F.fe === b.e)) return bao('Cô chọn ngày hoặc giờ mới ạ.');
    if (F.fngay !== n && buoiThang(S, id, F.fngay.slice(0, 7)).some(x => x.ngay === F.fngay)) return bao(`Ngày ${ngayGon(F.fngay)} lớp đã có buổi học.`);
    ghi(`${ma(id)}: buổi ${ngayGon(n)} đổi sang ${ngayGon(F.fngay)}, ${F.fs}`, () => {
      if (b.bu) Object.assign(S.bu.find(x => x.id === b.bu), { ngay: F.fngay, s: F.fs, e: F.fe }); else S.bu.push({ id: 'b' + uid(), lop: id, ngay: F.fngay, s: F.fs, e: F.fe, thay: n });
      if (F.fngay !== n) for (const x of S.hs) { const cu = `${x.id}|${id}|${n}`; if (S.vang[cu]) { delete S.vang[cu]; S.vang[`${x.id}|${id}|${F.fngay}`] = 1; } } }); },
  xoabu: k => { const b = S.bu.find(b => b.id === k); ghi(b.thay ? `${ma(b.lop)}: đã trả về buổi ${ngayGon(b.thay)}` : `${ma(b.lop)}: đã xoá buổi bù ${ngayGon(b.ngay)}`, () => { S.bu = S.bu.filter(x => x.id !== k); }); },
  buoibu: k => mo('buoibu', { k, fngay: V.ym === THANG ? HOM_NAY : V.ym + '-01', fs: lop(k).lich[0]?.s || '18:00', fe: lop(k).lich[0]?.e || '20:00' }),
  luubu: () => { const F = V.F; if (!F.fngay) return; if (buoiThang(S, F.k, F.fngay.slice(0, 7)).some(x => x.ngay === F.fngay)) return bao(`Ngày ${ngayGon(F.fngay)} lớp đã có buổi học.`); ghi(`${ma(F.k)}: thêm buổi bù ${ngayGon(F.fngay)}`, () => { S.bu.push({ id: 'b' + uid(), lop: F.k, ngay: F.fngay, s: F.fs, e: F.fe }); }); },
  them: () => mo('them'), dong: () => { V.mo = null; veT(); },
  hs: k => { if (!hs(k)) return; V.q = ''; $('#timhs').value = ''; if (!(V.muc === 'phi' || V.lop)) V.ym = kyThu(); mo('hs', { id: k }); },
  themhs: k => mo('themhs', { ften: '', lop: k ? [k] : [], ftu: HOM_NAY }), chonlop: k => { const l = V.F.lop; l.includes(k) ? l.splice(l.indexOf(k), 1) : l.push(k); veT(); },
  luuhs: () => { const t = tenMoi(), F = V.F; themNhieu(t, F.lop, F.ftu, `Đã thêm ${t.length} học sinh vào ${F.lop.map(ma).join(', ')}`); },
  emkhac: () => { const t = V.trung; if (!t) return; A.hoantac(); V.trung = null; ghi(`Đã thêm ${t.ds.length > 1 ? t.ds.length + ' học sinh' : t.ds[0]}`, () => t.ds.forEach(x => themEm(x, t.ids, t.tu, true)), true); },
  sualop: k => { const c = k && lop(k), t = V.muc === 'phi' || V.lop ? V.ym : THANG; mo('sualop', c ? { id: k, ftl: c.ten, khoi: c.khoi, gio: Object.fromEntries(c.lich.map(l => [l.d, { s: l.s, e: l.e }])), fphi: phiLop(c, t), thang: t, ftuL: HOM_NAY } : { ftl: '', khoi: 12, gio: {}, fphi: 170000, ftul: HOM_NAY, fds: '' }); },
  fkhoi: k => { V.F.khoi = +k; veT(); }, fthang: k => { V.F.thang = k; veT(); }, fthu: k => { const g = V.F.gio, m = Object.values(g)[0]; g[k] ? delete g[k] : g[k] = m ? { ...m } : { s: '18:00', e: '20:00' }; veT(); },
  luulop: () => { const F = V.F, lich = lichF(), ten = F.ftl.trim() || `Lớp ${F.khoi}`;
    if (F.id) return ghi(`Đã lưu lớp ${ma(F.id)}`, () => { const c = lop(F.id), d = x => JSON.stringify([...x].map(l => [+l.d, l.s, l.e]).sort());
      if (d(lich) !== d(c.lich)) datLich(c, lich, F.ftuL || HOM_NAY); if (F.fphi !== phiLop(c, F.thang)) datPhiLop(c, F.thang, F.fphi);
      Object.assign(c, { ten, khoi: F.khoi }); });
    const g = F.khoi + (lich[0] ? THU[lich[0].d] : 'M'), co = k => S.lop.some(c => c.id === k || c.vt === k); let id = g, i = 1; while (co(id)) id = g + 'ABCDEFGHIK'[i++]; const ds = tenMoi(F.fds), tu = F.ftul || HOM_NAY;
    ghi(`Đã tạo lớp ${id}`, () => { S.lop.push({ id, k: taoKhoa(id), ten, khoi: F.khoi, lich, phi: F.fphi, tu, thu: tu.slice(0, 7) }); ds.forEach(x => themEm(x, [id], tu)); }); Object.assign(V, { muc: 'lop', lop: id, ym: tu.slice(0, 7) }); mo('zalo', { id, moi: true }); },
  xoalop: k => { ghi(`Đã xoá lớp ${ma(k)}`, () => { lop(k).dong = HOM_NAY; }); if (V.lop === k) V.lop = null; if (V.phiLop === k) V.phiLop = null; veT(); bao(`Đã xoá lớp ${ma(k)}`, true); },
  molai: k => ghi(`Đã mở lại lớp ${ma(k)}`, () => { delete lop(k).dong; }),
  mobot: k => mo('bot', { k, fthoi: congNgay(HOM_NAY, 1) }),
  thoihoc: k => { const [h, id] = k.split('|'), n = V.F.fthoi || HOM_NAY; ghi(`${hs(h).ten} thôi học lớp ${ma(id)} từ ${ngayGon(n)}`, () => { hs(h).thoi = { ...hs(h).thoi, [id]: n }; }); },
  xoakhoilop: k => { const [h, id] = k.split('|'); ghi(`Đã xoá ${hs(h).ten} khỏi lớp ${ma(id)}`, () => { const x = hs(h); x.lop = x.lop.filter(i => i !== id); for (const v in S.vang) if (v.startsWith(`${h}|${id}|`)) delete S.vang[v]; if (!x.lop.length && !S.thu.some(p => p.hs === h)) S.hs = S.hs.filter(y => y !== x); }); },
  hoclai: k => { const [h, id] = k.split('|'); ghi(`${hs(h).ten} học lại lớp ${ma(id)}`, () => { hs(h).thoi = { ...hs(h).thoi }; delete hs(h).thoi[id]; }); },
  doilop: k => { const x = hs(V.F.id); lopEm(x).includes(k) ? A.mobot(`${x.id}|${k}`) : ghi(`${x.ten} học thêm lớp ${ma(k)}`, () => { if (!x.lop.includes(k)) x.lop.push(k); x.thoi = { ...x.thoi }; delete x.thoi[k]; x.tu = { ...x.tu, [k]: HOM_NAY }; }, true); },
  tang: k => { const [id, b] = k.split('|'), e = document.getElementById(id), v = Math.max(0, (+e.value.replace(/\D/g, '') || 0) + +b); e.value = v.toLocaleString('vi-VN'); nhap(id, e.value); if (id.startsWith('fp_')) luuPhi(id); },
  philop: k => { V.phiLop = k || null; V.loc = 'tat'; V.bot = false; veT(); $('.tm', T).scrollTop = 0; }, loc: k => { V.loc = k; veT(); },
  tienmat: k => { const p = khoanMoi(...k.split('|')); ghi(`Đã nhận tiền mặt ${vnd(p.tien)}, ${hs(p.hs).ten}`, () => S.thu.push(p), V.mo === 'hs'); },
  dongy: k => ghi('Đã sửa số buổi trong sổ', () => { const p = boXem(k), s = soBuoi(S, hs(p.hs), p.lop, p.muc[0].ym); S.chinh[`${p.hs}|${p.lop}|${p.muc[0].ym}`] = s.da; }),
  giuso: k => ghi('Đã xem xong khoản này', () => { boXem(k); }),
  tinhdu: k => ghi('Đã tính đủ tháng', () => { const p = boXem(k), m = p.muc[0]; m.n += soBuoi(S, hs(p.hs), p.lop, m.ym).con; }),
  sangthang: k => ghi('Đã chuyển sang tháng sau', () => { const p = boXem(k); p.muc = p.muc.map(m => ({ ...m, ym: congThang(m.ym, 1) })); }),
  xoakhoan: k => ghi('Đã xoá khoản tiền', () => { S.thu = S.thu.filter(p => p.id !== k); }), khoan: k => mo('khoan', { id: k }),
  gan: k => mo('gan', { id: k, fgan: '' }), ghitay: () => mo('gan', { id: null, fgan: '' }),
  ganxong: k => A.gannhanh(V.F.id + '|' + k), gannhanh: k => { const [i, h, ds] = k.split('|'); ghi(`Đã ghi cho ${hs(h).ten}`, () => ganTien(i, hs(h), ds.split('+').map(o => o.split('~')))); const p = S.thu.find(p => p.id === i); if (p.xem === 'tien' && hs(p.hs) && duTien(p) >= 1e5) mo('conlai', { id: i }); }, // khoản lớn hơn học phí: hỏi luôn phần còn lại
  nhantm: k => { const [h, ds] = k.split('|'), x = hs(h), c = [...conDong(x), ...conDong(x, congThang(kyThu(), 1))], r = ds.split('+').map(o => o.split('~')).map(([id, ym]) => c.find(o => o.id === id && o.ym === ym)).filter(Boolean); if (r.length) ghi(`Đã nhận tiền mặt ${vnd(cong(r))}, ${x.ten}`, () => r.forEach(o => S.thu.push({ id: 'p' + uid(), hs: h, lop: o.id, muc: o.muc.map(({ ym, n }) => ({ ym, n })), tien: o.tien, ngay: HOM_NAY, gio: gioNay(), kieu: 'tm', nd: '', luc: 0 }))); },
  // một khoản đóng cho nhiều em: phần còn lại thành khoản riêng rồi chọn tiếp
  chiatiep: k => { const i = `${k}-${uid()}`; ghi('Đã tách phần còn lại', () => { const p = boXem(k), du = duTien(p); p.tien -= du; S.thu.push({ ...p, id: i, hs: null, lop: null, muc: [], tien: du, xem: 'ai' }); }); mo('gan', { id: i, fgan: '' }); },
  loai: k => { const p = S.thu.find(p => p.id === k); if (p) ghi(`Đã loại ${vnd(p.tien)} khỏi tiền về`, () => { Object.assign(boXem(k), { hs: null, lop: null, muc: [], bo: 1 }); }); },
  dualai: k => ghi('Đã đưa lại khoản tiền', () => { const p = S.thu.find(p => p.id === k); delete p.bo; p.xem = 'ai'; }),
  saoke: () => mo('saoke', { fsk: '' }), docsaoke: () => { V.F.r = docSaoKe(V.F.fsk || ''); veT(); },
  ghisaoke: () => { const r = V.F.r.filter(o => !o.trung); ghi(`Đã ghi ${r.length} khoản`, () => r.forEach(o => S.thu.push(...taoKhoan(S, { ...o.p[0], nd: o.nd, tien: o.tien })))); di('tien'); bao(`Đã ghi ${r.length} khoản`, true); },
  guizalo: k => { const cs = lopMo(); if (!cs.length) return; if (!V.lop && V.muc !== 'phi') V.ym = kyThu(); const id = k || (cs.find(c => !S.gui[V.ym + '|' + c.id]) || cs[0]).id; mo('zalo', { id, moi: V.F.moi && V.F.id === id }); },
  // chia sẻ kèm ảnh QR; tin nhắn luôn được chép sẵn vì có máy Zalo chỉ nhận ảnh
  guiqua: () => { const id = V.F.id, t = tinNhan(id, V.ym), tep = ANH[id].tep, chep = saoChep(t, () => {}), gui = tep && navigator.canShare && navigator.canShare({ files: [tep] }) && matchMedia('(pointer: coarse)').matches;
    const xong = loi => { daGui(id); V.F.da = loi; veT(); };
    if (gui) navigator.share({ files: [tep], text: t }).then(() => xong('Đã chép tin nhắn. Nếu trong nhóm chỉ có ảnh, cô nhấn giữ ô nhập tin nhắn rồi chọn Dán.'), () => {});
    else chep.then(() => { ANH[id].xong.then(f => taiTep(f)); xong('Đã chép tin nhắn và tải ảnh QR về máy. Cô mở nhóm Zalo, dán tin nhắn rồi gửi kèm ảnh.'); }); },
  copytin: () => { const id = V.F.id; saoChep(tinNhan(id, V.ym), () => { daGui(id); veT(); bao(`Đã chép. Mở nhóm Zalo ${ma(id)} và dán.`); }); },
  luuqr: k => ANH[k].xong.then(f => { if (IOS && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else { taiTep(f); bao('Đã lưu ảnh QR'); } }),
  xung: k => { const c = JSON.parse(JSON.stringify(S)); S.cd.xung = k; xepHang(soSanh(c, S)); veT(); }, qrlop: k => mo('qrlop', { id: k }), cheplink: k => saoChep(linkLop(k), () => bao(`Đã chép link lớp ${ma(k)}`)),
  copybang: k => { const d = bangPhi(k); saoChep(d.map(r => r.join('\t')).join('\n'), () => bao(`Đã chép ${d.length - 1} dòng. Dán vào Excel hoặc Google Sheet.`)); },
  taibang: k => { const d = bangPhi(k); taiTep(new Blob(['\ufeff' + d.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' }), `Hoc-phi-${V.ym}${k ? '-' + ma(k) : ''}.csv`); bao('Đã tải bảng học phí'); },
  linkrieng: k => { const [h, id] = k.split('|'), c = lop(id); if (V.ym > (c.thu || '')) { const cu = JSON.parse(JSON.stringify(S)); c.thu = V.ym; xepHang(soSanh(cu, S)); } /* trang phụ huynh mở đúng tháng đang xem */ saoChep(`${linkLop(id)}&con=${hs(h).ma}`, () => bao(`Đã chép link của ${hs(h).ten}`)); },
  xemph: k => { luuKho(); window.open(`${GOC}?lop=${ma(k)}&xem=${V.ym}`, '_blank'); },
  hoantac: () => { if (!truoc) return; giuKhoa(truoc.td.filter(t => t.b === 'lop' && t.v).map(t => t.v)); apDung(S, truoc.td); xepHang(truoc.td); truoc = null; veT(); bao('Đã hoàn tác'); },
  // cài đặt
  dongbo: () => { dongBo().then(() => { if (K.rong) return di('lop'); veT(); bao(K.hang.length ? 'Chưa gửi được. App sẽ tự thử lại khi có mạng.' : 'Sổ đã khớp với sổ trên mạng'); }); },
  dualen: async (k, b) => { b.disabled = true; b.textContent = 'Đang đưa sổ lên mạng'; const r = await duaLen(); veT(); bao(r === 'MANG' ? 'Chưa kết nối được. Cô thử lại khi có mạng.' : r === 'CO' ? 'Sổ đã có trên mạng. App vừa lấy về máy này.' : K.hang.length ? 'App đang gửi tiếp phần còn lại.' : 'Sổ đã lên mạng'); hoiMay(); },
  gop: () => { const td = K.gop; delete K.gop; ghi('Đã thêm vào sổ', () => { apDung(S, JSON.parse(JSON.stringify(td))); }); }, bogop: () => { delete K.gop; luuKho(); veT(); },
  suatk: () => mo('suatk', { fso: (S.cd.tk || {}).so || '', ftk: (S.cd.tk || {}).ten || '' }), luutk: () => { const so = V.F.fso.replace(/\s/g, ''), ten = khongDau(V.F.ftk).toUpperCase().trim(); if (!/^\w{6,19}$/.test(so) || !ten) return bao('Cô xem lại số tài khoản và tên chủ tài khoản.'); ghi('Đã đổi tài khoản nhận tiền', () => { S.cd.tk = { bin: '970407', nganHang: 'Techcombank', ma: 'tcb', so, ten }; }); },
  nhac: () => ghi(S.cd.nhac ? 'Đã tắt nhắc điểm danh' : 'Đã bật nhắc điểm danh', () => { S.cd.nhac = S.cd.nhac ? 0 : 1; }), lopdong: () => mo('lopdong'), banluu: () => mo('banluu'),
  taisao: () => { taiTep(new Blob([JSON.stringify({ v: 2, ngay: HOM_NAY, S })], { type: 'application/json' }), `So-Lop-Van-${HOM_NAY}.json`); bao('Đã tải bản lưu'); },
  napsao: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { const m = chuyenSoCu(JSON.parse(await i.files[0].text()), HOM_NAY); if (!m.lop || !m.hs) throw 0; giuKhoa(m.lop); ghi(`Đã nạp sổ có ${m.hs.length} học sinh`, () => { S = m; }); } catch (e) { bao('Tệp này không phải bản lưu của sổ.'); } }; i.click(); },
  noibao: () => mo('noibao', {}), chepbao: k => saoChep(k === 'dc' ? diaChiBao() : NOI_BAO, () => bao('Đã chép')),
  kiembao: async () => { await hoiMay(); veT(); const l = V.may && V.may.bao; bao(l && Date.now() - l < 6e5 ? `Đã nối xong. Điện thoại vừa báo lúc ${gioPhut(l)}` : 'Chưa nhận được thông báo nào. Cô bấm chạy thử trong MacroDroid rồi kiểm tra lại.'); },
  doibao: async () => { const r = await goi('may', { doiBao: 1 }); if (!r.ok) return bao('Chưa kết nối được. Cô thử lại khi có mạng.'); V.may.khoaBao = r.khoaBao; veT(); bao('Đã đổi địa chỉ. Cô dán địa chỉ mới vào MacroDroid.'); },
  nguoidung: async () => { mo('nguoidung', {}); const r = await goi('nguoi', {}); if (r.ok && V.mo === 'nguoidung') { V.F.ds = r.ds; veT(); } },
  themnguoi: async () => { const r = await goi('nguoi', { them: { email: V.F.fne, ten: V.F.fnt } }); if (!r.ok) return bao(r.loi || 'Chưa thêm được. Cô thử lại khi có mạng.'); V.F = { ds: r.ds }; veT(); bao('Đã thêm người dùng'); }, botnguoi: async k => { const r = await goi('nguoi', { bot: k }); if (r.ok) { V.F.ds = r.ds; veT(); bao('Đã xoá người dùng'); } },
  batbao: async () => { if (IOS && !DA_CAI) return mo('caiapp'); if (!('PushManager' in window)) return bao('Trình duyệt này chưa nhận được thông báo.'); if (await Notification.requestPermission() !== 'granted') return bao('Điện thoại đang chặn thông báo của app. Cô bật lại trong Cài đặt của máy.');
    const k = await goi('may', {}); if (!k.ok) return bao('Chưa kết nối được. Cô thử lại khi có mạng.'); const sw = await navigator.serviceWorker.ready, o = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k.khoa }), r = await goi('may', { dk: o.toJSON() }); if (r.ok) { V.may = { ...V.may, ...r }; catPhien(); veT(); bao('Đã bật thông báo'); } },
  thubao: async () => { const r = await goi('may', { thu: 1 }); bao(r.ok ? 'Đã gửi thông báo thử' : 'Chưa gửi được thông báo thử.'); },
  caiapp: () => { if (CAI) { CAI.prompt(); CAI = null; } else if ($('.dn', T)) { V.mo = 'caiapp'; veNgan(); } else mo('caiapp'); }, ancai: () => { K.anCai = 1; luuKho(); veT(); }, chepapp: () => saoChep(location.href.split('#')[0], () => bao('Đã chép link app')), inlich: () => inLich(),
  dangxuat: async () => { if (K.hang.length) { await dongBo(); if (K.hang.length) return bao('Còn thay đổi chưa gửi. Cô đợi có mạng rồi đăng xuất.'); } const g = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(), d = g && await g.pushManager?.getSubscription(); if (d) { await goi('may', { bo: d.endpoint }); d.unsubscribe(); } if ('caches' in window) caches.delete('lop-van-phien'); for (const k of [KHO, KHO + '_luu', KHO_CU]) localStorage.removeItem(k); location.reload(); },
};
function themNhieu(t, ids, tu, loi) { let tr = []; ghi(loi, () => { tr = t.map(x => themEm(x, ids, tu)).filter(Boolean); }); if (tr.length) { V.trung = { ds: t, ids, tu }; bao(`${tr.length > 1 ? tr.length + ' em' : tr[0]} đang học lớp khác, app ghi là cùng một em`, true, '<button data-a="emkhac">Học sinh khác</button>'); } }
function nhap(id, v) {
  if (id === 'fphi') { V.F.fphi = +v.replace(/\D/g, '') || 0; $('#uoc').textContent = uocLop(); if (V.F.id) $('#apgia').hidden = V.F.fphi === phiLop(lop(V.F.id), V.F.thang); return; }
  if (/^g[se]\d$/.test(id)) { V.F.gio[id[2]][id[1]] = v; return; }
  V.F[id] = v;
  if (id === 'ften') { const n = tenMoi().length, b = $('[data-a=luuhs]', T); b.disabled = !(n && V.F.lop.length); b.textContent = `Thêm ${n || ''} học sinh`; }
  if (id === 'fsk' && V.F.r) { V.F.r = null; giuCho(veNgan); }
  if (id === 'fgan') giuCho(veNgan);
}
function luuPhi(id) {
  const c = id.slice(3), x = hs(V.F.id), v = +document.getElementById(id).value.replace(/\D/g, '') || 0, ym = V.ym; if (v === phiCua(S, x, c, ym)) return;
  ghi(`${x.ten}: ${vnd(v)}/buổi từ tháng ${+ym.slice(5)}`, () => datPhi(x, c, ym, v), true);
}
// đổi lịch từ một ngày, đổi học phí cả lớp từ một tháng: phần trước đó vẫn tính theo lịch và học phí cũ
function datLich(c, lich, tu) { const den = congNgay(tu, -1); if (den >= (c.tu || '')) c.lichCu = [...(c.lichCu || []).filter(g => g.den < den), { den, lich: lichNgay(c, den) }]; else delete c.lichCu; c.lich = lich; }
function datPhiLop(c, ym, v) { const den = congThang(ym, -1); if (!c.tu || den >= c.tu.slice(0, 7)) c.phiCu = [...(c.phiCu || []).filter(g => g.den < den), { den, phi: phiLop(c, den) }]; else delete c.phiCu; c.phi = v; }
function datPhi(x, c, ym, v) { const den = congThang(ym, -1), g = (x.phiCu || {})[c] || [], cu = giaThang(g, den, (x.phi || {})[c]); x.phiCu = { ...x.phiCu, [c]: [...g.filter(o => o.den < den), { den, phi: cu ?? null }] }; x.phi = { ...x.phi }; if (v === phiLop(lop(c), ym)) delete x.phi[c]; else x.phi[c] = v; }
function inLich() {
  const cs = lopMo(), d = TUAN.filter(d => cs.some(c => c.lich.some(l => +l.d === d)));
  $('#in').innerHTML = `<h1>Lịch học Lớp Văn cô Thảo</h1><table><tr>${d.map(x => `<th>${THU_DAI[x]}</th>`).join('')}</tr><tr>${d.map(x => `<td>${cs.flatMap(c => c.lich.filter(l => +l.d === x).map(l => ({ c, l }))).sort((a, b) => a.l.s < b.l.s ? -1 : 1).map(o => `<div><b>${esc(o.c.ten)}</b>${o.l.s} đến ${o.l.e}</div>`).join('')}</td>`).join('')}</tr></table>`; window.print();
}

/* ---------- đăng nhập ---------- */
// bấm tên là máy chủ gửi mã về email của người đó. Email nằm ở tab NguoiDung trên máy chủ, không nằm trong app vì kho này công khai
const VAI = { co: 'Cô Thảo', admin: 'Admin' };
function veDN() {
  const o = $('.man', T), F = V.DN || (V.DN = { b: 0 }); if ($('.dn', o) && !F.ve) return; F.ve = 0;
  const tat = F.cho ? 'disabled' : '', loi = `<p class="loi">${esc(F.loi || '')}</p>`, cai = DA_CAI ? '' : '<button type="button" class="nut mo to" data-a="caiapp">Cài app</button>';
  o.innerHTML = `<div class="dn"><form data-f="dn"><img src="icons/icon-192.png" alt=""><h1>Lớp Văn cô Thảo</h1>${[
    () => `<p class="mo">Chọn tên để nhận mã đăng nhập qua email.</p>${loi}${Object.keys(VAI).map(k => `<button type="button" class="nut to" data-a="dnvai" data-k="${k}" ${tat}>${F.cho && F.vai === k ? 'Đang gửi mã' : VAI[k]}</button>`).join('')}<button type="button" class="nut mo to" data-a="dnemail">Dùng email khác</button>${cai}`,
    () => `<p class="mo">Nhập email để nhận mã đăng nhập.</p><label class="o">Email<input id="dem" type="email" autocomplete="email" required value="${esc(F.email || '')}"></label>${loi}<button class="nut to" ${tat}>${F.cho ? 'Đang gửi mã' : 'Nhận mã'}</button><button type="button" class="nut mo to" data-a="dnlai">Chọn lại tên</button>`,
    () => `<p class="mo">Đã gửi mã gồm 6 chữ số đến ${F.vai ? 'email của ' + VAI[F.vai] : esc(F.email)}. Nếu chưa thấy, xem mục Thư rác.</p><label class="o">Mã đăng nhập<input id="dma" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>${loi}<button class="nut to" ${tat}>${F.cho ? 'Đang kiểm tra' : 'Đăng nhập'}</button><button type="button" class="nut mo to" data-a="dnlai">Chọn lại tên</button>`][F.b]()}</form></div>`;
  $(['x', '#dem', '#dma'][F.b])?.focus();
}
A.dnlai = () => { V.DN = { b: 0, ve: 1 }; veDN(); };
A.dnemail = () => { V.DN = { b: 1, ve: 1 }; veDN(); };
A.dnvai = k => { V.DN = { b: 0, vai: k }; return dangNhap(); };
async function dangNhap() {
  const F = V.DN, ma = $('#dma')?.value.trim(); if (F.b === 1) F.email = $('#dem').value.trim().toLowerCase(); Object.assign(F, { cho: 1, loi: '', ve: 1 }); veDN();
  const ai = F.vai ? { vai: F.vai } : { email: F.email }, r = await goi(F.b === 2 ? 'dnXac' : F.vai ? 'dnVai' : 'dnGui', { ...ai, ma }); if (V.DN !== F) return;
  if (r.code === 'VIEC') return A.dnemail(); // máy chủ chưa có bản mới: nhập email như trước
  Object.assign(F, { cho: 0, ve: 1, loi: r.ok ? '' : r.loi || 'Chưa kết nối được mạng. Cô thử lại sau ít phút.' });
  if (r.ok && F.b < 2) F.b = 2; else if (r.ok) { V.DN = null; K.tk = r.tk; K.ng = r.ng; luuKho(); veT(); await dongBo(); hoiMay(); veT(); return hienSua(); }
  veDN();
}
const hoiMay = async () => { if (!MC || !K.tk) return; const s = 'serviceWorker' in navigator && 'PushManager' in window ? await navigator.serviceWorker.getRegistration().then(w => w && w.pushManager.getSubscription()).catch(() => null) : null, r = await goi('may', { hoi: s && s.endpoint }); if (r.ok) { V.may = r; catPhien(); if (V.muc === 'cai') veT(); } };
// bộ nhận thông báo chạy cả khi app đóng, không đọc được localStorage, nên cất phiên sang kho riêng
const catPhien = () => { if ('caches' in window && V.may && V.may.baoMay) caches.open('lop-van-phien').then(c => c.put('phien', new Response(JSON.stringify({ mayChu: new URL(MC, location.href).href, tk: K.tk, may: V.may.may })))).catch(() => {}); };

/* ---------- link cập nhật sổ: quan-ly.html#sua=<danh sách thay đổi>, gửi riêng cho cô, không nằm trong kho ---------- */
// mỗi việc: ['ten', mã, tên mới] ['them', lớp, tên, từ ngày] (luôn là học sinh mới, dù trùng tên em lớp khác; thêm mã ở cuối thì không tính em đó là trùng) ['bot', mã, lớp, từ ngày] ['tach', mã, lớp, từ ngày, tên mới nếu có] ['dong', mã, lớp, [các tháng đã đóng]] (phụ huynh chuyển ngoài link) ['phi', mã, lớp, tháng, tiền] ['vang', mã, lớp, ngày] ['nghi', lớp, tháng, lý do, ngày nếu biết]
// ['so', lớp, tháng hoặc [tháng gộp, tháng thu], số buổi thực học, lý do nghỉ, [ngày nghỉ nếu biết]] ['vao', mã, lớp, từ ngày] ['hoc', mã, lớp] (bỏ ghi thôi học) ['gio', lớp, giờ vào, giờ ra, từ ngày] ['gia', lớp, tháng, tiền] ['ve', ngày, giờ, tiền, nội dung] (khoản tiền về chưa vào sổ); thêm '?' ở đầu là việc phải xác nhận, chọn mới sửa
// chỉ sửa được học sinh và buổi học; việc nào sổ đã có thì bỏ qua, nên mở lại link nhiều lần không ghi thừa
const docSua = c => { try { const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)))); return Array.isArray(j) && j.every(Array.isArray) ? j : null; } catch (e) { return null; } };
const noiVa = a => a.join(', ').replace(/, ([^,]*)$/, ' và $1');
const VIEC_SUA = {
  ten: ([ma, ten]) => { const x = S.hs.find(o => o.ma === ma); return x && x.ten !== ten && { t: x.ten, n: `Đổi tên thành ${ten}`, lam: () => { x.ten = ten; } }; },
  them: ([id, ten, tu, tru]) => lop(id) && !trongLop(S, id).some(x => x.ma !== tru && x.ten.toLowerCase() === ten.toLowerCase()) && { t: ten, n: `Thêm vào ${tenLop(lop(id))}, học từ ${ngayGon(tu)}`, lam: () => themEm(ten, [id], tu, 1) },
  vao: ([m, id, tu]) => { const x = S.hs.find(o => o.ma === m); return x && lop(id) && !x.lop.includes(id) && { t: x.ten, n: `Thêm vào ${tenLop(lop(id))}, học từ ${ngayGon(tu)}`, lam: () => { x.lop.push(id); x.tu = { ...x.tu, [id]: tu }; } }; },
  hoc: ([m, id]) => { const x = S.hs.find(o => o.ma === m); return x && (x.thoi || {})[id] && { t: x.ten, n: `Vẫn học ${tenLop(lop(id))}`, lam: () => { x.thoi = { ...x.thoi }; delete x.thoi[id]; } }; },
  // hai em trùng tên bị ghi thành một: tách lớp này ra thành học sinh riêng, mang theo buổi nghỉ và khoản đã đóng của lớp
  tach: ([m, id, tu, ten]) => { const x = trongLop(S, id).find(o => o.ma === m); return x && x.lop.length > 1 && { t: x.ten, n: `Tách riêng học sinh ${tenLop(lop(id))}${ten ? `, ghi tên ${ten}` : ''}`, lam: () => {
    x.lop = x.lop.filter(i => i !== id); x.tu = { ...x.tu }; delete x.tu[id]; themEm(ten || x.ten, [id], tu, 1); const y = S.hs[S.hs.length - 1];
    if ((x.phi || {})[id] != null) { y.phi = { [id]: x.phi[id] }; x.phi = { ...x.phi }; delete x.phi[id]; }
    for (const k in S.vang) if (k.startsWith(`${x.id}|${id}|`)) { S.vang[y.id + k.slice(x.id.length)] = S.vang[k]; delete S.vang[k]; } for (const k in S.chinh) if (k.startsWith(`${x.id}|${id}|`)) { S.chinh[y.id + k.slice(x.id.length)] = S.chinh[k]; delete S.chinh[k]; } S.thu.forEach(p => { if (p.hs === x.id && p.lop === id) p.hs = y.id; }); } }; },
  // chuyển khoản ngoài link: chọn khoản chưa rõ học sinh đã về để khỏi ghi hai lần; không có thì ghi khoản mới đúng bằng học phí
  dong: ([m, id, yms], i) => { const x = trongLop(S, id).find(o => o.ma === m), muc = x ? yms.map(ym => { const k = soBuoi(S, x, id, ym); return { ym, n: k.con, phi: k.phi }; }).filter(o => o.n) : []; if (!muc.length) return null;
    const tien = muc.reduce((a, o) => a + o.n * o.phi, 0), ve = S.thu.filter(p => p.xem && !hs(p.hs)).slice(-8).reverse(), tu = khongDau(x.ten).toUpperCase(), khopTen = ve.filter(p => (' ' + khongDau(p.nd).toUpperCase().replace(/[^A-Z0-9]+/g, ' ') + ' ').includes(` ${tu} `)), c0 = ((V.F || {}).chon || {})[i], c = c0 != null ? c0 : khopTen.length === 1 ? khopTen[0].id : '';
    return { t: x.ten, n: `Đã đóng ${noiVa(muc.map(o => `tháng ${+o.ym.slice(5)}`))}, ${tenLop(lop(id))}: ${vnd(tien)}`, n2: ve.length && !c ? 'Chọn khoản tiền về của học sinh này nếu có' : '', chon: ve.length ? ve.map(p => p.id) : null, nhan: k => { const p = ve.find(p => p.id === k); return `${vnd(p.tien)}, ${[p.gio, ngayGon(p.ngay)].filter(Boolean).join(' ')}`; }, c, bo: 1,
      lam: () => { const o = { hs: x.id, lop: id, muc: muc.map(({ ym, n }) => ({ ym, n })) }; if (c && S.thu.some(p => p.id === c)) Object.assign(boXem(c), o); else S.thu.push({ id: 'p' + uid(), ...o, tien, ngay: HOM_NAY, gio: gioNay(), kieu: 'ck', nd: '', luc: 0 }); } }; },
  ve: ([ngay, gio, tien, nd]) => !daCo(nd, tien, ngay, docNoiDung(S, nd, ngay)) && { t: vnd(tien), n: `Tiền về ${[gio, ngayGon(ngay)].filter(Boolean).join(', ')}: ${nd}`, lam: () => S.thu.push(...taoKhoan(S, { id: 'p' + uid(), ngay, gio, tien, nd, luc: 0 })) },
  bot: ([m, id, tu]) => { const x = trongLop(S, id).find(o => o.ma === m); return x && { t: x.ten, n: `Thôi học ${tenLop(lop(id))} từ ${ngayGon(tu)}`, lam: () => { x.thoi = { ...x.thoi, [id]: tu }; } }; },
  phi: ([m, id, ym, v]) => { const x = trongLop(S, id).find(o => o.ma === m); return x && phiCua(S, x, id, ym) !== v && { t: x.ten, n: `Học phí ${vnd(v)}/buổi, ${tenLop(lop(id))}, từ tháng ${+ym.slice(5)}`, lam: () => datPhi(x, id, ym, v) }; },
  vang: ([m, id, n]) => { const x = trongLop(S, id).find(o => o.ma === m), k = x && `${x.id}|${id}|${n}`; return x && !S.vang[k] && { t: x.ten, n: `Nghỉ buổi ${ngayGon(n)}, ${tenLop(lop(id))}`, lam: () => { S.vang[k] = 1; } }; },
  nghi: ([id, ym, ly, n], i) => { const b = lop(id) ? buoiThang(S, id, ym) : [], co = b.filter(o => !o.nghi); if (!co.length || (n ? !co.some(o => o.ngay === n) : co.length < b.length)) return null;
    const c = n || ((V.F || {}).chon || {})[i]; return { t: `${hoa(tenLop(lop(id)))} nghỉ 1 buổi trong tháng ${+ym.slice(5)}`, n: n ? `Ngày ${ngayGon(n)}` : 'Chọn ngày lớp nghỉ', chon: n ? null : co.map(o => o.ngay), c, thieu: !c && ma(id), lam: () => { S.nghiLop[`${id}|${c}`] = ly; } }; },
  so: ([id, yms, n, ly, ngay], i) => { const c = lop(id); if (!c) return null; yms = [].concat(yms); const [g, y] = yms.length > 1 ? yms : ['', yms[0]], b = yms.flatMap(ym => buoiThang(S, id, ym)), cu = b.filter(o => o.nghi).map(o => o.ngay); if (b.length - cu.length === n && thangGop(c, y) === g && (!ngay || ngay.join() === cu.join())) return null;
    const ch = (((V.F || {}).chon || {})[i] || ngay || cu).filter(d => b.some(o => o.ngay === d)), du = b.length - n - ch.length;
    return { t: hoa(tenLop(c)), n: g ? `Thu gộp tháng ${+g.slice(5)} và tháng ${+y.slice(5)}, tổng ${n} buổi` : `Tháng ${+y.slice(5)}, ${n} buổi`, n2: du > 0 ? `Chọn ${du === 1 ? '' : du + ' '}ngày lớp nghỉ` : du < 0 ? `Bỏ chọn ${-du} ngày` : ch.length ? `Lớp nghỉ ngày ${noiVa(ch.map(ngayGon))}` : '', chon: b.map(o => o.ngay), c: ch, toi: b.length - n, thieu: du && ma(id),
      lam: () => { for (const o of b) { const k = `${id}|${o.ngay}`; if (!ch.includes(o.ngay)) delete S.nghiLop[k]; else if (!S.nghiLop[k]) S.nghiLop[k] = ly || 'Lý do khác'; } if (g) c.gop = { ...c.gop, [y]: g }; } }; },
  gio: ([id, s, e, tu]) => { const c = lop(id), l = c && c.lich; return l && l.length === 1 && (l[0].s !== s || l[0].e !== e) && { t: hoa(tenLop(c)), n: `Giờ học mới từ ${s} đến ${e}, áp dụng từ ${ngayGon(tu)}`, lam: () => datLich(c, [{ ...l[0], s, e }], tu) }; },
  gia: ([id, ym, v]) => { const c = lop(id); return c && phiLop(c, ym) !== v && { t: hoa(tenLop(c)), n: `Học phí ${vnd(v)}/buổi từ tháng ${+ym.slice(5)}`, lam: () => datPhiLop(c, ym, v) }; }
};
const viecSua = () => (K.sua || []).map((v, i) => { const hoi = v[0] === '?', [k, ...p] = hoi ? v.slice(1) : v, o = VIEC_SUA[k] && VIEC_SUA[k](p, i); return o && { ...o, i, hoi, bat: !hoi || !!((V.F || {}).bat || {})[i] }; }).filter(Boolean);
NGAN.sua = () => { const d = viecSua(), chinh = d.filter(o => !o.hoi), hoi = d.filter(o => o.hoi), ngay = o => [].concat(o.c || []);
  const hang = o => `<div class="hangem"><div class="tenhs"><b>${esc(o.t)}</b><span>${esc(o.n)}</span>${o.n2 ? `<span class="${o.thieu ? 'do' : 'xanh'}">${esc(o.n2)}</span>` : ''}${o.chon ? `<div class="chon">${o.chon.map(n => `<button class="em${ngay(o).includes(n) ? ' c' : ''}" data-a="chonsua" data-k="${o.i}|${n}" aria-pressed="${ngay(o).includes(n)}">${(o.nhan || ngayGon)(n)}</button>`).join('')}</div>` : ''}</div></div>`;
  return `<h2>Cập nhật sổ</h2>${d.length ? `<p class="mo">Xem lại các thay đổi rồi bấm Cập nhật sổ.</p>${chinh.length ? `<div class="dsem">${chinh.map(hang).join('')}</div>` : ''}${hoi.length ? `<div class="muc2"><h3>Cần xác nhận</h3><p class="mo">Chọn mục đúng. Mục không chọn vẫn giữ nguyên trong sổ.</p>${hoi.map(o => `<label class="xacnhan"><input type="checkbox" data-a="batsua" data-k="${o.i}" ${o.bat ? 'checked' : ''}><span><b>${esc(o.t)}</b>${esc(o.n)}</span></label>`).join('')}</div>` : ''}<button class="nut to" data-a="ghisua">Cập nhật sổ</button>` : '<p class="mo">Sổ đã có đủ các thay đổi này.</p><button class="nut to" data-a="dong">Đóng</button>'}`; };
A.chonsua = k => { const [i, n] = k.split('|'), o = viecSua().find(o => o.i === +i); if (!o) return; let c = o.bo && o.c === n ? '' : n; if (o.toi != null) { c = o.c.includes(n) ? o.c.filter(d => d !== n) : [...o.c, n]; if (c.length > o.toi && !o.c.includes(n)) c = c.slice(1); c = o.chon.filter(d => c.includes(d)); } V.F.chon = { ...V.F.chon, [i]: c }; V.suaF = V.F; veT(); };
A.batsua = k => { V.F.bat = { ...V.F.bat, [k]: !(V.F.bat || {})[k] }; V.suaF = V.F; veT(); };
// lớp chưa chọn đủ ngày nghỉ thì để lại, các việc khác vẫn ghi
A.ghisua = () => { const d = viecSua().filter(o => o.bat), lam = d.filter(o => !o.thieu), con = d.filter(o => o.thieu).map(o => o.thieu); if (!lam.length) return bao(con.length ? `Chọn ngày nghỉ của lớp ${noiVa(con)}.` : 'Chưa chọn mục nào.'); ghi(con.length ? `Đã cập nhật sổ. Lớp ${noiVa(con)} chưa chọn đủ ngày nghỉ.` : 'Đã cập nhật sổ', () => lam.forEach(o => o.lam())); };
const coSua = () => K.sua && (!MC || (K.tk && K.ver && !K.rong)), hienSua = () => { if (coSua()) mo('sua', V.suaF || {}); };
// giữ danh sách trên máy tới khi ghi xong: lỡ đóng bảng thì trang Tổng quan còn nhắc
const theSua = () => { const d = coSua() ? viecSua() : [], n = d.length, k = d.filter(o => o.thieu).length; return n ? `<div class="moi3"><b>Thay đổi chưa cập nhật</b><span>${k ? `Còn ${k} lớp chưa chọn ngày nghỉ nên học phí vẫn tính cả những buổi nghỉ.` : `Còn ${n} thay đổi về học sinh, lịch học và học phí.`}</span><div class="hangnut0"><button class="nut" data-a="mosua">Cập nhật sổ</button><button class="nut vien" data-a="bosua">Bỏ qua</button></div></div>` : ''; };
A.mosua = () => hienSua();
A.bosua = () => { delete K.sua; V.suaF = null; luuKho(); veT(); };

/* ---------- có thay đổi từ máy khác, từ email ngân hàng ---------- */
function khiDoi(td) {
  const moi = td.filter(t => t.b === 'thu' && t.v && t.v.kieu === 'ck' && t.v.luc > Date.now() - 6e5 && t.v.luc > (K.bao || 0)).map(t => t.v); veT(); if (!moi.length) return;
  K.bao = Math.max(...moi.map(p => p.luc)); const p = moi[moi.length - 1], x = hs(p.hs), e = document.createElement('button'); e.className = 'bao';
  e.innerHTML = `<img src="icons/icon-192.png" alt="" width="38" height="38"><span><b>+${vnd(p.tien)}</b>${x ? `${esc(x.ten)}, ${tenLop(lop(p.lop))}<br>${hoa(mucChu(p))}` : `Cần xác định<br>${esc(p.nd.slice(0, 60))}`}</span>`;
  e.onclick = () => { e.remove(); di('tien'); }; $$('.bao').forEach(o => o.remove()); T.append(e); setTimeout(() => e.remove(), 9000);
}

/* ---------- sự kiện ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !T.contains(b)) return; const f = A[b.dataset.a]; if (f) f(b.dataset.k ?? '', b); });
T.addEventListener('input', e => { const i = e.target; if (i.id === 'timhs') { V.q = i.value; veTim(); } else if (i.dataset.f) nhap(i.dataset.f, i.value); });
T.addEventListener('change', e => { const i = e.target, f = i.dataset.f || ''; if (f === 'fxten' && i.value.trim()) { const x = hs(V.F.id), t = i.value.trim().replace(/\s+/g, ' '); if (t !== x.ten) ghi('Đã đổi tên', () => { x.ten = t; }, true); } else if (f.startsWith('fp_')) luuPhi(f); else if (/^g[se]\d$/.test(f)) veT(); });
T.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.dataset.f === 'dn') return dangNhap(); if (f.dataset.f === 'themnhanh') { const i = $('input', f), t = i.value.trim().replace(/\s+/g, ' '); if (!t) return; i.value = ''; themNhieu([t], [f.dataset.k], V.ym < THANG ? V.ym + '-01' : HOM_NAY, `Đã thêm ${t}`); $('#themnhanh')?.focus(); } });
T.addEventListener('keydown', e => { if (e.key === 'Escape') { if (V.q) { V.q = ''; $('#timhs').value = ''; veTim(); } else if (V.mo) A.dong(); } });
let CAI = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); CAI = e; }); addEventListener('appinstalled', () => { CAI = null; A.ancai(); });
const tinhGiac = () => { if (document.visibilityState !== 'visible') return; if (sangNgay()) { V.ngay = HOM_NAY; V.ym = V.muc === 'phi' ? kyThu() : THANG; veT(); } dongBo(); };
document.addEventListener('visibilitychange', tinhGiac); addEventListener('online', () => dongBo()); setInterval(tinhGiac, 30000);
const theoDuong = () => { const h = location.hash.slice(1); if (h.startsWith('sua=')) { history.replaceState(null, '', location.pathname); const j = docSua(h.slice(4)); if (j) { K.sua = j; V.suaF = null; luuKho(); } return j ? (veT(), hienSua()) : bao('Link cập nhật bị thiếu ký tự. Cô mở lại link được gửi.'); } const k = { 'diem-danh': 'dd', 'thu-hoc-phi': 'phi', 'tien-ve': 'tien', 'cai-dat': 'cai' }[h]; if (k) { di(k); history.replaceState(null, '', location.pathname + location.search); } }; addEventListener('hashchange', theoDuong);
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'co-tin') dongBo(); }); }
moSo().then(() => { veT(); theoDuong(); dongBo(); hoiMay(); });
