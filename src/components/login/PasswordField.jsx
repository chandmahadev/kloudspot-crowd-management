import { EyeOff } from 'lucide-react'
import { useState } from 'react'
import eyeIcon from '../../assets/eye.png'

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete = 'current-password',
  required = false,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="w-full">
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-[46px] w-full rounded-md border bg-white py-2 pr-11 pl-3.5 pt-1 text-[14px] text-[#424242] outline-none transition-[border-color,box-shadow] placeholder:text-transparent focus:border-[#009490] focus:ring-2 focus:ring-[#009490]/25 ${
            error ? 'border-red-400' : 'border-[#E7E7E7]'
          }`}
          placeholder={label}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute -top-2 left-3 bg-white px-1 text-[12px] leading-none font-medium text-[#737373]"
        >
          {label}
          {required ? ' *' : ''}
        </label>
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#161616] transition-opacity hover:opacity-70"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <img
              src={eyeIcon}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[12px] text-red-500">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default PasswordField
