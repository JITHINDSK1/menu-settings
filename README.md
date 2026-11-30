# Grand Theft Auto VI menu

On Windows, double-click **Start Menu.cmd** to open the menu in your browser using Node.js. Keep the launcher window open while playing. For other systems, run `node serve.cjs` and visit the local address it prints.

The cover art leads into a bundled local 1080p opening video with no embedded-player controls, branding, end cards, or hover UI. It then moves to Initial Setup. From the main menu, Continue plays the second local video, which stops at 5:16 and returns to the menu.

Mouse input and text selection are disabled only during the two video scenes. Initial Setup and the main menu remain fully interactive. In Settings, use the tabs or Q/E to change category, Up/Down to select an item, and Left/Right to adjust its value. Restore Default resets the selected setting. Restore All asks before resetting every category.

Preferences are saved in browser storage for the address you use. Text size, brightness, interface sound, subtitle preview and controller previews apply within this standalone HTML menu. Game preferences are simulated.
