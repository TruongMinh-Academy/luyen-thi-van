/* ═════════ MÁY CHỦ LỚP VĂN (Google Apps Script) ═════════
   Sổ nằm ở tab "So" của Google Sheet chứa script này: mỗi dòng một mục (bảng, khoá, giá trị JSON, phiên bản).
   App chỉ gửi phần thay đổi. Trang phụ huynh chỉ xem được đúng một lớp.
   Khoá bí mật nằm ở Thuộc tính tập lệnh, không nằm trong tệp này. */
/* ═════════ CÀI ĐẶT: chọn hàm caiDat rồi bấm Chạy. Chạy lại nhiều lần không mất dữ liệu. ═════════ */
function caiDat() {
  var ss = SpreadsheetApp.getActive(), dau = {}; dau[TAB.so] = ['bang', 'khoa', 'gia_tri', 'phien_ban', 'luc', 'nguoi']; dau[TAB.nguoi] = ['email', 'ten', 'vai', 'ngay_them']; dau[TAB.may] = ['id', 'email', 'dia_chi', 'luc']; dau[TAB.mail] = ['id', 'luc', 'ket_qua']; dau[TAB.phi] = ['Tháng']; dau[TAB.tien] = ['Ngày'];
  Object.keys(dau).forEach(function (t) { var s = ss.getSheetByName(t) || ss.insertSheet(t); if (!s.getLastRow()) s.getRange(1, 1, 1, dau[t].length).setValues([dau[t]]); if (t === TAB.so) s.getRange(1, 1, s.getMaxRows(), 3).setNumberFormat('@'); s.setFrozenRows(1); });
  var em = Session.getEffectiveUser().getEmail().toLowerCase(); if (em && !nguoi_(em)) tab_(TAB.nguoi).appendRow([em, 'Admin', 'admin', new Date()]);
  if (!bi_('KHOA_PHIEN')) dat_('KHOA_PHIEN', Utilities.getUuid() + Utilities.getUuid());
  if (!bi_('KHOA_BAO')) khoaBao_();
  if (!bi_('VAPID_BI')) { var d = EC.mod(BigInt('0x' + bamHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()))), EC.N), q = EC.nhan(d); dat_('VAPID_BI', hex_(d)); dat_('VAPID_CONG', b64_(byte_('04' + hex_(q[0]) + hex_(q[1])))); }
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'moiPhut'; })) ScriptApp.newTrigger('moiPhut').timeBased().everyMinutes(1).create();
  var mail = 'không dùng'; if (typeof Gmail !== 'undefined') mail = 'thấy ' + ((Gmail.Users.Messages.list('me', { q: 'from:' + (bi_('MAIL_TU') || 'techcombank.com.vn') + ' newer_than:30d', maxResults: 50 }).messages || []).length) + ' email ngân hàng trong 30 ngày';
  if (new Date().getTimezoneOffset() !== -420) Logger.log('CẦN ĐỔI MÚI GIỜ: vào Cài đặt dự án, mục Múi giờ, chọn (GMT+07:00) Hồ Chí Minh rồi chạy lại caiDat.');
  Logger.log('ĐÃ CÀI XONG. Người quản lý: ' + em + '. Đọc email: ' + mail + '.');
}

var TAB = { so: 'So', nguoi: 'NguoiDung', may: 'May', mail: 'Email', phi: 'Học phí', tien: 'Tiền về' };
function doGet() { return ra_({ ok: true, app: 'Lop Van' }); }
function doPost(e) { if (e.parameter && e.parameter.bao) return ra_(nhanBao_(e.parameter.bao, e.postData && e.postData.contents)); var p = {}; try { p = JSON.parse(e.postData.contents); } catch (x) { /* sai dạng */ } return ra_(xuLy_(p)); }
function ra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function xuLy_(p) {
  try {
    if (CONG[p.viec]) return CONG[p.viec](p);
    if (!RIENG[p.viec]) return { ok: false, code: 'VIEC' };
    var u = ai_(p.tk); if (!u) return { ok: false, code: 'AUTH' };
    return RIENG[p.viec](p, u);
  } catch (x) { return { ok: false, code: 'LOI', loi: 'Máy chủ đang bận. Cô thử lại sau ít phút.', ct: String(x && x.message || x) }; }
}

