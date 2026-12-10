/* 整個網站的檔案檢查。不用安裝任何東西：
     node tests/check-files.js
   1. 每個 .js 檔、每個網頁裡的 <script> 都要是合法的程式（少一個括號整頁就會空白）
   2. 網頁裡連到站內的連結、圖片、程式檔都要找得到（搬資料夾以後最容易壞）
   有問題會列出來，並且用非 0 結束。 */
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.join(__dirname, '..');
var SKIP = { 'node_modules': 1, '.git': 1 };
var problems = [];
function bad(file, why) { problems.push(file + '：' + why); }

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (SKIP[e.name]) return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  });
  return out;
}
var files = walk(ROOT, []);
var rel = function (p) { return path.relative(ROOT, p).split(path.sep).join('/'); };
function syntax(code, name, lineOffset) {
  try { new vm.Script(code, { filename: name, lineOffset: lineOffset || 0 }); return ''; }
  catch (e) { var m = /:(\d+)\n/.exec(String(e.stack)); return e.message + (m ? '（第 ' + m[1] + ' 行附近）' : ''); }
}

var nJs = 0, nHtml = 0, nScript = 0, nLink = 0;
files.forEach(function (f) {
  var r = rel(f);
  if (/\.js$/.test(f)) {
    nJs++;
    var code = fs.readFileSync(f, 'utf8').replace(/^#!.*/, '');
    var err = syntax(code, r);
    if (err) bad(r, '程式語法錯誤：' + err);
    return;
  }
  if (!/\.html$/.test(f)) return;
  nHtml++;
  var html = fs.readFileSync(f, 'utf8');

  // 1. 網頁裡的 <script>
  var re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi, m;
  while ((m = re.exec(html))) {
    var attrs = m[1], body = m[2];
    if (/\bsrc\s*=/.test(attrs)) continue;
    var type = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs) || [])[1] || '';
    if (type && !/javascript|^module$/i.test(type)) continue;
    if (/^module$/i.test(type)) continue;
    nScript++;
    var line = html.slice(0, m.index).split('\n').length - 1;
    var e2 = syntax(body, r, line);
    if (e2) bad(r, '<script> 語法錯誤：' + e2);
  }

  // 2. 站內連結（先把 <script> 和註解拿掉，免得把程式裡拼出來的字串當成連結）
  var plain = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, function (s) { return (/^<script\b[^>]*>/i.exec(s) || [''])[0]; });
  var lre = /<(a|link|script|img|source|audio|video|iframe)\b[^>]*?\s(?:href|src)\s*=\s*("([^"]*)"|'([^']*)')/gi, l;
  while ((l = lre.exec(plain))) {
    var url = l[3] != null ? l[3] : l[4];
    if (!url || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(url) || /[{}$<>]|'\s*\+|\+\s*'/.test(url)) continue;
    nLink++;
    var clean = decodeURI(url.split('#')[0].split('?')[0]);
    if (!clean) continue;
    var target = clean.charAt(0) === '/' ? path.join(ROOT, clean) : path.join(path.dirname(f), clean);
    var ok = false;
    try {
      var st = fs.statSync(target);
      ok = st.isDirectory() ? fs.existsSync(path.join(target, 'index.html')) : true;
    } catch (e3) { ok = false; }
    if (!ok) bad(r, '連到找不到的檔案：' + url);
    if (clean.charAt(0) === '/') bad(r, '連結用 / 開頭（網站放在 /moon-detective/ 底下，這樣會連到別的地方）：' + url);
  }
});

console.log('看了 ' + nJs + ' 個 .js 檔、' + nHtml + ' 個網頁（裡面 ' + nScript + ' 段 <script>、' + nLink + ' 個站內連結）');
if (problems.length) {
  console.log('\n✗ 找到 ' + problems.length + ' 個問題：');
  problems.slice(0, 80).forEach(function (p) { console.log(' - ' + p); });
  process.exit(1);
}
console.log('✓ 檔案檢查通過');
