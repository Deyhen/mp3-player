import Logo from '@renderer/assets/logoMP3.svg?react'
import CloseIcon from '@renderer/assets/svg-icons/icons/CloseIcon'
import LineIcon from '@renderer/assets/svg-icons/icons/LineIcon'
import { useApi } from '@renderer/core/api'

export const Frame = () => {
  const api = useApi()

  const handleMinimize = () => api.getWindowService().minimizeWindow()
  const handleClose = () => api.getWindowService().closeWindow()

  return (
    <section
      className=" flex justify-between items-center pt-2 px-4 [-webkit-app-region:drag]"
      onDoubleClick={(e) => e.preventDefault()}
    >
      <Logo className="cursor-pointer max-w-16 max-h-16" />
      <div className="flex items-start gap-4">
        <LineIcon
          onClick={handleMinimize}
          className="transition-color duration-200 cursor-pointer text-white hover:text-layout  w-4 h-4 [-webkit-app-region:no-drag]"
          fill="#de8c33"
        />
        <CloseIcon
          onClick={handleClose}
          className="transition-color duration-200 cursor-pointer text-white hover:text-layout w-4 h-4 [-webkit-app-region:no-drag]"
        />
      </div>
    </section>
  )
}
