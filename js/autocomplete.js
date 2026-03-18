/**
 * Simple autocomplete for .autocomplete inputs with sibling .autocomplete-list.
 * Expects global existingCategories and existingTags (arrays) when used on tag/category pages.
 * Pairs: #newSearchTagCategory -> #categoryAutocomplete (existingCategories),
 *        #newSearchTag -> #tagAutocomplete (existingTags).
 */
(function () {
  function filterMatches(list, query) {
    if (!Array.isArray(list)) return [];
    query = (query || '').toLowerCase().trim();
    if (!query) return list.slice(0, 15);
    return list.filter(function (item) {
      return String(item).toLowerCase().indexOf(query) !== -1;
    }).slice(0, 15);
  }

  function getListForInput(input) {
    var id = input.id;
    var categories = (typeof window.existingCategories !== 'undefined') ? window.existingCategories : [];
    var tags = (typeof window.existingTags !== 'undefined') ? window.existingTags : [];
    if (id === 'newSearchTagCategory') return { list: categories, ul: document.getElementById('categoryAutocomplete') };
    if (id === 'newSearchTag') return { list: tags, ul: document.getElementById('tagAutocomplete') };
    return null;
  }

  function showSuggestions(input, ul, items) {
    ul.innerHTML = '';
    ul.classList.remove('active');
    if (!ul) return;
    if (items.length === 0) {
      var li = document.createElement('li');
      li.className = 'no-results';
      li.textContent = 'No matches';
      ul.appendChild(li);
    } else {
      items.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        li.addEventListener('click', function () {
          input.value = item;
          ul.classList.remove('active');
        });
        ul.appendChild(li);
      });
    }
    ul.classList.add('active');
  }

  function hideAll() {
    [].forEach.call(document.querySelectorAll('.autocomplete-list'), function (ul) {
      ul.classList.remove('active');
    });
  }

  function attach(input) {
    var meta = getListForInput(input);
    if (!meta || !meta.ul) return;
    input.addEventListener('input', function () {
      var matches = filterMatches(meta.list, input.value);
      showSuggestions(input, meta.ul, matches);
    });
    input.addEventListener('focus', function () {
      var matches = filterMatches(meta.list, input.value);
      showSuggestions(input, meta.ul, matches);
    });
    input.addEventListener('blur', function () {
      setTimeout(hideAll, 150);
    });
  }

  function init() {
    [].forEach.call(document.querySelectorAll('input.autocomplete'), attach);
    document.addEventListener('click', function (e) {
      if (!e.target.classList.contains('autocomplete') && !e.target.closest('.autocomplete-list')) {
        hideAll();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
