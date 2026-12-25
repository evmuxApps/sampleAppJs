import EvmuxAppsApi from 'evmux-app-framework/src/EvmuxAppsApi/EvmuxAppsApi' // or use <script tag>
import { defaultSettings, formatDateTime } from './defaultSettings'

const api = new EvmuxAppsApi()
const element = id => document.getElementById(id)

// the logo is saved by its id; its address is asked for again on every load, because it expires
let shownLogoAssetId = null
const showLogo = async assetId => {
  if (assetId === shownLogoAssetId) return
  shownLogoAssetId = assetId
  const { response } = assetId ? await api.media.listAssets([assetId]) : { response: [] }
  const file = response && response[0]
  element('logo').src = file ? file.location : ''
  element('logo').hidden = !file
}

const render = savedSettings => {
  const settings = { ...defaultSettings, ...savedSettings }

  document.querySelector('.area').style.backgroundColor = settings.backgroundColor
  document.querySelectorAll('.liBackgroundColor').forEach(shape => {
    shape.style.backgroundColor = settings.cubeColor
    shape.style.borderRadius = settings.shape === 'circle' ? '50%' : '0'
  })
  // 100% is the speed the animation was drawn for
  document.documentElement.style.setProperty('--speed', 100 / settings.speed)

  element('textToDisplay').innerText = settings.title
  element('textToDisplay').hidden = !settings.showTitle
  element('message').innerText = settings.message
  element('endsAt').innerText = settings.endsAt ? `Ends ${formatDateTime(settings.endsAt)}` : ''
  showLogo(settings.logoAssetId)
}

api.registerEvent('settingsUpdated', (eventName, settings) => render(settings))

api.getSettings().then(res => {
  render(res.response)
  api.reportLoaded()
})
