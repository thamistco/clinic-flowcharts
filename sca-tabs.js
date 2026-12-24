/* Accessible switch between the existing chart and its original SCA practice companion. */
(function () {
  'use strict';
  document.querySelectorAll('section.condition[id]').forEach(function (route) {
    var companion = route.querySelector(':scope > .sca-companion');
    var chart = route.querySelector(':scope > .chart');
    var heading = route.querySelector(':scope > h2');
    if (!companion || !chart || !heading) return;
    var keep = ['crumbs', 'related'];
    var clinical = Array.from(route.children).filter(function (el) {
      // Keep existing styled safety notices and their plain-text variants in both views.
      var warning = el.matches('.meta') && (el.hasAttribute('style') || /^(Review warning:|Safety update\b)/i.test(el.textContent.trim()));
      return !warning && el !== companion && el !== heading && !keep.some(function (c) { return el.classList.contains(c); });
    });
    var tabs = document.createElement('div');
    tabs.className = 'sca-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Pathway view');
    chart.id = route.id + '-clinical-panel';
    var panels = [chart, companion];
    var buttons = ['Clinical chart', 'SCA practice'].map(function (label, i) {
      var button = document.createElement('button');
      button.type = 'button';
      button.id = route.id + '-sca-tab-' + i;
      button.textContent = label;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', button.id);
      panels[i].tabIndex = 0;
      tabs.appendChild(button);
      return button;
    });
    function choose(active, focus) {
      buttons.forEach(function (button, i) {
        button.setAttribute('aria-selected', String(i === active));
        button.tabIndex = i === active ? 0 : -1;
      });
      clinical.forEach(function (el) { el.classList.toggle('sca-inactive', active === 1); });
      chart.hidden = active === 1;
      companion.hidden = active === 0;
      if (focus) buttons[active].focus();
    }
    buttons.forEach(function (button, i) {
      button.addEventListener('click', function () { choose(i, false); });
      button.addEventListener('keydown', function (ev) {
        var j = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 }[ev.key];
        if (j === undefined) return;
        ev.preventDefault();
        choose(j, true);
      });
    });
    heading.insertAdjacentElement('afterend', tabs);
    choose(0, false);
  });
})();
