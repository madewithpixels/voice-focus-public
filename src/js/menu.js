/* Voice Focus — SmashBurger menu. The panel is a native popover, opened by the burger and closed by the button inside it: the browser handles opening,
   Escape and focus. Its styles are at the end of src/css/site.css. From 992px up the same panel is the row of links, and none of this runs.
   It sends mwp-nav:open and mwp-nav:close, for anything that wants to follow the menu. */
(function () {
  const root = document.querySelector('[data-mwp-navbar]');
  const menu = root && root.querySelector('[data-mwp-menu]');
  const panel = root && root.querySelector('[data-mwp-panel]');
  if (!menu || !panel || !panel.showPopover || root.sbMenu) return;
  root.sbMenu = true;
  const burger = root.querySelector('[data-mwp-trigger]');
  const cross = panel.querySelector('[data-mwp-close]');
  if (!burger || !cross) return;
  let open = false;
  let closed; // timer: the closing movement is over

  // menu.open can be read and set, as on a details element
  Object.defineProperty(menu, 'open', {
    configurable: true,
    get: () => open,
    set: (v) => {
      if (!!v === open) return;
      if (v) panel.showPopover();
      else panel.hidePopover();
    },
  });

  // the close button sits exactly over the burger, wherever the header has put it
  function place() {
    const r = burger.getBoundingClientRect();
    cross.style.left = r.left + 'px';
    cross.style.top = r.top + 'px';
    cross.style.width = r.width + 'px';
    cross.style.height = r.height + 'px';
  }
  function follow(until) {
    place();
    if (open && performance.now() < until) requestAnimationFrame(() => follow(until));
  }

  // an open popover sits above everything, so the cookie banner becomes one too while the menu is open
  function banner(on) {
    const b = document.getElementById('cc-banner');
    if (!b || on === b.hasAttribute('popover')) return;
    if (on) {
      b.setAttribute('popover', 'manual');
      b.showPopover();
    } else {
      if (b.matches(':popover-open')) b.hidePopover();
      b.removeAttribute('popover');
    }
  }

  // opened before this script arrived: closed again, then opened properly once the page is ready, so the close button is in place
  const early = panel.matches(':popover-open');
  if (early) panel.hidePopover();

  panel.addEventListener('beforetoggle', (e) => {
    open = e.newState === 'open';
    menu.toggleAttribute('open', open);
    clearTimeout(closed);
    root.dataset.state = open ? 'open' : 'closing';
    if (!open) closed = setTimeout(() => (root.dataset.state = 'closed'), 300);
    if (open) follow(performance.now() + 600);
    else banner(false);
    root.dispatchEvent(
      new CustomEvent('mwp-nav:' + (open ? 'open' : 'close'), { bubbles: true, detail: { root, menu, trigger: burger, panel } }),
    );
  });
  panel.addEventListener('toggle', () => banner(open));
  panel.addEventListener('click', (e) => {
    if (open && e.target.closest('a')) panel.hidePopover();
  });
  // wide enough for the row of links: no burger, so nothing to be open
  addEventListener('resize', () => {
    if (!open) return;
    if (burger.offsetWidth) place();
    else panel.hidePopover();
  });
  if (early) addEventListener('DOMContentLoaded', () => panel.showPopover(), { once: true });
})();
