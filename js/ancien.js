/* Téléphones et navigateurs anciens : complète deux fonctions récentes, et explique quoi faire si le site ne peut pas démarrer. */
(function () {
  function at(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return n < 0 || n >= this.length ? undefined : this[n]; }
  [Array, String, Float32Array, Uint8Array].forEach(function (C) { if (!C.prototype.at) Object.defineProperty(C.prototype, 'at', { value: at, configurable: true, writable: true }); });
  if (!Array.prototype.findLast) Object.defineProperty(Array.prototype, 'findLast', { value: function (f) { for (var i = this.length - 1; i >= 0; i--) if (f(this[i], i, this)) return this[i]; }, configurable: true, writable: true });
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  setTimeout(function () {
    var m = document.getElementById('main');
    if (window.assistbinPret || !m || m.children.length) return;
    m.innerHTML = '<section style="padding:2rem;max-width:40rem"><h1>Ce navigateur est trop ancien</h1><p>ArchiTor a besoin de Chrome ou Edge 94, Firefox 98, ou Safari 15.4 au moins. Mettez votre navigateur à jour. Sur un vieux téléphone Android, Firefox reçoit encore des mises à jour quand Chrome n’en a plus.</p><p>Si votre navigateur est récent, rechargez la page.</p></section>';
  }, 12000);
})();
