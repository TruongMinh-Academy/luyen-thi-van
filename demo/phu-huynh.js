/* TRANG PHỤ HUYNH + app ngân hàng mô phỏng + đường đi của tiền */
const P = $('#P');
const H = { buoc: 'ten', lop: '12T4', hs: null, n: 0, bu: {}, moBu: false, nh: '', nhBuoc: 0, q: '' };
// tuDien: danh sách VietQR ghi nhận app tự điền số tiền + nội dung; app còn lại mở lên rồi quét ảnh QR vừa lưu
const NH = [['MB', 1], ['VietinBank', 1], ['BIDV', 1], ['ACB', 1], ['OCB', 1], ['Techcombank', 0], ['Vietcombank', 0], ['VPBank', 0], ['TPBank', 0], ['Agribank', 0], ['Ngân hàng khác', 0]];
const tuDien = n => (NH.find(x => x[0] === n) || [])[1];

function tinhPH() {
  const x = hs(H.hs), k = soBuoi(S, x, H.lop, THANG), muc = [{ ym: THANG, n: H.n }, ...Object.entries(H.bu).map(([ym, n]) => ({ ym, n }))].filter(m => m.n);
  const tong = muc.reduce((a, m) => a + m.n, 0);
  return { x, k, muc, tong, tien: tong * k.phi, nd: noiDung(x, H.lop, muc) };
}
const dauPH = (t, lui) => `<header class="pd">${lui ? `<button data-p="${lui}" aria-label="Quay lại">${IC.trai}</button>` : ''}<div><b>${t}</b><span>Lớp Văn cô Thảo</span></div></header>`;
const buocSo = (a, v, max, k = '') => `<div class="bs"><button data-p="${a}" data-k="${k}|-1" ${v <= 0 ? 'disabled' : ''} aria-label="Bớt 1 buổi">−</button><b>${v}<small>buổi</small></b><button data-p="${a}" data-k="${k}|1" ${v >= max ? 'disabled' : ''} aria-label="Thêm 1 buổi">+</button></div>`;

