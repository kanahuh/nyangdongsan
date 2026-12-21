const seenKey = 'nyang-welcome-seen-v1';

// Shown once, when the meadow is ready.
export function bindWelcome({skip}) {
  const byId = id => document.getElementById(id);
  const dialog = byId('welcome');
  let next = null;
  function open(from) {
    if (document.querySelector('dialog[open]')) return;
    next = from;
    dialog.showModal();
    byId('greeting').focus({preventScroll:true});
  }
  dialog.onclose = () => {
    try { localStorage.setItem(seenKey, '1'); } catch { /* It may greet again next time. */ }
    next?.focus({preventScroll:true});
  };
  dialog.onclick = event => {
    const {left, top, right, bottom} = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)) dialog.close();
  };
  dialog.querySelector('.visit').onclick = dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.querySelector('.join').onclick = () => {
    next = null;
    dialog.close();
    byId('bring').click();
  };
  let seen = false;
  try { seen = !!localStorage.getItem(seenKey); } catch { /* Greet. */ }
  if (!seen && !skip) open(byId('find'));
}
