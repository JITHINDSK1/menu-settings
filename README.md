# Grand Theft Auto VI menu

On Windows, double-click **Start Menu.cmd** to open the menu in your browser using Node.js. Keep the launcher window open while playing. For other systems, run `node serve.cjs` and visit the local address it prints.

The cover displays first. Click it to start with sound, or wait for muted autoplay. The menu streams the intro from the standard YouTube player with playback controls hidden. YouTube chooses the streaming resolution. If embedding fails, the same intro plays from the included 1920 × 1080 MP4. Opening index.html directly uses that local copy because file URLs lack a web origin.

The intro ends at Settings. Use the horizontal tabs or Q/E to change category, Up/Down to select an item, and Left/Right to adjust its value. Escape opens the main menu, where you can replay the intro, run initial setup, or browse the original reference images. Restore Default resets the selected setting. Restore All asks before resetting every category.

Preferences are saved in browser storage for the address you use. Text size, brightness, interface sound, subtitle preview and controller previews apply within this standalone HTML menu. Game preferences are simulated.
