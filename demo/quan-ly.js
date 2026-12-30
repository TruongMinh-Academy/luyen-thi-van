/* APP CỦA CÔ: 5 mục. Mọi thao tác đổi ngay trên màn hình, có nút Hoàn tác. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = n => Math.round(n || 0).toLocaleString('vi-VN') + ' đ';
const gon = n => n >= 1e9 ? (Math.round(n / 1e7) / 100).toLocaleString('vi-VN') + ' tỷ' : n >= 1e6 ? (Math.round(n / 1e5) / 10).toLocaleString('vi-VN') + ' tr' : vnd(n);
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], THU_DAI = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'], TUAN = [1, 2, 3, 4, 5, 6, 0];
const ngayGon = s => +s.slice(8) + '/' + +s.slice(5, 7), thuCua = s => ngayD(s).getDay();
const thangChu = ym => `tháng ${+ym.slice(5)}/${ym.slice(0, 4)}`, hoa = s => s[0].toUpperCase() + s.slice(1);
const lichChu = c => c.lich.map(l => `${THU_DAI[l.d]}, ${l.s}`).join(' và ');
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
};

let S = taoDuLieu();
const V = { muc: 'lop', nhom: 'thu', lop: null, ym: THANG, ngay: HOM_NAY, phiLop: null, loc: 'tat', q: '', chuaXem: 0, mo: null, F: {}, chonEm: null };
const MUC = [['lop', 'Tổng quan', 'lop'], ['dd', 'Điểm danh', 'dd'], ['phi', 'Học phí', 'phi'], ['tien', 'Tiền về', 'tien'], ['cai', 'Cài đặt', 'cai']];
const lop = id => lopCua(S, id), hs = id => S.hs.find(x => x.id === id);

// so khớp tên: không dấu, gõ đầu chữ ("ngoc a") hoặc chữ cái đầu ("nha")
function khop(ten, q) {
  q = khongDau(q).toLowerCase().trim(); if (!q) return true; const w = khongDau(ten).toLowerCase().split(/\s+/);
  return q.split(/\s+/).every(t => w.some(x => x.startsWith(t))) || (q.length >= 3 && w.join(' ').includes(q)) || (q.length >= 2 && !q.includes(' ') && w.map(x => x[0]).join('').includes(q));
}
// tổng kết một lớp trong tháng
function tongLop(c, ym) {
  const em = trongLop(S, c.id).map(x => ({ x, k: soBuoi(S, x, c.id, ym) }));
  const phai = em.reduce((a, e) => a + e.k.n * e.k.phi, 0), thu = em.reduce((a, e) => a + Math.min(e.k.da, e.k.n) * e.k.phi, 0);
  return { em, phai, thu, du: em.filter(e => e.k.n && !e.k.con).length, buoi: buoiThang(S, c.id, ym) };
}
const tinNhan = (id, ym) => { // lời của người dùng (30/12/2026) + ChatGPT: nhờ các bác quét QR lớp rồi chọn tên con
  const c = lop(id), b = buoiThang(S, id, ym), hoc = b.filter(x => !x.nghi), nghi = b.filter(x => x.nghi);
  const [chao, x, nho] = XUNG[S.xung || 'co'], X = hoa(x);
  return `${chao}\n\n${X} xin gửi lại các bác thông tin học phí của lớp trong tháng ${+ym.slice(5)} ạ:\n${hoa(tenLop(c))}\nHọc phí ${thangChu(ym)}\n${hoc.length} buổi × ${vnd(c.phi)}/buổi\nHọc đủ ${hoc.length} buổi: ${vnd(hoc.length * c.phi)}${nghi.length ? `\nNgày ${nghi.map(b => ngayGon(b.ngay)).join(', ')} lớp nghỉ, ${x} không tính học phí ${nghi.length > 1 ? 'các buổi' : 'buổi'} đó.` : ''}\n\nLớp mình tháng này học ${hoc.length} buổi. Các bác trao đổi lại với con, nếu có buổi nào con nghỉ thì các bác trừ giúp ${x} ạ.\n\n${nho} các bác quét mã QR của lớp hoặc bấm vào link dưới đây, rồi chọn tên con để lấy mã QR chuyển khoản riêng của con.\n${linkLop(id)}\n\nBác nào muốn đóng bù tháng trước có thể thêm số buổi ngay trên trang.\n\n${X} Thảo cảm ơn các bác nhiều!`;
};
const XUNG = { co: ['Cô Thảo xin chào các bác ạ!', 'cô', 'Cô nhờ'], em: ['Em Thảo kính chào các bác ạ!', 'em', 'Em xin nhờ'] };
const linkLop = id => `truongminh-academy.github.io/luyen-thi-van/?lop=${id}`;
const THU_CHU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
const tenLop = c => (/^lớp/i.test(c.ten) ? 'l' + c.ten.slice(1) : 'lớp ' + c.ten) + (c.lich.length ? ` (${c.lich.map(l => `${THU_CHU[l.d]} ${l.s}`).join(', ')})` : '');

const anhQR = id => `<figure class="anhqr"><b>${esc(lop(id).ten)}</b><span>${lop(id).lich.map(l => `${hoa(THU_CHU[l.d])} ${l.s}`).join(', ')}</span>${qrSvg('https://' + linkLop(id), 'Mã QR lớp ' + id)}<figcaption>Lớp Văn cô Thảo</figcaption></figure>`;
const tinZalo = (id, ym, mo = t => `<u>${t}</u>`) => `<div class="zalo"><p>${esc(tinNhan(id, ym)).replace(/truongminh\S+/, mo)}</p>${anhQR(id)}</div>`;

/* ---------- vẽ ---------- */
const T = $('#T');
T.innerHTML = '<header class="tb"></header><nav class="tn" aria-label="Mục chính"></nav><main class="tm"></main><div class="tq" hidden></div><div class="ts"></div><div class="tt" aria-live="polite"></div>';
const giuCho = f => { const a = document.activeElement, id = a && a.id, p = id && a.selectionStart; f(); if (id && document.activeElement !== a) { const b = document.getElementById(id); if (b) { b.focus({ preventScroll: true }); try { b.setSelectionRange(p, p); } catch (e) { /* ô số, ngày */ } } } };
function veT() {
  giuCho(() => {
    const can = S.thu.filter(p => !p.hs || p.lech).length;
    $('.tn', T).innerHTML = `<div class="hieu"><b>Lớp Văn</b><span>cô Thảo</span></div>` + MUC.map(([k, l, i]) => `<button data-a="muc" data-k="${k}" class="${V.muc === k ? 'on' : ''}" ${V.muc === k ? 'aria-current="page"' : ''}>${IC[i]}<span>${l}</span>${k === 'tien' && (V.chuaXem || can) ? `<i>${V.chuaXem || can}</i>` : ''}</button>`).join('');
    if (!$('#timhs')) $('.tb', T).innerHTML = `<label class="tim">${IC.tim}<input id="timhs" type="search" autocomplete="off" placeholder="Tìm học sinh để báo nghỉ" aria-label="Tìm học sinh"></label><button class="nut tron" data-a="them" aria-label="Thêm">${IC.cong}<span>Thêm</span></button>`;
    $('.tm', T).innerHTML = { lop: V.lop ? vLop : vTong, dd: vDiemDanh, phi: vPhi, tien: vTien, cai: vCai }[V.muc]();
    veTim(); veNgan();
  });
}
const di = (muc, o = {}) => { Object.assign(V, { muc, lop: null, chonEm: null }, o); if (muc === 'tien') V.chuaXem = 0; V.q = ''; const q = $('#timhs'); if (q) q.value = ''; V.mo = null; veT(); $('.tm', T).scrollTop = 0; };

