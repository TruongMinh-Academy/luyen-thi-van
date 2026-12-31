// Mỗi lớp một chìa khoá trong link (31/12/2026). Dán vào một tệp mới, đứng sau Code.gs
if (typeof CONG === 'object') {
  var cuTrang_ = CONG.trang, cuHoi_ = CONG.hoi, cuGhi_ = ghi_;
  var dungKhoa_ = function (p) { var c = timLop(so_(), p.lop); return !!(c && c.k && c.k === String(p.k || '').toUpperCase()); };
  CONG.trang = function (p) {
    var r = dungKhoa_(p) ? cuTrang_(p) : { ok: false, code: 'LOP' };
    if (r.trang) r.trang.em.forEach(function (e) { e.khac = []; });
    return r;
  };
  CONG.hoi = function (p) { return dungKhoa_(p) ? cuHoi_(p) : { ok: false, code: 'LOP' }; };
  ghi_ = function (td, ai) {
    var S;
    td.forEach(function (t) {
      if (t.b !== 'lop' || !t.v) return;
      S = S || so_();
      var c = S.lop.filter(function (x) { return x.id === t.k; })[0];
      if (c && c.k) t.v.k = c.k;
    });
    return cuGhi_(td, ai);
  };
}
