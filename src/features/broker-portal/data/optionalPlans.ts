export const optionalBenefitPlans = {
  Dental: {
    benefit: 'dental',
    plans: [
      {
        v: 'AED 500, 30% co-pay',
        name: 'Dental Essential',
        desc: 'Check-ups, fillings and extractions',
      },
      { v: 'AED 2,000, 20% co-pay', name: 'Dental Plus', desc: 'Adds root canals and crowns' },
      { v: 'AED 5,000, 10% co-pay', name: 'Dental Premium', desc: 'Highest limit, lowest co-pay' },
    ],
  },
  Optical: {
    benefit: 'optical',
    plans: [
      {
        v: 'AED 1,500, 20% co-pay',
        name: 'Optical Standard',
        desc: 'Eye test plus frames and lenses yearly',
      },
      {
        v: 'AED 2,500, 10% co-pay',
        name: 'Optical Plus',
        desc: 'Higher limit, contact lenses included',
      },
    ],
  },
} as const

export const quoteAddOns = [
  {
    v: '24x',
    name: 'Group life 24× monthly salary',
    desc: 'Death and permanent disability, worldwide 24/7',
  },
  { v: '36x', name: 'Group life 36× monthly salary', desc: 'Adds accidental death benefit' },
] as const
