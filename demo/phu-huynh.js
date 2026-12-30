/* TRANG PHỤ HUYNH + app ngân hàng mô phỏng + đường đi của tiền */
const P = $('#P');
const H = { buoc: 'vao', lop: '12T4', ym: THANG, hs: null, n: 0, bu: {}, moBu: false, moLich: false, luu: false, nh: '', nhBuoc: 0, q: '' };
// tuDien: danh sách VietQR ghi nhận app tự điền số tiền + nội dung; app còn lại mở lên rồi quét ảnh QR vừa lưu
const NH = [['MB', 1], ['VietinBank', 1], ['BIDV', 1], ['ACB', 1], ['OCB', 1], ['Techcombank', 0], ['Vietcombank', 0], ['VPBank', 0], ['TPBank', 0], ['Agribank', 0], ['Ngân hàng khác', 0]];
const tuDien = n => (NH.find(x => x[0] === n) || [])[1];

function tinhPH() {
  const x = hs(H.hs), k = soBuoi(S, x, H.lop, H.ym), muc = [{ ym: H.ym, n: H.n }, ...Object.entries(H.bu).map(([ym, n]) => ({ ym, n }))].filter(m => m.n);
  const tong = muc.reduce((a, m) => a + m.n, 0);
  return { x, k, muc, tong, tien: tong * k.phi, nd: noiDung(x, H.lop, muc) };
}
const dauPH = (t, lui, phu = 'Lớp Văn cô Thảo') => `<header class="pd">${lui ? `<button data-p="${lui}" aria-label="Quay lại">${IC.trai}</button>` : ''}<div><b>${t}</b>${phu ? `<span>${phu}</span>` : ''}</div></header>`;
const buocSo = (a, v, max, k = '') => `<div class="bs"><button data-p="${a}" data-k="${k}|-1" ${v <= 0 ? 'disabled' : ''} aria-label="Bớt 1 buổi">−</button><b>${v}<small>buổi</small></b><button data-p="${a}" data-k="${k}|1" ${v >= max ? 'disabled' : ''} aria-label="Thêm 1 buổi">+</button></div>`;

