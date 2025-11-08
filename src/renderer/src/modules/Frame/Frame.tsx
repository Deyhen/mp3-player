import Logo from '@renderer/assets/logoMP3.svg?react'
import { useApi } from '@renderer/providers/api'
import CloseIcon from '@renderer/shared/svg-icons/icons/CloseIcon'
import LineIcon from '@renderer/shared/svg-icons/icons/LineIcon'

export const Frame = () => {
  const api = useApi()

  return (
    <section
      className=" flex justify-between items-center pt-2 px-4 [-webkit-app-region:drag]"
      onDoubleClick={(e) => e.preventDefault()}
    >
      <Logo className="cursor-pointer max-w-16 max-h-16" />
      <div className="flex items-start gap-4">
        <LineIcon
          onClick={() => api.minimizeWindow()}
          className="transition-color duration-200 cursor-pointer text-white hover:text-layout  w-4 h-4 [-webkit-app-region:no-drag]"
          fill="#de8c33"
        />
        <CloseIcon
          onClick={() => api.closeWindow()}
          className="transition-color duration-200 cursor-pointer text-white hover:text-layout w-4 h-4 [-webkit-app-region:no-drag]"
        />
      </div>
    </section>
  )
}