/* ---------- ai cũng gọi được ---------- */
var CONG = {
  trang: function (p) { // trang phụ huynh: một lớp, phải có đúng chìa khoá trong link
    var k = String(p.lop || '').toUpperCase().slice(0, 20), nay = ngayS(new Date()), c = CacheService.getScriptCache(), khoa = 'T_' + ver_() + '_' + nay + '_' + k + '_' + String(p.k || '').toUpperCase().slice(0, 12), s = c.get(khoa), t, S;
    if (s) t = JSON.parse(s); else { S = so_(); t = lopKhoa_(S, p) && trangLop(S, k, nay); if (t) { s = JSON.stringify(t); if (s.length < 95000) c.put(khoa, s, 1800); } }
    if (!t) return { ok: false, code: 'LOP' }; t.luc = Date.now(); return { ok: true, trang: t };
  },
  hoi: function (p) { // phụ huynh đang chờ: có khoản mới của đúng em, đúng lớp chưa
    var S = so_(), c = lopKhoa_(S, p), x = S.hs.filter(function (h) { return h.ma === String(p.con); })[0]; if (!c || !x) return { ok: false, code: 'LOP' };
    if (quetMail_(false)) S = so_();
    var k = S.thu.filter(function (t) { return t.hs === x.id && t.lop === c.id && t.kieu === 'ck' && t.luc > +p.sau; }).pop();
    return { ok: true, khoan: k ? { tien: k.tien, muc: k.muc, gio: k.gio, ngay: k.ngay } : null };
  },
  dnGui: function (p) {
    var em = email_(p.email), c = CacheService.getScriptCache(); if (!em) return { ok: false, loi: 'Email chưa đúng. Cô xem lại nhé.' };
    if (!nguoi_(em)) return { ok: false, loi: 'Email này chưa được thêm vào app.' };
    var h = bam_(em), n = +(c.get('g_' + h) || 0); if (n >= 5) return { ok: false, loi: 'Đã gửi nhiều mã liên tiếp. Cô thử lại sau 15 phút.' };
    var ma = String(100000 + parseInt(bam16_(Utilities.getUuid() + bi_('KHOA_PHIEN')), 16) % 900000);
    c.put('m_' + h, bam_(ma + em), 600); c.put('s_' + h, '0', 600); c.put('g_' + h, String(n + 1), 900);
    MailApp.sendEmail({ to: em, name: 'Lớp Văn cô Thảo', subject: 'Mã đăng nhập Lớp Văn: ' + ma, htmlBody: '<p>Mã đăng nhập Lớp Văn của cô:</p><p style="font-size:26px;font-weight:bold;letter-spacing:4px">' + ma + '</p><p>Mã dùng được trong 10 phút.</p>' });
    return { ok: true };
  },
  dnVai: function (p) { // bấm tên ở màn đăng nhập: gửi mã về email của người đó. Ai cũng bấm được nên giới hạn số lần
    var em = emailVai_(p.vai), c = CacheService.getScriptCache(), k = 'v_' + p.vai, n = +(c.get(k) || 0); if (!em) return { ok: false, loi: 'Chưa có email của ' + (p.vai === 'admin' ? 'Admin' : 'Cô Thảo') + ' trong app.' };
    if (n >= 10) return { ok: false, loi: 'Đã gửi nhiều mã. Thử lại sau vài giờ.' }; c.put(k, String(n + 1), 21600); return CONG.dnGui({ email: em });
  },
  dnXac: function (p) {
    var em = p.vai ? emailVai_(p.vai) : email_(p.email), c = CacheService.getScriptCache(), h = bam_(em), dung = c.get('m_' + h), n = +(c.get('s_' + h) || 0);
    if (!dung) return { ok: false, loi: 'Mã đã hết hạn. Cô lấy mã mới nhé.' }; if (n >= 5) return { ok: false, loi: 'Đã nhập sai mã nhiều lần. Cô lấy mã mới nhé.' };
    if (bam_(String(p.ma || '').trim() + em) !== dung) { c.put('s_' + h, String(n + 1), 600); return { ok: false, loi: 'Mã chưa đúng. Cô nhập lại nhé.' }; }
    c.remove('m_' + h); var u = nguoi_(em); if (!u) return { ok: false, loi: 'Email này chưa được thêm vào app.' };
    var b = Utilities.base64EncodeWebSafe(JSON.stringify({ e: em, x: Date.now() + 180 * 864e5 })); return { ok: true, tk: b + '.' + ky_(b), ng: u };
  }
};

// link lớp: ?lop=12T4-XXXXXX, sáu ký tự cuối là chìa khoá riêng của lớp. Đoán được mã lớp khác cũng không xem được
function lopKhoa_(S, p) { var c = timLop(S, p.lop); return c && c.k && c.k === String(p.k || '').toUpperCase() ? c : null; }

