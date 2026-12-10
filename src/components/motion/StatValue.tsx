'use client'

import CountUp from '@/components/reactbits/CountUp'

/** A headline figure that rolls up like a counter when it scrolls into view. */
export function StatValue({ value, suffix = '' }: { value: number; suffix?: string }) {
  return <CountUp to={value} from={0} mode="roll" easing="expo" duration={1.8} suffix={suffix} />
}
