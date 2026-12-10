import { useState } from 'react'
import { IconTile, Illustration } from '../../../../../components/ui/Illustration'
import {
  ArrowRightIcon,
  ChevronDownIcon,
  DownloadIcon,
  InfoIcon,
  SparklesIcon,
} from '../../../../../components/icons'

export function CensusEntry({
  columns,
  onDownload,
  onSample,
  onManual,
}: {
  columns: readonly string[]
  onDownload: () => void
  onSample: () => void
  onManual: () => void
}) {
  const [guideOpen, setGuideOpen] = useState(false)
  const methods = [
    {
      title: 'Download template',
      description: 'CSV with the right columns and sample members.',
      illustration: 'form',
      actionIcon: DownloadIcon,
      action: 'Download',
      run: onDownload,
    },
    {
      title: 'Upload census',
      description: '.xlsx or .csv, up to 5 MB. Try it with our sample census file.',
      illustration: 'upload',
      actionIcon: SparklesIcon,
      action: 'Use sample file',
      run: onSample,
    },
    {
      title: 'Enter manually',
      description: 'Add members one row at a time. Best for small groups.',
      illustration: 'keyboard',
      actionIcon: ArrowRightIcon,
      action: 'Start filling',
      run: onManual,
    },
  ]

  return (
    <>
      <section className="census-card">
        <div className="census-card-line">
          <IconTile icon={InfoIcon} size="sm" />
          <div className="census-grow">
            <h2>What is a census?</h2>
            <p>
              A list of every person to be insured: employees and their dependants.
              Dependants repeat their employee’s number.
            </p>
          </div>
          <button
            className="census-pill"
            type="button"
            aria-expanded={guideOpen}
            onClick={() => setGuideOpen(!guideOpen)}
          >
            Required columns <ChevronDownIcon aria-hidden />
          </button>
        </div>
        {guideOpen && (
          <ul className="census-column-list" aria-label="Required census columns">
            {columns.map((column) => (
              <li key={column}>{column}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="census-methods" aria-label="Census entry methods">
        {methods.map(
          ({ title, description, illustration, actionIcon: ActionIcon, action, run }) => (
            <article
              key={title}
              className="census-card census-method"
            >
              <div className="census-method-art">
                <Illustration name={illustration} className="census-method-illustration" />
              </div>
              <div className="census-method-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <button type="button" onClick={run} className="census-method-action">
                {action}
                <ActionIcon aria-hidden />
              </button>
            </article>
          ),
        )}
      </section>
    </>
  )
}

