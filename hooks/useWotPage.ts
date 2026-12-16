import { onHide, onShow, onUnload } from '@dcloudio/uni-app'
// #ifdef VUE3-VAPOR
import { providePagePortal, useDialog, useNotify, useToast } from '@wot-ui/x'
// #endif

/** Call once in each page setup; FgPage renders the matching feedback hosts on Vapor targets. */
export function useWotPage() {
  // #ifdef VUE3-VAPOR
  const portal = providePagePortal({ usePageRoot: true })
  const toast = useToast()
  const dialog = useDialog()
  const notify = useNotify()

  onShow(() => portal.setActive(true))
  onHide(() => {
    portal.setActive(false)
    toast.close()
    notify.closeNotify()
  })
  onUnload(portal.dispose)

  return { ...portal, toast, dialog, ...notify }
  // #endif
  // #ifndef VUE3-VAPOR
  // Mini-program (uni-app x VDOM) targets do not mount Wot hosts.
  return { targetId: '', locked: false }
  // #endif
}
