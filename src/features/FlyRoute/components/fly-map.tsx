import type { RefObject } from 'react'

type FlyMapProps = {
  containerRef: RefObject<HTMLDivElement | null>
  ready: boolean
  error: string | null
}

export function FlyMap({ containerRef, ready, error }: FlyMapProps) {
  return (
    <div className='relative min-h-0 min-w-0 flex-1 bg-[#071018]'>
      <div ref={containerRef} className='absolute inset-0' />
      {error ? (
        <div className='absolute inset-0 grid place-items-center px-6 text-center text-sm text-white'>{error}</div>
      ) : null}
      {!ready && !error ? (
        <div className='pointer-events-none absolute inset-0 grid place-items-center text-sm text-white/80'>
          Đang dựng quỹ đạo bay…
        </div>
      ) : null}
    </div>
  )
}
