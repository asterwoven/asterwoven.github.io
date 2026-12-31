/* The loader speaks when the game itself cannot: its file did not come, or it does not begin. */
(function () {
  function say(t) { var l = document.getElementById('loader'), s = l && l.querySelector('span'); if (s) s.textContent = t }
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT') say('The game did not load. Please reload the page.') }, true)
  setTimeout(function () { if (!window.__up) say('The game did not load yet. Please reload the page.') }, 30000)
})()