const MAN = {
  ten: () => { const c = lop(H.lop), em = trongLop(S, H.lop); return dauPH(hoa(tenLop(c))) + `<div class="pm"><h1>Các bác chọn tên con</h1><p>Học phí ${thangChu(THANG)}</p><label class="tim">${IC.tim}<input id="phq" type="search" autocomplete="off" placeholder="Gõ tên con" value="${esc(H.q)}" aria-label="Tìm tên con"></label><div class="dsten">${em.filter(x => khop(x.ten, H.q)).map(x => `<button data-p="chon" data-k="${x.id}">${esc(x.ten)}${IC.phai}</button>`).join('') || '<p class="trong">Không thấy tên con. Các bác nhắn cô Thảo để thêm vào lớp.</p>'}</div></div>`; },
  buoi: () => {
    const { x, k, tong, tien } = tinhPH(), nghi = k.b.filter(b => b.tt === 'nghi').length, cu = [-1, -2].map(i => congThang(THANG, i)), max = k.con;
    return dauPH(esc(x.ten), 've') + `<div class="pm"><h1>${hoa(thangChu(THANG))}</h1>
      <div class="lichcon">${k.b.map(b => `<span class="${b.tt}"><small>${THU[thuCua(b.ngay)]}</small>${ngayGon(b.ngay)}${b.tt === 'co' ? '' : `<em>${b.tt === 'vang' ? 'con nghỉ' : 'lớp nghỉ'}</em>`}</span>`).join('')}</div>
      ${!k.con ? `<div class="daxong">${IC.xong}<b>Đã đóng đủ ${k.n} buổi</b></div>` : `${buocSo('n', H.n, max)}<p class="giai">${H.n < max ? `Cô ghi ${max} buổi, các bác chọn ${H.n} buổi. Cô sẽ xem lại.` : `${k.b.length} buổi theo lịch${nghi ? `, lớp nghỉ ${nghi}` : ''}${k.vang.length ? `, con nghỉ ${k.vang.length}` : ''}${k.da ? `, đã đóng ${k.da}` : ''}`}</p>`}
      <div class="dongbu"><button data-p="mobu" aria-expanded="${H.moBu}"><span>Đóng bù tháng trước</span><b>${Object.values(H.bu).reduce((a, n) => a + n, 0)} buổi</b></button>${H.moBu ? cu.map(ym => `<div><span>${hoa(thangChu(ym))}</span>${buocSo('bu', H.bu[ym] || 0, buoiThang(S, H.lop, ym).filter(b => !b.nghi).length, ym)}</div>`).join('') : ''}</div></div>
    <footer class="pf"><div><span>${tong} buổi × ${vnd(k.phi)}</span><b>${vnd(tien)}</b></div><button class="nut to" data-p="ck" ${tong ? '' : 'disabled'}>Chuyển khoản</button></footer>`;
  },
  qr: () => { const { x, tien, nd } = tinhPH(), n = H.nh;
    return dauPH(esc(x.ten), 'luibuoi') + `<div class="pm giua"><b class="tienlon">${vnd(tien)}</b><div class="qr">${qrSvg(vietQR(tien, nd))}</div><p class="nd">${esc(nd)}</p>
    ${n ? `<button class="nut to cao" data-p="nh" data-k="${n}">${n === 'Ngân hàng khác' ? 'Lưu ảnh QR' : 'Mở app ' + n}<small>${tuDien(n) ? 'Số tiền và nội dung điền sẵn' : n === 'Ngân hàng khác' ? 'Mở app ngân hàng, chọn Quét QR rồi chọn ảnh này' : 'Ảnh QR được lưu sẵn để quét trong app'}</small></button><button class="chu" data-p="doinh">Đổi ngân hàng</button>` : `<h2>Các bác dùng ngân hàng nào?</h2><div class="nhs">${NH.map(([t]) => `<button data-p="nh" data-k="${t}">${t}</button>`).join('')}</div><p class="giai">Bấm vào là mở app ngân hàng. Lần sau máy nhớ sẵn.</p>`}</div>`; },
  nganhang: () => { const { tien, nd } = tinhPH(), b = H.nhBuoc;
    const than = b === 0 ? `<p>Đăng nhập</p><div class="pin"><i></i><i></i><i></i><i></i><i></i><i></i></div><button class="nut to" data-p="nhtiep">Đăng nhập</button><small>Trên máy thật: phụ huynh nhập mã hoặc dùng khuôn mặt, vân tay.</small>`
      : b === 1 ? `<p>Quét mã QR</p><div class="qr nhoqr">${qrSvg(vietQR(tien, nd))}</div><button class="nut to" data-p="nhtiep">Chọn ảnh QR vừa lưu</button><small>App này chưa tự điền từ link nên có thêm bước chọn ảnh.</small>`
        : `<p>Chuyển tiền</p><dl><dt>Đến</dt><dd>${TAI_KHOAN.ten}<br>${TAI_KHOAN.nganHang}</dd><dt>Số tiền</dt><dd><b>${vnd(tien)}</b></dd><dt>Nội dung</dt><dd>${esc(nd)}</dd></dl><button class="nut to" data-p="chuyen">Chuyển khoản</button>`;
    return `<div class="nganhang"><header>${H.nh}<span>Mô phỏng</span></header><div>${than}</div><button class="chu" data-p="huynh">Quay lại trang học phí</button></div>`; },
  cho: () => { const { x, tien } = tinhPH(); return dauPH(esc(x.ten)) + `<div class="pm giua"><div class="quay"></div><h1>Chờ ngân hàng báo</h1><p>${vnd(tien)}. Thường mất 1 đến 2 phút, các bác có thể đóng trang.</p></div>`; },
  xong: () => { const p = H.bien, x = hs(p.hs); return dauPH(esc(x.ten)) + `<div class="pm giua"><div class="tich">${IC.xong}</div><h1>Đã nhận học phí</h1><div class="bien"><b>${vnd(p.tien)}</b><dl><dt>Học sinh</dt><dd>${esc(x.ten)}</dd><dt>Lớp</dt><dd>${p.lop}</dd><dt>Số buổi</dt><dd>${p.muc.map(m => `T${+m.ym.slice(5)}: ${m.n}`).join(', ')}</dd><dt>Lúc</dt><dd>${p.gio}, ${ngayGon(p.ngay)}</dd></dl></div><p>Cô Thảo cảm ơn các bác ạ!</p><button class="nut vien to" data-p="lai">Thử em khác</button></div>`; },
};
function veP() {
  if (H.hs && !hs(H.hs)) Object.assign(H, { hs: null, buoc: 'ten' }); if (!lop(H.lop)) H.lop = S.lop[0].id;
  giuCho(() => { P.innerHTML = MAN[H.buoc](); });
}
const B = {
  chon: k => { const s = soBuoi(S, hs(k), H.lop, THANG); Object.assign(H, { hs: k, n: s.con, bu: {}, moBu: false, buoc: 'buoi' }); }, ve: () => { H.buoc = 'ten'; }, luibuoi: () => { H.buoc = 'buoi'; },
  n: k => { H.n = Math.max(0, H.n + +k.split('|')[1]); }, mobu: () => { H.moBu = !H.moBu; }, bu: k => { const [ym, d] = k.split('|'); H.bu[ym] = Math.max(0, (H.bu[ym] || 0) + +d); },
  ck: () => { H.buoc = 'qr'; duong(0); }, doinh: () => { H.nh = ''; }, nh: k => { Object.assign(H, { nh: k, buoc: 'nganhang', nhBuoc: 0 }); duong(1); },
  nhtiep: () => { H.nhBuoc = H.nhBuoc === 0 && !tuDien(H.nh) ? 1 : 2; }, huynh: () => { H.buoc = 'qr'; duong(0); }, chuyen: () => { H.buoc = 'cho'; chayTien(); }, lai: () => { Object.assign(H, { hs: null, buoc: 'ten', q: '' }); duong(0); },
};
P.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; B[b.dataset.p](b.dataset.k ?? ''); veP(); });
P.addEventListener('input', e => { if (e.target.id === 'phq') { H.q = e.target.value; veP(); } });

