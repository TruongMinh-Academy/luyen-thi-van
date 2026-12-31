/* TRANG PHỤ HUYNH: link cố định của lớp (?lop=<mã lớp>-<chìa khoá>) ⇒ chọn tên con ⇒ số buổi ⇒ mã QR chuyển khoản riêng.
   Máy nhớ con đã chọn; mã của con nằm trong địa chỉ trang (?lop=12T4-XXXXXX&con=TM045) nên lưu ra màn hình chính là lưu đúng trang của con. */
const $ = (s, r = document) => r.querySelector(s), P = $('#P'), MC = (window.CAU_HINH || {}).mayChu || '', vnd = tienChu;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], THU_CHU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const ngayGon = s => +s.slice(8) + '/' + +s.slice(5, 7), thangChu = ym => `tháng ${+ym.slice(5)}/${ym.slice(0, 4)}`, hoa = s => s[0].toUpperCase() + s.slice(1);
const ve = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { trai: ve('<path d="M15 5l-7 7 7 7"/>'), phai: ve('<path d="M9 5l7 7-7 7"/>'), tim: ve('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), xong: ve('<path d="M5 12l5 5L20 7"/>') };
// tuDien = 1: app được ghi nhận tự điền số tiền + nội dung (dl.vietqr.io). App nào cũng lưu ảnh QR trước, vì nhiều app đăng nhập xong là quên mất thông tin
const NH = [['mb', 'MB', 1], ['icb', 'VietinBank', 1], ['bidv', 'BIDV', 1], ['acb', 'ACB', 1], ['ocb', 'OCB', 1], ['tcb', 'Techcombank'], ['vcb', 'Vietcombank'], ['vpb', 'VPBank'], ['tpb', 'TPBank'], ['vba', 'Agribank'], ['khac', 'Ngân hàng khác']];
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), DT = IOS || /Android/i.test(UA), TRONG_APP = /Zalo|FBAN|FBAV|Messenger/i.test(UA), DA_LUU = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const NHO = 'lopvan_ph'; let M = { con: [], nh: '', dem: {} }; // con: [{ lop, ma, ten, tenLop }]
try { M = { ...M, ...JSON.parse(localStorage.getItem(NHO) || '{}') }; if (!M.nh) M.nh = localStorage.getItem('ph_bank') || ''; } catch (e) { /* máy không cho lưu */ }
const nho = () => { try { localStorage.setItem(NHO, JSON.stringify(M)); } catch (e) { /* bỏ qua */ } };

const H = { buoc: 'tai', L: null, con: null, n: 0, bu: {}, moBu: false, moLich: false, q: '', cach: false, loi: '', anh: '', sua: false };
let Q = {}; const docLink = () => { const p = new URLSearchParams(location.search); const [, l, k] = (p.get('lop') || '').toUpperCase().match(/^(.*?)(?:-([A-Z0-9]{6}))?$/) || [, '', '']; Q = { lop: l, k: k || '', con: (p.get('con') || location.hash.slice(1)).toUpperCase(), xem: p.get('xem') || '', ds: p.get('ds') }; };
const khoaCua = lop => lop === Q.lop && Q.k || (M.con.find(c => c.lop === lop) || {}).k || '';
const duongDan = (lop, con, ds) => location.pathname + '?lop=' + encodeURIComponent(lop) + (khoaCua(lop) ? '-' + khoaCua(lop) : '') + (con ? '&con=' + con : '') + (ds ? '&ds=1' : '') + (Q.xem ? '&xem=' + Q.xem : '');
const di = u => { history.pushState(null, '', u); batDau(); };

let NOI = !!MC; // máy chủ có lớp này thì mới chờ báo tiền về
async function layTrang() {
  if (Q.xem) { const k = JSON.parse(localStorage.getItem('lopvan2') || 'null'); return k && trangLop(k.S, Q.lop, ngayS(new Date()), Q.xem); } // cô xem trước ngay trên máy cô
  if (MC) { const r = await (await fetch(MC, { method: 'POST', body: JSON.stringify({ viec: 'trang', lop: Q.lop, k: Q.k }) })).json(); if (!r.ok && r.code !== 'LOP') throw 0; NOI = r.ok; return r.ok ? r.trang : null; }
  // chưa nối máy chủ: chạy thử với data.json
  if (!window.chuyenSoCu) await new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'du-lieu-cu.js?v=2'; s.onload = ok; s.onerror = loi; document.head.append(s); });
  const f = await fetch('data.json?t=' + Date.now()); const nay = ngayS(new Date()); return trangLop(chuyenSoCu(await f.json(), nay), Q.lop, nay);
}
async function batDau() {
  docLink(); Object.assign(H, { buoc: 'tai', con: null, bu: {}, moBu: false, moLich: false, q: '', cach: false, loi: '', anh: '', sua: false, L: null }); clearTimeout(henHoi);
  if (!Q.lop) { if (M.con.length === 1) { history.replaceState(null, '', duongDan(M.con[0].lop, M.con[0].ma)); return batDau(); } H.buoc = 'nha'; return veP(); }
  const cu = !Q.xem && M.dem[Q.lop + '-' + Q.k]; if (cu) nhanTrang(cu); else { H.buoc = 'tai'; veP(); }
  const k = Q.lop + Q.k + Q.con; let L; try { L = await layTrang(); } catch (e) { if (!H.L) { H.loi = 'mang'; veP(); } return; }
  if (k !== Q.lop + Q.k + Q.con) return; if (!L) { if (!Q.xem) { M.dem = {}; nho(); } H.L = null; H.loi = 'lop'; H.buoc = 'tai'; return veP(); }
  if (!Q.xem) { M.dem = { [Q.lop + '-' + Q.k]: L }; nho(); } nhanTrang(L);
}
// lớp thu gộp hai tháng: cộng số buổi của tháng gộp vào từng em, một lần
function gopThang(L) {
  const G = L.gop; if (!G) return; delete L.gop; L.gopYm = G.ym; L.b = [...G.b, ...L.b];
  for (const e of L.em) { const g = G.em.find(x => x.ma === e.ma) || { tt: '-'.repeat(G.b.length), n: 0, da: 0, con: 0, phi: e.phi }; e.tach = [G.ym, g.con, g.phi]; e.tt = g.tt + e.tt; e.n += g.n; e.da += g.da; e.con += g.con; e.cu = e.cu.filter(([ym]) => ym !== G.ym); }
}
const cacThang = (L, nam) => L.gopYm ? `tháng ${+L.gopYm.slice(5)} và tháng ${+L.ym.slice(5)}` : nam ? thangChu(L.ym) : `tháng ${+L.ym.slice(5)}`;
function nhanTrang(L) {
  gopThang(L);
  H.L = L; L.em.sort(theoTen); const cua = M.con.filter(c => c.lop === L.lop.vt && L.em.some(e => e.ma === c.ma)), ma = Q.con || (cua.length === 1 && !Q.ds ? cua[0].ma : ''), e = ma && L.em.find(e => e.ma === ma);
  if (!e) { if (H.buoc === 'tai') H.buoc = 'ten'; return veP(); }
  if (!H.con) { H.con = e.ma; H.n = e.con; H.buoc = 'buoi'; if (!Q.xem) { nhoCon(L, e); if (!Q.con) history.replaceState(null, '', duongDan(Q.lop, e.ma)); } }
  else { if (H.con !== e.ma) return; H.n = H.sua ? Math.min(H.n, e.con) : e.con; }
  if (location.hash) history.replaceState(null, '', duongDan(Q.lop, e.ma)); veP();
}
function nhoCon(L, e) { M.con = [{ lop: L.lop.vt, k: Q.k, ma: e.ma, ten: e.ten, tenLop: L.lop.ten }, ...M.con.filter(c => c.lop !== L.lop.vt || c.ma !== e.ma)].slice(0, 8); nho(); document.title = 'Học phí ' + e.ten; const t = $('meta[name=apple-mobile-web-app-title]'); if (t) t.content = 'Học phí ' + e.ten.split(' ').pop(); }