/* ---- 1. Tổng quan: mỗi ô vuông là một chỗ ngồi ---- */
const cho = em => `<span class="cho" role="img" aria-label="${em.filter(e => e.k.n && !e.k.con).length} em đã đóng, ${em.filter(e => e.k.con).length} em chưa đóng">${em.map(e => `<i class="${e.k.n && !e.k.con ? 'du' : e.k.da ? 'nua' : ''}"></i>`).join('')}</span>`;
function oLop(c) {
  const t = tongLop(c, THANG), nay = buoiThang(S, c.id, THANG).find(b => b.ngay === HOM_NAY);
  return `<button class="olop" data-a="molop" data-k="${c.id}"><span class="so">${t.em.length}</span><span class="ten"><b>${esc(c.ten)}</b><small>${c.lich.map(l => (V.nhom === 'khoi' ? THU[l.d] + ' ' : '') + l.s).join(', ')}${nay ? '<em>Hôm nay</em>' : ''}</small></span>${cho(t.em)}<span class="dong">Đã đóng đủ ${t.du}/${t.em.length}</span></button>`;
}
function vTong() {
  const cs = S.lop, si = new Set(cs.flatMap(c => trongLop(S, c.id).map(x => x.id))).size, t = cs.map(c => tongLop(c, THANG)), phai = t.reduce((a, x) => a + x.phai, 0), thu = t.reduce((a, x) => a + x.thu, 0);
  const nay = cs.filter(c => buoiThang(S, c.id, THANG).some(b => b.ngay === HOM_NAY));
  const nhom = V.nhom === 'thu' ? TUAN.map(d => ({ t: THU_DAI[d], nay: d === thuCua(HOM_NAY), c: cs.filter(c => c.lich.some(l => l.d === d)).sort((a, b) => a.lich[0].s.localeCompare(b.lich[0].s)) }))
    : [...new Set(cs.map(c => c.khoi))].sort((a, b) => b - a).map(k => ({ t: 'Khối ' + k, c: cs.filter(c => c.khoi === k) }));
  const chua = cs.filter(c => !c.lich.length); if (V.nhom === 'thu' && chua.length) nhom.push({ t: 'Chưa có lịch', c: chua });
  return `<div class="dau"><div class="lon"><b>${si}</b><span>học sinh</span></div><div class="lon"><b>${cs.length}</b><span>lớp</span></div>
    <div class="thuve"><span>Học phí tháng 12</span><b>${gon(thu)} <small>/ ${gon(phai)}</small></b><span class="thanh"><i style="width:${phai ? thu / phai * 100 : 0}%"></i></span></div></div>
  <div class="hangtd"><h2>Sĩ số từng lớp</h2><div class="chuyen" role="group" aria-label="Cách xếp"><button data-a="nhom" data-k="thu" aria-pressed="${V.nhom === 'thu'}">Theo thứ</button><button data-a="nhom" data-k="khoi" aria-pressed="${V.nhom === 'khoi'}">Theo khối</button></div></div>
  <p class="chugiai"><i class="du"></i> Đã đóng đủ <i class="nua"></i> Đã đóng một phần <i></i> Chưa đóng</p>
  <div class="bang ${V.nhom}">${nhom.filter(n => n.c.length).map(n => `<section class="${n.nay ? 'nay' : ''}"><h3>${n.t}<span>${n.c.reduce((a, c) => a + trongLop(S, c.id).length, 0)} em</span></h3>${n.c.map(oLop).join('')}</section>`).join('')}</div>
  <div class="hangtd"><h2>Lớp học hôm nay</h2><button class="chu" data-a="muc" data-k="dd">Mở điểm danh</button></div>
  <div class="luoi">${nay.map(c => theBuoi(c, HOM_NAY)).join('')}</div>`;
}

/* ---- 2. Điểm danh ---- */
function theBuoi(c, ngay) {
  const b = buoiThang(S, c.id, ngay.slice(0, 7)).find(b => b.ngay === ngay); if (!b) return '';
  const em = trongLop(S, c.id), v = em.filter(x => S.vang[`${x.id}|${c.id}|${ngay}`]), k = c.id + '|' + ngay, mo = V.chonEm === k;
  return `<section class="buoi${b.nghi ? ' nghi' : ''}"><div class="bd"><div><b>${esc(c.ten)}, ${b.s}${b.bu ? ' <em>Buổi bù</em>' : ''}</b><span>${b.nghi ? 'Cả lớp nghỉ: ' + esc(b.nghi) : `Có mặt ${em.length - v.length}/${em.length}`}</span></div>
    ${b.nghi ? `<button class="nut vien nho" data-a="mohoc" data-k="${k}">Mở lại buổi học</button>` : `<button class="nut ${mo ? '' : 'vien'} nho" data-a="chonem" data-k="${k}">${mo ? 'Xong' : 'Chọn em nghỉ'}</button><button class="nut mo nho" data-a="lopnghi" data-k="${k}">Cả lớp nghỉ</button>`}</div>
    ${b.nghi ? '' : mo ? `<div class="chon">${em.map(x => `<button class="em${v.includes(x) ? ' v' : ''}" data-a="vang" data-k="${x.id}|${k}" aria-pressed="${v.includes(x)}">${esc(x.ten)}</button>`).join('')}</div>` : v.length ? `<div class="chon">${v.map(x => `<button class="em v" data-a="vang" data-k="${x.id}|${k}" aria-label="Bỏ báo nghỉ ${esc(x.ten)}">${esc(x.ten)} ${IC.x}</button>`).join('')}</div>` : ''}</section>`;
}
const dauTuan = s => { const d = ngayD(s); return congNgay(s, -((d.getDay() + 6) % 7)); };
const lopNgay = ngay => S.lop.map(c => ({ c, b: buoiThang(S, c.id, ngay.slice(0, 7)).find(b => b.ngay === ngay) })).filter(x => x.b).sort((a, b) => a.b.s.localeCompare(b.b.s));
function vDiemDanh() {
  const w = dauTuan(V.ngay), ds = lopNgay(V.ngay);
  return `<div class="hangtd"><h1>Điểm danh</h1><div class="dieuhuong"><button class="nut mo tron" data-a="tuan" data-k="-7" aria-label="Tuần trước">${IC.trai}</button><b>${ngayGon(w)} đến ${ngayGon(congNgay(w, 6))}</b><button class="nut mo tron" data-a="tuan" data-k="7" aria-label="Tuần sau">${IC.phai}</button></div></div>
  <div class="tuan">${TUAN.map((d, i) => { const n = congNgay(w, i), l = lopNgay(n), v = l.reduce((a, x) => a + trongLop(S, x.c.id).filter(y => S.vang[`${y.id}|${x.c.id}|${n}`]).length, 0); return `<button data-a="ngay" data-k="${n}" aria-pressed="${n === V.ngay}" class="${n === HOM_NAY ? 'nay' : ''}"><span>${THU[d]}</span><b>${+n.slice(8)}</b><small>${l.length ? l.length + ' lớp' : ''}${v ? `<em>${v} nghỉ</em>` : ''}</small></button>`; }).join('')}</div>
  <h2 class="ngaychon">${THU_DAI[thuCua(V.ngay)]}, ${ngayGon(V.ngay)}${V.ngay === HOM_NAY ? ' (hôm nay)' : ''}</h2>
  ${ds.length ? `<div class="luoi">${ds.map(x => theBuoi(x.c, V.ngay)).join('')}</div>` : '<p class="trong">Không có lớp trong ngày này.</p>'}`;
}
// ô tìm nhanh ở đầu app: gõ vài chữ, bấm đúng buổi là xong
function buoiTuan(x, w) { return x.lop.filter(id => !x.thoi[id]).flatMap(id => [...new Set([w.slice(0, 7), congNgay(w, 6).slice(0, 7)])].flatMap(ym => buoiThang(S, id, ym)).filter(b => b.ngay >= w && b.ngay <= congNgay(w, 6)).map(b => ({ ...b, id }))); }
function veTim() {
  const o = $('.tq', T), q = V.q.trim(); o.hidden = !q; if (!q) return;
  const w = dauTuan(V.muc === 'dd' ? V.ngay : HOM_NAY), r = S.hs.filter(x => khop(x.ten, q) || x.ma.toLowerCase() === q.toLowerCase()).slice(0, 8);
  o.innerHTML = `<p>Tuần ${ngayGon(w)} đến ${ngayGon(congNgay(w, 6))}. Chọn buổi để báo nghỉ.</p>` + (r.map(x => `<div class="kq"><button class="tenhs" data-a="hs" data-k="${x.id}"><b>${esc(x.ten)}</b><span>${x.lop.filter(id => !x.thoi[id]).join(', ') || 'Đã thôi học'}</span></button><div class="chon">${buoiTuan(x, w).map(b => { const k = `${x.id}|${b.id}|${b.ngay}`, v = S.vang[k]; return b.nghi ? `<span class="em nghi">${THU[thuCua(b.ngay)]} ${ngayGon(b.ngay)} lớp nghỉ</span>` : `<button class="em${v ? ' v' : ''}" data-a="vang" data-k="${k}" aria-pressed="${!!v}">${THU[thuCua(b.ngay)]} ${ngayGon(b.ngay)}, ${b.s}${v ? ': nghỉ' : ''}</button>`; }).join('') || '<span class="mo">Tuần này không có buổi</span>'}</div></div>`).join('') || '<p class="trong">Không có học sinh trùng tên này.</p>');
}