const MAN = {
  vao: () => `<header class="pd"><div><b>Nhóm Zalo ${H.lop}</b><span>Mô phỏng</span></div></header><div class="pm nhom">${tinZalo(H.lop, H.ym, t => `<button data-p="vao">${t}</button>`)}</div><footer class="pf"><button class="nut to" data-p="vao">Mở trang lớp</button></footer>`,
  ten: () => { const c = lop(H.lop), em = trongLop(S, H.lop); return dauPH('Lớp Văn cô Thảo', '', '') + `<div class="pm"><h1>${esc(c.ten)}</h1><p>${c.lich.map(l => `${hoa(THU_CHU[l.d])} ${l.s}`).join(', ')}. Học phí ${thangChu(H.ym)}.</p><p class="moi">Mời các bác chọn tên con ạ.</p><label class="tim">${IC.tim}<input id="phq" type="search" autocomplete="off" placeholder="Tìm tên con" value="${esc(H.q)}" aria-label="Tìm tên con"></label><div class="dsten">${em.filter(x => khop(x.ten, H.q)).map(x => `<button data-p="chon" data-k="${x.id}">${esc(x.ten)}${IC.phai}</button>`).join('') || '<p class="trong">Chưa tìm thấy tên con. Các bác nhắn cô Thảo giúp cô nhé.</p>'}</div></div>`; },
  buoi: () => {
    const { x, k, tong, tien } = tinhPH(), nghi = k.b.filter(b => b.tt === 'nghi').length, cu = [-1, -2].map(i => congThang(H.ym, i)).filter(ym => !lop(H.lop).tu || ym >= lop(H.lop).tu.slice(0, 7)), t = +H.ym.slice(5);
    return dauPH(esc(x.ten), 've') + `<div class="pm"><div class="tong"><span>Tổng học phí</span><b class="tienlon">${vnd(tien)}</b></div>
      <h2>Số buổi đóng tháng ${t}</h2>
      ${k.con ? `${buocSo('n', H.n, k.con)}<p class="giai">${H.n} buổi × ${vnd(k.phi)}/buổi</p>${k.vang.length ? `<p class="giai">Con nghỉ ${k.vang.length} buổi, cô Thảo đã trừ sẵn.</p>` : ''}` : k.da ? `<div class="daxong">${IC.xong}<b>Các bác đã đóng đủ học phí cho ${k.da} buổi ạ.</b></div>` : ''}
      ${Object.entries(H.bu).filter(([, n]) => n).map(([ym, n]) => `<p class="giai">Đóng bù tháng ${+ym.slice(5)}: ${n} buổi, ${vnd(n * k.phi)}</p>`).join('')}
      <div class="dongbu"><button data-p="molich" aria-expanded="${H.moLich}"><span>Lịch học tháng ${t}</span>${IC.phai}</button>${H.moLich ? `<section><div class="lichcon">${k.b.map(b => `<span class="${b.tt}"><small>${THU[thuCua(b.ngay)]}</small>${ngayGon(b.ngay)}${b.tt === 'co' ? '' : `<em>${b.tt === 'vang' ? 'con nghỉ' : 'lớp nghỉ'}</em>`}</span>`).join('')}</div>
        ${nghi ? `<p>Lớp nghỉ ${nghi} buổi, cô Thảo không tính học phí.</p>` : ''}${k.con && k.da ? `<p>Các bác đã đóng học phí cho ${k.da} buổi trước đó.</p>` : ''}</section>` : ''}</div>
      ${cu.length ? `<div class="dongbu lien"><button data-p="mobu" aria-expanded="${H.moBu}"><span>Đóng bù các tháng trước</span>${IC.phai}</button>${H.moBu ? cu.map(ym => { const c = soBuoi(S, x, H.lop, ym).con; return `<div><span>${hoa(thangChu(ym))}</span>${c ? buocSo('bu', H.bu[ym] || 0, c, ym) : '<b class="xanh">Đã đóng đủ</b>'}</div>`; }).join('') : ''}</div>` : ''}</div>
    <footer class="pf">${!tong && !k.con ? '' : `<button class="nut to" data-p="ck" ${tong ? '' : 'disabled'}>Chuyển khoản</button>`}</footer>`;
  },
  qr: () => { const { x, tien, nd } = tinhPH(), n = H.nh, khac = n === 'Ngân hàng khác', anh = 'Ảnh mã QR đã được lưu. Các bác mở app ngân hàng, chọn Quét QR rồi chọn ảnh vừa lưu ạ.';
    return dauPH(esc(x.ten), 'luibuoi') + `<div class="pm giua"><b class="tienlon">${vnd(tien)}</b><p class="nhan2"><b>${TAI_KHOAN.ten}</b>${TAI_KHOAN.nganHang} ${TAI_KHOAN.so}</p><div class="qr">${qrSvg(vietQR(tien, nd))}</div><p class="nd"><small>Nội dung chuyển khoản</small>${esc(nd)}</p><button class="nut vien nho" data-p="luuqr">Lưu ảnh QR</button>${H.luu ? `<p class="giai">${anh}</p>` : ''}
    ${n && !khac ? `<button class="nut to cao" data-p="nh" data-k="${n}">Mở app ${n}</button><p class="giai">${tuDien(n) ? 'App sẽ tự điền số tiền và nội dung chuyển khoản.' : anh}</p>` : `<h2>Ngân hàng của các bác</h2><p class="giai">Mời các bác chọn ngân hàng để mở app ạ. Máy sẽ nhớ lựa chọn này cho lần sau.</p><div class="nhs">${NH.map(([t]) => `<button data-p="nh" data-k="${t}">${t}</button>`).join('')}</div>`}
    ${n && !khac ? '<button class="chu" data-p="doinh">Đổi ngân hàng</button>' : ''}</div>`; },
  nganhang: () => { const { tien, nd } = tinhPH(), b = H.nhBuoc;
    const than = b === 0 ? `<p>Đăng nhập</p><div class="pin"><i></i><i></i><i></i><i></i><i></i><i></i></div><button class="nut to" data-p="nhtiep">Đăng nhập</button><small>Trên máy thật: phụ huynh nhập mã hoặc dùng khuôn mặt, vân tay.</small>`
      : b === 1 ? `<p>Quét mã QR</p><div class="qr nhoqr">${qrSvg(vietQR(tien, nd))}</div><button class="nut to" data-p="nhtiep">Chọn ảnh QR vừa lưu</button><small>App này chưa tự điền từ link nên có thêm bước chọn ảnh.</small>`
        : `<p>Chuyển tiền</p><dl><dt>Đến</dt><dd>${TAI_KHOAN.ten}<br>${TAI_KHOAN.nganHang}</dd><dt>Số tiền</dt><dd><b>${vnd(tien)}</b></dd><dt>Nội dung</dt><dd>${esc(nd)}</dd></dl><button class="nut to" data-p="chuyen">Chuyển khoản</button>`;
    return `<div class="nganhang"><header>${H.nh}<span>Mô phỏng</span></header><div>${than}</div><button class="chu" data-p="huynh">Quay lại trang học phí</button></div>`; },
  cho: () => { const { x, tien } = tinhPH(); return dauPH(esc(x.ten)) + `<div class="pm giua"><b class="tienlon">${vnd(tien)}</b><div class="quay"></div><h1>Đang chờ xác nhận</h1><p>Ngân hàng thường xác nhận trong 1 đến 2 phút.<br>Các bác có thể đóng trang này ạ.</p></div>`; },
  xong: () => { const p = H.bien, x = hs(p.hs), c = lop(p.lop); return dauPH(esc(x.ten)) + `<div class="pm giua"><div class="tich">${IC.xong}</div><b class="tienlon xanh">${vnd(p.tien)}</b><h1>Đã nhận học phí</h1><div class="bien"><dl><dt>Học sinh</dt><dd>${esc(x.ten)}</dd><dt>Lớp</dt><dd>${esc(c.ten)} (${c.id})</dd>${p.muc.map(m => `<dt>Số buổi tháng ${+m.ym.slice(5)}</dt><dd>${m.n}</dd>`).join('')}<dt>Giờ nhận</dt><dd>${p.gio}, ${ngayGon(p.ngay)}</dd></dl></div><p>Cô Thảo cảm ơn các bác ạ!</p><button class="nut vien to" data-p="lai">Chọn con khác</button></div>`; },
};
function veP() {
  if (H.hs && !hs(H.hs)) Object.assign(H, { hs: null, buoc: 'ten' }); if (DUNG[H.buoc]) duong(DUNG[H.buoc]); if (!lop(H.lop)) H.lop = S.lop[0].id;
  giuCho(() => { P.innerHTML = MAN[H.buoc](); });
}
const DUNG = { vao: 1, ten: 2, buoi: 2, qr: 3, nganhang: 3 }; // màn phụ huynh ứng với bước nào của sơ đồ
const B = {
  vao: () => { H.buoc = 'ten'; }, molich: () => { H.moLich = !H.moLich; }, luuqr: () => { H.luu = true; },
  chon: k => { const s = soBuoi(S, hs(k), H.lop, H.ym); Object.assign(H, { hs: k, n: s.con, bu: {}, moBu: false, moLich: false, luu: false, buoc: 'buoi' }); }, ve: () => { H.buoc = 'ten'; }, luibuoi: () => { H.buoc = 'buoi'; },
  n: k => { H.n = Math.max(0, H.n + +k.split('|')[1]); }, mobu: () => { H.moBu = !H.moBu; }, bu: k => { const [ym, d] = k.split('|'); H.bu[ym] = Math.max(0, (H.bu[ym] || 0) + +d); },
  ck: () => { H.buoc = 'qr'; }, doinh: () => { H.nh = ''; }, nh: k => { Object.assign(H, { nh: k, buoc: 'nganhang', nhBuoc: 0 }); },
  nhtiep: () => { H.nhBuoc = H.nhBuoc === 0 && !tuDien(H.nh) ? 1 : 2; }, huynh: () => { H.buoc = 'qr'; }, chuyen: () => { H.buoc = 'cho'; chayTien(); }, lai: () => { Object.assign(H, { hs: null, buoc: 'ten', q: '' }); ghiChu = ''; },
};
P.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; B[b.dataset.p](b.dataset.k ?? ''); veP(); });
P.addEventListener('input', e => { if (e.target.id === 'phq') { H.q = e.target.value; veP(); } });

