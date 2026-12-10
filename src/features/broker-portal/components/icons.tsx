import { createElement, forwardRef } from 'react'
import type { SVGProps } from 'react'

export type BrokerIconProps = SVGProps<SVGSVGElement> & {
  size?: string | number
  absoluteStrokeWidth?: boolean
  nonScalingStroke?: boolean
}

type IconDefinition = {
  name: string
  size: number
  node: readonly (readonly [string, SVGProps<SVGElement> & { key?: string }])[]
  aliases?: readonly string[]
}

function createIcon(definition: IconDefinition) {
  const Icon = forwardRef<SVGSVGElement, BrokerIconProps>(function BrokerIcon(
    {
      children,
      className,
      color = 'currentColor',
      size,
      width = size ?? definition.size,
      height = size ?? definition.size,
      strokeWidth = 2,
      absoluteStrokeWidth = false,
      nonScalingStroke = false,
      ...attributes
    },
    ref,
  ) {
    const scale = (Number(strokeWidth) * definition.size) / Number(width)
    const accessible = Object.entries(attributes).some(
      ([key, value]) =>
        value != null && (key.startsWith('aria-') || key === 'role' || key === 'title'),
    )
    const classes = [
      'lucide',
      `lucide-${definition.name}`,
      ...(definition.aliases ?? []).map((name) => `lucide-${name}`),
      ...(className?.split(/\s+/) ?? []),
    ]
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        ref={ref}
        width={width}
        height={height}
        viewBox={`0 0 ${definition.size} ${definition.size}`}
        fill="none"
        stroke={color}
        strokeWidth={absoluteStrokeWidth && Number.isFinite(scale) ? scale : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={[...new Set(classes.filter(Boolean))].join(' ')}
        aria-hidden={accessible ? undefined : true}
        {...attributes}
      >
        {definition.node.map(([tag, props]) =>
          createElement(tag, {
            ...(nonScalingStroke ? { vectorEffect: 'non-scaling-stroke' } : {}),
            ...props,
          }),
        )}
        {children}
      </svg>
    )
  })
  Icon.displayName = definition.name
  return Icon
}

