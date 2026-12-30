// SPDX-License-Identifier: GPL-3.0-only
// 2026-12-30 · Portfolio integration. This file is served as source.
// The editor resolves assets relative to the document path on a static host.
if (location.pathname.endsWith('/index.html')) {
  history.replaceState(history.state, '', './' + location.search + location.hash);
}
// local.js has installed its in-memory settings API. Set the initial value
// before the editor reads it, for both Play and the standalone demo.
if (window.pipework && !window.pipework.reference) {
  const name = 'Comfy.Window.UnloadConfirmation';
  void fetch('./api/settings/' + name, {method:'POST', body:'false'});
  // Like the player's other unavailable settings, omit this toggle from
  // the demo. Export, Save As and explicit destructive actions are separate.
  const ready = new MutationObserver(() => {
    ready.disconnect();
    const option = window.app?.extensionManager?.setting.settings[name];
    if (option) option.type = 'hidden';
  });
  ready.observe(document.documentElement, {attributeFilter:['data-pw-ready','data-pw-failed']});
}