/* ---------- đường đi của tiền ---------- */
const DUONG = $('#duong'); let ghiChu = '';
function duong(n) { if (n < 4) ghiChu = ''; DUONG.innerHTML = [
  ['Link và mã QR lớp', 'Danh sách lớp mở ngay, không cần cài app.'], ['Tên con', 'Khi các bác chọn tên con, mã QR chuyển khoản hiện sẵn số tiền và nội dung.'], ['Chuyển khoản', 'Các bác bấm tên ngân hàng để mở app, đăng nhập rồi xác nhận.'], ['Email báo có', 'Ngân hàng gửi email đến Gmail của chủ tài khoản.'], ['Sổ học phí', ghiChu || 'App đọc mã học sinh, mã lớp, tháng, số buổi rồi đánh dấu đã đóng.'], ['Thông báo tiền về', 'Điện thoại cô hiện số tiền, tên học sinh, lớp, số buổi.'],
].map(([a, b], i) => `<li class="${i + 1 < n ? 'qua' : i + 1 === n ? 'dang' : ''}"><i>${i + 1 < n ? IC.xong : i + 1}</i><div><b>${a}</b><span>${b}</span></div></li>`).join(''); }
let dongHo = [];
function chayTien() {
  const { tien, nd, k } = tinhPH(), g = gioNay(); dongHo.forEach(clearTimeout); duong(4);
  const d = docNoiDung(S, nd);
  dongHo = [setTimeout(() => { ghiChu = `<code>${esc(nd)}</code>`; duong(5); }, 1400), setTimeout(() => {
    const t = d.muc.find(m => m.ym === H.ym), p = { id: 'p' + Date.now(), ...d, tien, ngay: HOM_NAY, gio: g, kieu: 'ck', nd, moi: true };
    if (t && t.n < k.con) p.lech = k.n;
    truoc = null; $('.tt', T).innerHTML = ''; S.thu.push(p); H.bien = p; H.buoc = 'xong'; if (V.muc !== 'tien' || !$('#T').offsetParent) V.chuaXem++; veT(); veP();
  }, 2800), setTimeout(() => { duong(6); baoTien(H.bien); setTimeout(() => duong(7), 900); }, 3500)];
}
function baoTien(p) {
  const x = hs(p.hs), noi = $('#T').offsetParent ? $('#khungT') : $('#vo'), e = document.createElement('button');
  e.className = 'bao'; e.innerHTML = `<img src="bieu-tuong.png" alt="" width="38" height="38"><span><b>+${vnd(p.tien)}</b>${esc(x.ten)}, ${tenLop(lop(p.lop))}<br>${hoa(mucChu(p))}${p.lech ? `<br>Phụ huynh chọn ${p.muc[0].n} buổi, sổ ghi ${p.lech} buổi` : ''}</span>`;
  e.onclick = () => { e.remove(); if (!$('#T').offsetParent) cheDo('ql'); di('tien'); }; $$('.bao').forEach(o => o.remove()); noi.append(e); setTimeout(() => e.remove(), 9000);
}

