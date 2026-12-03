import { CalendarDays, Download, Eye } from 'lucide-react'
import { calendar, calendarCover } from '../../data/campaigns'
import { base } from './CampaignViewer'

/** Calendar 2027: cover, page count, download and view in a new tab (no inline page images). */
export function CalendarDownload() {
  return <aside className="cp-calendar" aria-labelledby="cp-calendar-title" data-cp-reveal>
    <img className="cp-calendar-cover" src={`${base}${calendarCover.path}`} width={calendarCover.width} height={calendarCover.height} alt="Capa do Calendário Gazin 2027, com a identidade dos 61 anos" loading="lazy" decoding="async" />
    <div className="cp-calendar-body">
      <p className="cp-kicker"><CalendarDays size={14} aria-hidden="true" />2027 · 61 anos Gazin</p>
      <h3 id="cp-calendar-title">{calendar.title}</h3>
      <p>{calendar.description}</p>
      <p className="cp-calendar-meta">PDF · {calendar.pages} páginas ({calendar.pagesNote}) · {calendar.sizeMB.toLocaleString('pt-BR')} MB</p>
      <div className="cp-calendar-actions">
        <a className="cp-button" href={`${base}${calendar.path}`} download={calendar.fileName} type="application/pdf"><Download size={17} aria-hidden="true" />Baixar calendário 2027</a>
        <a className="cp-button is-ghost" href={`${base}${calendar.path}`} target="_blank" rel="noopener" type="application/pdf"><Eye size={17} aria-hidden="true" />Visualizar calendário<span className="pos-sr-only"> (abre em nova aba)</span></a>
      </div>
    </div>
  </aside>
}
