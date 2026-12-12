// سجل ضغط الدم — منطق التصنيف والحساب
function classify(s, d) {
  s = Number(s); d = Number(d);
  if (!isFinite(s) || !isFinite(d) || s <= 0 || d <= 0) return { key: 'na', label: 'غير صالح' };
  if (s >= 180 || d >= 120) return { key: 'crisis', label: 'مرتفع جدًا — راجع طبيب' };
  if (s >= 140 || d >= 90) return { key: 'high', label: 'مرتفع' };
  if (s >= 130 || d >= 85) return { key: 'elevated', label: 'مرتفع قليلًا' };
  if (s >= 120) return { key: 'elevated', label: 'مرتفع قليلًا' };
  if (s < 90 || d < 60) return { key: 'low', label: 'منخفض' };
  return { key: 'normal', label: 'طبيعي' };
}
function average(rows) {
  if (!rows.length) return null;
  var s = 0, d = 0, p = 0, pc = 0;
  rows.forEach(function (r) {
    s += Number(r.sys) || 0; d += Number(r.dia) || 0;
    if (r.pulse) { p += Number(r.pulse); pc++; }
  });
  return { sys: Math.round(s / rows.length), dia: Math.round(d / rows.length), pulse: pc ? Math.round(p / pc) : null };
}
function toCsv(rows) {
  var out = ['التاريخ,الانقباضي,الانبساطي,النبض,ملاحظة'];
  rows.forEach(function (r) {
    out.push([r.when, r.sys, r.dia, r.pulse || '', (r.note || '').replace(/,/g, '؛')].join(','));
  });
  return out.join('\n');
}
if (typeof module !== 'undefined') module.exports = { classify: classify, average: average, toCsv: toCsv };
