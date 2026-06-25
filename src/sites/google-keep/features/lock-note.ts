import type { Feature } from '@core/types';

const LOCK_BUTTON_ID = 'wc-keep-lock-note-button';
const LOCK_LABEL = '\u{1F512}';
const UNLOCK_LABEL = '\u{1F513}';

const PIN_BUTTON_SELECTOR = [
  '[aria-label="Dejar de fijar la nota"]',
  '[aria-label="Fijar la nota"]',
  '[aria-label="Unpin note"]',
  '[aria-label="Pin note"]'
].join(',');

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
  return url.hostname === 'keep.google.com' && url.hash.includes('#NOTE/');
}

function resolveOpenPinButton(): HTMLElement | null {
  const pinButtons = Array.from(document.querySelectorAll<HTMLElement>(PIN_BUTTON_SELECTOR));
  return pinButtons.at(-1) ?? null;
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
  id: 'lockOpenNote',
  enabledByDefault: true,
  matches(url) {
    return url.hostname === 'keep.google.com';
  },
  async initialize(context) {
    context.logger.debug('Initializing Google Keep lock note feature');

    let lockButton: HTMLButtonElement | null = null;
    let lockedNote: HTMLElement | null = null;
    let syncScheduled = false;
    let syncRafId = 0;

    function isDisconnected(node: Node | null): boolean {
      return node !== null && !node.isConnected;
    }

    function setButtonLabel(label: string): void {
      if (!lockButton || lockButton.textContent === label) {
        return;
      }

      lockButton.textContent = label;
    }

    function unlockNote(): void {
      if (!lockedNote) {
        return;
      }

      lockedNote.style.removeProperty('zoom');
      delete lockedNote.dataset.wcKeepLocked;
      lockedNote = null;

      setButtonLabel(LOCK_LABEL);
    };

    function destroyLockButton(): void {

      lockButton?.remove();
      lockButton = null;
    }

    function lockNote(pinButton: HTMLElement): void {
      const note = resolveOpenNote(pinButton);
      // console.log('Locking note:', note);
      if (!note) {
        return;
      }

      unlockNote();
      lockedNote = note;
      lockedNote.dataset.wcKeepLocked = 'true';
      lockedNote.style.zoom = '1.2';

      setButtonLabel(UNLOCK_LABEL);
    }

    function syncLockButton(): void {
      if (!isNoteUrl(new URL(window.location.href))) {
        unlockNote();
        destroyLockButton();
        return;
      }

      const pinButton = resolveOpenPinButton();
      if (!pinButton || !pinButton.parentElement) {
        destroyLockButton();
        return;
      }

      if (isDisconnected(lockButton)) lockButton = null;

      if (!lockButton) {
        const button = document.createElement('button');
        button.id = LOCK_BUTTON_ID;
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

    scheduleSync();

    return () => {
      document.removeEventListener('pointerdown', handleClickOutsideNote, true);
      document.removeEventListener('click', handleClickOutsideNote, true);
      document.removeEventListener('pointerdown', onGlobalPointer, true);
      document.removeEventListener('click', onGlobalPointer, true);
      if (syncRafId) window.cancelAnimationFrame(syncRafId);
      unlockNote();
      destroyLockButton();
    };
  }
};