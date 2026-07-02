import type { FeatureContext } from "@core/types";

const ATTRIBUTE = 'data-web-companion-key';
export const EXTENSION_ELEMENT_CLASS = 'wc-element';

export function createElement<T extends keyof HTMLElementTagNameMap>(tag: T, id?: string): HTMLElementTagNameMap[T] {
  const element = document.createElement(tag);
  markExtensionElement(element);
  if (id) element.id = id;
  return element;
}

export const markExtensionElement = <T extends Element>(element: T): T => {
  element.classList.add(EXTENSION_ELEMENT_CLASS);
  return element;
};

export function applyStyles(doc: Document, styleId: string, styles: string): void {
  if (doc.getElementById(styleId)) return;

  const style = createElement('style', styleId);
  style.textContent = styles;
  doc.head.append(style);
}

export const injectOnce = (
  parent: Element,
  key: string,
  factory: () => HTMLElement,
  context?: FeatureContext,
  strategy: 'append' | 'prepend' = 'append'
): HTMLElement => {
  const selector = `[${ATTRIBUTE}="${key}"]`;
  const existing = parent.querySelector(selector);

  if (existing) {
    return existing as HTMLElement;
  }
  
  context?.logger.debug(`Injecting element with key: ${key}`);

  const element = factory();
  markExtensionElement(element);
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
  if (existing) existing.remove();
};
