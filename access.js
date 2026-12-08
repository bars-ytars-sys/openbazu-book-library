(() => {
  'use strict';
  // This is a simple reader entry screen. Repository files remain public.
  const expected = '6d9edca8d7fb4a279ba81c3da329ef48137ab847b7658f811b4bdf14878ad0f4';
  const storageKey = 'openbazu-book-library-entry-v1';
  const gate = document.getElementById('access-gate');
  const library = document.getElementById('library');
  const footer = document.getElementById('library-footer');
  const form = document.getElementById('access-form');
  const field = document.getElementById('library-password');
  const submit = document.getElementById('access-submit');
  const error = document.getElementById('access-error');
  const toggle = document.getElementById('password-toggle');
  const logout = document.getElementById('access-logout');
  const storage = {
    get() { try { return localStorage.getItem(storageKey); } catch { return null; } },
    set() { try { localStorage.setItem(storageKey, expected); } catch {} },
    clear() { try { localStorage.removeItem(storageKey); } catch {} }
  };
  function clearError() { error.hidden = true; field.removeAttribute('aria-invalid'); }
  function openLibrary(focus) {
    gate.hidden = true;
    document.body.dataset.libraryOpen = 'true';
    library.hidden = false;
    library.inert = false;
    footer.hidden = false;
    logout.hidden = false;
    field.value = '';
    field.type = 'password';
    toggle.textContent = 'Показать';
    toggle.setAttribute('aria-pressed', 'false');
    if (focus) {
      const heading = library.querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      window.scrollTo(0, 0);
    }
  }
  toggle.addEventListener('click', () => {
    const show = field.type === 'password';
    field.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Скрыть' : 'Показать';
    toggle.setAttribute('aria-pressed', String(show));
    field.focus();
  });
  field.addEventListener('input', clearError);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    clearError();
    submit.disabled = true;
    try {
      const value = field.value.replace(/\s+/gu, '');
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
      const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      if (actual === expected) { storage.set(); openLibrary(true); }
      else { error.hidden = false; field.setAttribute('aria-invalid', 'true'); field.focus(); field.select(); }
    } catch {
      error.textContent = 'Не удалось открыть библиотеку. Откройте ссылку в обычном браузере и попробуйте ещё раз.';
      error.hidden = false;
    } finally { submit.disabled = false; }
  });
  logout.addEventListener('click', () => {
    storage.clear();
    library.hidden = true;
    library.inert = true;
    footer.hidden = true;
    logout.hidden = true;
    gate.hidden = false;
    delete document.body.dataset.libraryOpen;
    clearError();
    window.scrollTo(0, 0);
    field.focus({preventScroll: true});
  });
  submit.disabled = false;
  if (storage.get() === expected) openLibrary(false);
})();