/* ---------- phải đăng nhập ---------- */
var RIENG = {
  // nhận thay đổi của máy, trả lại mọi thay đổi máy đó chưa có
  dongBo: function (p, u) {
    var td = p.td || [], v = +p.ver || 0;
    if (!td.length) { var nay = ver_(); return !nay ? { ok: true, rong: true, td: [], ver: 0, ng: u } : { ok: true, ver: nay, td: nay > v ? tu_(v) : [], ng: u }; }
    if (td.length > 1000) return { ok: false, code: 'NHIEU' };
    return khoa_(function () {
      var c = CacheService.getScriptCache(), r = p.rid && 'r_' + String(p.rid).slice(0, 40); // gửi lại cùng một gói thì không ghi hai lần
      if (!r || !c.get(r)) { ghi_(td, u.email); if (r) c.put(r, '1', 21600); }
      return { ok: true, ver: ver_(), td: tu_(v), ng: u };
    });
  },
  nguoi: function (p, u) {
    if (u.vai !== 'admin') return { ok: false, loi: 'Chỉ người quản lý được sửa mục này.' };
    var sh = tab_(TAB.nguoi);
    if (p.them) { var em = email_(p.them.email); if (!em) return { ok: false, loi: 'Email chưa đúng. Cô xem lại nhé.' }; if (!nguoi_(em)) sh.appendRow([em, chu_(String(p.them.ten || '').slice(0, 60)), 'user', new Date()]); }
    if (p.bot && email_(p.bot) !== u.email) { var v = sh.getDataRange().getValues(); for (var i = v.length; i > 1; i--) if (v[i - 1][0] === p.bot) sh.deleteRow(i); may_().filter(function (m) { return m.email === p.bot; }).forEach(function (m) { boMay_(m.id); }); }
    return { ok: true, ds: dsNguoi_() };
  },
  may: function (p, u) { // điện thoại nhận thông báo
    var id = p.dk ? bam_(p.dk.endpoint) : p.hoi ? bam_(p.hoi) : '';
    if (p.dk) { if (!/^https:\/\/[\w.-]+\.(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)\//.test(p.dk.endpoint)) return { ok: false, code: 'MAY' }; boMay_(id); tab_(TAB.may).appendRow([id, u.email, p.dk.endpoint, Date.now()]); }
    if (p.bo) boMay_(bam_(p.bo));
    if (p.doiBao && u.vai === 'admin') khoaBao_();
    if (p.thu) { var n = tin_([{ id: 'thu', t: 'Lớp Văn cô Thảo', n: 'Thông báo đã hoạt động.', d: '' }], u.email); return { ok: n > 0 }; }
    return { ok: true, may: id, khoa: bi_('VAPID_CONG'), baoMay: !!id && may_().some(function (m) { return m.id === id; }), mail: +bi_('MAIL_LUC') || 0, bao: +bi_('BAO_LUC') || 0, khoaBao: u.vai === 'admin' ? bi_('KHOA_BAO') || '' : '' };
  },
  tinMoi: function (p) { // máy vừa nhận tín hiệu, hỏi nội dung thông báo
    var c = CacheService.getScriptCache(), k = 'x_' + String(p.may).slice(0, 30), sau = +(c.get(k) || 0), ds = JSON.parse(bi_('TIN') || '[]').filter(function (t) { return t.luc > sau && t.luc > Date.now() - 36e5 && (!t.cho || t.cho === ai_(p.tk).email); });
    c.put(k, String(Date.now()), 21600); return { ok: true, ds: ds };
  },
  ra: function () { return { ok: true }; }
};

/* ---------- sổ ---------- */
function tab_(t) { var s = SpreadsheetApp.getActive().getSheetByName(t); if (!s) throw new Error('Thiếu tab ' + t + ', chạy lại hàm caiDat'); return s; }
function ver_() { return +(bi_('VER') || 0); }
function dong_() { var s = tab_(TAB.so), n = s.getLastRow() - 1; return n > 0 ? s.getRange(2, 1, n, 6).getValues() : []; }
function tu_(v) { return dong_().filter(function (r) { return +r[3] > v; }).map(function (r) { return { b: r[0], k: String(r[1]), v: r[2] === '' ? null : JSON.parse(r[2]) }; }); }
function so_() { // cả sổ, giữ trong bộ nhớ đệm theo phiên bản
  var c = CacheService.getScriptCache(), v = ver_(), d = c.get('S_' + v);
  if (d) { var r = []; for (var i = 0; i < +d; i++) { var x = c.get('S_' + v + '_' + i); if (x == null) { r = null; break; } r.push(x); } if (r) return JSON.parse(r.join('')); }
  var S = apDung(sTrong(), tu_(0)), s = JSON.stringify(S), n = Math.ceil(s.length / 30000);
  if (n < 40) { for (var j = 0; j < n; j++) c.put('S_' + v + '_' + j, s.slice(j * 30000, (j + 1) * 30000), 21600); c.put('S_' + v, String(n), 21600); }
  return S;
}
function khoa_(f) { var l = LockService.getScriptLock(); l.waitLock(25000); try { return f(); } finally { l.releaseLock(); } }
function ghi_(td, ai) { // gọi trong khoa_
  var s = tab_(TAB.so), d = dong_(), o = {}, v = ver_() + 1, nay = new Date(), sua = [], them = [], maCo = {};
  d.forEach(function (r, i) { o[r[0] + '|' + r[1]] = i; if (r[0] === 'hs' && r[2] !== '') maCo[JSON.parse(r[2]).ma] = r[1]; });
  td.forEach(function (t) {
    if (DANH_SACH.indexOf(t.b) < 0 && TRA_CUU.indexOf(t.b) < 0) return; var g = t.v, k = String(t.k).slice(0, 200);
    if (t.b === 'hs' && g && maCo[g.ma] && maCo[g.ma] !== k) { var m = Object.keys(maCo).reduce(function (a, b) { return Math.max(a, +b.slice(2) || 0); }, 0) + 1; g.ma = 'TM' + ('00' + m).slice(m > 999 ? -4 : -3); } // hai máy cùng thêm em mới: đổi mã em sau
    if (t.b === 'hs' && g) maCo[g.ma] = k;
    var i = o[t.b + '|' + k], cu = t.b === 'lop' && g && i != null ? (i < d.length ? d[i] : them[i - d.length])[2] : ''; if (cu && JSON.parse(cu).k) g.k = JSON.parse(cu).k; // chìa khoá lớp đã có thì không đổi: link đã gửi luôn mở được
    var r = [t.b, k, g == null ? '' : JSON.stringify(g), v, nay, ai];
    if (i == null) { o[t.b + '|' + k] = d.length + them.length; them.push(r); } else if (i >= d.length) them[i - d.length] = r; else { d[i] = r; sua.push(i); }
  });
  if (sua.length > 15) s.getRange(2, 1, d.length, 6).setValues(d); else sua.forEach(function (i) { s.getRange(i + 2, 1, 1, 6).setValues([d[i]]); });
  if (them.length) s.getRange(d.length + 2, 1, them.length, 6).setValues(them);
  dat_('VER', v);
}

/* ---------- email báo có ---------- */
// chỉ tìm thư của ngân hàng; khoản không liên quan học phí thì bỏ qua, không ghi vào sổ
// không dò riêng chữ VAN: trùng tên đệm (NGUYEN VAN A chuyen tien), sẽ ghi nhầm khoản riêng của gia đình vào sổ
var TU_KHOA = /\bTM ?\d{3}|HOC ?PHI|\bHP\b|\bHOC\b|\b(?:MON|TIEN|PHI) VAN\b|\bLOP\b/;
function chuThu_(m) {
  var html = '', chu = ''; (function di(p) { if (!p) return; if (p.body && p.body.data) { var t = Utilities.newBlob(typeof p.body.data === 'string' ? Utilities.base64DecodeWebSafe(p.body.data) : p.body.data).getDataAsString('UTF-8'); if (p.mimeType === 'text/html') html += t; else if (p.mimeType === 'text/plain') chu += t; } (p.parts || []).forEach(di); })(m.payload);
  return (chu.trim() || html).replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|tr|td|th|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, function (a, n) { return String.fromCharCode(n); }).replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
}
function docThu_(chu) { // ⇒ { tien, nd } khi là tiền vào, null khi không phải
  var k = khongDau(chu).toUpperCase(), so = '(\\d{1,3}(?:[.,]\\d{3})+|\\d{4,9})(?:[.,]00)?(?![.,\\d])', m = k.match(new RegExp('\\+ ?(?:VND ?)?' + so)), tien = 0;
  if (!m && /GHI CO|BAO CO|TIEN VAO|NHAN DUOC|NHAN TIEN|(?:VUA|DA) NHAN|DUOC CONG|CREDIT|RECEIVED/.test(k) && !/GHI NO|TIEN RA|CHUYEN THANH CONG|DEBIT/.test(k)) m = k.match(new RegExp('(?:NHAN|SO TIEN|AMOUNT|PHAT SINH|GIAO DICH|PS|VND)[^\\d+\\-\\n]{0,30}\\n?[^\\d\\-\\n]{0,10}' + so));
  if (m) tien = +m[1].replace(/\D/g, ''); if (!tien) return null;
  var n = k.match(/(?:NOI DUNG(?: GIAO DICH| CHUYEN KHOAN| THANH TOAN)?|DIEN GIAI|DESCRIPTION|DETAILS?|REMARKS?|\bND)\b[ :.\n]*([^\n]+)/), t = k.match(/TM ?\d{3,4}[^\n]*/);
  return { tien: tien, nd: (t ? t[0] : n ? n[1] : '').trim().slice(0, 120) };
}
function quetMail_(ep) { // true = có khoản mới. Phụ huynh đang chờ cũng gọi, tối đa 10 giây một lần
  var c = CacheService.getScriptCache(); if (!ep && c.get('quet')) return false; c.put('quet', '1', 10); if (typeof Gmail === 'undefined' || bi_('BAO_LUC')) return false; // điện thoại đã báo thì thôi đọc email, tránh ghi hai lần
  var l = LockService.getScriptLock(); if (!l.tryLock(ep ? 20000 : 500)) return false;
  try {
    var ds = Gmail.Users.Messages.list('me', { q: 'from:' + (bi_('MAIL_TU') || 'techcombank.com.vn') + ' newer_than:3d', maxResults: 30 }).messages || []; dat_('MAIL_LUC', Date.now());
    var s = tab_(TAB.mail), n = s.getLastRow() - 1, co = {}; if (n > 0) s.getRange(Math.max(2, n - 498), 1, Math.min(n, 500), 1).getValues().forEach(function (r) { co[r[0]] = 1; });
    var moi = ds.filter(function (m) { return !co[m.id]; }).reverse(); if (!moi.length) return false;
    var S = so_(), td = [], tin = [];
    moi.forEach(function (m) {
      var t = Gmail.Users.Messages.get('me', m.id, { format: 'full' }), h = {}, g = new Date(+t.internalDate), r, kq = 'Không phải tiền về'; (t.payload.headers || []).forEach(function (x) { h[x.name.toLowerCase()] = x.value; });
      var that = !h['authentication-results'] || /(dkim|spf)=pass/i.test(h['authentication-results']); // thư giả mạo ngân hàng thì không ghi
      if (!that) kq = 'Email không xác thực'; else if ((r = docThu_(chuThu_(t)))) kq = tienVe_(S, r, 'g' + m.id, g, td, tin);
      s.appendRow([m.id, g, kq]);
    });
    if (td.length) { ghi_(td, 'email'); tin_(tin); } return td.length > 0;
  } finally { l.releaseLock(); }
}
function tienVe_(S, r, id, g, td, tin) { // thêm khoản vào td, tin; trả về dòng nhật ký
  if (!docNoiDung(S, r.nd, ngayS(g)) && !TU_KHOA.test(r.nd)) return 'Khoản khác, không ghi vào sổ';
  taoKhoan(S, { id: id, ngay: ngayS(g), gio: haiSo(g.getHours()) + ':' + haiSo(g.getMinutes()), tien: r.tien, nd: r.nd, luc: Date.now() }).forEach(function (p) { S.thu.push(p); td.push({ b: 'thu', k: p.id, v: p }); });
  tin.push(tinTien_(S, S.thu[S.thu.length - 1], r.tien)); return 'Đã ghi';
}

/* ---------- điện thoại chuyển tiếp thông báo của app ngân hàng ---------- */
// địa chỉ nhận: <địa chỉ máy chủ>?bao=<khoá>, thân là nguyên văn thông báo. Khoá này chỉ gửi vào được, không xem được sổ
function khoaBao_() { dat_('KHOA_BAO', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40)); }
function nhanBao_(khoa, chu) {
  var dung = bi_('KHOA_BAO'); if (!dung || bam_(khoa) !== bam_(dung)) return { ok: false, code: 'AUTH' };
  chu = String(chu || '').slice(0, 2000).trim(); try { if (/[ÃÄÆá][\u0080-\u00bf]/.test(chu)) chu = decodeURIComponent(escape(chu)); } catch (x) { /* giữ nguyên */ } // máy gửi không ghi kiểu chữ thì tiếng Việt bị vỡ
  var k = khongDau(chu).toUpperCase(), c = CacheService.getScriptCache(), g = new Date(), kq = 'Không phải tiền về';
  return khoa_(function () {
    dat_('BAO_LUC', Date.now()); var r = docThu_(chu); if (r && !/TM ?\d{3}/.test(k) && !/SO DU|NOI DUNG|\bND\b|\bTK\b|TAI KHOAN ?[:\d*X]/.test(k)) r = null; if (!r) return { ok: true, kq: kq }; // tin khuyến mại, tiền ra: không ghi lại gì
    var s = tab_(TAB.mail), n = s.getLastRow() - 1, id = 'd' + bam16_(chu), roi = 'Đã nhận trước đó';
    if (/SO DU|BALANCE|\d{1,2}:\d{2}/.test(k)) { if (n > 0 && s.getRange(Math.max(2, n - 498), 1, Math.min(n, 500), 1).getValues().some(function (x) { return x[0] === id; })) return { ok: true, kq: roi }; }
    else { if (c.get(id)) return { ok: true, kq: roi }; c.put(id, '1', 600); id += Date.now().toString(36); } // không có số dư hay giờ để phân biệt: chỉ coi là lặp trong 10 phút
    if (!r.nd) r.nd = (k.split('\n').filter(function (d) { return d.trim() && !/SO DU|SO TIEN|TAI KHOAN|BIEN DONG|\bTK\b|\+/.test(d); }).pop() || '').trim().slice(0, 120); // nội dung không có nhãn đứng trước
    var td = [], tin = []; kq = tienVe_(so_(), r, id, g, td, tin); if (td.length) { ghi_(td, 'dien thoai'); tin_(tin); }
    s.appendRow([id, g, kq]); return { ok: true, kq: kq };
  });
}
function tinTien_(S, p, tien) {
  var x = S.hs.filter(function (h) { return h.id === p.hs; })[0], c = lopCua(S, p.lop);
  return { id: p.id, t: '+' + tienChu(tien), n: x ? x.ten + ', ' + c.ten + ' ' + maLop(c) + '. ' + p.muc.map(function (m) { return 'Tháng ' + +m.ym.slice(5) + ': ' + m.n + ' buổi'; }).join(', ') + (p.xem ? '. Cần xem' : '') : 'Chưa rõ của học sinh nào. Nội dung: ' + p.nd, d: 'tien-ve' };
}

