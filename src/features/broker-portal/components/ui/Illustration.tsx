import type { ComponentType } from 'react'
import type { BrokerIconProps } from '../icons'
const illustrationPrimary = '#08675F'
const illustrationMint = '#E6F4EE'
const illustrationLine = '#D7E5DF'
const illustrationGold = '#E7C88C'
const illustrations = {
  form: (
    <>
      <rect
        x="34"
        y="14"
        width="64"
        height="84"
        rx="8"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="50"
        y="8"
        width="32"
        height="12"
        rx="4"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <path
        d="M46 36h40M46 48h40M46 60h26"
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M46 74l5 5 9-10"
        stroke={illustrationPrimary}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M92 66l18-18 8 8-18 18-11 3z"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M106 52l8 8" stroke={illustrationPrimary} strokeWidth="2" />
      <circle cx="112" cy="24" r="5" fill={illustrationGold} />
    </>
  ),
  ids: (
    <>
      <rect
        x="22"
        y="34"
        width="76"
        height="50"
        rx="8"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="40"
        y="22"
        width="76"
        height="50"
        rx="8"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <circle cx="60" cy="44" r="8" fill="#fff" stroke={illustrationPrimary} strokeWidth="2" />
      <path
        d="M50 62c2-6 6-8 10-8s8 2 10 8"
        stroke={illustrationPrimary}
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M80 40h24M80 50h18M80 60h22"
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="104" cy="26" r="4" fill={illustrationGold} />
    </>
  ),
  upload: (
    <>
      <path
        d="M30 76a18 18 0 0 1 4-35 26 26 0 0 1 50-6 20 20 0 0 1 12 41z"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M64 88V52M50 64l14-14 14 14"
        stroke={illustrationPrimary}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="30" r="4" fill={illustrationGold} />
    </>
  ),
  keyboard: (
    <>
      <rect
        x="18"
        y="36"
        width="92"
        height="50"
        rx="8"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      {[0, 1, 2, 3, 4, 5].map((e) => (
        <rect
          key={e}
          x={28 + e * 13}
          y="46"
          width="9"
          height="9"
          rx="2"
          fill="#fff"
          stroke={illustrationPrimary}
          strokeWidth="1.5"
        />
      ))}
      {[0, 1, 2, 3, 4].map((e) => (
        <rect
          key={`b${e}`}
          x={34 + e * 13}
          y="60"
          width="9"
          height="9"
          rx="2"
          fill="#fff"
          stroke={illustrationPrimary}
          strokeWidth="1.5"
        />
      ))}
      <rect
        x="40"
        y="74"
        width="48"
        height="6"
        rx="3"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="1.5"
      />
      <circle cx="104" cy="28" r="4" fill={illustrationGold} />
    </>
  ),
  building: (
    <>
      <rect
        x="34"
        y="26"
        width="44"
        height="68"
        rx="4"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="78"
        y="48"
        width="26"
        height="46"
        rx="4"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      {[0, 1, 2].map((e) =>
        [0, 1].map((t) => (
          <rect
            key={`${e}${t}`}
            x={44 + t * 14}
            y={36 + e * 16}
            width="8"
            height="8"
            rx="1.5"
            fill="#fff"
            stroke={illustrationPrimary}
            strokeWidth="1.5"
          />
        )),
      )}
      <path
        d="M86 60h10M86 72h10"
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M22 94h92" stroke={illustrationPrimary} strokeWidth="2" strokeLinecap="round" />
      <circle cx="96" cy="30" r="4" fill={illustrationGold} />
    </>
  ),
  people: (
    <>
      <circle
        cx="50"
        cy="44"
        r="12"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <path
        d="M28 88c2-16 11-24 22-24s20 8 22 24"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <circle cx="84" cy="48" r="10" fill="#fff" stroke={illustrationPrimary} strokeWidth="2" />
      <path
        d="M68 88c2-13 8-20 16-20s14 7 16 20"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <circle cx="104" cy="28" r="4" fill={illustrationGold} />
    </>
  ),
  envelope: (
    <>
      <rect
        x="22"
        y="32"
        width="84"
        height="56"
        rx="8"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <path
        d="M24 36l40 28 40-28"
        stroke={illustrationPrimary}
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
      <rect
        x="78"
        y="18"
        width="34"
        height="22"
        rx="6"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <path d="M86 29h18" stroke={illustrationPrimary} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  chart: (
    <>
      <rect
        x="20"
        y="20"
        width="88"
        height="72"
        rx="8"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="34"
        y="58"
        width="12"
        height="22"
        rx="2"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="54"
        y="46"
        width="12"
        height="34"
        rx="2"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
      <rect
        x="74"
        y="34"
        width="12"
        height="46"
        rx="2"
        fill={illustrationGold}
        stroke={illustrationPrimary}
        strokeWidth="2"
      />
    </>
  ),
  empty: (
    <>
      <path
        d="M24 62l12-30h56l12 30v26a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M24 62h24l4 10h24l4-10h24"
        fill="#fff"
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="22" r="4" fill={illustrationGold} />
    </>
  ),
  shield: (
    <>
      <path
        d="M64 14l38 14v26c0 24-16 40-38 48-22-8-38-24-38-48V28z"
        fill={illustrationMint}
        stroke={illustrationPrimary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M48 58l11 11 22-24"
        stroke={illustrationPrimary}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
}
export function Illustration({
  name = 'form',
  className = 'h-24 w-28',
  label,
}: {
  name?: string
  className?: string
  label?: string
}) {
  return (
    <svg
      viewBox="0 0 128 108"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect x="0" y="0" width="128" height="108" rx="20" fill="transparent" />
      <path d="M8 100h112" stroke={illustrationLine} strokeWidth="2" strokeLinecap="round" />
      {(Object.hasOwn(illustrations, name)
        ? illustrations[name as keyof typeof illustrations]
        : undefined) ?? illustrations.form}
    </svg>
  )
}
export function IconTile({
  icon: Icon,
  size = 'md',
  className = '',
}: {
  icon: ComponentType<BrokerIconProps>
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const a =
    size === 'sm'
      ? 'h-9 w-9 [&>svg]:h-[18px] [&>svg]:w-[18px]'
      : size === 'lg'
        ? 'h-14 w-14 [&>svg]:h-7 [&>svg]:w-7'
        : 'h-11 w-11 [&>svg]:h-5 [&>svg]:w-5'
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded bg-primary-soft text-primary ${a} ${className}`}
    >
      <Icon strokeWidth={1.75} aria-hidden />
    </span>
  )
}
