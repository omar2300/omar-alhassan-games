function enableWipe(frame) {
  const handles = [...frame.querySelectorAll('[data-divider]')];
  const positions = handles.map(handle => Number(handle.getAttribute('aria-valuenow')));
  let drag = null;

  function move(edge, requested) {
    const min = edge === 0 ? 0 : positions[0];
    const max = edge === 0 ? positions[1] : 100;
    const value = Math.max(min, Math.min(max, Math.round(requested)));
    positions[edge] = value;
    frame.style.setProperty(edge === 0 ? '--first-cut' : '--second-cut', value + '%');
    handles[edge].setAttribute('aria-valuenow', String(value));
    handles[edge].setAttribute('aria-valuetext', value + '% from the left');
    handles[1 - edge].setAttribute(edge === 0 ? 'aria-valuemin' : 'aria-valuemax', String(value));
  }

  handles.forEach((handle, edge) => {
    handle.hidden = false;
    move(edge, positions[edge]);
    handle.addEventListener('keydown', event => {
      const step = event.shiftKey ? 10 : 1;
      const value = positions[edge];
      const keys = {
        ArrowLeft: value - step, ArrowDown: value - step,
        ArrowRight: value + step, ArrowUp: value + step,
        Home: 0, End: 100, PageUp: value + 10, PageDown: value - 10
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      move(edge, keys[event.key]);
    });
  });

  function percent(x, bounds) {
    return 100 * (x - bounds.left) / bounds.width;
  }

  frame.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const bounds = frame.getBoundingClientRect();
    const value = percent(event.clientX, bounds);
    const handle = event.target.closest('[data-divider]');
    const edge = handle ? Number(handle.dataset.divider) : Number(value > (positions[0] + positions[1]) / 2);
    drag = { id: event.pointerId, edge, bounds, x: event.clientX, y: event.clientY, moved: false };
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
      if (dx < 3 || (event.pointerType === 'touch' && dy > dx)) return;
      drag.moved = true;
      handles[drag.edge].focus({preventScroll: true});
    }
    move(drag.edge, percent(event.clientX, drag.bounds));
  });
  frame.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    if (drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) {
      handles[drag.edge].focus({preventScroll: true});
      move(drag.edge, percent(event.clientX, drag.bounds));
    }
    drag = null;
  });
  const cancel = event => { if (drag?.id === event.pointerId) drag = null; };
  frame.addEventListener('pointercancel', cancel);
  frame.addEventListener('lostpointercapture', cancel);
}

function enableStudy(study) {
  const picker = study.querySelector('.render-picker');
  const buttons = [...picker.querySelectorAll('button')];
  const figures = [...study.querySelectorAll('[data-render-shot]')];
  for (const figure of figures) enableWipe(figure.querySelector('.render-window'));
  study.querySelector('#render-hint').textContent = 'Drag either divider or use the arrow keys to compare.';
  picker.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const figure of figures) figure.hidden = figure.dataset.renderShot !== button.dataset.renderPick;
    });
  }
}

const pageStudy = document.querySelector('[data-render-study]');
if (pageStudy) enableStudy(pageStudy);

const dialog = document.querySelector('.render-dialog');
const opener = document.querySelector('[data-open-comparison]');
if (dialog && opener && typeof dialog.showModal === 'function') {
  opener.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const template = dialog.querySelector('template');
    if (template) {
      template.replaceWith(template.content.cloneNode(true));
      enableStudy(dialog.querySelector('[data-render-study]'));
      dialog.querySelector('[data-render-close]').addEventListener('click', () => dialog.close());
    }
    event.preventDefault();
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => opener.focus({preventScroll: true}));
}
