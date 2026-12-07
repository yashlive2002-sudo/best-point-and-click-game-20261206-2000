// Fixed numbers the whole game shares: the virtual screen, the HUD bands and the palette.
// Everything is drawn on a 1280x720 virtual canvas and scaled to the window.

export const VIEW = { width: 1280, height: 720 };

/** The top banner and the bottom inventory strip, in virtual pixels. */
export const HUD = {
  bannerHeight: 46,
  stripHeight: 104,
  slotSize: 74,
  slotGap: 10,
  dialogueHeight: 92,
};

/** The playable scene sits between the banner and the strip. */
export const STAGE = {
  top: HUD.bannerHeight,
  bottom: VIEW.height - HUD.stripHeight,
};

export const HERO = {
  speed: 460, // px per second at scale 1: walking answers at once and never drags
  height: 168,
};

/** How long the Memory Lantern must rest on an echo before it is read, in seconds. */
export const ECHO_READ_SECONDS = 0.45;
export const LANTERN_RADIUS = 150;

export const INK = {
  night: '#0d1424',
  paper: '#f3e6c8',
  amber: '#ffc35a',
  ember: '#ff8a3d',
  ghost: '#8ff3ff',
  ghostDeep: '#3bc4d8',
  rust: '#b4532a',
  sea: '#1d4a63',
  text: '#fff4dc',
  dim: '#a99f8a',
  hot: '#ffe08a',
};

export const FONT = {
  title: '700 22px Georgia, "Times New Roman", serif',
  label: '600 17px Georgia, "Times New Roman", serif',
  body: '19px Georgia, "Times New Roman", serif',
  small: '14px Georgia, "Times New Roman", serif',
  echo: 'italic 20px Georgia, "Times New Roman", serif',
};
