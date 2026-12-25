import EvmuxAppsApi from 'evmux-app-framework/src/EvmuxAppsApi/EvmuxAppsApi'
import './css/reset.css'
import './css/evmuxUiStyles.css'
import { defaultSettings, formatDateTime } from './defaultSettings'

const api = new EvmuxAppsApi()
window.evmuxApi = api

// the studio's theme, so the page matches the sidebar around it
const styleVersion = new URLSearchParams(window.location.search).get('styleVersion')
document.body.classList.remove('light', 'dark')
document.body.classList.add(styleVersion === 'dark' ? 'dark' : 'light')

const element = id => document.getElementById(id)

let appSettings = { ...defaultSettings }

// every change goes through here: the whole settings object is sent, never one field
const save = changes => {
  appSettings = { ...appSettings, ...changes }
  api.updateSettings(appSettings)
  showSettings()
}

// a value picked elsewhere is shown as text in the row; "empty" dims the placeholder
const showValue = (id, text, placeholder) => {
  element(id).innerText = text || placeholder
  element(id).classList.toggle('empty', !text)
}

const showSlider = () => {
  const slider = element('speed')
  const filledPercent = ((appSettings.speed - slider.min) * 100) / (slider.max - slider.min)
  slider.value = appSettings.speed
  element('speedFilled').style.width = `${filledPercent}%`
  element('speedDragger').style.left = `${filledPercent}%`
  element('speedValue').value = `${appSettings.speed}%`
}

const showColor = id => {
  element(id).value = appSettings[id]
  // Coloris draws the color swatch next to the field when it hears this event
  element(id).dispatchEvent(new Event('input', { bubbles: true }))
}

const showSettings = () => {
  // a field the host is typing in is left alone
  const untouched = id => document.activeElement !== element(id)
  if (untouched('title')) element('title').value = appSettings.title
  if (untouched('message')) element('message').value = appSettings.message
  element('showTitle').checked = appSettings.showTitle
  element('shape').value = appSettings.shape
  showValue('endsAtValue', appSettings.endsAt ? formatDateTime(appSettings.endsAt) : '', 'Not set')
  showValue('logoValue', appSettings.logoName, 'No logo')
  showColor('backgroundColor')
  showColor('cubeColor')
  showSlider()
}

const pickEndTime = async () => {
  const { response } = await api.modules.displayDateTimePicker('datetime', appSettings.endsAt || undefined)
  if (response && response.value) save({ endsAt: response.value })
}

const pickLogo = async () => {
  const selectedIds = appSettings.logoAssetId ? [appSettings.logoAssetId] : []
  const { response } = await api.modules.displayGalleryPicker('Choose a logo', selectedIds, false, true, ['Image'])
  const file = response && response[0]
  if (file) save({ logoAssetId: file.id, logoName: file.name })
}

const listenToControls = () => {
  element('title').addEventListener('input', event => save({ title: event.target.value }))
  element('message').addEventListener('input', event => save({ message: event.target.value }))
  element('showTitle').addEventListener('change', event => save({ showTitle: event.target.checked }))
  element('shape').addEventListener('change', event => save({ shape: event.target.value }))
  element('speed').addEventListener('input', event => save({ speed: Number(event.target.value) }))
  element('endsAtButton').addEventListener('click', pickEndTime)
  element('logoButton').addEventListener('click', pickLogo)
  element('resetButton').addEventListener('click', () => save({ ...defaultSettings }))
  document.addEventListener('coloris:pick', event => save({ [event.detail.currentEl.dataset.setting]: event.detail.color }))
}

api.getSettings().then(res => {
  // settings saved by an older version of the app may miss the newer fields
  appSettings = { ...defaultSettings, ...res.response }
  if (!res.response) api.updateSettings(appSettings)
  showSettings()
  listenToControls()
  api.reportLoaded()
})
