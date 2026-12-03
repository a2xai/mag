export function initializeReadingModes() {
  const article = document.querySelector<HTMLElement>('[data-reading-modes]');
  if (!article) return;
  const panels = Array.from(article.querySelectorAll<HTMLElement>('[data-mode]'));
  const slides = Array.from(article.querySelectorAll<HTMLElement>('[data-slide]'));
  const links = article.querySelectorAll<HTMLAnchorElement>('[data-mode-link]');
  let activeSlide = slides.at(0);

  function sync(focus: boolean) {
    const targetId = window.location.hash.slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    const targetPanel = target?.closest<HTMLElement>('[data-mode]');
    if (focus && targetId && !targetPanel) return;
    const panelId = targetPanel?.id ?? 'quick';
    for (const panel of panels) panel.hidden = panel.id !== panelId;
    for (const link of links) {
      if (link.hash === '#' + panelId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    activeSlide = slides.find(slide => slide === target) ?? slides.at(0);
    for (const slide of slides) slide.hidden = slide !== activeSlide;
    if (target && targetPanel) {
      if (focus) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      target.scrollIntoView();
    }
  }

  sync(false);
  window.addEventListener('hashchange', () => sync(true));
  article.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !activeSlide?.closest('#slides:not([hidden])') ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    const index = slides.indexOf(activeSlide) + (event.key === 'ArrowLeft' ? -1 : 1);
    const slide = slides[index];
    if (!slide) return;
    event.preventDefault();
    window.location.hash = slide.id;
  });

  if (!navigator.clipboard) return;
  for (const prompt of article.querySelectorAll('[data-prompt]')) {
    const button = prompt.querySelector<HTMLButtonElement>('[data-copy]');
    const text = prompt.querySelector('[data-prompt-text]')?.textContent;
    const status = prompt.querySelector('[data-copy-status]');
    if (!button || !text || !status) continue;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = '프롬프트를 복사했습니다.';
      } catch {
        status.textContent = '복사하지 못했습니다. 텍스트를 직접 선택해 복사해 주세요.';
      }
    });
  }
}
