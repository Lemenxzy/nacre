import './gallery/enableTouchPreview'
import { host, mount } from 'nsh'
import { TouchGallery } from './gallery/TouchGallery'
import { applyInitialLocale } from './gallery/lang'
import { applyInitialTheme } from './gallery/themes'

applyInitialLocale(host.params.lang)
applyInitialTheme()
mount(TouchGallery)