/* ---------- chạy mỗi phút ---------- */
function moiPhut() {
  var g = new Date(), h = g.getHours(); if (h < 6 || h >= 23) return; try { quetMail_(true); } catch (x) { console.error('Đọc email: ' + x); }
  if (!ver_()) return; try { nhacLop_(g); } catch (x) { console.error('Nhắc lớp: ' + x); }
  if (g.getMinutes() === 5 && bi_('VER_BANG') !== String(ver_())) try { xuatBang(); } catch (x) { console.error('Xuất bảng: ' + x); }
}
function nhacLop_(g) {
  var S = so_(); if (!S.cd.nhac) return; var n = ngayS(g), c = CacheService.getScriptCache(), phut = g.getHours() * 60 + g.getMinutes();
  var tin = S.lop.filter(dangMo).map(function (l) { var b = buoiThang(S, l.id, n.slice(0, 7)).filter(function (b) { return b.ngay === n && !b.nghi; })[0]; if (!b) return null; var a = b.s.split(':'), d = phut - (+a[0] * 60 + +a[1]), k = 'n_' + l.id + n; if (d < 0 || d > 4 || c.get(k)) return null; c.put(k, '1', 3600); return { id: k, t: 'Điểm danh ' + l.ten, n: b.s + ', ' + trongLop(S, l.id).length + ' em. Cô chọn các em nghỉ nếu có.', d: 'diem-danh' }; }).filter(Boolean);
  if (tin.length) tin_(tin);
}
// bảng để xem và in trên Google Sheet; sửa ở đây không vào app
function xuatBang() {
  var S = so_(), ym = ngayS(new Date()).slice(0, 7), d = [['Tháng', 'Lớp', 'Mã', 'Học sinh', 'Buổi tính tiền', 'Em nghỉ', 'Học phí/buổi', 'Phải đóng', 'Đã đóng', 'Còn lại']];
  [ym, congThang(ym, -1), congThang(ym, -2)].forEach(function (t) { S.lop.filter(dangMo).forEach(function (c) { emThang(S, c.id, t).forEach(function (x) { var k = soBuoi(S, x, c.id, t); if (k.b.length) d.push([t, maLop(c), x.ma, chu_(x.ten), k.n, k.vang.length, k.phi, k.n * k.phi, Math.min(k.da, k.n) * k.phi, k.con * k.phi]); }); }); });
  var e = [['Ngày', 'Giờ', 'Số tiền', 'Học sinh', 'Lớp', 'Số buổi', 'Hình thức', 'Nội dung']]; S.thu.slice().reverse().forEach(function (p) { var x = S.hs.filter(function (h) { return h.id === p.hs; })[0], c = lopCua(S, p.lop); e.push([p.ngay, p.gio, p.tien, x ? chu_(x.ten) : 'Chưa rõ', c ? maLop(c) : '', p.muc.map(function (m) { return 'T' + +m.ym.slice(5) + ': ' + m.n; }).join(', '), p.kieu === 'tm' ? 'Tiền mặt' : 'Chuyển khoản', chu_(p.nd || '')]); });
  [[TAB.phi, d], [TAB.tien, e]].forEach(function (o) { var s = tab_(o[0]); s.clearContents(); s.getRange(1, 1, o[1].length, o[1][0].length).setValues(o[1]); }); dat_('VER_BANG', ver_());
}

