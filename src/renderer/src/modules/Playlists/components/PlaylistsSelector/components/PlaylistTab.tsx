import clsx from 'clsx'
import { PropsWithChildren } from 'react'

interface PlaylistTabProps extends PropsWithChildren {
  onSelect: VoidFunction
  isSelected: boolean
  isShowed: boolean
}

export const PlaylistTab = ({ onSelect, isSelected, isShowed, children }: PlaylistTabProps) => {
  return (
    <button
      role="tab"
      onClick={onSelect}
      className={clsx(
        'transition-color duration-200 text-sm max-w-40 h-8 truncate text-secondary hover:!text-primary-hover border-b-2 border-bg',
        {
          'text-white border-b-2 !border-primary ': isShowed,
          '!text-primary ': isSelected
        }
      )}
    >
      {children}
    </button>
  )
}
