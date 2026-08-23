import { useOutsideClick } from '@renderer/shared/hooks'
import clsx from 'clsx'
import { PropsWithChildren, ReactNode, useRef, useState } from 'react'

type SideType = 'top' | 'bottom' | 'left' | 'right'
// type AlignType = 'start' | 'center' | 'end

interface DropdownProps extends PropsWithChildren {
  anchor: ReactNode
  className?: string
  anchorClassName?: string
  side?: SideType
  // align?: AlignType
}

const sideMap: Record<SideType, string> = {
  top: 'top-0 -translate-y-full left-1/2 -translate-x-1/2',
  bottom: 'bottom-0 translate-y-full',
  left: 'left-0 -translate-x-full bottom-1/2',
  right: 'right-0 translate-x-full bottom-1/2'
}

// const alignMap: Record<AlignType, string> = {
//   start: '',
//   center: 'dataleft-1/2 -translate-x-1/2',
//   end: 'left-full -translate-x-1/2'
// }

export const Dropdown = ({
  children,
  anchor,
  className,
  anchorClassName,
  side = 'top'
  // align = 'start'
}: DropdownProps) => {
  const [open, setOpen] = useState(false)

  const containerRef = useRef(null)

  const toggleMenu = () => setOpen(!open)

  const closeMenu = () => setOpen(false)

  useOutsideClick(containerRef, closeMenu)

  return (
    <div ref={containerRef} className={clsx('relative', className)}>
      <div className={anchorClassName} onClick={toggleMenu}>
        {anchor}
      </div>
      <div
        onClick={toggleMenu}
        data-side={side}
        className={clsx('absolute', sideMap[side], {
          hidden: !open
        })}
      >
        {children}
      </div>
    </div>
  )
}
