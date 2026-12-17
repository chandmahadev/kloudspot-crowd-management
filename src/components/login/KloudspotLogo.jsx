import logoMark from '../../assets/Vector.png'

function KloudspotLogo() {
  return (
    <div className="relative z-10 flex items-center justify-center gap-2.5 text-white">
      <img
        src={logoMark}
        alt=""
        width={25}
        height={32}
        className="h-8 w-auto object-contain"
        aria-hidden="true"
      />
      <span className="text-[22px] font-medium tracking-[0.02em] lowercase">
        kloudspot
      </span>
    </div>
  )
}

export default KloudspotLogo
