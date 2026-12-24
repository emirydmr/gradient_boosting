/* Each control/audience pair has its own channel, which survives tab reloads. */
(function () {
  'use strict';
  window.TalkLink = function (receive, role) {
    var url = new URL(location.href);
    var session = url.searchParams.get('session');
    var peer = session ? window.opener : null, channel = null;
    var origin = location.origin === 'null' ? '*' : location.origin;

    function connect() {
      if (!session) return;
      window.name = role + '-' + session;
      if (!window.BroadcastChannel || origin === '*') return;
      try {
        channel = new BroadcastChannel('gb-talk:' + location.pathname.replace(/[^/]*$/, '') + session);
        channel.onmessage = function (ev) { receive(ev.data || {}); };
      } catch (e) { /* Fall back to direct window messages. */ }
    }
    connect();
    window.addEventListener('message', function (ev) {
      var data = ev.data;
      if (channel || !session || ev.origin !== location.origin || !ev.source || !data || data.session !== session) return;
      if ((!peer || peer.closed) && (data.type === 'deck-hello' || data.type === 'deck-state')) peer = ev.source;
      if (ev.source === peer) receive(data);
    });
    return {
      open: function (page, targetRole, hash) {
        if (peer && !peer.closed) { peer.focus(); return peer; }
        if (!session) {
          session = window.crypto.getRandomValues(new Uint32Array(4)).join('-');
          url = new URL(location.href);
          url.searchParams.set('session', session);
          history.replaceState(null, '', url);
          connect();
        }
        var target = new URL(page, url);
        target.searchParams.set('session', session);
        target.hash = hash || '';
        var tab = window.open(target.href, targetRole + '-' + session);
        if (tab) peer = tab;
        return tab;
      },
      send: function (message) {
        if (channel) channel.postMessage(message);
        else if (session && peer && !peer.closed) peer.postMessage(Object.assign({ session: session }, message), origin);
      },
      follow: function (sync) {
        // With file URLs the child can introduce itself again when its opener reloads.
        if (!channel && session && window.opener) setInterval(sync, 1500);
      }
    };
  };
})();