const emNay = () => H.L.em.find(e => e.ma === H.con);
function tinh() {
  const x = emNay(), [gy, gn, gp] = x.tach || ['', 0, 0], g = Math.min(H.n, gn), muc = [{ ym: H.L.ym, n: H.n - g, phi: x.phi }, { ym: gy, n: g, phi: gp }, ...x.cu.map(([ym, , phi]) => ({ ym, n: H.bu[ym] || 0, phi }))].filter(m => m.n);
  return { x, muc, tong: muc.reduce((a, m) => a + m.n, 0), tien: muc.reduce((a, m) => a + m.n * m.phi, 0), nd: noiDung(x.ma, x.ten, H.L.lop.vt, muc) };
}
function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`; return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Mã QR chuyển khoản"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path d="${d}" fill="#0b1533"/></svg>`; }
const dau = (t, lui, phu = 'Lớp Văn cô Thảo') => `<header class="pd">${lui ? `<button data-p="${lui}" aria-label="Quay lại">${IC.trai}</button>` : ''}<div><b>${t}</b><span>${phu}</span></div></header>${Q.xem ? `<p class="xemtruoc">Bản xem trước ${thangChu(Q.xem)}</p>` : ''}`;
const buocSo = (a, v, max, k = '') => `<div class="bs"><button data-p="${a}" data-k="${k}|-1" ${v <= 0 ? 'disabled' : ''} aria-label="Bớt 1 buổi">−</button><b>${v}<small>buổi</small></b><button data-p="${a}" data-k="${k}|1" ${v >= max ? 'disabled' : ''} aria-label="Thêm 1 buổi">+</button></div>`;
const lichL = () => H.L.lop.lich.map(l => `${THU_CHU[l.d]} ${l.s}`).join(', ');
const luuTrang = () => { if (DA_LUU || !DT || Q.xem) return ''; const b = TRONG_APP ? [`Các bác bấm dấu ba chấm ở góc trên rồi chọn Mở bằng ${IOS ? 'Safari' : 'trình duyệt'} ạ.`, IOS ? 'Bấm nút Chia sẻ, chọn Thêm vào MH chính ạ.' : 'Bấm dấu ba chấm, chọn Thêm vào màn hình chính ạ.'] : IOS ? ['Các bác bấm nút Chia sẻ của Safari ạ.', 'Chọn Thêm vào MH chính, rồi bấm Thêm ạ.'] : ['Các bác bấm dấu ba chấm của trình duyệt ạ.', 'Chọn Thêm vào màn hình chính ạ.'];
  return `<div class="goiy"><b>Lưu trang của con ra màn hình chính</b><br>Tháng sau các bác mở lên là thấy ngay học phí của con.${H.cach ? `<ol class="buoccai">${b.map(x => `<li>${x}</li>`).join('')}</ol>` : '<br><button data-p="cach">Xem cách lưu</button>'}</div>`; };

