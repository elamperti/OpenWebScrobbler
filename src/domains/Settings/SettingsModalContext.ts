import { createContext } from 'react';

// Bridges the UserDropdown trigger to the modal near the App root.
// ToDo: revisit if native <dialog> can replace this; blocked for now because
// react-daisyui's Modal is driven by the `open` prop, not showModal()/refs.
export const SettingsModalContext = createContext({
  isOpen: false,
  setSettingsModalVisible: (_: boolean) => {},
});
