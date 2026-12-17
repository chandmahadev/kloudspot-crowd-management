import KloudspotLogo from './KloudspotLogo'
import LoginForm from './LoginForm'

function LoginCard() {
  return (
    <div className="w-full max-w-[360px] overflow-hidden rounded-[10px] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.35)] sm:w-[360px]">
      <div
        className="relative flex h-[110px] items-center justify-center bg-[#1C3D3D]"
        style={{
          backgroundImage: `radial-gradient(circle at 18% 28%, rgba(255,255,255,0.07) 0 1px, transparent 1.5px),
            radial-gradient(circle at 72% 62%, rgba(255,255,255,0.06) 0 1px, transparent 1.5px),
            linear-gradient(145deg, rgba(255,255,255,0.05) 0%, transparent 42%, rgba(255,255,255,0.04) 100%)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='90' viewBox='0 0 140 90'%3E%3Cg fill='none' stroke='rgba(255,255,255,0.28)' stroke-width='0.7'%3E%3Cpath d='M12 48 L40 20 L68 46 L98 14 L128 40'/%3E%3Cpath d='M24 72 L52 52 L84 76 L116 54'/%3E%3Cpath d='M40 20 L52 52'/%3E%3Cpath d='M68 46 L84 76'/%3E%3C/g%3E%3Cg fill='rgba(255,255,255,0.4)'%3E%3Ccircle cx='40' cy='20' r='1.5'/%3E%3Ccircle cx='68' cy='46' r='1.5'/%3E%3Ccircle cx='98' cy='14' r='1.5'/%3E%3Ccircle cx='52' cy='52' r='1.5'/%3E%3Ccircle cx='84' cy='76' r='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '160px 100px',
          }}
          aria-hidden="true"
        />
        <KloudspotLogo />
      </div>

      <div className="px-6 pt-7 pb-6">
        <LoginForm />
      </div>
    </div>
  )
}

export default LoginCard
