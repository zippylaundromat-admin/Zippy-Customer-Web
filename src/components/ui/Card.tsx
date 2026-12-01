import type { ComponentProps } from 'react'
import { classNames } from '@/utils/classNames'

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={classNames(
        'rounded-card border border-border bg-surface shadow-card',
        className,
      )}
      {...props}
    />
  )
}
