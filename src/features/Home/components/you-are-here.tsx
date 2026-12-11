import { MarkerContent } from '@/components/ui/map'

export function YouAreHere() {
  return (
    <MarkerContent>
      <div
        title='Vị trí của bạn'
        className='border-background size-3.5 rounded-full border-2 bg-sky-500 shadow-[0_0_0_6px_rgba(14,165,233,0.28)]'
      />
    </MarkerContent>
  )
}