/* ---------- thông báo đẩy (Web Push, không mang nội dung) ---------- */
function may_() { var v = tab_(TAB.may).getDataRange().getValues(); return v.slice(1).filter(function (r) { return r[0]; }).map(function (r) { return { id: r[0], email: r[1], url: r[2] }; }); }
function boMay_(id) { var s = tab_(TAB.may), v = s.getDataRange().getValues(); for (var i = v.length; i > 1; i--) if (v[i - 1][0] === id) s.deleteRow(i); }
function tin_(ds, cho) {
  var cu = JSON.parse(bi_('TIN') || '[]'), nay = Date.now(); dat_('TIN', JSON.stringify(cu.concat(ds.map(function (t) { return { id: t.id, t: t.t, n: t.n.slice(0, 180), d: t.d, luc: nay, cho: cho }; })).slice(-12)));
  var n = 0; may_().filter(function (m) { return !cho || m.email === cho; }).forEach(function (m) { try { var r = UrlFetchApp.fetch(m.url, { method: 'post', muteHttpExceptions: true, headers: { TTL: '3600', Urgency: 'high', Authorization: vapid_(m.url.match(/^https:\/\/[^/]+/)[0]) } }).getResponseCode(); if (r === 404 || r === 410) boMay_(m.id); else if (r < 300) n++; else console.error('Đẩy thông báo: ' + r); } catch (x) { console.error('Đẩy thông báo: ' + x); } });
  return n;
}
function vapid_(aud) {
  var c = CacheService.getScriptCache(), k = 'v_' + bam_(aud), s = c.get(k); if (s) return s;
  var b = function (o) { return b64_(JSON.stringify(o)); }, t = b({ typ: 'JWT', alg: 'ES256' }) + '.' + b({ aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://truongminh-academy.github.io' });
  s = 'vapid t=' + t + '.' + b64_(kyP256_(t, BigInt('0x' + bi_('VAPID_BI')))) + ', k=' + bi_('VAPID_CONG'); c.put(k, s, 21600); return s;
}
// chữ ký ES256 (đường cong P-256) viết bằng BigInt vì Apps Script không có sẵn
var EC = (function () {
  var P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), O = BigInt(0), I = BigInt(1), H = BigInt(2), B = BigInt(3), G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
  function mod(a, m) { a %= m; return a < O ? a + m : a; }
  function dao(a, m) { var r = [mod(a, m), m], s = [I, O]; while (r[1] > O) { var q = r[0] / r[1]; r = [r[1], r[0] - q * r[1]]; s = [s[1], s[0] - q * s[1]]; } return mod(s[0], m); }
  function doi(p) { if (!p || p[1] === O) return null; var x = p[0], y = p[1], z = p[2], y2 = mod(y * y, P), s = mod(BigInt(4) * x * y2, P), z2 = mod(z * z, P), m = mod(B * (x - z2) * (x + z2), P), x3 = mod(m * m - H * s, P); return [x3, mod(m * (s - x3) - BigInt(8) * y2 * y2, P), mod(H * y * z, P)]; }
  function cong(p, q) { if (!p) return q; if (!q) return p; var a = mod(p[2] * p[2], P), b = mod(q[2] * q[2], P), u1 = mod(p[0] * b, P), u2 = mod(q[0] * a, P), s1 = mod(p[1] * b * q[2], P), s2 = mod(q[1] * a * p[2], P); if (u1 === u2) return s1 === s2 ? doi(p) : null; var h = mod(u2 - u1, P), r = mod(s2 - s1, P), h2 = mod(h * h, P), h3 = mod(h * h2, P), v = mod(u1 * h2, P), x = mod(r * r - h3 - H * v, P); return [x, mod(r * (v - x) - s1 * h3, P), mod(h * p[2] * q[2], P)]; }
  function nhan(k) { var r = null, q = [G[0], G[1], I]; while (k > O) { if (k & I) r = cong(r, q); q = doi(q); k >>= I; } var z = dao(r[2], P), z2 = mod(z * z, P); return [mod(r[0] * z2, P), mod(r[1] * z2 * z, P)]; }
  return { N: N, mod: mod, dao: dao, nhan: nhan };
})();
function hex_(n) { var s = n.toString(16); while (s.length < 64) s = '0' + s; return s; }
function byte_(h) { var r = []; for (var i = 0; i < h.length; i += 2) { var b = parseInt(h.substr(i, 2), 16); r.push(b > 127 ? b - 256 : b); } return r; }
function bamHex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function kyP256_(t, d) {
  var z = BigInt('0x' + bamHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t))), k, r, s, i = 0;
  do { k = EC.mod(BigInt('0x' + bamHex_(Utilities.computeHmacSha256Signature(t + '|' + (i++) + '|' + Utilities.getUuid(), hex_(d)))), EC.N); r = EC.mod(EC.nhan(k)[0], EC.N); s = EC.mod(EC.dao(k, EC.N) * (z + r * d), EC.N); } while (r === BigInt(0) || s === BigInt(0));
  return byte_(hex_(r) + hex_(s));
}

