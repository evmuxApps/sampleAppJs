// What the app starts with. The settings page and the widget both fall back to it when the
// studio has no settings saved for this app yet.
export const defaultSettings = {
  title: 'evmux test app',
  showTitle: true,
  message: '',
  // a moment in time is saved as a timestamp in milliseconds, never as formatted text
  endsAt: null,
  // a file from the media gallery is saved by its id: its address expires
  logoAssetId: null,
  logoName: '',
  backgroundColor: '#7f1ed9',
  cubeColor: '#ffffff',
  shape: 'square',
  speed: 100,
}

export const formatDateTime = timestamp =>
  new Date(timestamp).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
