export const Checkbox = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => {
  return (
    <div className="relative flex justify-center items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="
          peer
          shrink-0 appearance-none w-3 h-3 mt-1
          border-2 border-grey rounded-sm bg-grey
          checked:bg-primary checked:border-primary checked:border-0
          focus:outline-none 

        "
      />
      <svg
        className="
          absolute w-3 h-3 mt-1 hidden text-[4px]
          pointer-events-none
          peer-checked:block
        "
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </div>
  )
}
