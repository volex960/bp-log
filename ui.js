(function () {
  var KEY = 'vz_bp_log_v1';
  var rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { rows = []; }
  function $(id) { return document.getElementById(id); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  function fmt(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return iso || '—';
    return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function render() {
    rows.sort(function (a, b) { return new Date(b.when) - new Date(a.when); });
    var tb = $('rows'); tb.innerHTML = '';
    rows.forEach(function (r, i) {
      var c = classify(r.sys, r.dia);
      var tr = document.createElement('tr');
      tr.innerHTML = '<td></td><td></td><td></td><td><span class="tag ' + c.key + '"></span></td><td><button class="mini">حذف</button></td>';
      tr.children[0].textContent = fmt(r.when);
      tr.children[1].textContent = r.sys + '/' + r.dia;
      tr.children[2].textContent = r.pulse || '—';
      tr.querySelector('.tag').textContent = c.label;
      if (r.note) tr.children[0].title = r.note;
      tr.querySelector('button').onclick = function () { rows.splice(i, 1); save(); render(); };
      tb.appendChild(tr);
    });
    $('empty').hidden = rows.length > 0;
    var a = average(rows.slice(0, 7));
    var box = $('avg');
    if (!a) { box.hidden = true; }
    else {
      box.hidden = false;
      box.innerHTML = '<span>متوسط آخر ' + Math.min(rows.length, 7) + ' قراءة:</span><b>' + a.sys + '/' + a.dia + '</b>' +
        (a.pulse ? '<span>النبض ' + a.pulse + '</span>' : '') +
        '<span>' + classify(a.sys, a.dia).label + '</span>';
    }
  }
  function nowLocal() {
    var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }
  $('when').value = nowLocal();
  $('add').onclick = function () {
    var s = Number($('sys').value), d = Number($('dia').value);
    if (!s || !d) { $('msg').hidden = false; $('msg').textContent = 'اكتب القراءة الانقباضية والانبساطية.'; return; }
    rows.push({ sys: s, dia: d, pulse: Number($('pulse').value) || null, when: $('when').value || new Date().toISOString(), note: $('note').value.trim() });
    $('sys').value = ''; $('dia').value = ''; $('pulse').value = ''; $('note').value = '';
    $('when').value = nowLocal(); $('msg').hidden = true;
    save(); render();
  };
  $('csv').onclick = function () {
    var blob = new Blob(['\ufeff' + toCsv(rows)], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'bp-log.csv'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  };
  $('clear').onclick = function () {
    if (!rows.length) return;
    if (!confirm('هتمسح كل القراءات من الجهاز. متأكد؟')) return;
    rows = []; save(); render();
  };
  render();
})();
