/* Подсказка по интерфейсу. Активируется только при наличии действующей локальной сессии. */
(() => {
  const SESSION_KEY = 'sravnivaiSession_v1';
  const button = document.getElementById('show-app-tour');
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (_) {}
  if (!session || !session.login) return;
  if (button) button.hidden = false;

  const steps = [
    {selector: '.ai-photo-card', title: 'Поиск товара по фото', text: 'Нажми «Выбрать фото», загрузи изображение товара, затем выбери «Распознать товар». Ниже появятся похожие товары из каталога. Для первого запуска модели нужен интернет.', placement:'below'},
    {selector: '#global-product-search', title: 'Общий поиск', text: 'Введи название или часть названия — поиск проверит товары во всех списках сразу.', placement:'below'},
    {selector: '.sidebar', title: 'Твои списки', text: 'Здесь собраны тематические подборки. Нажми на название списка, чтобы открыть товары внутри него. Внизу можно создать новый список.', placement:'right'},
    {selector: '#add-product-btn', title: 'Добавление товара', text: 'Открой нужный список и нажми «Добавить товар». В карточках можно редактировать сведения или удалить товар.', placement:'left'},
    {selector: '#file-controls, .file-controls', title: 'Импорт и экспорт', text: 'Эти кнопки позволяют загрузить каталог из JSON-файла или сохранить текущий каталог на компьютер.', placement:'below'},
    {selector: '#site-reviews', title: 'Оценка приложения', text: 'Поставь оценку от 1 до 5 звёзд и оставь отзыв. Здесь отображаются средняя оценка и отзывы, сохранённые в этом браузере.', placement:'above'}
  ];
  let index = 0, backdrop, card, highlighted = null;
  const doneKey = 'sravnivaiTourDone_v1_' + String(session.login).replace(/[^a-z0-9_-]/gi, '_');

  function cleanup() {
    if (highlighted) highlighted.classList.remove('app-tour-highlight');
    highlighted = null;
    backdrop?.remove(); card?.remove();
    backdrop = card = null;
  }
  function finish(markDone=true) {
    cleanup();
    if (markDone) localStorage.setItem(doneKey, '1');
  }
  function position(target, placement) {
    const r = target.getBoundingClientRect();
    const gap = 18, w = Math.min(420, window.innerWidth - 36), h = card.offsetHeight;
    let left = Math.max(18, Math.min(window.innerWidth - w - 18, r.left + r.width/2 - w/2));
    let top;
    if (placement === 'above') top = r.top - h - gap;
    else if (placement === 'left') { left = r.left - w - gap; top = r.top + r.height/2 - h/2; }
    else if (placement === 'right') { left = r.right + gap; top = r.top + r.height/2 - h/2; }
    else top = r.bottom + gap;
    if (left < 12) left = 12;
    if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
    if (top < 12 || top + h > window.innerHeight - 12) top = Math.max(12, Math.min(window.innerHeight - h - 12, r.bottom + gap));
    card.style.left = left + 'px'; card.style.top = top + 'px';
  }
  function render() {
    cleanup();
    while (index < steps.length && !document.querySelector(steps[index].selector)) index++;
    if (index >= steps.length) { finish(); return; }
    const step = steps[index], target = document.querySelector(step.selector);
    target.scrollIntoView({behavior:'smooth', block:'center'});
    backdrop = document.createElement('div'); backdrop.className = 'app-tour-backdrop';
    backdrop.addEventListener('click', () => finish(false));
    document.body.appendChild(backdrop);
    target.classList.add('app-tour-highlight'); highlighted = target;
    card = document.createElement('section'); card.className = 'app-tour-card'; card.setAttribute('role','dialog'); card.setAttribute('aria-modal','true'); card.setAttribute('aria-label','Подсказка по сайту');
    card.innerHTML = `<div class="app-tour-kicker">БЫСТРОЕ ЗНАКОМСТВО · ${index+1} ИЗ ${steps.length}</div><h2>${step.title}</h2><p>${step.text}</p><div class="app-tour-actions"><button type="button" class="app-tour-skip">Пропустить</button><span class="app-tour-count">Шаг ${index+1}/${steps.length}</span><button type="button" class="app-tour-next">${index === steps.length-1 ? 'Завершить' : 'Далее →'}</button></div>`;
    document.body.appendChild(card);
    card.querySelector('.app-tour-skip').addEventListener('click', () => finish());
    card.querySelector('.app-tour-next').addEventListener('click', () => { if (index === steps.length-1) finish(); else { index++; render(); } });
    requestAnimationFrame(() => position(target, step.placement));
  }
  function start(force=false) {
    if (!force && localStorage.getItem(doneKey)) return;
    index = 0; render();
  }
  button?.addEventListener('click', () => start(true));
  if (!localStorage.getItem(doneKey)) setTimeout(() => start(false), 650);
  window.addEventListener('resize', () => { if (card && highlighted) position(highlighted, steps[index]?.placement); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && card) finish(false); });
})();
