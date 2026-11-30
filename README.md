# Grand Theft Auto VI menu

On Windows, double-click **Start Menu.cmd** to open the menu in your browser using Node.js. Keep the launcher window open while playing. For other systems, run `node serve.cjs` and visit the local address it prints.

The supplied cover art displays first without added text or controls. Behind it, the menu prepares the standard YouTube player and requests its HD stream. The artwork only disappears after the video has started, and the app immediately enters Settings at the end, so no YouTube controls or end screen are exposed. If embedding fails, the included 1920 × 1080 MP4 plays with no controls. Opening index.html directly uses that local copy because file URLs lack a web origin.

The intro ends at Settings. Use the horizontal tabs or Q/E to change category, Up/Down to select an item, and Left/Right to adjust its value. Escape opens the main menu, where you can replay the intro, run initial setup, or browse the original reference images. Restore Default resets the selected setting. Restore All asks before resetting every category.

Preferences are saved in browser storage for the address you use. Text size, brightness, interface sound, subtitle preview and controller previews apply within this standalone HTML menu. Game preferences are simulated.