/* ---- Trang lớp: sổ điểm danh cả tháng ---- */
const oThang = () => `<div class="dieuhuong"><button class="nut mo tron" data-a="thang" data-k="-1" aria-label="Tháng trước">${IC.trai}</button><b>${hoa(thangChu(V.ym))}</b><button class="nut mo tron" data-a="thang" data-k="1" aria-label="Tháng sau">${IC.phai}</button></div>`;
function vLop() {
  const c = lop(V.lop); if (!c) { V.lop = null; return vTong(); }
  const t = tongLop(c, V.ym), b = t.buoi, hoc = b.filter(x => !x.nghi).length, thoi = S.hs.filter(x => x.lop.includes(c.id) && x.thoi[c.id]);
  return `<button class="chu lui" data-a="lui">${IC.trai} Tất cả lớp</button>
  <div class="hangtd"><h1>${esc(c.ten)} <span class="ma">${c.id}</span></h1><button class="nut vien nho" data-a="sualop" data-k="${c.id}">${IC.but} Sửa lớp</button></div>
  <div class="thongso"><button data-a="sualop" data-k="${c.id}"><span>Sĩ số</span><b>${t.em.length}</b></button><button data-a="sualop" data-k="${c.id}"><span>Lịch học</span><b>${c.lich.map(l => `${THU[l.d]} ${l.s}`).join(', ') || 'Chưa có'}</b></button><button data-a="sualop" data-k="${c.id}"><span>Mỗi buổi</span><b>${vnd(c.phi)}</b></button></div>
  <div class="hangtd"><h2>Sổ điểm danh</h2>${oThang()}</div>
  <p class="mo">Bấm ô để báo em nghỉ. Bấm ngày để báo cả lớp nghỉ.</p>
  <div class="so"><table><thead><tr><th>${hoc} buổi học</th>${b.map(x => `<th class="${x.nghi ? 'n' : ''}${x.ngay === HOM_NAY ? ' nay' : ''}"><button data-a="${x.nghi ? 'mohoc' : 'lopnghi'}" data-k="${c.id}|${x.ngay}" title="${x.nghi ? 'Mở lại buổi học' : 'Báo cả lớp nghỉ'}"><small>${THU[thuCua(x.ngay)]}</small>${+x.ngay.slice(8)}<i>/${+x.ngay.slice(5, 7)}</i></button></th>`).join('')}<th class="s">Buổi</th><th class="s rong">Học phí</th></tr></thead>
  <tbody>${t.em.map(({ x, k }) => `<tr><th><button data-a="hs" data-k="${x.id}">${esc(x.ten)}</button></th>${b.map(d => { const y = k.b.find(z => z.ngay === d.ngay && z.s === d.s); return !y ? '<td></td>' : y.tt === 'nghi' ? '<td class="n"></td>' : `<td><button data-a="vang" data-k="${x.id}|${c.id}|${d.ngay}" class="${y.tt}" aria-pressed="${y.tt === 'vang'}" aria-label="${esc(x.ten)}, ${ngayGon(d.ngay)}: ${y.tt === 'vang' ? 'nghỉ' : 'có học'}">${y.tt === 'vang' ? 'N' : IC.xong}</button></td>`; }).join('')}<td class="s"><b>${k.n}</b></td><td class="s rong ${k.con ? '' : 'xanh'}">${k.con || !k.n ? vnd(k.n * k.phi) : 'Đã đóng'}</td></tr>`).join('')}
  <tr class="moi"><th colspan="${b.length + 3}"><form data-f="themnhanh" data-k="${c.id}"><input id="themnhanh" placeholder="Tên học sinh mới" autocomplete="off" aria-label="Tên học sinh mới"><button class="nut nho">Thêm</button></form></th></tr></tbody></table></div>
  <div class="hangnut"><button class="nut" data-a="guizalo" data-k="${c.id}">${IC.gui} Báo học phí Zalo</button><button class="nut vien" data-a="qrlop" data-k="${c.id}">Mã QR lớp</button><button class="nut vien" data-a="themhs" data-k="${c.id}">Thêm nhiều học sinh</button><button class="nut vien" data-a="buoibu" data-k="${c.id}">Thêm buổi bù</button></div>
  ${thoi.length ? `<details class="thoi"><summary>${thoi.length} em đã thôi học</summary>${thoi.map(x => `<div class="kq"><button class="tenhs" data-a="hs" data-k="${x.id}"><b>${esc(x.ten)}</b><span>Thôi học từ ${ngayGon(x.thoi[c.id])}</span></button><button class="nut vien nho" data-a="hoclai" data-k="${x.id}|${c.id}">Học lại</button></div>`).join('')}</details>` : ''}`;
}

