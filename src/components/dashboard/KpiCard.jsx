function KpiCard({ title, value, trendIcon, trendTone = 'neutral', trendText }) {
  const trendColor =
    trendTone === 'up'
      ? 'text-[#2F9E6B]'
      : trendTone === 'down'
        ? 'text-[#C4564C]'
        : 'text-[#8A949C]'

  return (
    <article className="rounded-xl border border-[#E7EBEE] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <h3 className="text-sm font-medium text-[#6B757E]">{title}</h3>
      <p className="mt-3 text-[28px] leading-none font-semibold tracking-tight text-[#1F2933] sm:text-[32px]">
        {value}
      </p>
      <div className={`mt-3 flex items-center gap-2 text-xs ${trendColor}`}>
        {trendIcon ? (
          <img src={trendIcon} alt="" className="h-3.5 w-4 object-contain" />
        ) : null}
        <span>{trendText}</span>
      </div>
    </article>
  )
}

export default KpiCard