const MAN = {
  tai: () => dau('Học phí', '') + `<div class="pm giua">${H.loi === 'lop' ? '<h1>Link lớp chưa đúng</h1><p>Các bác mở link mới nhất cô gửi trong nhóm Zalo của lớp giúp cô ạ.</p>' : H.loi ? '<h1>Chưa tải được trang</h1><p>Các bác kiểm tra mạng rồi thử lại giúp cô nhé.</p><button class="nut to" data-p="thulai">Thử lại</button>' : '<div class="quay"></div><p>Đang mở trang của lớp</p>'}</div>`,
  nha: () => dau('Học phí', '') + `<div class="pm">${M.con.length ? `<h1>Các bác chọn tên con ạ</h1>${cuaNha()}` : '<div class="giua"><h1>Kính chào các bác</h1><p>Các bác mở link hoặc quét mã QR trong nhóm Zalo của lớp giúp cô nhé.</p></div>'}</div>`,
  ten: () => { const L = H.L, em = L.em.filter(e => khop(e.ten, H.q)), nha = M.con.filter(c => c.lop === L.lop.vt && L.em.some(e => e.ma === c.ma)).map(c => c.ma), xep = [...em.filter(e => nha.includes(e.ma)), ...em.filter(e => !nha.includes(e.ma))];
    return dau('Lớp Văn cô Thảo', '', esc(L.lop.ten)) + `<div class="pm"><h1>${esc(L.lop.ten)}</h1><p>${lichL()}. Học phí ${cacThang(L, 1)}.</p><p class="moi">Mời các bác chọn tên con ạ.</p><label class="tim">${IC.tim}<input id="phq" type="search" autocomplete="off" placeholder="Tìm tên con" value="${esc(H.q)}" aria-label="Tìm tên con"></label><div class="dsten">${xep.map(e => `<button data-p="chon" data-k="${e.ma}">${esc(e.ten)}${IC.phai}</button>`).join('') || '<p class="trong">Chưa tìm thấy tên con. Các bác nhắn cô Thảo giúp cô nhé.</p>'}</div></div>`; },
  buoi: () => {
    const { x, tong, tien } = tinh(), L = H.L, t = cacThang(L), nghi = [...x.tt].filter(c => c === 'n').length, vang = [...x.tt].filter(c => c === 'v').length;
    return dau(esc(x.ten), 've', `${esc(L.lop.ten)}, học phí ${cacThang(L, 1)}`) + `<div class="pm">${x.con || tong ? `<div class="tong"><span>Tổng học phí</span><b class="tienlon">${vnd(tien)}</b></div>` : ''}
      <h2>${!x.con ? `Học phí ${t}` : x.tach ? `Số buổi đóng gộp<small>${hoa(t)}</small>` : `Số buổi đóng ${t}`}</h2>
      ${x.con ? `${buocSo('n', H.n, x.con)}${x.tach && x.tach[1] && x.tach[2] !== x.phi ? '' : `<p class="giai">${H.n} buổi × ${vnd(x.phi)}/buổi</p>`}${vang ? `<p class="giai">Con nghỉ ${vang} buổi, cô Thảo đã trừ sẵn.</p>` : ''}` : x.n ? `<div class="daxong">${IC.xong}<b>${x.phi ? `Các bác đã đóng đủ học phí cho ${x.da} buổi ạ.` : 'Tháng này con không phải đóng học phí ạ.'}</b></div>` : '<p class="giai">Tháng này con không có buổi học nào ạ.</p>'}
      ${x.cu.filter(([ym]) => H.bu[ym]).map(([ym, , phi]) => `<p class="giai">Đóng bù tháng ${+ym.slice(5)}: ${H.bu[ym]} buổi, ${vnd(H.bu[ym] * phi)}</p>`).join('')}
      <div class="dongbu"><button data-p="molich" aria-expanded="${H.moLich}"><span>${L.gopYm ? `Lịch tháng ${+L.gopYm.slice(5)}, ${+L.ym.slice(5)}` : `Lịch học ${t}`}</span>${IC.phai}</button>${H.moLich ? `<section><div class="lichcon">${L.b.map((n, i) => x.tt[i] === '-' ? '' : `<span class="${{ c: 'co', v: 'vang', n: 'nghi' }[x.tt[i]]}"><small>${THU[ngayD(n).getDay()]}</small>${ngayGon(n)}${x.tt[i] === 'c' ? '' : `<em>${x.tt[i] === 'v' ? 'con nghỉ' : 'lớp nghỉ'}</em>`}</span>`).join('')}</div>
        ${nghi ? `<p>Lớp nghỉ ${nghi} buổi, cô Thảo không tính học phí.</p>` : ''}${x.con && x.da ? `<p>Các bác đã đóng học phí cho ${x.da} buổi trước đó.</p>` : ''}</section>` : ''}</div>
      ${x.cu.length ? `<div class="dongbu lien"><button data-p="mobu" aria-expanded="${H.moBu}"><span>Đóng bù các tháng trước</span>${IC.phai}</button>${H.moBu ? x.cu.map(([ym, c]) => `<div><span>T${thangChu(ym).slice(1)}</span>${c ? buocSo('bu', H.bu[ym] || 0, c, ym) : '<b class="xanh">Đã đóng đủ</b>'}</div>`).join('') : ''}</div>` : ''}
      ${luuTrang()}</div>
    ${tong || x.con ? `<footer class="pf"><button class="nut to" data-p="ck" ${tong ? '' : 'disabled'}>Chuyển khoản</button></footer>` : ''}`;
  },
  qr: () => { const { x, tien, nd } = tinh(), tk = H.L.tk, b = NH.find(n => n[0] === M.nh);
    return dau(esc(x.ten), 'luibuoi') + `<div class="pm giua"><b class="tienlon">${vnd(tien)}</b><p class="nhan2"><b>${esc(tk.ten)}</b>${esc(tk.nganHang)} ${esc(tk.so)}</p><div class="qr">${qrSvg(vietQR(tk, tien, nd))}</div><p class="nd"><small>Nội dung chuyển khoản</small>${esc(nd)}</p>
    ${!DT ? '<p class="giai">Các bác mở app ngân hàng trên điện thoại, chọn Quét QR rồi quét mã này. Số tiền và nội dung chuyển khoản sẽ tự hiện ra.</p><button class="nut vien nho" data-p="luuqr">Lưu ảnh QR</button></div>'
      : !b ? `<h2>Ngân hàng của các bác</h2><p class="giai">Mời các bác chọn ngân hàng để mở app. Máy sẽ nhớ lựa chọn này cho lần sau.</p><div class="nhs">${NH.map(([k, t]) => `<button data-p="nh" data-k="${k}">${t}</button>`).join('')}</div></div>` : cachCK(b)}`; },
  cho: () => { const { x, tien } = tinh(); return dau(esc(x.ten), 'luiqr') + `<div class="pm giua"><b class="tienlon">${vnd(tien)}</b><div class="quay"></div><h1>Đang chờ xác nhận</h1><p>Ngân hàng thường xác nhận trong 1 đến 2 phút.<br>Các bác có thể đóng trang này ạ.</p><button class="nut vien nho" data-p="luiqr">Xem lại mã QR</button></div>`; },
  xong: () => { const p = H.bien, x = emNay(); return dau(esc(x.ten)) + `<div class="pm giua"><div class="tich">${IC.xong}</div><b class="tienlon xanh">${vnd(p.tien)}</b><h1>Đã nhận học phí</h1><div class="bien"><dl><dt>Học sinh</dt><dd>${esc(x.ten)}</dd><dt>Lớp</dt><dd>${esc(H.L.lop.ten)} (${H.L.lop.vt})</dd>${p.muc.filter(m => m.n).map(m => `<dt>Số buổi tháng ${+m.ym.slice(5)}</dt><dd>${m.n}</dd>`).join('')}<dt>Giờ nhận</dt><dd>${p.gio}, ${ngayGon(p.ngay)}</dd></dl></div><p>Cô Thảo cảm ơn các bác ạ!</p>${luuTrang()}<button class="nut vien to" data-p="ve">Chọn con khác</button></div>`; },
};
// ba bước trên điện thoại. Android lưu ảnh rồi mở app trong một lần bấm; iPhone phải qua bảng Chia sẻ; trong Zalo không lưu được ảnh thì chụp màn hình
function cachCK([k, t, tu]) {
  const la = k === 'khac', b1 = TRONG_APP ? 'Chụp lại màn hình này để giữ mã QR.' : IOS ? 'Bấm Lưu ảnh QR, rồi chọn Lưu hình ảnh.' : la ? 'Bấm Lưu ảnh QR để lưu ảnh vào máy.' : 'Bấm nút bên dưới để lưu ảnh mã QR và mở app ngân hàng.';
  const b = [b1, la ? 'Mở app ngân hàng của mình, chọn Quét QR.' : `Đăng nhập app ${t}, chọn Quét QR.`, `Bấm biểu tượng ảnh, chọn ảnh vừa ${TRONG_APP ? 'chụp' : 'lưu'}. Số tiền và nội dung chuyển khoản sẽ tự hiện ra.`];
  const luu = `<button class="nut to" data-p="luuqr">Lưu ảnh QR</button>`, mo = c => `<button class="nut to" data-p="moapp">${c}</button>`;
  return `<h2>Cách chuyển khoản</h2><p class="giai mocua">Các bác làm theo ba bước dưới đây giúp cô ạ.</p><ol class="buocck">${b.map((x, i) => `<li${H.luu && !i ? ' class="roi"' : ''}>${x}</li>`).join('')}</ol>${tu ? `<p class="giai">App ${t} thường tự điền số tiền và nội dung chuyển khoản. Nếu chưa thấy, làm tiếp bước 2 và 3.</p>` : ''}
    <div class="nhs haichu"><button class="chu" data-p="doinh">Đổi ngân hàng</button><button class="chu" data-p="chepstk">Chép số tài khoản</button><button class="chu" data-p="chepnd">Chép nội dung</button>${H.luu && !la ? '<button class="chu" data-p="luuqr">Lưu ảnh QR</button>' : ''}</div></div>
    ${la && TRONG_APP ? '' : `<footer class="pf">${la ? luu : TRONG_APP ? mo('Mở app ' + t) : IOS ? (H.luu ? mo('Mở app ' + t) : luu) : mo('Lưu QR, mở ' + t)}</footer>`}`;
}
const cuaNha = () => `<div class="conluu">${M.con.map(c => `<button data-p="moc" data-k="${c.lop}|${c.ma}"><span><b>${esc(c.ten)}</b>${esc(c.tenLop)}</span>${IC.phai}</button>`).join('')}</div>`;
function khop(ten, q) { q = khongDau(q).toLowerCase().trim(); if (!q) return true; const w = khongDau(ten).toLowerCase().split(/\s+/); return q.split(/\s+/).every(t => w.some(x => x.startsWith(t))) || (q.length >= 3 && w.join(' ').includes(q)) || (q.length >= 2 && !q.includes(' ') && w.map(x => x[0]).join('').includes(q)); }
function veP() {
  const a = document.activeElement, id = a && a.id, p = id && a.selectionStart, y = $('.pm', P)?.scrollTop, cu = P.dataset.buoc;
  P.innerHTML = MAN[H.buoc]() + (H.anh ? `<div class="phuanh"><div><img src="${H.anh}" alt="Ảnh mã QR học phí"><p>Nhấn giữ ảnh rồi chọn Lưu ảnh.</p><div class="doi"><a class="nut" href="${H.anh}" download="hoc-phi-${H.con}.png">Tải ảnh</a><button class="nut vien" data-p="donganh">Đóng</button></div></div></div>` : '') + '<div class="tt" aria-live="polite"></div>';
  P.dataset.buoc = H.buoc; if (cu === H.buoc && y) $('.pm', P).scrollTop = y;
  if (id && document.getElementById(id)) { const b = document.getElementById(id); b.focus({ preventScroll: true }); try { b.setSelectionRange(p, p); } catch (e) { /* bỏ qua */ } }
}
let hen; const bao = t => { const o = $('.tt', P); clearTimeout(hen); o.innerHTML = `<div class="toast"><span>${esc(t)}</span></div>`; hen = setTimeout(() => { o.innerHTML = ''; }, 4000); };
const chep = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e) { /* bỏ qua */ } a.remove(); });
// ảnh mã QR riêng của con, đủ thông tin để quét lại hoặc gửi cho người khác trong nhà
async function anhCon() {
  const { x, tien, nd, muc } = tinh(), tk = H.L.tk, q = qrcode(0, 'M'); q.addData(vietQR(tk, tien, nd)); q.make(); await document.fonts.load('700 50px "Be Vietnam Pro"').catch(() => 0);
  const n = q.getModuleCount(), W = 900, o = Math.floor(660 / n), w = o * n, x0 = (W - w) / 2, y0 = 300, v = document.createElement('canvas'), g = v.getContext('2d'); v.width = W; v.height = y0 + w + 300;
  const chu = (t, y, f, m) => { g.font = f + ' "Be Vietnam Pro", sans-serif'; g.fillStyle = m; g.fillText(t, W / 2, y, W - 60); }; g.fillStyle = '#fff'; g.fillRect(0, 0, W, v.height); g.textAlign = 'center';
  chu(x.ten, 90, '700 56px', '#1b2f78'); chu(`${H.L.lop.ten}, ${muc.map(m => `tháng ${+m.ym.slice(5)}: ${m.n} buổi`).join(', ')}`, 145, '400 30px', '#56607f'); chu(vnd(tien), 245, '700 76px', '#2346b8');
  g.fillStyle = '#0b1533'; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect(x0 + b * o, y0 + a * o, o, o);
  let y = y0 + w + 65; for (const [t, f] of [[tk.ten, '600 34px'], [`${tk.nganHang} ${tk.so}`, '400 32px'], ['Nội dung: ' + nd, '600 34px'], ['Lớp Văn cô Thảo', '400 28px']]) { chu(t, y, f, '#17224a'); y += 54; }
  return v;
}
// tên tệp có giờ phút giây: trùng tên thì điện thoại hỏi lại, làm lỡ việc mở app
const anhQR = () => anhCon().then(v => new Promise(r => v.toBlob(b => r(new File([b], `QR-hoc-phi-${H.con}-${new Date().toTimeString().slice(0, 8).replace(/:/g, '')}.png`, { type: 'image/png' })), 'image/png')));
const taiVe = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
/* ---------- chờ tiền về ---------- */
let henHoi, lanHoi = 0;
function hoiTien(ms) { clearTimeout(henHoi); if (!NOI || Q.xem || lanHoi > 90) return; henHoi = setTimeout(async () => {
  if (document.visibilityState !== 'visible' || !['qr', 'cho'].includes(H.buoc)) return; lanHoi++; const c = H.con;
  try { const r = await (await fetch(MC, { method: 'POST', body: JSON.stringify({ viec: 'hoi', lop: Q.lop, k: Q.k, con: c, sau: H.L.luc }) })).json(); if (r.ok && r.khoan && c === H.con) { H.bien = r.khoan; H.buoc = 'xong'; veP(); layTrang().then(L => { if (L) { M.dem = { [Q.lop + '-' + Q.k]: L }; nho(); } }).catch(() => {}); return; } } catch (e) { /* thử lại */ }
  hoiTien(H.buoc === 'cho' ? 6000 : 12000); }, ms); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (H.daMo && H.buoc === 'qr' && NOI && !Q.xem) { H.daMo = 0; H.buoc = 'cho'; veP(); } if (['qr', 'cho'].includes(H.buoc)) hoiTien(1500); else if (H.L && Date.now() - (H.moLuc || 0) > 6e4 && H.buoc !== 'xong') { H.moLuc = Date.now(); layTrang().then(L => { if (L) nhanTrang(L); }).catch(() => {}); } });

