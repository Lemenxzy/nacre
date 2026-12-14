import { mount } from 'nsh'
import { TOUCH } from 'nacre'
import { DesktopGallery } from './gallery/DesktopGallery'
import { TouchGallery } from './gallery/TouchGallery'
import { applyInitialTheme } from './gallery/themes'

applyInitialTheme()
mount(TOUCH ? TouchGallery : DesktopGallery)
