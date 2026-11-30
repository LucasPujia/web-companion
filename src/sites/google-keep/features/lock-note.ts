import type { Feature } from '@core/types';
import { FeatureId } from '@core/types';
import { createElement, EXTENSION_ELEMENT_CLASS, showSuccessToast } from '@shared/index';

const LOCK_BUTTON_ID = 'wc-keep-lock-note-button';
const LOCK_LABEL = '\u{1F512}';
const UNLOCK_LABEL = '\u{1F513}';
const LOCK_EXPANDED_MIN_WIDTH = '1000px';
const LOCK_STORAGE_KEY_PREFIX = 'wc.keep.note.lock.';
const LOCKABLE_HASH_REGEX = /#(?:NOTE|LIST)\/([^/?#]+)/;

const PIN_BUTTON_SELECTOR = [
  '[role="button"][aria-label="Dejar de fijar"]',
  '[role="button"][aria-label="Fijar"]',
  '[role="button"][aria-label="Dejar de fijar la nota"]',
  '[role="button"][aria-label="Desfijar nota"]',
  '[role="button"][aria-label="Fijar la nota"]',
  '[role="button"][aria-label="Fijar nota"]',
  '[role="button"][aria-label="Unpin"]',
  '[role="button"][aria-label="Pin"]',
  '[role="button"][aria-label="Unpin note"]',
  '[role="button"][aria-label="Pin note"]'
].join(',');

const PIN_BUTTON_FALLBACK_SELECTOR = '.IZ65Hb-ma6Yeb-INgbqf[role="toolbar"] [role="button"][aria-pressed]';

const BUTTON_STYLES: Partial<CSSStyleDeclaration> = {
  padding: '8px',
  border: '1px solid rgb(95, 99, 104)',
  borderRadius: '999px',
  background: 'transparent',
  cursor: 'pointer',
  fontSize: '11pt',
  color: 'white',
  position: 'absolute',
  top: '12px',
  right: '50px'
};

function isNoteUrl(url: URL): boolean {
  return url.hostname === 'keep.google.com' && LOCKABLE_HASH_REGEX.test(url.hash);
}

function resolveNoteId(url: URL): string | null {
  const match = url.hash.match(LOCKABLE_HASH_REGEX);
  return match?.[1] ?? null;
}

function resolveVisiblePinButtons(selector: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
    (button) => button.getAttribute('aria-hidden') !== 'true'
  );
}

function resolveOpenPinButton(): HTMLElement | null {
  const pinButtons = resolveVisiblePinButtons(PIN_BUTTON_SELECTOR);
  if (pinButtons.length > 0) return pinButtons.at(-1) ?? null;

  return resolveVisiblePinButtons(PIN_BUTTON_FALLBACK_SELECTOR).at(-1) ?? null;
}

function resolveOpenNote(pinButton: HTMLElement): HTMLElement | null {
  return (
    pinButton.parentElement?.closest<HTMLElement>('[tabindex="0"]') ||
    pinButton.closest<HTMLElement>('[role="dialog"]') ||
    pinButton.closest<HTMLElement>('[aria-modal="true"]') ||
    pinButton.closest<HTMLElement>('div[jscontroller]')
  );
}

