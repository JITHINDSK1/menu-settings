const choice = (label, options, initial, help) => ({ label, options, initial, help, type: 'choice' });
const toggle = (label, initial, help) => ({ label, initial, help, type: 'toggle' });
const slider = (label, max, initial, help, min = 0) => ({ label, max, min, initial, help, type: 'range' });
const textSizes = ['Small', 'Default', 'Large', 'Extra Large'];
const categories = {
  'Control Scheme': {
    'Control Scheme': [choice('Layout', ['Standard', 'Classic', 'Alternate'], 1, 'Choose your controller layout.')],
    'Preview': [choice('Control preview', ['On Foot', 'Aiming', 'Melee', 'Land / Water Vehicles', 'Aircraft'], 0, 'View the controller bindings for this activity.')]
  },
  'Controller': {
    'Aim & Look Sensitivity': [
      slider('Horizontal Look Sensitivity', 14, 8, 'The speed of the camera when looking left or right.'),
      slider('Vertical Look Sensitivity', 14, 6, 'The speed of the camera when looking up or down.'),
      slider('Horizontal Aim Sensitivity', 14, 1, 'The sensitivity of the horizontal camera speed when using Ⓡ while aiming.'),
      slider('Vertical Aim Sensitivity', 14, 2, 'The sensitivity of the vertical camera speed when using Ⓡ while aiming.'),
      slider('Look Acceleration', 14, 14, 'How quickly the camera reaches full speed when looking around.'),
      slider('Aim Acceleration', 14, 14, 'How quickly the camera reaches full speed while aiming.'),
      choice('Aim Response Curve', ['Standard', 'Linear', 'Dynamic', 'Precision'], 1, 'Choose how stick movement translates into aiming speed.')
    ],
    'Inverted Controls': [
      toggle('Invert Horizontal Look', false, 'Reverse the horizontal look direction.'),
      toggle('Invert Vertical Look', false, 'Reverse the vertical look direction.'),
      choice('3D Map Rotation', ['Default', 'Horizontal', 'Vertical', 'Both'], 0, 'Choose the axes to invert while rotating the map.'),
      toggle('Aircraft Movement', true, 'Invert the vertical stick direction while flying.')
    ],
    'DualSense® Wireless Controller Features': [
      slider('Vibration & Haptics Strength', 10, 10, 'Set the intensity of controller feedback.'),
      slider('Deadzone (Left Stick)', 10, 7, "How far you have to move Ⓛ to register movement. A higher deadzone means you’ll have to push Ⓛ further.\n\nThis can help with controllers experiencing stick drift.\n\nLowering this value can result in unexpected movement from the stick."),
      slider('Deadzone (Right Stick)', 10, 4, 'Set how far the right stick moves before the camera responds.'),
      toggle('Adaptive Triggers Resistance', true, 'Enable resistance on adaptive triggers.'),
      toggle('Adaptive Triggers Vibration', true, 'Enable vibration on adaptive triggers.'),
      toggle('Adaptive Speed Limiter', false, 'Use adaptive trigger resistance to signal the speed limit.')
    ]
  },
  'Gameplay': {
    'Combat': [
      choice('Targeting', ['Free Aim', 'Partial', 'Full'], 1, 'Choose your preference for aiming lock-on.'),
      slider('Aim Assist Strength', 4, 4, 'Adjust how strongly aiming follows a nearby target.'),
      toggle('Shooting Assist', true, 'Enable shooting assistance.'), toggle('Drive-By Assist', true, 'Enable assistance when aiming from a vehicle.'),
      toggle('Quick Draw', true, 'Enable quick draw.'),
      choice('Cover Selection', ['Camera & Movement', 'Movement'], 0, 'Choose how cover is selected.'),
      choice('Holster in Vehicle', ['Automatic', 'Manual'], 0, 'Choose when to holster in a vehicle.')
    ],
    'Movement': [choice('Sprint Input', ['Press L3', 'Hold', 'Toggle'], 0, 'Choose how to run and sprint.')]
  },
  'Display': {
    'Screen': [
      slider('Brightness', 100, 55, 'Adjust the brightness of the menu preview.', 15),
      choice('UI Text Size', textSizes, 2, 'Adjust the size of menu text.'),
      toggle('HUD', true, 'Show the heads-up display.')
    ]
  },
  'UI': {
    'Navigation': [
      choice('Minimap', ['Always On', 'Dynamic', 'Off'], 1, 'Choose when the minimap is displayed.'),
      choice('Minimap Size', ['Default', 'Large'], 0, 'Adjust the size of the minimap.'),
      choice('Compass', ['On', 'Dynamic', 'Off'], 2, 'Choose when the compass is visible.'),
      toggle('GPS Route', true, 'Display the route to your destination.'),
      ...['GPS Turn Indicators', 'In-World Markers', 'Door Markers'].map(label => choice(label, ['On', 'Dynamic', 'Off'], 0, 'Choose when these navigation indicators appear.')),
      toggle('Interaction Markers', true, 'Display markers at points of interaction.'),
      toggle('Altimeter', true, 'Show altitude while flying.'),
      ...['Map Blip Size', 'Minimap Blip Size', 'In-World Marker Size'].map(label => choice(label, ['Default', 'Large'], 0, 'Choose the size of these markers.'))
    ],
    'Subtitles & Captions': [
      choice('Subtitles', ['Off', 'Mission Only', 'On'], 1, 'Choose when dialogue subtitles are visible.'),
      choice('Closed Captions', ['Off', 'Dialogue', 'Sound Effects', 'All'], 0, 'Choose which audio cues to caption.'),
      choice('Size', ['Small', 'Medium', 'Large'], 0, 'Adjust the subtitle text size.'),
      toggle('Speaker Names', false, 'Include the speaker’s name in subtitles.'),
      choice('Background', ['Off', 'Dim', 'Solid'], 0, 'Choose the background behind subtitles.')
    ]
  },
  'Camera': {
    'Camera Movement': [
      choice('View', ['Third Person', 'First Person'], 0, 'Choose your preferred camera perspective.'),
      slider('Camera Distance', 10, 5, 'Adjust the third-person camera distance.'),
      toggle('Auto-Center Camera', true, 'Center the camera behind the character after movement.')
    ]
  },
  'Audio': {
    'Volume': [
      slider('Master Volume', 100, 80, 'Adjust the volume of interface sounds and intro playback.'),
      toggle('Menu Sounds', true, 'Play a sound when changing a menu preference.')
    ]
  },
  'Accessibility': {
    'Interface': [choice('UI Text Size', textSizes, 2, 'Set the size of menu text and the setup example.'),
      toggle('High Contrast Selection', false, 'Use an opaque highlight for the selected setting.')]
  }
};
const referenceImages = [
  ['Official_Cover_Art_landscape.jpg', 'Official cover art'],
  ['images.jpg', 'Control scheme'], ['controller-settings-gta-6.avif', 'Controller sensitivity'],
  ['gta-6-deadzone-drift-1.avif', 'Controller deadzones'], ['images (1).jpg', 'Gameplay'],
  ['gta-6-settings-navigation.webp', 'Navigation'], ['gta-6-settings-subtitles.webp', 'Subtitles & captions'],
  ['gta-6-setup-text-size.webp', 'UI text size'], ['gta-6-setup-sprint-l3.webp', 'Finish setup']
];