/* ---- 3. Học phí theo tháng ---- */
function vPhi() {
  const t = S.lop.map(c => ({ c, ...tongLop(c, V.ym) })), phai = t.reduce((a, x) => a + x.phai, 0), thu = t.reduce((a, x) => a + x.thu, 0), gui = S.lop.filter(c => S.gui[V.ym + '|' + c.id]).length;
  const ch = V.phiLop && t.find(x => x.c.id === V.phiLop), hien = ch || t[0];
  return `<div class="hangtd"><h1>Học phí</h1>${oThang()}<button class="nut vien nho" data-a="copybang" data-k="">${IC.copy} Chép bảng ${S.lop.length} lớp</button></div>
  <div class="ba"><div><span>Phải thu</span><b>${gon(phai)}</b></div><div><span>Đã thu</span><b class="xanh">${gon(thu)}</b></div><div><span>Chưa thu</span><b class="do">${gon(phai - thu)}</b></div></div>
  <div class="hai ${ch ? 'chon1' : ''}"><div class="ds"><div class="hangtd"><h2>12 lớp</h2><button class="nut nho" data-a="guizalo" data-k="">${IC.gui} Gửi Zalo ${gui}/${S.lop.length}</button></div>
  ${t.map(x => { const n = x.buoi.filter(b => b.nghi).length; return `<button class="hanglop${hien === x ? ' on' : ''}" data-a="philop" data-k="${x.c.id}"><span class="ten"><b>${esc(x.c.ten)} <span class="ma">${x.c.id}</span></b><small>${x.buoi.length - n} buổi${n ? `, nghỉ ${n}` : ''}</small></span><span class="tien"><b>${gon(x.thu)}</b> <small>/ ${gon(x.phai)}</small></span><span class="thanh"><i style="width:${x.phai ? x.thu / x.phai * 100 : 0}%"></i></span></button>`; }).join('')}</div>
  <div class="ct">${chiTietPhi(hien)}</div></div>`.replace('<h2>12 lớp', `<h2>${S.lop.length} lớp`);
}
function chiTietPhi(x) {
  const { c, em, buoi } = x, nghi = buoi.filter(b => b.nghi), hoc = buoi.length - nghi.length, loc = em.filter(e => V.loc === 'tat' || (V.loc === 'chua' ? e.k.con : e.k.n && !e.k.con));
  return `<button class="chu lui" data-a="philop" data-k="">${IC.trai} Tất cả lớp</button><div class="hangtd"><h2>${esc(c.ten)} <span class="ma">${c.id}</span></h2><div class="hangnut0"><button class="nut mo nho" data-a="copybang" data-k="${c.id}">${IC.copy} Chép bảng</button><button class="nut vien nho" data-a="guizalo" data-k="${c.id}">${IC.gui} Gửi Zalo</button></div></div>
  <div class="phep">${nghi.length ? `<i>(</i><div><b>${buoi.length}</b><span>buổi theo lịch</span></div><i>−</i><div><b>${nghi.length}</b><span>buổi cả lớp nghỉ</span></div><i>)</i>` : `<div><b>${hoc}</b><span>buổi theo lịch</span></div>`}<div class="cum"><i>×</i><div><b>${vnd(c.phi)}</b><span>mỗi buổi</span></div></div><div class="cum"><i>=</i><div class="kqua"><b>${vnd(hoc * c.phi)}</b><span>em đi học đủ</span></div></div></div>
  <div class="chuyen" role="group" aria-label="Lọc">${[['tat', 'Tất cả', em.length], ['chua', 'Chưa đóng', em.filter(e => e.k.con).length], ['du', 'Đã đóng', em.filter(e => e.k.n && !e.k.con).length]].map(([k, l, n]) => `<button data-a="loc" data-k="${k}" aria-pressed="${V.loc === k}">${l} ${n}</button>`).join('')}</div>
  <div class="dsem">${loc.map(({ x: s, k }) => { const p = S.thu.filter(p => p.hs === s.id && p.lop === c.id && p.muc.some(m => m.ym === V.ym)).pop(); return `<div class="hangem"><button class="tenhs" data-a="hs" data-k="${s.id}"><b>${esc(s.ten)}</b><span>${k.n} buổi${k.vang.length ? `, đã trừ ${k.vang.length} buổi nghỉ` : ''}${k.phi !== c.phi ? `, ${vnd(k.phi)}/buổi` : ''}</span></button><span class="tien"><b>${vnd(k.n * k.phi)}</b><small class="${k.con ? 'do' : 'xanh'}">${!k.n ? 'Không có buổi' : !k.con ? (p?.kieu === 'tm' ? 'Tiền mặt ' : 'Chuyển khoản ') + ngayGon(p.ngay) : k.da ? `Thiếu ${k.con} buổi` : 'Chưa đóng'}</small></span>${k.con ? `<button class="nut vien nho" data-a="tienmat" data-k="${s.id}|${c.id}|${V.ym}">Ghi tiền mặt</button>` : `<span class="dau2">${IC.xong}</span>`}</div>`; }).join('') || '<p class="trong">Không có em nào.</p>'}</div>`;
}

/* ---- 4. Tiền về ---- */
const mucChu = p => p.muc.map(m => `tháng ${+m.ym.slice(5)}: ${m.n} buổi`).join(', ');
function vTien() {
  const ds = [...S.thu].sort((a, b) => (b.ngay + b.gio).localeCompare(a.ngay + a.gio)), can = ds.filter(p => !p.hs || p.lech), nay = ds.filter(p => p.ngay === HOM_NAY && p.hs && !p.lech), cu = ds.filter(p => p.ngay !== HOM_NAY && p.hs).slice(0, 25);
  const dong = p => { const x = hs(p.hs); return `<div class="hangem${p.moi ? ' moive' : ''}"><button class="tenhs" data-a="hs" data-k="${p.hs}"><b>${esc(x?.ten)}</b><span>${p.lop}, ${mucChu(p)}</span></button><span class="tien"><b class="xanh">+${vnd(p.tien)}</b><small>${p.gio}, ${p.kieu === 'tm' ? 'tiền mặt' : 'chuyển khoản'}</small></span></div>`; };
  const nhom = [...new Set(cu.map(p => p.ngay))];
  return `<div class="hangtd"><h1>Tiền về</h1><button class="nut vien nho" data-a="ghitay">Ghi tiền mặt</button></div><div class="hai2"><div>
  ${can.length ? `<h2>Cần xem <span class="dem">${can.length}</span></h2><div class="can">${can.map(p => p.hs ? `<section><div class="hangem"><button class="tenhs" data-a="hs" data-k="${p.hs}"><b>${esc(hs(p.hs)?.ten)}</b><span>${p.lop}, ${mucChu(p)}</span></button><span class="tien"><b class="xanh">+${vnd(p.tien)}</b><small>${p.gio}</small></span></div><dl class="lechbuoi"><dt>Phụ huynh chọn</dt><dd>${p.muc[0].n} buổi</dd><dt>Sổ điểm danh</dt><dd>${p.lech} buổi</dd></dl><div class="hangnut"><button class="nut nho" data-a="dongy" data-k="${p.id}">Tính ${p.muc[0].n} buổi</button><button class="nut vien nho" data-a="giuso" data-k="${p.id}">Giữ ${p.lech} buổi, thiếu ${p.lech - p.muc[0].n} buổi</button></div></section>`
    : `<section><div class="hangem"><div class="tenhs"><b>Chưa rõ học sinh</b><span>Nội dung: ${esc(p.nd)}</span></div><span class="tien"><b class="xanh">+${vnd(p.tien)}</b><small>${p.gio}</small></span></div><div class="hangnut"><button class="nut nho" data-a="gan" data-k="${p.id}">Chọn học sinh</button></div></section>`).join('')}</div>` : ''}
  </div><div><h2>Hôm nay</h2><div class="dsem">${nay.map(dong).join('') || '<p class="trong">Chưa có khoản nào.</p>'}</div>
  ${nhom.map(n => `<h2>${THU_DAI[thuCua(n)]}, ${ngayGon(n)}</h2><div class="dsem">${cu.filter(p => p.ngay === n).map(dong).join('')}</div>`).join('')}</div></div>`;
}

