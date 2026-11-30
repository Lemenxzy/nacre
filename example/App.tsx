import { mount } from 'nsh'
import { TOUCH } from 'nacre'
import { Gallery } from './Gallery'
import { TouchGallery } from './gallery/TouchGallery'
import { applyInitialTheme } from './gallery/themes'

applyInitialTheme()
mount(TOUCH ? TouchGallery : Gallery)
