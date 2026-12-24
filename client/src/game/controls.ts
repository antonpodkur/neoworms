/** Which keys play the game: Worms Revolution's, or WASD to move and the mouse to aim and fire. */
export type ControlsId = 'classic' | 'mouse';

export const CONTROLS: Record<ControlsId, { name: string; fire: string; toggle: string }> = {
  classic: { name: 'Classic (arrows + Space)', fire: 'Space', toggle: 'Tab' },
  mouse: { name: 'Modern (WASD + mouse)', fire: 'Click', toggle: 'Q' },
};

const STORAGE_KEY = 'neoworms.controls';

let current = load();
showHelpFor(current);

/** This browser's choice. Only the player's own input depends on it, so online players can differ. */
export function currentControls(): ControlsId {
  return current;
}

export function setControls(id: ControlsId): void {
  current = id;
  showHelpFor(id);
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Storage unavailable: it just won't be remembered.
  }
}

function load(): ControlsId {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'mouse' ? 'mouse' : 'classic';
  } catch {
    return 'classic';
  }
}

/** index.html has a help table for each scheme; its CSS shows the one named here. */
function showHelpFor(id: ControlsId): void {
  document.body.dataset.controls = id;
}