const B = {
  chon: k => { const L = H.L, e = L.em.find(e => e.ma === k); if (!Q.xem) nhoCon(L, e); di(duongDan(Q.lop, k)); }, ve: () => di(duongDan(Q.lop, '', 1)), moc: k => { const [l, m] = k.split('|'); di(duongDan(l, m)); },
  thulai: () => batDau(), molich: () => { H.moLich = !H.moLich; }, mobu: () => { H.moBu = !H.moBu; }, cach: () => { H.cach = true; veP(); $('.goiy', P).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return 1; },
  n: k => { H.sua = true; H.n = Math.max(0, H.n + +k.split('|')[1]); }, bu: k => { const [ym, d] = k.split('|'); H.bu[ym] = Math.max(0, (H.bu[ym] || 0) + +d); },
  ck: () => { H.buoc = 'qr'; H.luu = 0; lanHoi = 0; hoiTien(12000); }, luibuoi: () => { H.buoc = 'buoi'; }, luiqr: () => { H.buoc = 'qr'; hoiTien(12000); }, doinh: () => { M.nh = ''; nho(); }, donganh: () => { H.anh = ''; },
  chepnd: () => { chep(tinh().nd).then(() => bao('Đã chép nội dung chuyển khoản')); return 1; },
  chepstk: () => { chep(H.L.tk.so).then(() => bao('Đã chép số tài khoản')); return 1; },
  luuqr: () => { anhQR().then(async f => { if (IOS && !TRONG_APP && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); H.luu = 1; return veP(); } catch (e) { if (e.name === 'AbortError') return; } } if (!IOS && !TRONG_APP) { taiVe(f); H.luu = 1; veP(); return bao('Đã lưu ảnh QR'); } const r = new FileReader(); r.onload = () => { H.anh = r.result; H.luu = 1; veP(); }; r.readAsDataURL(f); }); return 1; },
  nh: k => { M.nh = k; nho(); veP(); const m = $('#P .pm'); if (m) m.scrollTop = 0; scrollTo(0, 0); return 1; }, // về đầu trang để thấy trọn mã QR
  moapp: () => { const { tien, nd } = tinh(), tk = H.L.tk, u = `https://dl.vietqr.io/pay?app=${M.nh}&ba=${encodeURIComponent(tk.so + '@' + (tk.ma || 'tcb'))}&am=${Math.round(tien)}&tn=${encodeURIComponent(nd)}`, mo = () => { H.daMo = Date.now(); location.href = u; };
    chep(nd); if (IOS || TRONG_APP) mo(); else anhQR().then(f => { taiVe(f); H.luu = 1; veP(); bao('Đã lưu ảnh QR'); setTimeout(mo, 1200); }).catch(mo); return 1; },
};
P.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const v = B[b.dataset.p](b.dataset.k ?? ''); if (v !== 1) veP(); });
P.addEventListener('input', e => { if (e.target.id === 'phq') { H.q = e.target.value; veP(); } });
addEventListener('popstate', batDau);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
batDau();