const ArchiveIconDefinition: IconDefinition = {
  name: 'archive',
  size: 24,
  node: [
    ['rect', { width: '20', height: '5', x: '2', y: '3', rx: '1', key: '1wp1u1' }],
    ['path', { d: 'M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8', key: '1s80jp' }],
    ['path', { d: 'M10 12h4', key: 'a56b0p' }],
  ],
}
export const ArchiveIcon = createIcon(ArchiveIconDefinition)
const ArrowLeftIconDefinition: IconDefinition = {
  name: 'arrow-left',
  size: 24,
  node: [
    ['path', { d: 'm12 19-7-7 7-7', key: '1l729n' }],
    ['path', { d: 'M19 12H5', key: 'x3x0zl' }],
  ],
}
export const ArrowLeftIcon = createIcon(ArrowLeftIconDefinition)
const ArrowRightIconDefinition: IconDefinition = {
  name: 'arrow-right',
  size: 24,
  node: [
    ['path', { d: 'M5 12h14', key: '1ays0h' }],
    ['path', { d: 'm12 5 7 7-7 7', key: 'xquz4c' }],
  ],
}
export const ArrowRightIcon = createIcon(ArrowRightIconDefinition)
const ArrowUpDownIconDefinition: IconDefinition = {
  name: 'arrow-up-down',
  size: 24,
  node: [
    ['path', { d: 'm21 16-4 4-4-4', key: 'f6ql7i' }],
    ['path', { d: 'M17 20V4', key: '1ejh1v' }],
    ['path', { d: 'm3 8 4-4 4 4', key: '11wl7u' }],
    ['path', { d: 'M7 4v16', key: '1glfcx' }],
  ],
}
export const ArrowUpDownIcon = createIcon(ArrowUpDownIconDefinition)
const ArrowUpRightIconDefinition: IconDefinition = {
  name: 'arrow-up-right',
  size: 24,
  node: [
    ['path', { d: 'M7 7h10v10', key: '1tivn9' }],
    ['path', { d: 'M7 17 17 7', key: '1vkiza' }],
  ],
}
export const ArrowUpRightIcon = createIcon(ArrowUpRightIconDefinition)
const BadgeCheckIconDefinition: IconDefinition = {
  name: 'badge-check',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76',
        key: '18242g',
      },
    ],
    ['path', { d: 'm16 9-5.5 5.5L8 12', key: 'xofnsj' }],
  ],
  aliases: ['verified'],
}
export const BadgeCheckIcon = createIcon(BadgeCheckIconDefinition)
const BanIconDefinition: IconDefinition = {
  name: 'ban',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['path', { d: 'M4.929 4.929 19.07 19.071', key: '196cmz' }],
  ],
}
export const BanIcon = createIcon(BanIconDefinition)
const BanknoteIconDefinition: IconDefinition = {
  name: 'banknote',
  size: 24,
  node: [
    ['rect', { width: '20', height: '12', x: '2', y: '6', rx: '2', key: '9lu3g6' }],
    ['circle', { cx: '12', cy: '12', r: '2', key: '1c9p78' }],
    ['path', { d: 'M6 12h.01M18 12h.01', key: '113zkx' }],
  ],
}
export const BanknoteIcon = createIcon(BanknoteIconDefinition)
const BellRingIconDefinition: IconDefinition = {
  name: 'bell-ring',
  size: 24,
  node: [
    ['path', { d: 'M10.268 21a2 2 0 0 0 3.464 0', key: 'vwvbt9' }],
    ['path', { d: 'M22 8c0-2.3-.8-4.3-2-6', key: '5bb3ad' }],
    [
      'path',
      {
        d: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
        key: '11g9vi',
      },
    ],
    ['path', { d: 'M4 2C2.8 3.7 2 5.7 2 8', key: 'tap9e0' }],
  ],
}
export const BellRingIcon = createIcon(BellRingIconDefinition)
const BellIconDefinition: IconDefinition = {
  name: 'bell',
  size: 24,
  node: [
    ['path', { d: 'M10.268 21a2 2 0 0 0 3.464 0', key: 'vwvbt9' }],
    [
      'path',
      {
        d: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
        key: '11g9vi',
      },
    ],
  ],
}
export const BellIcon = createIcon(BellIconDefinition)
const BuildingComplexIconDefinition: IconDefinition = {
  name: 'building-complex',
  size: 24,
  node: [
    ['path', { d: 'M10 12h4', key: 'a56b0p' }],
    ['path', { d: 'M10 8h4', key: '1sr2af' }],
    ['path', { d: 'M14 21v-3a2 2 0 0 0-4 0v3', key: '1rgiei' }],
    [
      'path',
      {
        d: 'M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2',
        key: 'secmi2',
      },
    ],
    ['path', { d: 'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16', key: '16ra0t' }],
  ],
  aliases: ['building-2'],
}
export const BuildingComplexIcon = createIcon(BuildingComplexIconDefinition)
const CalendarClockIconDefinition: IconDefinition = {
  name: 'calendar-clock',
  size: 24,
  node: [
    ['path', { d: 'M16 2v3', key: 'otl347' }],
    ['path', { d: 'M17 15.5v1.7l1 .625', key: '100ewj' }],
    [
      'path',
      { d: 'M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935', key: 'bb81qd' },
    ],
    ['path', { d: 'M3 9h9.873', key: '7y8bi6' }],
    ['path', { d: 'M8 2v3', key: '1ioesn' }],
    ['circle', { cx: '17', cy: '17', r: '5', key: '1op1d2' }],
  ],
}
export const CalendarClockIcon = createIcon(CalendarClockIconDefinition)
const CalendarDaysIconDefinition: IconDefinition = {
  name: 'calendar-days',
  size: 24,
  node: [
    ['path', { d: 'M8 2v3', key: '1ioesn' }],
    ['path', { d: 'M16 2v3', key: 'otl347' }],
    ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', key: 'h1oib' }],
    ['path', { d: 'M3 9h18', key: '1pudct' }],
    ['path', { d: 'M8 13h.01', key: '1sbv64' }],
    ['path', { d: 'M12 13h.01', key: 'y0uutt' }],
    ['path', { d: 'M16 13h.01', key: 'wip0gl' }],
    ['path', { d: 'M8 17h.01', key: 'p3bg7i' }],
    ['path', { d: 'M12 17h.01', key: 'p32p05' }],
    ['path', { d: 'M16 17h.01', key: 'ql8jdd' }],
  ],
}
export const CalendarDaysIcon = createIcon(CalendarDaysIconDefinition)
const CheckIconDefinition: IconDefinition = {
  name: 'check',
  size: 24,
  node: [['path', { d: 'M20 6 9 17l-5-5', key: '1gmf2c' }]],
}
export const CheckIcon = createIcon(CheckIconDefinition)
const ChevronDownIconDefinition: IconDefinition = {
  name: 'chevron-down',
  size: 24,
  node: [['path', { d: 'm6 9 6 6 6-6', key: 'qrunsl' }]],
}
export const ChevronDownIcon = createIcon(ChevronDownIconDefinition)
const ChevronLeftIconDefinition: IconDefinition = {
  name: 'chevron-left',
  size: 24,
  node: [['path', { d: 'm15 18-6-6 6-6', key: '1wnfg3' }]],
}
export const ChevronLeftIcon = createIcon(ChevronLeftIconDefinition)
const ChevronRightIconDefinition: IconDefinition = {
  name: 'chevron-right',
  size: 24,
  node: [['path', { d: 'm9 18 6-6-6-6', key: 'mthhwq' }]],
}
export const ChevronRightIcon = createIcon(ChevronRightIconDefinition)
const CircleCheckIconDefinition: IconDefinition = {
  name: 'circle-check',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['path', { d: 'm16 9-5.5 5.5L8 12', key: 'xofnsj' }],
  ],
  aliases: ['check-circle-2'],
}
export const CircleCheckIcon = createIcon(CircleCheckIconDefinition)
const CircleExclamationPointIconDefinition: IconDefinition = {
  name: 'circle-exclamation-point',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['line', { x1: '12', x2: '12', y1: '8', y2: '12', key: '1pkeuh' }],
    ['line', { x1: '12', x2: '12.01', y1: '16', y2: '16', key: '4dfq90' }],
  ],
  aliases: ['alert-circle', 'circle-alert'],
}
export const CircleExclamationPointIcon = createIcon(CircleExclamationPointIconDefinition)
const ClipboardListIconDefinition: IconDefinition = {
  name: 'clipboard-list',
  size: 24,
  node: [
    ['rect', { width: '8', height: '4', x: '8', y: '2', rx: '1', ry: '1', key: 'tgr4d6' }],
    [
      'path',
      {
        d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
        key: '116196',
      },
    ],
    ['path', { d: 'M12 11h4', key: '1jrz19' }],
    ['path', { d: 'M12 16h4', key: 'n85exb' }],
    ['path', { d: 'M8 11h.01', key: '1dfujw' }],
    ['path', { d: 'M8 16h.01', key: '18s6g9' }],
  ],
}
export const ClipboardListIcon = createIcon(ClipboardListIconDefinition)
const ClockIconDefinition: IconDefinition = {
  name: 'clock',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['path', { d: 'M12 6v6l4 2', key: 'mmk7yg' }],
  ],
}
export const ClockIcon = createIcon(ClockIconDefinition)
const CloudUploadIconDefinition: IconDefinition = {
  name: 'cloud-upload',
  size: 24,
  node: [
    ['path', { d: 'M12 13v8', key: '1l5pq0' }],
    ['path', { d: 'M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742', key: 'dxddm1' }],
    ['path', { d: 'm9 16 3-3 3 3', key: '1idcnm' }],
  ],
  aliases: ['upload-cloud'],
}
export const CloudUploadIcon = createIcon(CloudUploadIconDefinition)
const Columns3IconDefinition: IconDefinition = {
  name: 'columns-3',
  size: 24,
  node: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2', key: 'afitv7' }],
    ['path', { d: 'M9 3v18', key: 'fh3hqa' }],
    ['path', { d: 'M15 3v18', key: '14nvp0' }],
  ],
  aliases: ['panels-left-right'],
}
export const Columns3Icon = createIcon(Columns3IconDefinition)
const CopyIconDefinition: IconDefinition = {
  name: 'copy',
  size: 24,
  node: [
    ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2', key: '17jyea' }],
    ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', key: 'zix9uf' }],
  ],
}
export const CopyIcon = createIcon(CopyIconDefinition)
const DownloadIconDefinition: IconDefinition = {
  name: 'download',
  size: 24,
  node: [
    ['path', { d: 'M12 15V3', key: 'm9g1x1' }],
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
    ['path', { d: 'm7 10 5 5 5-5', key: 'brsn70' }],
  ],
}
export const DownloadIcon = createIcon(DownloadIconDefinition)
const EllipsisIconDefinition: IconDefinition = {
  name: 'ellipsis',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '1', key: '41hilf' }],
    ['circle', { cx: '19', cy: '12', r: '1', key: '1wjl8i' }],
    ['circle', { cx: '5', cy: '12', r: '1', key: '1pcz8c' }],
  ],
  aliases: ['more-horizontal'],
}
export const EllipsisIcon = createIcon(EllipsisIconDefinition)
const EyeOffIconDefinition: IconDefinition = {
  name: 'eye-off',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49',
        key: 'sschsj',
      },
    ],
    ['path', { d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242', key: '151rxh' }],
    [
      'path',
      {
        d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143',
        key: '13bj9a',
      },
    ],
    ['path', { d: 'm2 2 20 20', key: '1ooewy' }],
  ],
}
export const EyeOffIcon = createIcon(EyeOffIconDefinition)
const EyeIconDefinition: IconDefinition = {
  name: 'eye',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0',
        key: '1nclc0',
      },
    ],
    ['circle', { cx: '12', cy: '12', r: '3', key: '1v7zrd' }],
  ],
}
export const EyeIcon = createIcon(EyeIconDefinition)
const FaceSlightlySmilingIconDefinition: IconDefinition = {
  name: 'face-slightly-smiling',
  size: 24,
  node: [
    ['path', { d: 'M15 10V9', key: '4dkmfx' }],
    ['path', { d: 'M16.472 15a6 6 0 0 1-8.943 0', key: 'rfp2pa' }],
    ['path', { d: 'M9 10V9', key: '1lazqi' }],
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
  ],
  aliases: ['smile'],
}
export const FaceSlightlySmilingIcon = createIcon(FaceSlightlySmilingIconDefinition)
const FilePenLineIconDefinition: IconDefinition = {
  name: 'file-pen-line',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z',
        key: 'ukzhwg',
      },
    ],
    ['path', { d: 'M14.487 7.858A1 1 0 0 1 14 7V2', key: '1klhew' }],
    [
      'path',
      {
        d: 'M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516',
        key: 'rxaxab',
      },
    ],
    ['path', { d: 'M8 18h1', key: '13wk12' }],
  ],
  aliases: ['file-signature'],
}
export const FilePenLineIcon = createIcon(FilePenLineIconDefinition)
const FilePenIconDefinition: IconDefinition = {
  name: 'file-pen',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34',
        key: 'o6klzx',
      },
    ],
    ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5', key: 'wfsgrz' }],
    [
      'path',
      {
        d: 'M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z',
        key: 'zhnas1',
      },
    ],
  ],
  aliases: ['file-edit'],
}
export const FilePenIcon = createIcon(FilePenIconDefinition)
const FileSpreadsheetIconDefinition: IconDefinition = {
  name: 'file-spreadsheet',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
        key: '1oefj6',
      },
    ],
    ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5', key: 'wfsgrz' }],
    ['path', { d: 'M8 13h2', key: 'yr2amv' }],
    ['path', { d: 'M14 13h2', key: 'un5t4a' }],
    ['path', { d: 'M8 17h2', key: '2yhykz' }],
    ['path', { d: 'M14 17h2', key: '10kma7' }],
  ],
}
export const FileSpreadsheetIcon = createIcon(FileSpreadsheetIconDefinition)
const FileTextIconDefinition: IconDefinition = {
  name: 'file-text',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
        key: '1oefj6',
      },
    ],
    ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5', key: 'wfsgrz' }],
    ['path', { d: 'M10 9H8', key: 'b1mrlr' }],
    ['path', { d: 'M16 13H8', key: 't4e002' }],
    ['path', { d: 'M16 17H8', key: 'z1uh3a' }],
  ],
}
export const FileTextIcon = createIcon(FileTextIconDefinition)
const FlaskConicalIconDefinition: IconDefinition = {
  name: 'flask-conical',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2',
        key: '18mbvz',
      },
    ],
    ['path', { d: 'M6.453 15h11.094', key: '3shlmq' }],
    ['path', { d: 'M8.5 2h7', key: 'csnxdl' }],
  ],
}
export const FlaskConicalIcon = createIcon(FlaskConicalIconDefinition)
const FunnelIconDefinition: IconDefinition = {
  name: 'funnel',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z',
        key: 'sc7q7i',
      },
    ],
  ],
  aliases: ['filter'],
}
export const FunnelIcon = createIcon(FunnelIconDefinition)
const GlassesIconDefinition: IconDefinition = {
  name: 'glasses',
  size: 24,
  node: [
    ['circle', { cx: '6', cy: '15', r: '4', key: 'vux9w4' }],
    ['circle', { cx: '18', cy: '15', r: '4', key: '18o8ve' }],
    ['path', { d: 'M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2', key: '1ag4bs' }],
    ['path', { d: 'M2.5 13 5 7c.7-1.3 1.4-2 3-2', key: '1hm1gs' }],
    ['path', { d: 'M21.5 13 19 7c-.7-1.3-1.5-2-3-2', key: '1r31ai' }],
  ],
}
export const GlassesIcon = createIcon(GlassesIconDefinition)
const GlobeIconDefinition: IconDefinition = {
  name: 'globe',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', key: '13o1zl' }],
    ['path', { d: 'M2 12h20', key: '9i4pu4' }],
  ],
}
export const GlobeIcon = createIcon(GlobeIconDefinition)
const Grid2x2IconDefinition: IconDefinition = {
  name: 'grid-2x2',
  size: 24,
  node: [
    ['path', { d: 'M12 3v18', key: '108xh3' }],
    ['path', { d: 'M3 12h18', key: '1i2n21' }],
    ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', key: 'h1oib' }],
  ],
  aliases: ['grid-2-x-2'],
}
export const Grid2x2Icon = createIcon(Grid2x2IconDefinition)
const HandshakeIconDefinition: IconDefinition = {
  name: 'handshake',
  size: 24,
  node: [
    ['path', { d: 'm11 17 2 2a1 1 0 1 0 3-3', key: 'efffak' }],
    [
      'path',
      {
        d: 'm14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4',
        key: '9pr0kb',
      },
    ],
    ['path', { d: 'm21 3 1 11h-2', key: '1tisrp' }],
    ['path', { d: 'M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3', key: '1uvwmv' }],
    ['path', { d: 'M3 4h8', key: '1ep09j' }],
  ],
}
export const HandshakeIcon = createIcon(HandshakeIconDefinition)
const HeartPulseIconDefinition: IconDefinition = {
  name: 'heart-pulse',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5',
        key: 'mvr1a0',
      },
    ],
    ['path', { d: 'M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27', key: 'auskq0' }],
  ],
}
export const HeartPulseIcon = createIcon(HeartPulseIconDefinition)
const InfoIconDefinition: IconDefinition = {
  name: 'info',
  size: 24,
  node: [
    ['circle', { cx: '12', cy: '12', r: '10', key: '1mglay' }],
    ['path', { d: 'M12 16v-4', key: '1dtifu' }],
    ['path', { d: 'M12 8h.01', key: 'e9boi3' }],
  ],
}
export const InfoIcon = createIcon(InfoIconDefinition)
const LanguagesIconDefinition: IconDefinition = {
  name: 'languages',
  size: 24,
  node: [
    ['path', { d: 'm5 8 6 6', key: '1wu5hv' }],
    ['path', { d: 'm4 14 6-6 2-3', key: '1k1g8d' }],
    ['path', { d: 'M2 5h12', key: 'or177f' }],
    ['path', { d: 'M7 2h1', key: '1t2jsx' }],
    ['path', { d: 'm22 22-5-10-5 10', key: 'don7ne' }],
    ['path', { d: 'M14 18h6', key: '1m8k6r' }],
  ],
}
export const LanguagesIcon = createIcon(LanguagesIconDefinition)
const LayersIconDefinition: IconDefinition = {
  name: 'layers',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z',
        key: 'zw3jo',
      },
    ],
    [
      'path',
      {
        d: 'M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12',
        key: '1wduqc',
      },
    ],
    [
      'path',
      {
        d: 'M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
        key: 'kqbvx6',
      },
    ],
  ],
  aliases: ['layers-3'],
}
export const LayersIcon = createIcon(LayersIconDefinition)
const LayoutGridIconDefinition: IconDefinition = {
  name: 'layout-grid',
  size: 24,
  node: [
    ['rect', { width: '7', height: '7', x: '3', y: '3', rx: '1', key: '1g98yp' }],
    ['rect', { width: '7', height: '7', x: '14', y: '3', rx: '1', key: '6d4xhi' }],
    ['rect', { width: '7', height: '7', x: '14', y: '14', rx: '1', key: 'nxv5o0' }],
    ['rect', { width: '7', height: '7', x: '3', y: '14', rx: '1', key: '1bb6yr' }],
  ],
}
export const LayoutGridIcon = createIcon(LayoutGridIconDefinition)
const LibraryIconDefinition: IconDefinition = {
  name: 'library',
  size: 24,
  node: [
    ['path', { d: 'm16 6 4 14', key: 'ji33uf' }],
    ['path', { d: 'M12 6v14', key: '1n7gus' }],
    ['path', { d: 'M8 8v12', key: '1gg7y9' }],
    ['path', { d: 'M4 4v16', key: '6qkkli' }],
  ],
}
export const LibraryIcon = createIcon(LibraryIconDefinition)
const LoaderCircleIconDefinition: IconDefinition = {
  name: 'loader-circle',
  size: 24,
  node: [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56', key: '13zald' }]],
  aliases: ['loader-2'],
}
export const LoaderCircleIcon = createIcon(LoaderCircleIconDefinition)
const LockIconDefinition: IconDefinition = {
  name: 'lock',
  size: 24,
  node: [
    ['rect', { width: '18', height: '11', x: '3', y: '11', rx: '2', ry: '2', key: '1w4ew1' }],
    ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4', key: 'fwvmzm' }],
  ],
}
export const LockIcon = createIcon(LockIconDefinition)
const LogOutIconDefinition: IconDefinition = {
  name: 'log-out',
  size: 24,
  node: [
    ['path', { d: 'm16 17 5-5-5-5', key: '1bji2h' }],
    ['path', { d: 'M21 12H9', key: 'dn1m92' }],
    ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', key: '1uf3rs' }],
  ],
}
export const LogOutIcon = createIcon(LogOutIconDefinition)
const MailIconDefinition: IconDefinition = {
  name: 'mail',
  size: 24,
  node: [
    ['path', { d: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7', key: '132q7q' }],
    ['rect', { x: '2', y: '4', width: '20', height: '16', rx: '2', key: 'izxlao' }],
  ],
}
export const MailIcon = createIcon(MailIconDefinition)
const MapIconDefinition: IconDefinition = {
  name: 'map',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z',
        key: '169xi5',
      },
    ],
    ['path', { d: 'M15 5.764v15', key: '1pn4in' }],
    ['path', { d: 'M9 3.236v15', key: '1uimfh' }],
  ],
}
export const MapIcon = createIcon(MapIconDefinition)
const MessageSquareIconDefinition: IconDefinition = {
  name: 'message-square',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z',
        key: '18887p',
      },
    ],
  ],
}
export const MessageSquareIcon = createIcon(MessageSquareIconDefinition)
const PaletteIconDefinition: IconDefinition = {
  name: 'palette',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z',
        key: 'e79jfc',
      },
    ],
    ['circle', { cx: '13.5', cy: '6.5', r: '.5', fill: 'currentColor', key: '1okk4w' }],
    ['circle', { cx: '17.5', cy: '10.5', r: '.5', fill: 'currentColor', key: 'f64h9f' }],
    ['circle', { cx: '6.5', cy: '12.5', r: '.5', fill: 'currentColor', key: 'qy21gx' }],
    ['circle', { cx: '8.5', cy: '7.5', r: '.5', fill: 'currentColor', key: 'fotxhn' }],
  ],
}
export const PaletteIcon = createIcon(PaletteIconDefinition)
const PaperclipIconDefinition: IconDefinition = {
  name: 'paperclip',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'm16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551',
        key: '1miecu',
      },
    ],
  ],
}
export const PaperclipIcon = createIcon(PaperclipIconDefinition)
const PenLineIconDefinition: IconDefinition = {
  name: 'pen-line',
  size: 24,
  node: [
    ['path', { d: 'M13 21h8', key: '1jsn5i' }],
    [
      'path',
      {
        d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
        key: '1a8usu',
      },
    ],
  ],
  aliases: ['edit-3'],
}
export const PenLineIcon = createIcon(PenLineIconDefinition)
const PencilIconDefinition: IconDefinition = {
  name: 'pencil',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
        key: '1a8usu',
      },
    ],
    ['path', { d: 'm15 5 4 4', key: '1mk7zo' }],
  ],
}
export const PencilIcon = createIcon(PencilIconDefinition)
const PercentIconDefinition: IconDefinition = {
  name: 'percent',
  size: 24,
  node: [
    ['line', { x1: '19', x2: '5', y1: '5', y2: '19', key: '1x9vlm' }],
    ['circle', { cx: '6.5', cy: '6.5', r: '2.5', key: '4mh3h7' }],
    ['circle', { cx: '17.5', cy: '17.5', r: '2.5', key: '1mdrzq' }],
  ],
}
export const PercentIcon = createIcon(PercentIconDefinition)
const PhoneIconDefinition: IconDefinition = {
  name: 'phone',
  size: 24,
  node: [
    ['path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.92a16 16 0 0 0 6 6l1.29-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92z', key: 'phone-handset' }],
  ],
}
export const PhoneIcon = createIcon(PhoneIconDefinition)
const PlusIconDefinition: IconDefinition = {
  name: 'plus',
  size: 24,
  node: [
    ['path', { d: 'M5 12h14', key: '1ays0h' }],
    ['path', { d: 'M12 5v14', key: 's699le' }],
  ],
}
export const PlusIcon = createIcon(PlusIconDefinition)
const RefreshCwIconDefinition: IconDefinition = {
  name: 'refresh-cw',
  size: 24,
  node: [
    ['path', { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', key: 'v9h5vc' }],
    ['path', { d: 'M21 3v5h-5', key: '1q7to0' }],
    ['path', { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', key: '3uifl3' }],
    ['path', { d: 'M8 16H3v5', key: '1cv678' }],
  ],
}
export const RefreshCwIcon = createIcon(RefreshCwIconDefinition)
const RotateCwIconDefinition: IconDefinition = {
  name: 'rotate-cw',
  size: 24,
  node: [
    ['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8', key: '1p45f6' }],
    ['path', { d: 'M21 3v5h-5', key: '1q7to0' }],
  ],
}
export const RotateCwIcon = createIcon(RotateCwIconDefinition)
const SaveIconDefinition: IconDefinition = {
  name: 'save',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
        key: '1c8476',
      },
    ],
    ['path', { d: 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7', key: '1ydtos' }],
    ['path', { d: 'M7 3v4a1 1 0 0 0 1 1h7', key: 't51u73' }],
  ],
}
export const SaveIcon = createIcon(SaveIconDefinition)
const SearchIconDefinition: IconDefinition = {
  name: 'search',
  size: 24,
  node: [
    ['path', { d: 'm21 21-4.34-4.34', key: '14j7rj' }],
    ['circle', { cx: '11', cy: '11', r: '8', key: '4ej97u' }],
  ],
}
export const SearchIcon = createIcon(SearchIconDefinition)
const SendIconDefinition: IconDefinition = {
  name: 'send',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z',
        key: '16rpl6',
      },
    ],
    ['path', { d: 'M20.7 3.3 9.34 14.66', key: 'zlf921' }],
  ],
}
export const SendIcon = createIcon(SendIconDefinition)
const SettingsIconDefinition: IconDefinition = {
  name: 'settings',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915',
        key: '1i5ecw',
      },
    ],
    ['circle', { cx: '12', cy: '12', r: '3', key: '1v7zrd' }],
  ],
}
export const SettingsIcon = createIcon(SettingsIconDefinition)
const ShieldCheckIconDefinition: IconDefinition = {
  name: 'shield-check',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
        key: 'oel41y',
      },
    ],
    ['path', { d: 'm9 12 2 2 4-4', key: 'dzmm74' }],
  ],
}
export const ShieldCheckIcon = createIcon(ShieldCheckIconDefinition)
const SlidersHorizontalIconDefinition: IconDefinition = {
  name: 'sliders-horizontal',
  size: 24,
  node: [
    ['line', { x1: '21', x2: '14', y1: '4', y2: '4', key: '1y6pzg' }],
    ['line', { x1: '10', x2: '3', y1: '4', y2: '4', key: '1ygl7k' }],
    ['line', { x1: '21', x2: '12', y1: '12', y2: '12', key: '1bmf7m' }],
    ['line', { x1: '8', x2: '3', y1: '12', y2: '12', key: '1wb1l4' }],
    ['line', { x1: '21', x2: '16', y1: '20', y2: '20', key: '1j7f8y' }],
    ['line', { x1: '12', x2: '3', y1: '20', y2: '20', key: '1p8h43' }],
    ['line', { x1: '14', x2: '14', y1: '2', y2: '6', key: '1w9h1f' }],
    ['line', { x1: '8', x2: '8', y1: '10', y2: '14', key: '1k5l3m' }],
    ['line', { x1: '16', x2: '16', y1: '18', y2: '22', key: '1q7mh4' }],
  ],
}
export const SlidersHorizontalIcon = createIcon(SlidersHorizontalIconDefinition)
const ShieldHalfIconDefinition: IconDefinition = {
  name: 'shield-half',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
        key: 'oel41y',
      },
    ],
    ['path', { d: 'M12 22V2', key: 'zs6s6o' }],
  ],
}
export const ShieldHalfIcon = createIcon(ShieldHalfIconDefinition)
const ShieldPlusIconDefinition: IconDefinition = {
  name: 'shield-plus',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
        key: 'oel41y',
      },
    ],
    ['path', { d: 'M9 12h6', key: '1c52cq' }],
    ['path', { d: 'M12 9v6', key: '199k2o' }],
  ],
}
export const ShieldPlusIcon = createIcon(ShieldPlusIconDefinition)
const ShieldIconDefinition: IconDefinition = {
  name: 'shield',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
        key: 'oel41y',
      },
    ],
  ],
}
export const ShieldIcon = createIcon(ShieldIconDefinition)
const SparklesIconDefinition: IconDefinition = {
  name: 'sparkles',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z',
        key: '1s2grr',
      },
    ],
    ['path', { d: 'M20 2v4', key: '1rf3ol' }],
    ['path', { d: 'M22 4h-4', key: 'gwowj6' }],
    ['circle', { cx: '4', cy: '20', r: '2', key: '6kqj1y' }],
  ],
  aliases: ['stars'],
}
export const SparklesIcon = createIcon(SparklesIconDefinition)
const StethoscopeIconDefinition: IconDefinition = {
  name: 'stethoscope',
  size: 24,
  node: [
    ['path', { d: 'M11 2v2', key: '1539x4' }],
    ['path', { d: 'M5 2v2', key: '1yf1q8' }],
    ['path', { d: 'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1', key: 'rb5t3r' }],
    ['path', { d: 'M8 15a6 6 0 0 0 12 0v-3', key: 'x18d4x' }],
    ['circle', { cx: '20', cy: '10', r: '2', key: 'ts1r5v' }],
  ],
}
export const StethoscopeIcon = createIcon(StethoscopeIconDefinition)
const ThumbsDownIconDefinition: IconDefinition = {
  name: 'thumbs-down',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88',
        key: 'nqahsp',
      },
    ],
    ['path', { d: 'M17 14V2', key: '8ymqnk' }],
  ],
}
export const ThumbsDownIcon = createIcon(ThumbsDownIconDefinition)
const ThumbsUpIconDefinition: IconDefinition = {
  name: 'thumbs-up',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88',
        key: 'txridt',
      },
    ],
    ['path', { d: 'M7 10v12', key: '1qc93n' }],
  ],
}
export const ThumbsUpIcon = createIcon(ThumbsUpIconDefinition)
const TrashIconDefinition: IconDefinition = {
  name: 'trash',
  size: 24,
  node: [
    ['path', { d: 'M10 11v6', key: 'nco0om' }],
    ['path', { d: 'M14 11v6', key: 'outv1u' }],
    ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', key: 'miytrc' }],
    ['path', { d: 'M3 6h18', key: 'd0wm0j' }],
    ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', key: 'e791ji' }],
  ],
  aliases: ['trash-2'],
}
export const TrashIcon = createIcon(TrashIconDefinition)
const TriangleExclamationPointIconDefinition: IconDefinition = {
  name: 'triangle-exclamation-point',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
        key: 'wmoenq',
      },
    ],
    ['path', { d: 'M12 9v4', key: 'juzpu7' }],
    ['path', { d: 'M12 17h.01', key: 'p32p05' }],
  ],
  aliases: ['alert-triangle', 'triangle-alert'],
}
export const TriangleExclamationPointIcon = createIcon(TriangleExclamationPointIconDefinition)
const TrophyIconDefinition: IconDefinition = {
  name: 'trophy',
  size: 24,
  node: [
    ['path', { d: 'M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2', key: 'pwuv1l' }],
    ['path', { d: 'M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2', key: '1y54w1' }],
    ['path', { d: 'M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3', key: 'e30mpu' }],
    ['path', { d: 'M4 22h16', key: '57wxv0' }],
    ['path', { d: 'M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z', key: '1mhfuq' }],
    ['path', { d: 'M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3', key: 'i0yafy' }],
  ],
}
export const TrophyIcon = createIcon(TrophyIconDefinition)
const UmbrellaIconDefinition: IconDefinition = {
  name: 'umbrella',
  size: 24,
  node: [
    ['path', { d: 'M12 13v7a2 2 0 0 0 4 0', key: 'rpgb42' }],
    ['path', { d: 'M12 2v2', key: 'tus03m' }],
    [
      'path',
      {
        d: 'M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z',
        key: '124nyo',
      },
    ],
  ],
}
export const UmbrellaIcon = createIcon(UmbrellaIconDefinition)
const Undo2IconDefinition: IconDefinition = {
  name: 'undo-2',
  size: 24,
  node: [
    ['path', { d: 'M9 14 4 9l5-5', key: '102s5s' }],
    ['path', { d: 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11', key: '1hiwst' }],
  ],
}
export const Undo2Icon = createIcon(Undo2IconDefinition)
const UploadIconDefinition: IconDefinition = {
  name: 'upload',
  size: 24,
  node: [
    ['path', { d: 'M12 3v12', key: '1x0j5s' }],
    ['path', { d: 'm17 8-5-5-5 5', key: '7q97r8' }],
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', key: 'ih7n3h' }],
  ],
}
export const UploadIcon = createIcon(UploadIconDefinition)
const UserIconDefinition: IconDefinition = {
  name: 'user',
  size: 24,
  node: [
    ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', key: '975kel' }],
    ['circle', { cx: '12', cy: '7', r: '4', key: '17ys0d' }],
  ],
}
export const UserIcon = createIcon(UserIconDefinition)
const UsersIconDefinition: IconDefinition = {
  name: 'users',
  size: 24,
  node: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
    ['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744', key: '16gr8j' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87', key: 'kshegd' }],
    ['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
  ],
}
export const UsersIcon = createIcon(UsersIconDefinition)
const WalletIconDefinition: IconDefinition = {
  name: 'wallet',
  size: 24,
  node: [
    [
      'path',
      {
        d: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1',
        key: '18etb6',
      },
    ],
    ['path', { d: 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4', key: 'xoc0q4' }],
  ],
}
export const WalletIcon = createIcon(WalletIconDefinition)
const XIconDefinition: IconDefinition = {
  name: 'x',
  size: 24,
  node: [
    ['path', { d: 'M18 6 6 18', key: '1bl5f8' }],
    ['path', { d: 'm6 6 12 12', key: 'd8bk6v' }],
  ],
}
export const CloseIcon = createIcon(XIconDefinition)
