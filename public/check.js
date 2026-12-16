// Clear one-time OAuth parameters before the user copies or refreshes this page.
history.replaceState(null, '', document.querySelector('form').action);