/* ---------- đường đi của tiền ---------- */
const DUONG = $('#duong'); let buocDuong = 0, ghiChu = '';
function duong(n, t) { buocDuong = n; if (t !== undefined) ghiChu = t; if (!n) ghiChu = ''; DUONG.innerHTML = [
  ['Phụ huynh bấm chuyển khoản', 'App ngân hàng mở ngay, chỉ còn đăng nhập và xác nhận.'], ['Ngân hàng gửi email báo có', 'Email về Gmail của chủ tài khoản.'], ['App đọc nội dung chuyển khoản', ghiChu || 'Mã học sinh, lớp, tháng, số buổi.'], ['Ghi vào sổ học phí', 'Đánh dấu đã đóng, lưu lịch sử.'], ['Báo lên điện thoại', 'Tên học sinh, lớp, số buổi, số tiền.'],
].map(([a, b], i) => `<li class="${i + 1 < n ? 'qua' : i + 1 === n ? 'dang' : ''}"><i>${i + 1 < n ? IC.xong : i + 1}</i><div><b>${a}</b><span>${b}</span></div></li>`).join(''); }
let dongHo = [];
function chayTien() {
  const { tien, nd, k } = tinhPH(), g = gioNay(); dongHo.forEach(clearTimeout); duong(2);
  const d = docNoiDung(S, nd);
  dongHo = [setTimeout(() => duong(3, `<code>${esc(nd)}</code>`), 1400), setTimeout(() => {
    const t = d.muc.find(m => m.ym === THANG), p = { id: 'p' + Date.now(), ...d, tien, ngay: HOM_NAY, gio: g, kieu: 'ck', nd, moi: true };
    if (t && t.n < k.con) p.lech = k.n;
    truoc = null; $('.tt', T).innerHTML = ''; S.thu.push(p); H.bien = p; H.buoc = 'xong'; if (V.muc !== 'tien' || !$('#T').offsetParent) V.chuaXem++; duong(4); veT(); veP();
  }, 2800), setTimeout(() => { duong(5); baoTien(H.bien); setTimeout(() => duong(6), 900); }, 3500)];
}
function baoTien(p) {
  const x = hs(p.hs), noi = $('#T').offsetParent ? $('#khungT') : $('#vo'), e = document.createElement('button');
  e.className = 'bao'; e.innerHTML = `<img src="bieu-tuong.png" alt="" width="38" height="38"><span><b>Đã nhận ${vnd(p.tien)}</b>${esc(x.ten)}, lớp ${p.lop}<br>${hoa(mucChu(p))}${p.lech ? ` (sổ ghi ${p.lech})` : ''}</span>`;
  e.onclick = () => { e.remove(); if (!$('#T').offsetParent) cheDo('ql'); di('tien'); }; $$('.bao').forEach(o => o.remove()); noi.append(e); setTimeout(() => e.remove(), 9000);
}