/* ---------- vỏ bản duyệt ---------- */
function cheDo(m) { document.body.dataset.m = m; $$('#thanh [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); if (m === 'ph') { V.mo = null; if (V.muc !== 'tien') di('tien'); } veT(); }
function moPH(id, ym = THANG) { dongHo.forEach(clearTimeout); Object.assign(H, { lop: id, ym, hs: null, buoc: 'vao', q: '' }); cheDo('ph'); veP(); }
const THU_VIEC = [
  ['Báo một em nghỉ', () => { cheDo('ql'); di('dd'); V.q = S.hs.find(x => x.lop.includes('12T4')).ten.split(' ').slice(-1)[0]; $('#timhs').value = V.q; veTim(); $('#timhs').focus(); }],
  ['Báo cả lớp nghỉ', () => { cheDo('ql'); di('dd'); A.lopnghi('12T4|' + HOM_NAY); }],
  ['Tạo lớp mới', () => { cheDo('ql'); di('lop'); A.sualop(''); }],
  ['Thêm học sinh', () => { cheDo('ql'); di('lop', { lop: '12T4', ym: THANG }); $('#themnhanh').scrollIntoView({ block: 'center' }); $('#themnhanh').focus(); }],
  ['Đổi học phí, lịch học', () => { cheDo('ql'); di('lop', { lop: '12T4', ym: THANG }); A.sualop('12T4'); }],
  ['Gửi học phí lên Zalo', () => { cheDo('ql'); di('phi', { ym: THANG }); A.guizalo('12T4'); }],
  ['Đóng tiền như phụ huynh', () => moPH('12T4')],
];
$('#viec').innerHTML = THU_VIEC.map(([t], i) => `<button data-v="${i}">${t}</button>`).join('');
$('#thanh').addEventListener('click', e => { const m = e.target.closest('[data-m]'), v = e.target.closest('[data-v]'); if (m) cheDo(m.dataset.m); if (v) { $('#thu').open = false; THU_VIEC[+v.dataset.v][1](); } if (e.target.closest('#lai')) { dongHo.forEach(clearTimeout); S = taoDuLieu(); truoc = null; Object.assign(V, { chuaXem: 0, ym: THANG, ngay: HOM_NAY, phiLop: null }); Object.assign(H, { ym: THANG, hs: null, buoc: 'vao', q: '', nh: '' }); $('#thu').open = false; di('lop'); veP(); } });
document.addEventListener('click', e => { const d = $('#thu'); if (d.open && !d.contains(e.target)) d.open = false; });

const moDau = d => { if (d && d.S) { S = d.S; Object.assign(V, d.V, { mo: null }); Object.assign(H, d.H); if (H.buoc === 'cho') H.buoc = 'qr'; } cheDo((d && d.m) || 'ql'); veP(); };
const nong = window.claude && window.claude.hot;
if (nong && nong.snapshot) nong.snapshot(() => ({ S, V: { ...V, mo: null, F: {} }, H, m: document.body.dataset.m }));
nong && nong.ready ? nong.ready(moDau) : moDau((nong && nong.data) || {});
