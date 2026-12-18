import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import individualArt from '../../../../../assets/quote-type-individual.jpg'
import companyArt from '../../../../../assets/quote-type-company.jpg'
import {
  ArrowRightIcon,
  BuildingComplexIcon,
  CheckIcon,
  CircleCheckIcon,
  SparklesIcon,
  UserIcon,
} from '../../../components/icons'

const choices = [
  {
    id: 'individual',
    title: 'Just Me',
    badge: 'Individual & Family',
    description: 'Employment or family visa holder seeking personal medical coverage.',
    image: individualArt,
    alt: 'Woman in front of a medical shield',
    action: 'Start Individual Quote',
    feedback: 'Just Me selected — opening individual health quote flow…',
    highlights: [
      'Covers individual or sponsored family members',
      'Instant DHA, DoH & MoH plan matching',
      'Fast 3-minute guided application',
    ],
    Icon: UserIcon,
  },
  {
    id: 'company',
    title: 'For Company',
    badge: 'SME Group Medical',
    description: 'Group health insurance for UAE businesses, employees, and dependents.',
    image: companyArt,
    alt: 'Three colleagues in front of a medical shield',
    action: 'Start Company Quote',
    feedback: 'For Company selected — opening SME group medical quote flow…',
    highlights: [
      'Bulk Excel & CSV census upload with validation',
      'Compare 14+ TPA plans with Basmah fee & 5% VAT',
      'Digital MAF collection & instant PDF proposal',
    ],
    Icon: BuildingComplexIcon,
  },
] as const

export function QuoteTypePage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<(typeof choices)[number] | null>(null)

  useEffect(() => {
    if (!selected) return
    const timer = window.setTimeout(() => {
      if (selected.id === 'company') {
        navigate('/quotes/new')
      } else {
        window.location.hash = '/inquiry/start/0?for=self&source=broker'
      }
    }, 200)
    return () => window.clearTimeout(timer)
  }, [navigate, selected])

  return (
    <section className="quote-type-page" aria-labelledby="quote-type-title">
      <header className="quote-type-heading">
        <span className="quote-type-kicker"><SparklesIcon aria-hidden /> New Health Quote</span>
        <h1 id="quote-type-title">Who Are You Quoting For?</h1>
        <p>Choose individual or company group medical coverage to launch the right underwriting flow.</p>
      </header>

      <div className="quote-type-options" role="group" aria-label="Select quote type">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className="quote-type-card"
            aria-disabled={selected !== null}
            data-selected={selected?.id === choice.id}
            onClick={() => { if (!selected) setSelected(choice) }}
          >
            <div className="quote-type-details">
              <div className="quote-type-art">
                <img src={choice.image} alt={choice.alt} />
                <span className="quote-type-badge"><choice.Icon aria-hidden />{choice.badge}</span>
              </div>
              <div className="quote-type-copy">
                <div>
                  <h2>{choice.title}</h2>
                  <p>{choice.description}</p>
                </div>
                <span className="quote-type-icon"><choice.Icon aria-hidden /></span>
              </div>
              <ul className="quote-type-highlights">
                {choice.highlights.map((highlight) => (
                  <li key={highlight}>
                    <span><CheckIcon aria-hidden /></span>{highlight}
                  </li>
                ))}
              </ul>
            </div>
            <span className="quote-type-action">{choice.action}<ArrowRightIcon aria-hidden /></span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="quote-type-feedback" role="status">
          <span><CircleCheckIcon aria-hidden />{selected.feedback}</span>
          <strong>Selected</strong>
        </div>
      )}
    </section>
  )
}
