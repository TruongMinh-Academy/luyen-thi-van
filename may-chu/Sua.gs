/* Phần bổ sung cho Mã.gs. Mỗi lớp chỉ mở được bằng link có chìa khoá riêng; đăng nhập bằng cách chọn tên; lớp thu gộp hai tháng; ghi mọi khoản tiền vào. */
(function (cu, cuGhi, cuDoc) {
  var EMAIL_CO = '@@CO@@'; // chỉ điền trong Apps Script, không ghi vào kho công khai
  function themTen() { // ghi tên Admin và Cô Thảo vào tab NguoiDung, chỉ một lần
    if (bi_('VAI_2') || EMAIL_CO.indexOf('@@') === 0) return;
    khoa_(function () {
      var s = tab_(TAB.nguoi), v = s.getDataRange().getValues(), co = false;
      for (var i = 1; i < v.length; i++) { if (v[i][2] === 'admin') s.getRange(i + 1, 2).setValue('Admin'); else if (String(v[i][0]).toLowerCase() === EMAIL_CO) { s.getRange(i + 1, 2).setValue('Cô Thảo'); co = true; } }
      if (!co) s.appendRow([EMAIL_CO, 'Cô Thảo', 'user', new Date()]);
      dat_('VAI_2', 1);
    });
  }
  function emailVai(v) { var u = dsNguoi_().filter(function (u) { return v === 'admin' ? u.vai === 'admin' : v === 'co' && u.ten === 'Cô Thảo'; })[0]; return u ? u.email : ''; }
  xuLy_ = function (p) {
    var c;
    try {
      if (/^(dnVai|dnXac|dongBo|nguoi)$/.test(p.viec)) themTen();
      if (p.viec === 'dnVai' || (p.viec === 'dnXac' && p.vai)) {
        var em = emailVai(p.vai); if (!em) return { ok: false, loi: 'Chưa có email của ' + (p.vai === 'admin' ? 'Admin' : 'Cô Thảo') + ' trong app.' };
        if (p.viec === 'dnXac') return cu({ viec: 'dnXac', email: em, ma: p.ma });
        var b = CacheService.getScriptCache(), k = 'v_' + p.vai, n = +(b.get(k) || 0); if (n >= 10) return { ok: false, loi: 'Đã gửi nhiều mã. Thử lại sau vài giờ.' };
        b.put(k, String(n + 1), 21600); return cu({ viec: 'dnGui', email: em });
      }
      if (p.viec === 'trang' || p.viec === 'hoi') { c = timLop(so_(), p.lop); if (!c || !c.k || c.k !== String(p.k || '').toUpperCase()) return { ok: false, code: 'LOP' }; }
    } catch (x) { return { ok: false, code: 'LOI' }; }
    var r = cu(p), g = r.trang && !r.trang.gop && (c.gop || {})[r.trang.ym]; if (g) r.trang.gop = trangLop(so_(), p.lop, r.trang.ym + '-01', g); // lớp thu gộp hai tháng
    [r.trang, r.trang && r.trang.gop].forEach(function (t) { if (t) t.em.forEach(function (e) { e.khac = []; }); }); return r;
  };
  ghi_ = function (td, ai) { // chìa khoá lớp đã có thì giữ nguyên
    var S; td.forEach(function (t) { if (t.b !== 'lop' || !t.v) return; S = S || so_(); var c = S.lop.filter(function (x) { return x.id === t.k; })[0]; if (c && c.k) t.v.k = c.k; });
    return cuGhi(td, ai);
  };
  docThu_ = function (chu) { // app Techcombank: nội dung đứng sau số dư, không có nhãn
    var r = cuDoc(chu), s = r && !r.nd && khongDau(chu).toUpperCase().match(/SO DU ?:? ?(?:VND ?)?[\d.,]+(?: ?(?:VND|D)\b)?[\s.,;]*([\s\S]+)/);
    if (s) r.nd = s[1].replace(/\s+/g, ' ').trim().slice(0, 160); return r;
  };
  tienVe_ = function (S, r, id, g, td, tin) { // tài khoản chỉ nhận học phí: khoản nào cũng ghi, chưa rõ của học sinh nào thì vào mục Cần xác định
    taoKhoan(S, { id: id, ngay: ngayS(g), gio: haiSo(g.getHours()) + ':' + haiSo(g.getMinutes()), tien: r.tien, nd: r.nd, luc: Date.now() }).forEach(function (p) { S.thu.push(p); td.push({ b: 'thu', k: p.id, v: p }); });
    tin.push(tinTien_(S, S.thu[S.thu.length - 1], r.tien)); return 'Đã ghi';
  };
})(xuLy_, ghi_, docThu_);
