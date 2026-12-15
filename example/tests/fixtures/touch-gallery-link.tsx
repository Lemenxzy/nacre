import { host, mount } from 'nsh'
import { TouchGallery } from '../../gallery/TouchGallery'

/** 外部链接直达手机画廊：host.params.page 是网站或旧版分享链接带的页面 */
mount(() => <TouchGallery initialPage={String(host.params.page)} />)
