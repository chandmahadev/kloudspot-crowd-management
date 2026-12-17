function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  required = false,
}) {
  return (
    <div className="w-full">
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-[46px] w-full rounded-md border bg-white px-3.5 pt-1 text-[14px] text-[#424242] outline-none transition-[border-color,box-shadow] placeholder:text-transparent focus:border-[#009490] focus:ring-2 focus:ring-[#009490]/25 ${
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
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[12px] text-red-500">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default TextField
