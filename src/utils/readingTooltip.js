export const initialReadingTooltip = { hovered: false, focused: false, pinned: false, dismissed: false };

export function isReadingTooltipOpen(state) {
  return !state.dismissed && (state.hovered || state.focused || state.pinned);
}

export function readingTooltipReducer(state, action) {
  switch (action.type) {
    case "enter": return { ...state, hovered: true, dismissed: false };
    case "leave": return { ...state, hovered: false };
    case "focus": return { ...state, focused: true, dismissed: false };
    case "blur": return { ...state, focused: false, pinned: false };
    case "toggle": return { ...state, pinned: !state.pinned, dismissed: state.pinned };
    case "dismiss": return { ...state, pinned: false, dismissed: true };
    default: return state;
  }
}
