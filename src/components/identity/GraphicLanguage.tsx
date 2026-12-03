import type { Subsection } from '../../data/brandChapters'
import { symbology, symbologyClosing } from '../../data/visualIdentity'
import { H, IdentitySection, LogoLetters, W, logoOutline } from './shared'

function SymbolGlyph({ id }: { id: string }) {
  return <svg className={`vi-symbol-glyph is-${id}`} viewBox={`-40 -40 ${W + 80} ${H + 80}`} aria-hidden="true">
    {/* "Nome em branco": only the GAZIN letters, taken from the original file (no box). */}
    {id === 'branco' ? <LogoLetters solid /> : <path d={logoOutline} />}
  </svg>
}

/** 02.8: the few elements of the logo and what each one means (former "Simbologia"). */
export function GraphicLanguage({ subsection }: { subsection: Subsection }) {
  return <IdentitySection subsection={subsection} className="vi-graphics-section"
    lead={<p>A identidade da Gazin se apoia em poucos elementos, encaixados de forma simétrica. Cada um deles carrega um significado.</p>}>
    <ol className="vi-symbology-list">
      {symbology.map((item, index) => <li key={item.id} className="vi-symbol" data-vi-reveal>
        <span className="vi-symbol-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <SymbolGlyph id={item.id} />
        <h4>{item.title}</h4>
        <p className="vi-symbol-words">{item.words.join(' · ')}</p>
        <p className="vi-muted">{item.text}</p>
      </li>)}
    </ol>
    <p className="vi-closing" data-vi-reveal>{symbologyClosing}</p>
  </IdentitySection>
}