/* ---- 5. Cài đặt ---- */
function vCai() {
  const o = (i, t, d, n) => `<div class="hangcai">${IC[i]}<div><b>${t}</b><span>${d}</span></div>${n}</div>`, ok = '<span class="nhan">Đang bật</span>';
  return `<div class="hangtd"><h1>Cài đặt</h1></div><div class="dsem">
  ${o('phi', 'Tài khoản nhận tiền', `${TAI_KHOAN.nganHang}, ${TAI_KHOAN.so.slice(0, 2)}••••${TAI_KHOAN.so.slice(-4)}`, '<span class="nhan xam">Bản duyệt</span>')}
  ${o('mail', 'Đọc email báo tiền về', 'Chỉ đọc email của ngân hàng', ok)}
  ${o('dt', 'Thông báo trên điện thoại', 'Báo ngay khi tiền về', ok)}
  ${o('nguoi', 'Người dùng', 'Cô Thảo và người giữ tài khoản', '<span class="nhan xam">2 người</span>')}</div>`;
}

/* ---------- ngăn trượt lên ---------- */
const tang = (id, v, nhan, b = 10000) => `<div class="tang"><button type="button" data-a="tang" data-k="${id}|${-b}" aria-label="Giảm">−</button><label><input id="${id}" data-f="${id}" inputmode="numeric" value="${(+v || 0).toLocaleString('vi-VN')}" aria-label="${nhan}"><span>đ/buổi</span></label><button type="button" data-a="tang" data-k="${id}|${b}" aria-label="Tăng">+</button></div>`;
const chipLop = (chon, a = 'chonlop') => `<div class="chon">${S.lop.map(c => `<button type="button" class="em${chon.includes(c.id) ? ' c' : ''}" data-a="${a}" data-k="${c.id}" aria-pressed="${chon.includes(c.id)}">${c.id}</button>`).join('')}</div>`;
const NGAN = {
  them: () => `<h2>Thêm</h2><div class="lonnut"><button data-a="themhs" data-k="">${IC.nguoi}<b>Học sinh</b></button><button data-a="sualop" data-k="">${IC.lop}<b>Lớp</b></button><button data-a="ghitay">${IC.phi}<b>Tiền mặt</b></button><button data-a="muc" data-k="dd">${IC.dd}<b>Báo nghỉ</b></button></div>`,
  themhs: () => { const n = tenMoi().length; return `<h2>Thêm học sinh</h2><label class="o">Tên, mỗi dòng một em<textarea id="ften" data-f="ften" rows="4" placeholder="Nguyễn Minh An&#10;Trần Thu Hà">${esc(V.F.ften)}</textarea></label><div class="o">Lớp${chipLop(V.F.lop)}</div><label class="o">Học từ ngày<input id="ftu" data-f="ftu" type="date" value="${V.F.ftu}"></label><button class="nut to" data-a="luuhs" ${n && V.F.lop.length ? '' : 'disabled'}>Thêm ${n || ''} học sinh</button>`; },
  sualop: () => { const F = V.F, l = { d: F.d, s: F.s }, n = F.d.reduce((a, d) => { let k = 0; const t = congThang(THANG, 1); for (let x = ngayD(t + '-01'); ngayS(x).startsWith(t); x.setDate(x.getDate() + 1)) if (x.getDay() === d) k++; return a + k; }, 0);
    return `<h2>${F.id ? 'Sửa lớp ' + F.id : 'Thêm lớp'}</h2><label class="o">Tên lớp<input id="ftl" data-f="ftl" value="${esc(F.ftl)}" placeholder="Lớp 12 tối"></label>
    <div class="o">Khối<div class="chon">${[6, 7, 8, 9, 10, 11, 12].map(k => `<button type="button" class="em${F.khoi === k ? ' c' : ''}" data-a="fkhoi" data-k="${k}">${k}</button>`).join('')}</div></div>
    <div class="o">Ngày học<div class="chon">${TUAN.map(d => `<button type="button" class="em${l.d.includes(d) ? ' c' : ''}" data-a="fthu" data-k="${d}">${THU[d]}</button>`).join('')}</div></div>
    <div class="doi"><label class="o">Giờ vào<input id="fs" data-f="fs" type="time" value="${F.fs}"></label><label class="o">Giờ ra<input id="fe" data-f="fe" type="time" value="${F.fe}"></label></div>
    <div class="o">Học phí${tang('fphi', F.fphi, 'Học phí mỗi buổi')}</div>
    ${F.id ? '' : `<label class="o">Ngày học đầu tiên<input id="ftul" data-f="ftul" type="date" value="${F.ftul}"></label><label class="o">Tên học sinh, mỗi dòng một em<textarea id="fds" data-f="fds" rows="4" placeholder="Nguyễn Minh An&#10;Trần Thu Hà">${esc(F.fds)}</textarea></label>`}
    <p class="mo" id="uoc">Tháng 1/2027: ${n} buổi, ${vnd(n * F.fphi)}/em</p>
    <button class="nut to" data-a="luulop">${F.id ? 'Lưu thay đổi' : 'Tạo lớp'}</button>${F.id ? `<button class="nut mo to do" data-a="xoalop" data-k="${F.id}">Xoá lớp</button>` : ''}`; },
  lopnghi: () => { const [id, n] = V.F.k.split('|'), c = lop(id); return `<h2>Cả lớp nghỉ ${ngayGon(n)}</h2><p class="mo">${esc(c.ten)}, ${trongLop(S, id).length} em. Mỗi em trừ 1 buổi, ${vnd(c.phi)}.</p><div class="lydo">${['Cô bận', 'Nghỉ lễ', 'Thời tiết', 'Lý do khác'].map(l => `<button class="nut vien to" data-a="chotnghi" data-k="${l}">${l}</button>`).join('')}</div>`; },
  buoibu: () => `<h2>Thêm buổi bù ${V.F.k}</h2><div class="doi"><label class="o">Ngày<input id="fngay" data-f="fngay" type="date" value="${V.F.fngay}"></label><label class="o">Giờ vào<input id="fs" data-f="fs" type="time" value="${V.F.fs}"></label></div><button class="nut to" data-a="luubu">Thêm buổi bù</button>`,
  hs: () => { const x = hs(V.F.id); if (!x) return ''; const ids = x.lop.filter(id => !x.thoi[id]);
    return `<label class="tenlon"><input id="fxten" data-f="fxten" value="${esc(x.ten)}" aria-label="Họ tên"><span>${x.ma}</span></label>
    ${ids.map(id => { const k = soBuoi(S, x, id, THANG), c = lop(id); return `<section class="khoihs"><div class="hangtd"><h3>${esc(c.ten)} <span class="ma">${id}</span></h3><button class="chu do" data-a="thoihoc" data-k="${x.id}|${id}">Thôi học</button></div><div class="chon">${k.b.map(b => b.tt === 'nghi' ? `<span class="em nghi">${ngayGon(b.ngay)} lớp nghỉ</span>` : `<button class="em${b.tt === 'vang' ? ' v' : ''}" data-a="vang" data-k="${x.id}|${id}|${b.ngay}" aria-pressed="${b.tt === 'vang'}">${ngayGon(b.ngay)}${b.tt === 'vang' ? ': nghỉ' : ''}</button>`).join('')}</div>
      <div class="hangem"><div class="tenhs"><b>Tháng 12: ${k.n} buổi</b><span class="${k.con ? 'do' : 'xanh'}">${k.con ? (k.da ? `Thiếu ${k.con} buổi` : 'Chưa đóng') : 'Đã đóng'}</span></div><span class="tien"><b>${vnd(k.n * k.phi)}</b></span>${k.con ? `<button class="nut vien nho" data-a="tienmat" data-k="${x.id}|${id}|${THANG}">Ghi tiền mặt</button>` : ''}</div>
      <div class="o">Học phí riêng${tang('fp_' + id, k.phi, 'Học phí riêng')}</div></section>`; }).join('')}
    <div class="o">Lớp đang học${chipLop(ids, 'doilop')}</div>
    <button class="nut vien to" data-a="linkrieng" data-k="${x.id}">${IC.copy} Chép link riêng</button>
    <h3>Lịch sử đóng học phí</h3><div class="dsem">${S.thu.filter(p => p.hs === x.id).sort((a, b) => (b.ngay + b.gio).localeCompare(a.ngay + a.gio)).map(p => `<div class="hangem"><div class="tenhs"><b>${hoa(mucChu(p))}</b><span>${p.lop}, ${ngayGon(p.ngay)} ${p.gio}, ${p.kieu === 'tm' ? 'tiền mặt' : 'chuyển khoản'}</span></div><span class="tien"><b class="xanh">${vnd(p.tien)}</b></span></div>`).join('') || '<p class="trong">Chưa có khoản nào.</p>'}</div>`; },
  zalo: () => { const id = V.F.id, c = lop(id), i = S.lop.indexOf(c), da = S.lop.filter(c => S.gui[V.ym + '|' + c.id]).length, x = S.xung || 'co';
    return `${V.F.moi ? `<h2>Đã tạo lớp ${id}</h2><p class="mo">Link, mã QR và tin nhắn đã sẵn sàng.</p>` : `<div class="hangtd"><h2>Nhóm Zalo ${id}</h2><span class="mo">Đã gửi ${da}/${S.lop.length}</span></div><div class="chon ngang">${S.lop.map(c => `<button class="em${c.id === id ? ' c' : ''}${S.gui[V.ym + '|' + c.id] ? ' g' : ''}" data-a="guizalo" data-k="${c.id}">${c.id}${S.gui[V.ym + '|' + c.id] ? IC.xong : ''}</button>`).join('')}</div>`}
    <div class="chinhtin">${oThang()}<button class="nut vien nho" data-a="xemph" data-k="${id}">Xem trước</button></div><div class="chinhtin"><div class="chuyen" role="group" aria-label="Cách xưng hô">${[['co', 'Xưng cô'], ['em', 'Xưng em']].map(([k, t]) => `<button data-a="xung" data-k="${k}" aria-pressed="${x === k}">${t}</button>`).join('')}</div>${V.F.moi ? '' : `<button class="nut vien nho" data-a="guizalo" data-k="${S.lop[(i + 1) % S.lop.length].id}">Lớp tiếp theo</button>`}</div>
    ${tinZalo(id, V.ym)}
    <div class="daynut"><button class="nut to" data-a="guiqua">${IC.gui} Gửi qua Zalo</button>${V.F.da === id + V.ym ? '<p class="mo">Bản duyệt chưa mở Zalo. Khi dùng app, cô chọn nhóm trong bảng chia sẻ.</p>' : ''}
    <div class="ba3"><button class="nut vien" data-a="copytin">Chép tin nhắn</button><button class="nut vien" data-a="cheplink" data-k="${id}">Chép link</button></div></div>`; },
  qrlop: () => { const id = V.F.id; return `<h2>Mã QR lớp ${id}</h2><div class="chon ngang">${S.lop.map(c => `<button class="em${c.id === id ? ' c' : ''}" data-a="qrlop" data-k="${c.id}">${c.id}</button>`).join('')}</div>${anhQR(id)}<p class="mo">Phụ huynh quét mã QR lớp để mở danh sách lớp, rồi chọn tên con để nhận mã QR chuyển khoản riêng.</p><p class="linklop">${linkLop(id)}</p><div class="doi"><button class="nut to" data-a="luuqr">Lưu ảnh QR</button><button class="nut vien to" data-a="cheplink" data-k="${id}">Chép link</button></div>`; },
  gan: () => { const p = S.thu.find(p => p.id === V.F.id), q = V.F.fgan || ''; return `<h2>${p ? 'Khoản ' + vnd(p.tien) : 'Ghi tiền mặt'}</h2>${p ? `<p class="mo">Nội dung: ${esc(p.nd)}</p>` : ''}<label class="o">Học sinh<input id="fgan" data-f="fgan" type="search" autocomplete="off" value="${esc(q)}" placeholder="Gõ tên"></label><div class="dsem">${S.hs.flatMap(x => x.lop.filter(id => !x.thoi[id]).map(id => ({ x, id, k: soBuoi(S, x, id, THANG) }))).filter(o => q ? khop(o.x.ten, q) : p && o.k.con * o.k.phi === p.tien).slice(0, 6).map(o => `<div class="hangem"><div class="tenhs"><b>${esc(o.x.ten)}</b><span>${o.id}, ${o.k.con ? `chưa đóng ${o.k.con} buổi, ${vnd(o.k.con * o.k.phi)}` : 'đã đóng đủ'}</span></div>${o.k.con ? `<button class="nut nho" data-a="${p ? 'ganxong' : 'tienmat'}" data-k="${o.x.id}|${o.id}|${THANG}">${p ? 'Chọn' : 'Đã nhận'}</button>` : `<span class="dau2">${IC.xong}</span>`}</div>`).join('') || (q ? '<p class="trong">Không có học sinh trùng tên này.</p>' : '')}</div>`; },
};
const tenMoi = t => (t ?? V.F.ften ?? '').split('\n').map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
function veNgan() {
  const o = $('.ts', T); if (!V.mo) { o.innerHTML = ''; return; }
  const cu = $('.ngan', o), y = cu && cu.dataset.m === V.mo ? cu.scrollTop : 0;
  o.innerHTML = `<div class="phu" data-a="dong"></div><div class="ngan${cu ? '' : ' len'}" data-m="${V.mo}" role="dialog" aria-modal="true"><button class="nut mo tron dongx" data-a="dong" aria-label="Đóng">${IC.x}</button>${NGAN[V.mo]()}</div>`; $('.ngan', o).scrollTop = y;
  const c = $('.ngang .c', o); if (c) c.parentElement.scrollLeft = c.offsetLeft - 120;
}
const mo = (m, F = {}) => { V.mo = m; V.F = F; $('.tt', T).innerHTML = ''; veT(); $('.ngan', T).scrollTop = 0; };