/* ---------- phiên, người dùng, tiện ích ---------- */
function ai_(tk) { var a = String(tk || '').split('.'); if (a.length !== 2 || ky_(a[0]) !== a[1]) return null; var o; try { o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(a[0])).getDataAsString()); } catch (x) { return null; } return o.x > Date.now() ? nguoi_(o.e) : null; }
function ky_(s) { return b64_(Utilities.computeHmacSha256Signature(s, bi_('KHOA_PHIEN') || Utilities.getUuid())); }
function dsNguoi_() { return tab_(TAB.nguoi).getDataRange().getValues().slice(1).filter(function (r) { return r[0]; }).map(function (r) { return { email: String(r[0]).toLowerCase(), ten: r[1], vai: r[2] }; }); }
function emailVai_(v) { var u = dsNguoi_().filter(function (u) { return v === 'admin' ? u.vai === 'admin' : v === 'co' && u.ten === 'Cô Thảo'; })[0]; return u ? u.email : ''; } // thêm người tên "Cô Thảo" trong mục Người dùng là nút Cô Thảo dùng được
function nguoi_(em) { return dsNguoi_().filter(function (u) { return u.email === em; })[0] || null; }
function email_(e) { e = String(e || '').trim().toLowerCase(); return /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(e) ? e : ''; }
function chu_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; } // không để chữ người nhập thành công thức
function bi_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function dat_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }
function b64_(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); }
function bam_(s) { return b64_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))).slice(0, 24); }
function bam16_(s) { return bamHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))).slice(0, 12); }

/* Xem app đọc 10 thư ngân hàng gần nhất ra sao (kết quả ở Nhật ký thực thi, không ghi vào sổ). */
function thuDocEmail() {
  if (typeof Gmail === 'undefined') return Logger.log('Chưa bật dịch vụ Gmail.');
  (Gmail.Users.Messages.list('me', { q: 'from:' + (bi_('MAIL_TU') || 'techcombank.com.vn') + ' newer_than:60d', maxResults: 10 }).messages || []).forEach(function (m) { var r = docThu_(chuThu_(Gmail.Users.Messages.get('me', m.id, { format: 'full' }))); Logger.log(r ? 'Tiền về ' + tienChu(r.tien) + ' | ' + r.nd : 'Không phải tiền về'); });
}


/* ═════════ PHÉP TÍNH DÙNG CHUNG (chép từ chung.js, không sửa ở đây) ═════════ */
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
