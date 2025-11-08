import { useEffect, useRef, useState } from 'react'

import { Dropdown } from '@renderer/shared/components'

import CloseCircleIcon from '@renderer/shared/svg-icons/icons/CloseCircleIcon'
import MinusIcon from '@renderer/shared/svg-icons/icons/MinusIcon'
import PlusIcon from '@renderer/shared/svg-icons/icons/PlusIcon'
import SearchIcon from '@renderer/shared/svg-icons/icons/SearchIcon'

import clsx from 'clsx'
import { usePlaylists } from '@renderer/providers/playlists'
import { useTracks } from '@renderer/providers/tracks'
import { useDebounce } from '@renderer/shared/hooks'
import { useConfig } from '@renderer/providers/config'
export const BottomPanel = () => {
  const [value, setValue] = useState('')
  const { currentPlaylist } = usePlaylists()
  const { deleteTracks, importTracksFromFiles, importTracksFromFolders } = useTracks()
  const { handleSetSearchFilter } = useConfig()

  const handleDelete = (all: boolean) => {
    deleteTracks(currentPlaylist, all)
  }

  const valueRef = useRef(value)

  const debouncedSetFilters = useDebounce(handleSetSearchFilter, 500)

  const handleClear = () => {
    setValue('')
  }

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)

  useEffect(() => {
    if (valueRef.current === value) return
    valueRef.current = value
    handleSetSearchFilter(value)
  }, [debouncedSetFilters, handleSetSearchFilter, value])

  return (
    <section className=" bg-layout px-4 py-1.5 flex justify-between fixed bottom-0 left-0 w-full">
      <div
        className={clsx('text-white flex gap-1 items-center ', {
          'border-white border-b': !!value
        })}
      >
        {!value ? (
          <SearchIcon className="w-3 h-3" />
        ) : (
          <CloseCircleIcon onClick={handleClear} className="w-4 h-4 cursor-pointer" />
        )}
        <input
          type="text"
          className="bg-transparent outline-none  placeholder:text-white text-sm"
          placeholder="Search"
          onChange={handleOnChange}
          value={value}
        />
      </div>
      <div className="flex gap-2">
        <Dropdown
          side="top"
          anchorClassName="flex items-center"
          anchor={
            <button className="relative">
              <PlusIcon className="text-white w-6 h-6" />
            </button>
          }
        >
          <div className="bg-bg border text-sm border-grey py-2 *:px-4 *:py-1 text-grey">
            <button
              className="px-4 py-1 transition-color w-full duration-200 hover:bg-grey-dark hover:text-white whitespace-nowrap"
              onClick={importTracksFromFiles}
            >
              Open File
            </button>
            <button
              className="px-4 py-1 transition-color w-full duration-200 hover:bg-grey-dark hover:text-white whitespace-nowrap"
              onClick={importTracksFromFolders}
            >
              Open Folder
            </button>
          </div>
        </Dropdown>
        <Dropdown
          side="top"
          anchorClassName="flex items-center"
          className="last:*:left-0 last:*:!-translate-x-[68%]"
          anchor={
            <button>
              <MinusIcon className="text-white w-6 h-6" />
            </button>
          }
        >
          <div className="bg-bg border text-sm border-grey py-2 *:px-4 *:py-1 text-grey">
            <button
              className="px-4 py-1 transition-color w-full duration-200 hover:bg-grey-dark hover:text-white whitespace-nowrap"
              onClick={() => handleDelete(true)}
            >
              Delete All
            </button>

            <button
              className="px-4 py-1 transition-color w-full duration-200 hover:bg-grey-dark hover:text-white whitespace-nowrap"
              onClick={() => handleDelete(false)}
            >
              Delete Selected
            </button>
          </div>
        </Dropdown>
      </div>
    </section>
  )
}