/* ---------- ghi + hoàn tác ---------- */
let hen, truoc;
function bao(t, ho) { const o = $('.tt', T); clearTimeout(hen); o.classList.toggle('len', !!V.mo); o.innerHTML = `<div class="toast"><span>${esc(t)}</span>${ho ? '<button data-a="hoantac">Hoàn tác</button>' : ''}</div>`; hen = setTimeout(() => { o.innerHTML = ''; }, 5000); }
function ghi(t, f, giu) { truoc = JSON.stringify(S); f(); if (!giu) V.mo = null; veT(); veP(); bao(t, true); }
const mahs = () => 'TM' + String(Math.max(...S.hs.map(x => +x.ma.slice(2))) + 1).padStart(3, '0');
const themEm = (ten, ids, tu) => { const cu = S.hs.find(x => x.ten.toLowerCase() === ten.toLowerCase()); const x = cu || { id: 'h' + Date.now() + Math.random().toString(36).slice(2, 5), ma: mahs(), ten, khoi: lop(ids[0]).khoi, lop: [], tu: {}, thoi: {}, phi: {}, sdt: '' }; for (const id of ids) { if (!x.lop.includes(id)) x.lop.push(id); delete x.thoi[id]; if (tu > THANG + '-01') x.tu[id] = tu; } if (!cu) S.hs.push(x); };
const gioNay = () => { const d = new Date(); return haiSo(d.getHours()) + ':' + haiSo(d.getMinutes()); };
const saoChep = (t, ok) => { const f = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e) { /* bỏ qua */ } a.remove(); }; (navigator.clipboard ? navigator.clipboard.writeText(t).catch(f) : Promise.resolve(f())).then(ok); };