export const lockNoteFeature: Feature = {
  id: FeatureId.LockOpenNote,
  enabledByDefault: true,
  matches(url) {
    return url.hostname === 'keep.google.com';
  },
  async initialize(context) {
    context.logger.debug('Initializing Google Keep lock note feature');

    const LOCK_STYLE_ID = 'wc-keep-lock-note-style';

    let lockButton: HTMLButtonElement | null = null;
    let lockedNote: HTMLElement | null = null;
    let lockedNoteId: string | null = null;
    let lockedNoteOriginalInlineLeft: string | null = null;
    let lockedNoteOriginalMinWidth: string | null = null;
    let syncScheduled = false;
    let syncRafId = 0;

    function resolveCurrentNoteId(): string | null {
      return resolveNoteId(new URL(window.location.href));
    }

    function getLockStorageKey(noteId: string): string {
      return `${LOCK_STORAGE_KEY_PREFIX}${noteId}`;
    }

    function isPersistedLocked(noteId: string): boolean {
      try {
        return localStorage.getItem(getLockStorageKey(noteId)) === '1';
      } catch {
        console.error('Failed to access localStorage for lock state check');
        return false;
      }
    }

    function persistLockState(noteId: string, isLocked: boolean): void {
      try {
        if (isLocked) {
          localStorage.setItem(getLockStorageKey(noteId), '1');
        } else {
          localStorage.removeItem(getLockStorageKey(noteId));
        }
      } catch {
        // Ignore storage failures in restricted browsing contexts.
      }
    }

    function isDisconnected(node: Node | null): boolean {
      return node !== null && !node.isConnected;
    }

    function setButtonLabel(label: string): void {
      if (!lockButton || lockButton.textContent === label) {
        return;
      }

      lockButton.textContent = label;
    }

    function unlockNote(options?: { persistState?: boolean }): void {
      if (!lockedNote) return;

      const persistState = options?.persistState ?? true;

      if (lockedNoteOriginalMinWidth === null) {
        lockedNote.style.removeProperty('min-width');
      } else {
        lockedNote.style.minWidth = lockedNoteOriginalMinWidth;
      }
      if (lockedNoteOriginalInlineLeft === null) {
        lockedNote.style.removeProperty('left');
      } else {
        lockedNote.style.left = lockedNoteOriginalInlineLeft;
      }
      document.getElementById(LOCK_STYLE_ID)?.remove();
      lockedNote.style.removeProperty('margin-left');
      lockedNote.style.removeProperty('margin-right');
      delete lockedNote.dataset.wcKeepLocked;
      lockedNote = null;
      if (persistState && lockedNoteId) persistLockState(lockedNoteId, false);
      lockedNoteId = null;
      lockedNoteOriginalInlineLeft = null;
      lockedNoteOriginalMinWidth = null;

      setButtonLabel(LOCK_LABEL);
      showSuccessToast('Note unlocked');
    };

    function destroyLockButton(): void {

      lockButton?.remove();
      lockButton = null;
    }

    function lockNote(pinButton: HTMLElement): void {
      const note = resolveOpenNote(pinButton);
      const noteId = resolveCurrentNoteId();
      // console.log('Locking note:', note);
      if (!note || !noteId) return;

      unlockNote();
      lockedNote = note;
      lockedNoteId = noteId;
      lockedNoteOriginalInlineLeft = lockedNote.style.left || null;
      lockedNoteOriginalMinWidth = lockedNote.style.minWidth || null;

      lockedNote.style.minWidth = LOCK_EXPANDED_MIN_WIDTH;
      lockedNote.style.left = '50%';
      lockedNote.style.marginLeft = '-500px';
      lockedNote.style.marginRight = '0';

      lockedNote.dataset.wcKeepLocked = 'true';

      const lockStyle = createElement('style', LOCK_STYLE_ID);
      lockStyle.textContent = '[data-wc-keep-locked] span { font-size: 14pt !important; }';
      document.head.append(lockStyle);

      persistLockState(noteId, true);

      setButtonLabel(UNLOCK_LABEL);
      showSuccessToast('Note locked');
    }

    function syncLockButton(): void {
      const currentUrl = new URL(window.location.href);
      if (!isNoteUrl(currentUrl)) {
        context.logger.debug('Not a note URL, unlocking note and destroying lock button');
        unlockNote();
        destroyLockButton();
        return;
      }

      const pinButton = resolveOpenPinButton();
      if (!pinButton || !pinButton.parentElement) {
        context.logger.debug('Pin button not found, unlocking note and destroying lock button');
        destroyLockButton();
        return;
      }

      if (lockButton && (!lockButton.isConnected || lockButton.previousElementSibling !== pinButton)) {
        destroyLockButton();
      }

      if (!lockButton) {
        const button = createElement('button', LOCK_BUTTON_ID);
        button.type = 'button';
        button.textContent = LOCK_LABEL;
        Object.assign(button.style, BUTTON_STYLES);

        button.addEventListener('click', (() => {
          const activePinButton = resolveOpenPinButton();
          if (!activePinButton) return;

          if (lockedNote) {
            unlockNote();
          } else {
            lockNote(activePinButton);
          }
        }));

        // console.log('Button:', button);
        // console.log('Pin button:', pinButton);
        pinButton.insertAdjacentElement('afterend', button);
        lockButton = button;
      }

      if (isDisconnected(lockedNote)) lockedNote = null;
      
      const currentNoteId = resolveNoteId(currentUrl);
      context.logger.debug(`Syncing lock button. Current note ID: ${currentNoteId}, Locked note ID: ${lockedNoteId}, Locked note: ${lockedNote}`);
      if (!lockedNote && currentNoteId && isPersistedLocked(currentNoteId)) {
        context.logger.debug(`Restoring lock state for note: ${currentNoteId}`);
        lockNote(pinButton);
      }

      setButtonLabel(lockedNote ? UNLOCK_LABEL : LOCK_LABEL);
    }

    function scheduleSync(): void {
      // console.log('Scheduling sync for lock button');
      if (syncScheduled) return;

      syncScheduled = true;
      syncRafId = window.requestAnimationFrame(() => {
        syncScheduled = false;
        syncLockButton();
      });
    }

    function handleClickOutsideNote(event: Event): void {
      if (!lockedNote || !lockedNote.isConnected) {
        if (isDisconnected(lockedNote)) {
          lockedNote = null;
          setButtonLabel(LOCK_LABEL);
        }
        return;
      }

      const target = event.target;
      if (!(target instanceof Node)) return;
      if (lockedNote.contains(target)) return;

      const targetElement = target instanceof Element ? target : target.parentElement;
      if (targetElement?.closest(`.${EXTENSION_ELEMENT_CLASS}`)) return;
      if (targetElement?.closest('[aria-haspopup="true"]')) return;

      event.preventDefault();
      event.stopPropagation();
      if ('stopImmediatePropagation' in event) {
        event.stopImmediatePropagation();
      }
    }

    function onGlobalPointer(): void {
      scheduleSync();
    }

    document.addEventListener('pointerdown', handleClickOutsideNote, true);
    document.addEventListener('click', handleClickOutsideNote, true);
    document.addEventListener('pointerdown', onGlobalPointer, true);
    document.addEventListener('click', onGlobalPointer, true);
    window.addEventListener('hashchange', scheduleSync);

    scheduleSync();

    context.addCleanup(() => {
      document.removeEventListener('pointerdown', handleClickOutsideNote, true);
      document.removeEventListener('click', handleClickOutsideNote, true);
      document.removeEventListener('pointerdown', onGlobalPointer, true);
      document.removeEventListener('click', onGlobalPointer, true);
      window.removeEventListener('hashchange', scheduleSync);
      if (syncRafId) window.cancelAnimationFrame(syncRafId);
      unlockNote({ persistState: false });
      destroyLockButton();
    });
  }
};