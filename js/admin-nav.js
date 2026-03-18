/**
 * Admin Navigation System
 *
 * Handles left sidebar menu: open/close toggle, expand/collapse sections,
 * current page highlighting, and optional state persistence via NAV_CONFIG.
 */
function openNav() {
  var nav = document.getElementById('left_nav');
  var container = document.getElementById('container');
  if (nav) nav.style.width = '130px';
  if (container) container.style.marginLeft = '165px';
}
function closeNav() {
  var nav = document.getElementById('left_nav');
  var container = document.getElementById('container');
  if (nav) nav.style.width = '0';
  if (container) container.style.marginLeft = '0';
}
window.closeNav = closeNav;

var NavigationManager = {
  getConfig: function () {
    return window.NAV_CONFIG || {
      currentURL: window.location.pathname,
      expandedItems: [],
      currentPageItems: [],
      storageKey: 'navigation_expanded_items'
    };
  },
  getStoredExpandedItems: function () {
    try {
      var stored = localStorage.getItem(this.getConfig().storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  },
  saveExpandedItems: function (items) {
    try {
      localStorage.setItem(this.getConfig().storageKey, JSON.stringify(items));
    } catch (e) {}
  },
  extractItemId: function (elementId) {
    var match = (elementId || '').match(/left_nav\[(\d+)\]/);
    return match ? parseInt(match[1], 10) : null;
  },
  toggleMenu: function (element) {
    var itemId = this.extractItemId(element.id);
    if (!itemId) return;
    var subnav = document.getElementById('left_subnav[' + itemId + ']');
    if (!subnav) return;
    var isVisible = subnav.style.display === 'block';
    if (isVisible) {
      if (this.sectionContainsCurrentPage(itemId)) return;
      subnav.classList.add('animating');
      subnav.style.display = 'none';
      setTimeout(function () { subnav.classList.remove('animating'); }, 300);
      var parentNav = document.getElementById('left_nav[' + itemId + ']');
      if (parentNav) parentNav.classList.remove('open-section');
      var stored = this.getStoredExpandedItems();
      var idx = stored.indexOf(itemId);
      if (idx > -1) stored.splice(idx, 1);
      this.saveExpandedItems(stored);
    } else {
      this.closeAllNavigation();
      subnav.classList.add('animating');
      subnav.style.display = 'block';
      setTimeout(function () { subnav.classList.remove('animating'); }, 300);
      var parentNav = document.getElementById('left_nav[' + itemId + ']');
      if (parentNav) parentNav.classList.add('open-section');
      this.saveExpandedItems([itemId]);
    }
  },
  sectionContainsCurrentPage: function (sectionId) {
    var config = this.getConfig();
    if (config.currentPageItems.indexOf(sectionId) > -1) return true;
    var subnav = document.getElementById('left_subnav[' + sectionId + ']');
    if (!subnav) return false;
    var buttons = subnav.querySelectorAll('.subnavbutton');
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].classList.contains('current-page')) return true;
    }
    return false;
  },
  closeAllNavigation: function () {
    var all = document.querySelectorAll('.navbutton');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('open-section');
    var subnavs = document.querySelectorAll('[id^="left_subnav["]');
    for (var j = 0; j < subnavs.length; j++) {
      var m = subnavs[j].id.match(/left_subnav\[(\d+)\]/);
      if (m && !this.sectionContainsCurrentPage(parseInt(m[1], 10))) {
        subnavs[j].classList.add('animating');
        subnavs[j].style.display = 'none';
        setTimeout((function (el) { return function () { el.classList.remove('animating'); }; })(subnavs[j]), 300);
      }
    }
  },
  initialize: function () {
    this.closeAllNavigation();
    var config = this.getConfig();
    (config.expandedItems || []).forEach(function (itemId) {
      var subnav = document.getElementById('left_subnav[' + itemId + ']');
      if (subnav) {
        subnav.style.display = 'block';
        var parentNav = document.getElementById('left_nav[' + itemId + ']');
        if (parentNav) parentNav.classList.add('open-section');
      }
    });
    this.saveExpandedItems(config.expandedItems || []);
  }
};

window.toggleMenu = function (element) {
  NavigationManager.toggleMenu(element);
};

function initializeNavState() {
  var nav = document.getElementById('left_nav');
  var container = document.getElementById('container');
  if (nav) {
    nav.style.width = '130px';
    if (container) container.style.marginLeft = '165px';
  }
}

window.openNav = function () {
  var nav = document.getElementById('left_nav');
  var container = document.getElementById('container');
  if (!nav) return;
  var isOpen = nav.style.width === '130px';
  if (isOpen) {
    nav.style.width = '0';
    if (container) container.style.marginLeft = '0';
  } else {
    nav.style.width = '130px';
    if (container) container.style.marginLeft = '165px';
  }
};

var navInitRetries = 0;
var navInitMaxRetries = 50;

function initializeNavigation() {
  if (!window.NAV_CONFIG) {
    if (navInitRetries < navInitMaxRetries) {
      navInitRetries++;
      setTimeout(initializeNavigation, 10);
      return;
    }
    /* NAV_CONFIG never appeared (e.g. fallback nav or no menu items); still show sidebar */
  } else {
    NavigationManager.initialize();
  }
  initializeNavState();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeNavigation);
} else {
  initializeNavigation();
}