const A = {
  muc: k => di(k), nhom: k => { V.nhom = k; veT(); }, molop: k => di('lop', { lop: k, ym: THANG }), lui: () => di('lop'),
  tuan: k => { V.ngay = congNgay(V.ngay, +k); V.chonEm = null; veT(); }, ngay: k => { V.ngay = k; V.chonEm = null; veT(); }, thang: k => { V.ym = congThang(V.ym, +k); veT(); },
  chonem: k => { V.chonEm = V.chonEm === k ? null : k; veT(); },
  vang: k => { const [h, id, n] = k.split('|'), co = S.vang[k]; ghi(co ? `${hs(h).ten}: có học ${ngayGon(n)}` : `${hs(h).ten}: nghỉ ${ngayGon(n)}, trừ ${vnd(phiCua(S, hs(h), id))}`, () => { co ? delete S.vang[k] : S.vang[k] = 1; }, true); },
  lopnghi: k => mo('lopnghi', { k }), chotnghi: l => { const k = V.F.k, [id, n] = k.split('|'); ghi(`${id}: cả lớp nghỉ ${ngayGon(n)}`, () => { S.nghiLop[k] = l; }); },
  mohoc: k => ghi(`${k.split('|')[0]}: có học ${ngayGon(k.split('|')[1])}`, () => { delete S.nghiLop[k]; }),
  buoibu: k => mo('buoibu', { k, fngay: HOM_NAY, fs: lop(k).lich[0]?.s || '18:00' }), luubu: () => { const F = V.F; if (!F.fngay) return; ghi(`${F.k}: thêm buổi bù ${ngayGon(F.fngay)}`, () => { S.bu.push({ lop: F.k, ngay: F.fngay, s: F.fs, e: '' }); }); },
  them: () => mo('them'), dong: () => { V.mo = null; veT(); }, hs: k => { if (!hs(k)) return; V.q = ''; $('#timhs').value = ''; mo('hs', { id: k }); },
  themhs: k => mo('themhs', { ften: '', lop: k ? [k] : [], ftu: HOM_NAY }), chonlop: k => { const l = V.F.lop; l.includes(k) ? l.splice(l.indexOf(k), 1) : l.push(k); veT(); },
  luuhs: () => { const t = tenMoi(), F = V.F; ghi(`Đã thêm ${t.length} học sinh vào ${F.lop.join(', ')}`, () => t.forEach(x => themEm(x, F.lop, F.ftu))); },
  sualop: k => { const c = k && lop(k); mo('sualop', c ? { id: k, ftl: c.ten, khoi: c.khoi, d: c.lich.map(l => l.d), fs: c.lich[0]?.s || '18:00', fe: c.lich[0]?.e || '20:00', fphi: c.phi } : { ftl: '', khoi: 12, d: [], fs: '18:00', fe: '20:00', fphi: 170000, ftul: HOM_NAY, fds: '' }); },
  fkhoi: k => { V.F.khoi = +k; veT(); }, fthu: k => { const d = V.F.d; d.includes(+k) ? d.splice(d.indexOf(+k), 1) : d.push(+k); veT(); },
  luulop: () => { const F = V.F, lich = TUAN.filter(d => F.d.includes(d)).map(d => ({ d, s: F.fs, e: F.fe })), ten = F.ftl.trim() || `Lớp ${F.khoi}`;
    if (F.id) return ghi(`Đã lưu lớp ${F.id}`, () => Object.assign(lop(F.id), { ten, khoi: F.khoi, lich, phi: F.fphi }));
    const g = F.khoi + (lich[0] ? THU[lich[0].d] : 'M'); let id = g, i = 2; while (lop(id)) id = g + 'ABCDEFGH'[i++ - 1];
    ghi(`Đã tạo lớp ${id}`, () => { S.lop.push({ id, ten, khoi: F.khoi, lich, phi: F.fphi, tu: F.ftul }); tenMoi(F.fds).forEach(x => themEm(x, [id], F.ftul)); V.muc = 'lop'; V.lop = id; V.ym = (F.ftul || HOM_NAY).slice(0, 7); }); mo('zalo', { id, moi: true }); },
  xoalop: k => ghi(`Đã xoá lớp ${k}`, () => { S.lop = S.lop.filter(c => c.id !== k); S.hs.forEach(x => { x.lop = x.lop.filter(i => i !== k); }); S.thu = S.thu.filter(p => p.lop !== k); V.lop = null; if (V.phiLop === k) V.phiLop = null; }),
  thoihoc: k => { const [h, id] = k.split('|'); ghi(`${hs(h).ten} thôi học lớp ${id} từ ${ngayGon(congNgay(HOM_NAY, 1))}`, () => { hs(h).thoi[id] = congNgay(HOM_NAY, 1); }); },
  hoclai: k => { const [h, id] = k.split('|'); ghi(`${hs(h).ten} học lại lớp ${id}`, () => { delete hs(h).thoi[id]; }); },
  doilop: k => { const x = hs(V.F.id), co = x.lop.includes(k) && !x.thoi[k]; co ? A.thoihoc(`${x.id}|${k}`) : ghi(`${x.ten} học thêm lớp ${k}`, () => themEm(x.ten, [k], HOM_NAY), true); },
  tang: k => { const [id, b] = k.split('|'), e = document.getElementById(id), v = Math.max(0, (+e.value.replace(/\D/g, '') || 0) + +b); e.value = v.toLocaleString('vi-VN'); nhap(id, e.value); if (id.startsWith('fp_')) luuPhi(id); },
  philop: k => { V.phiLop = k || null; V.loc = 'tat'; veT(); $('.tm', T).scrollTop = 0; }, loc: k => { V.loc = k; veT(); },
  tienmat: k => { const [h, id, ym] = k.split('|'), s = soBuoi(S, hs(h), id, ym); ghi(`Đã nhận tiền mặt ${vnd(s.con * s.phi)}, ${hs(h).ten}`, () => S.thu.push({ id: 'p' + Date.now(), hs: h, lop: id, muc: [{ ym, n: s.con }], tien: s.con * s.phi, ngay: HOM_NAY, gio: gioNay(), kieu: 'tm', nd: '' }), V.mo === 'hs'); },
  dongy: k => { const p = S.thu.find(p => p.id === k); ghi(`${hs(p.hs).ten}: tính ${p.muc[0].n} buổi`, () => { S.chinh[`${p.hs}|${p.lop}|${p.muc[0].ym}`] = p.muc[0].n; delete S.thu.find(x => x.id === k).lech; }); },
  giuso: k => ghi('Đã giữ số buổi trong sổ', () => { delete S.thu.find(p => p.id === k).lech; }),
  gan: k => mo('gan', { id: k, fgan: '' }), ghitay: () => mo('gan', { id: null, fgan: '' }),
  ganxong: k => { const [h, id, ym] = k.split('|'), i = V.F.id; ghi(`Đã ghi cho ${hs(h).ten}`, () => { const p = S.thu.find(p => p.id === i), s = soBuoi(S, hs(h), id, ym); Object.assign(p, { hs: h, lop: id, muc: [{ ym, n: Math.min(s.con, Math.floor(p.tien / s.phi)) }] }); }); },
  guizalo: k => { const id = k || (S.lop.find(c => !S.gui[V.ym + '|' + c.id]) || S.lop[0]).id; mo('zalo', { id }); },
  copytin: () => { const id = V.F.id; saoChep(tinNhan(id, V.ym), () => { S.gui[V.ym + '|' + id] = 1; veT(); bao(`Đã chép. Mở nhóm Zalo ${id} và dán.`); }); },
  guiqua: () => { const id = V.F.id; saoChep(tinNhan(id, V.ym), () => { S.gui[V.ym + '|' + id] = 1; V.F.da = id + V.ym; veT(); }); }, xung: k => { S.xung = k; veT(); },
  qrlop: k => mo('qrlop', { id: k }), cheplink: k => saoChep('https://' + linkLop(k), () => bao(`Đã chép link lớp ${k}`)), luuqr: () => bao('Bản duyệt chưa lưu ảnh vào máy.'),
  copybang: k => { const d = [['Lớp', 'Mã', 'Học sinh', 'Tháng', 'Buổi theo lịch', 'Lớp nghỉ', 'Em nghỉ', 'Buổi tính tiền', 'Học phí/buổi', 'Phải đóng', 'Đã đóng', 'Còn lại']];
    for (const c of k ? [lop(k)] : S.lop) for (const { x, k: n } of tongLop(c, V.ym).em) d.push([c.id, x.ma, x.ten, V.ym.slice(5) + '/' + V.ym.slice(0, 4), n.b.length, n.b.filter(b => b.tt === 'nghi').length, n.vang.length, n.n, n.phi, n.n * n.phi, n.da * n.phi, n.con * n.phi]);
    saoChep(d.map(r => r.join('\t')).join('\n'), () => bao(`Đã chép ${d.length - 1} dòng. Dán vào Excel hoặc Google Sheet.`)); },
  linkrieng: k => { const x = hs(k); saoChep(`https://${linkLop(x.lop[0])}#${x.ma}`, () => bao(`Đã chép link của ${x.ten}`)); },
  xemph: k => { const ym = V.ym; V.mo = null; veT(); moPH(k, ym); },
  hoantac: () => { if (!truoc) return; S = JSON.parse(truoc); truoc = null; veT(); veP(); bao('Đã hoàn tác'); },
};
function nhap(id, v) {
  if (id === 'fphi') { V.F.fphi = +v.replace(/\D/g, '') || 0; const u = $('#uoc'); if (u) { const n = $('.ngan', T); const m = u.textContent.match(/: (\d+) buổi/); u.textContent = `Tháng 1/2027: ${m ? m[1] : 0} buổi, ${vnd((m ? +m[1] : 0) * V.F.fphi)}/em`; n && 0; } return; }
  V.F[id] = v;
  if (id === 'ften') { const n = tenMoi().length, b = $('[data-a=luuhs]', T); b.disabled = !(n && V.F.lop.length); b.textContent = `Thêm ${n || ''} học sinh`; }
  if (id === 'fgan') giuCho(veNgan);
}
function luuPhi(id) { const c = id.slice(3), x = hs(V.F.id), v = +document.getElementById(id).value.replace(/\D/g, '') || 0; if (v === phiCua(S, x, c)) return; ghi(`${x.ten}: ${vnd(v)}/buổi`, () => { v === lop(c).phi ? delete hs(x.id).phi[c] : hs(x.id).phi[c] = v; }, true); }

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !T.contains(b)) return; const f = A[b.dataset.a]; if (f) f(b.dataset.k ?? '', b); });
T.addEventListener('input', e => { const i = e.target; if (i.id === 'timhs') { V.q = i.value; veTim(); } else if (i.dataset.f) nhap(i.dataset.f, i.value); });
T.addEventListener('change', e => { const i = e.target, f = i.dataset.f || ''; if (f === 'fxten' && i.value.trim()) { const x = hs(V.F.id), t = i.value.trim(); if (t !== x.ten) ghi('Đã đổi tên', () => { hs(x.id).ten = t; }, true); } else if (f.startsWith('fp_')) luuPhi(f); });
T.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.dataset.f === 'themnhanh') { const i = $('input', f), t = i.value.trim(); if (!t) return; i.value = ''; ghi(`Đã thêm ${t}`, () => themEm(t, [f.dataset.k], HOM_NAY)); $('#themnhanh')?.focus(); } });
T.addEventListener('keydown', e => { if (e.key === 'Escape') { if (V.q) { V.q = ''; $('#timhs').value = ''; veTim(); } else if (V.mo) A.dong(); } });
