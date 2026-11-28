/*
 * The Git Visualizer demo's stand-in for VS Code: it answers the extension's real webview (webview.js)
 * from a static copy of the extension's fictional sample repository (data.json). Commit details, line
 * stats and two-commit comparisons are computed here from each commit's file changes and the files'
 * contents, the way git would. Anything that needs a real editor shows the extension's own kind of note.
 */
(function () {
  var toWebview = function (msg) { window.postMessage(msg, location.origin); };
  var data = null;
  var ready = fetch('data.json').then(function (r) {
    if (!r.ok) throw new Error('The demo data could not be loaded (' + r.status + ').');
    return r.json();
  }).then(function (d) {
    data = d;
    var commits = d.payload.snapshot.commits;
    data.index = new Map(commits.map(function (c, i) { return [c.hash, i]; }));
    data.trees = new Map();
  });
  var failed = ready.catch(function (e) { toWebview({ type: 'error', message: e.message || 'The demo data could not be loaded.' }); return Promise.reject(e); });

  // A commit's whole file tree: its first parent's, with its own changes applied (built iteratively).
  function tree(hash) {
    if (!hash) return new Map();
    if (data.trees.has(hash)) return data.trees.get(hash);
    var chain = [];
    var h = hash;
    while (h && !data.trees.has(h)) {
      chain.push(h);
      var c = data.payload.snapshot.commits[data.index.get(h)];
      h = c && c.parents[0];
    }
    var base = h ? data.trees.get(h) : new Map();
    for (var i = chain.length - 1; i >= 0; i--) {
      var t = new Map(base);
      var ch = data.changes[data.index.get(chain[i])] || [];
      for (var j = 0; j < ch.length; j++) ch[j][1] ? t.set(ch[j][0], ch[j][1]) : t.delete(ch[j][0]);
      data.trees.set(chain[i], t);
      base = t;
    }
    return base;
  }

  // Lines added and removed between two versions of a file (a longest-common-subsequence diff).
  function lineDiff(a, b) {
    var x = a ? a.split('\n') : [], y = b ? b.split('\n') : [];
    if (x.length && x[x.length - 1] === '') x.pop();
    if (y.length && y[y.length - 1] === '') y.pop();
    var m = x.length, n = y.length, prev = new Array(n + 1).fill(0), cur;
    for (var i = 1; i <= m; i++) {
      cur = new Array(n + 1).fill(0);
      for (var j = 1; j <= n; j++) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    var common = prev[n];
    return [n - common, m - common];
  }

  function diffTrees(a, b) {
    var files = [];
    var paths = new Set(Array.from(a.keys()).concat(Array.from(b.keys())));
    paths.forEach(function (path) {
      var p = a.get(path), q = b.get(path);
      if (p === q) return;
      var d = lineDiff(p ? data.blobs[p - 1] : '', q ? data.blobs[q - 1] : '');
      files.push({ path: path, added: d[0], deleted: d[1] });
    });
    return files.sort(function (u, v) { return u.path < v.path ? -1 : 1; });
  }

  function details(hash, firstParent) {
    var c = data.payload.snapshot.commits[data.index.get(hash)];
    var parent = firstParent || (c && c.parents[0]) || '';
    return { hash: hash, message: data.msgs[hash] || (c ? c.subject : ''), files: diffTrees(tree(parent), tree(hash)) };
  }

  var notes = {
    action: function (m) { return 'In VS Code this would run: ' + m.action.kind; },
    openUrl: function (m) { return 'In VS Code this would open ' + m.url; },
    signInGitHub: function () { return 'In VS Code this would ask you to sign in to GitHub'; },
    openChanges: function () { return 'In VS Code this would open Source Control'; },
    openDiff: function (m) { return 'In VS Code this would open the diff of ' + m.path; },
    refresh: function () { return 'Refreshed (a demo repository: nothing new)'; },
  };

  // Opens on the map (the extension's own default is the list), unless ?view=list.
  var params = new URLSearchParams(location.search);
  var state;
  try { state = JSON.parse(sessionStorage.getItem('gv-demo-state') || 'null'); } catch (e) { state = null; }
  if (!state) state = {};
  if (params.get('view') === 'list' || params.get('view') === 'map') state.view = params.get('view');
  else if (!state.view) state.view = 'map';

  window.acquireVsCodeApi = function () {
    return {
      getState: function () { return state; },
      setState: function (s) { state = s; try { sessionStorage.setItem('gv-demo-state', JSON.stringify(s)); } catch (e) {} },
      postMessage: function (m) {
        failed.then(function () {
          if (m.type === 'ready') {
            toWebview({ type: 'repo', payload: data.payload, keepView: false });
            toWebview({ type: 'pulls', pulls: { state: 'none', items: [] } });
          } else if (m.type === 'details') {
            toWebview({ type: 'details', details: details(m.hash, m.firstParent) });
          } else if (m.type === 'compare') {
            toWebview({ type: 'compare', result: { from: m.from, to: m.to, files: diffTrees(tree(m.from), tree(m.to)) } });
          } else if (m.type === 'stats') {
            var stats = {};
            m.hashes.forEach(function (h) {
              var f = details(h).files;
              stats[h] = [f.reduce(function (s, x) { return s + x.added; }, 0), f.reduce(function (s, x) { return s + x.deleted; }, 0)];
            });
            toWebview({ type: 'stats', stats: stats });
          } else if (m.type === 'avatars') {
            var urls = {};
            (m.people || []).forEach(function (p) { urls[p.key] = null; });
            toWebview({ type: 'avatars', urls: urls });
          } else if (m.type === 'copy') {
            var done = function () { toWebview({ type: 'toast', text: 'Copied ' + m.label }); };
            var fail = function () { toWebview({ type: 'toast', text: 'Copying is blocked here: select the text instead' }); };
            if (navigator.clipboard) navigator.clipboard.writeText(m.text).then(done, fail); else fail();
          } else if (notes[m.type]) {
            toWebview({ type: 'toast', text: notes[m.type](m) });
            if (m.type === 'refresh') toWebview({ type: 'repo', payload: data.payload, keepView: true });
          }
        }).catch(function () {});
      },
    };
  };

  // Dark or light, like VS Code's own themes (the extension follows them live).
  var button = document.getElementById('demo-theme');
  var setTheme = function (dark) {
    document.documentElement.classList.toggle('vscode-dark', dark);
    document.documentElement.classList.toggle('vscode-light', !dark);
    document.body.className = dark ? 'vscode-dark' : 'vscode-light';
    button.textContent = dark ? 'Light theme' : 'Dark theme';
  };
  button.addEventListener('click', function () { setTheme(document.body.classList.contains('vscode-light')); });
  if (params.get('theme') === 'light') setTheme(false);
  // Embedded in the project page, the page offers the theme switch and the way back.
  if (window.self !== window.top) document.documentElement.classList.add('embedded');
  window.addEventListener('message', function (e) {
    if (e.origin === location.origin && e.source === window.parent && e.data && e.data.demoTheme) setTheme(e.data.demoTheme === 'dark');
  });

  var s = document.createElement('script');
  s.src = 'webview.js';
  document.body.appendChild(s);
})();
