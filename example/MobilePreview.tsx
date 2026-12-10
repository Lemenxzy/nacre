import './gallery/enableTouchPreview'
import { mount } from 'nsh'
import { TouchGallery } from './gallery/TouchGallery'
import { applyInitialTheme } from './gallery/themes'

applyInitialTheme()
mount(TouchGallery)
