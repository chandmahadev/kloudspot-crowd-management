import officeBg from '../assets/office-bg.png'
import LoginCard from '../components/login/LoginCard'

function LoginPage() {
  return (
    <main className="relative min-h-svh w-full overflow-x-hidden overflow-y-auto">
      <div
        className="pointer-events-none absolute inset-0 bg-[#2f3436] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${officeBg})` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-black/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-[1440px] flex-col justify-center gap-10 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-[96px] xl:px-[120px]">
        <section className="max-w-[640px] text-left lg:flex-1">
          <h1 className="text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.2] font-bold tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
            Welcome to the
            <br />
            <span className="lg:whitespace-nowrap">Crowd Management System</span>
          </h1>
        </section>

        <section className="flex w-full justify-center lg:w-auto lg:shrink-0 lg:justify-end">
          <LoginCard />
        </section>
      </div>
    </main>
  )
}

export default LoginPage
