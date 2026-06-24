const ATTRIBUTE = 'data-web-companion-key';

export const injectOnce = (
  parent: Element,
  key: string,
  factory: () => HTMLElement,
  strategy: 'append' | 'prepend' = 'append'
): HTMLElement => {
  const selector = `[${ATTRIBUTE}="${key}"]`;
  const existing = parent.querySelector(selector);

  if (existing) {
    return existing as HTMLElement;
  }

  const element = factory();
  element.setAttribute(ATTRIBUTE, key);

  if (strategy === 'prepend') {
    parent.prepend(element);
  } else {
    parent.append(element);
  }

  return element;
};

export const removeInjected = (parent: ParentNode, key: string): void => {
  const selector = `[${ATTRIBUTE}="${key}"]`;
  const existing = parent.querySelector(selector);
  if (existing) {
    existing.remove();
  }
};
