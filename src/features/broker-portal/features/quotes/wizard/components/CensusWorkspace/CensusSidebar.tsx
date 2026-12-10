import { UsersIcon } from '../../../../../components/icons'
import { minimumMembers } from '../../../../../data/planCatalog'
import { summarizeCensus } from '../../../../../model/census'
import type { QuoteDraft } from '../../../../../model/types'

export function CensusSidebar({ draft }: { draft: QuoteDraft }) {
  if (!draft.census.length) return null

  const summary = summarizeCensus(draft.census, draft.startDate)
  const breakdowns = [
    { label: 'Gender split', kind: 'gender', counts: { Male: summary.gender.Male ?? 0, Female: summary.gender.Female ?? 0 } },
    { label: 'Categories', kind: 'category', counts: summary.category },
  ]
  return (
      <section className="census-card census-statistics" aria-label="Census statistics">
        <header className="census-stat-header">
          <h2><UsersIcon aria-hidden /> Census statistics</h2>
          <span className="census-pill">{summary.total} lives</span>
        </header>
        <div className="census-stat-age">
          <div>
            <span>Average age at policy start</span>
            <span className="census-age-note">{summary.over60} over 60 (MAF needed)</span>
          </div>
          <strong>{summary.avgAge.toFixed(1)}</strong>
        </div>
        <div className="census-stat-breakdowns">
          {breakdowns.map(({ label, kind, counts }) => (
            <section key={kind} aria-label={label}>
              <h3>{label}</h3>
              <div className={`census-stat-group census-stat-group-${kind}`}>
              {Object.entries(counts).map(([name, count]) => (
                <div className="census-stat-row" key={name}>
                  <span>{name === '—' ? 'Unassigned' : kind === 'category' ? `Cat. ${name}` : name}</span>
                  <span className="census-stat-track" aria-hidden="true">
                    <span style={{ width: `${(count / summary.total) * 100}%` }} />
                  </span>
                  <strong>{count}</strong>
                </div>
              ))}
              </div>
            </section>
          ))}
        </div>
        <section className="census-stat-relations">
          <h3>Relation breakdown</h3>
          <dl>
            {Object.entries(summary.relation).map(([relation, count]) => (
              <div key={relation}>
                <dt>{relation === '—' ? 'Unassigned' : relation}</dt><dd>{count}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p>MAF required for groups under {minimumMembers} lives or members over age 60.</p>
      </section>
  )
}
