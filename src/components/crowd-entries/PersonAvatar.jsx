import femaleAvatar from '../../assets/her.png'
import maleAvatar from '../../assets/him.png'

function normalizeGender(gender) {
  if (gender == null || gender === '') {
    return null
  }
  const value = String(gender).trim().toLowerCase()
  if (value === 'male' || value === 'm') {
    return 'male'
  }
  if (value === 'female' || value === 'f') {
    return 'female'
  }
  return null
}

function getInitials(name) {
  if (typeof name !== 'string') {
    return '?'
  }
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
}

function PersonAvatar({ gender, name, className = '' }) {
  const normalized = normalizeGender(gender)

  if (normalized === 'male') {
    return (
      <img
        src={maleAvatar}
        alt=""
        className={`h-8 w-8 shrink-0 rounded-full object-cover ${className}`.trim()}
      />
    )
  }

  if (normalized === 'female') {
    return (
      <img
        src={femaleAvatar}
        alt=""
        className={`h-8 w-8 shrink-0 rounded-full object-cover ${className}`.trim()}
      />
    )
  }

  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D9E0E4] text-[11px] font-semibold tracking-wide text-[#4A5560] ${className}`.trim()}
      aria-hidden
    >
      {getInitials(name)}
    </span>
  )
}

export default PersonAvatar