/* ---------- vỏ bản duyệt ---------- */
function cheDo(m) { document.body.dataset.m = m; $$('#thanh [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); if (m === 'ph') { V.mo = null; if (V.muc !== 'tien') di('tien'); } veT(); }
function moPH(id) { dongHo.forEach(clearTimeout); Object.assign(H, { lop: id, hs: null, buoc: 'ten', q: '' }); duong(0); cheDo('ph'); veP(); }
const THU_VIEC = [
  ['Báo một em nghỉ', () => { cheDo('ql'); di('dd'); V.q = S.hs.find(x => x.lop.includes('12T4')).ten.split(' ').slice(-1)[0]; $('#timhs').value = V.q; veTim(); $('#timhs').focus(); }],
  ['Báo cả lớp nghỉ', () => { cheDo('ql'); di('dd'); A.lopnghi('12T4|' + HOM_NAY); }],
  ['Thêm học sinh', () => { cheDo('ql'); di('lop', { lop: '12T4', ym: THANG }); $('#themnhanh').scrollIntoView({ block: 'center' }); $('#themnhanh').focus(); }],
  ['Đổi học phí, lịch học', () => { cheDo('ql'); di('lop', { lop: '12T4', ym: THANG }); A.sualop('12T4'); }],
  ['Gửi học phí lên Zalo', () => { cheDo('ql'); di('phi', { ym: THANG }); A.guizalo('12T4'); }],
  ['Đóng tiền như phụ huynh', () => moPH('12T4')],
];
$('#viec').innerHTML = THU_VIEC.map(([t], i) => `<button data-v="${i}">${t}</button>`).join('');
$('#thanh').addEventListener('click', e => { const m = e.target.closest('[data-m]'), v = e.target.closest('[data-v]'); if (m) cheDo(m.dataset.m); if (v) { $('#thu').open = false; THU_VIEC[+v.dataset.v][1](); } if (e.target.closest('#lai')) { dongHo.forEach(clearTimeout); S = taoDuLieu(); truoc = null; Object.assign(V, { chuaXem: 0, ym: THANG, ngay: HOM_NAY, phiLop: null }); Object.assign(H, { hs: null, buoc: 'ten', q: '', nh: '' }); $('#thu').open = false; duong(0); di('lop'); veP(); } });
document.addEventListener('click', e => { const d = $('#thu'); if (d.open && !d.contains(e.target)) d.open = false; });

const moDau = d => { if (d && d.S) { S = d.S; Object.assign(V, d.V, { mo: null }); Object.assign(H, d.H); if (H.buoc === 'cho') H.buoc = 'qr'; } duong(0); cheDo((d && d.m) || 'ql'); veP(); };
const nong = window.claude && window.claude.hot;
if (nong && nong.snapshot) nong.snapshot(() => ({ S, V: { ...V, mo: null, F: {} }, H, m: document.body.dataset.m }));
nong && nong.ready ? nong.ready(moDau) : moDau((nong && nong.data) || {});
