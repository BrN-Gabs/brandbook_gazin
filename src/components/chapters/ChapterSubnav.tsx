import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import type { Chapter } from '../../data/brandChapters'

/** Subtopic at the reading line (40% of the viewport), like the global navigation. */
function useActiveSubsection(ids: string[]) {
  const [active, setActive] = useState('')
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = innerHeight * .4
      let current = '', currentTop = -Infinity
      for (const id of ids) {
        const element = document.getElementById(id)
        // Hidden panels (tabbed chapters) have no box and never count as read.
        if (!element || !element.getClientRects().length) continue
        const top = element.getBoundingClientRect().top
        if (top > line) continue
        // Cards side by side (horizontal rails) share the same top: the selected one wins.
        const sameRow = Math.abs(top - currentTop) < 2
        if (!sameRow || element.classList.contains('is-active')) { current = id; currentTop = top }
      }
      // Past the end of the chapter body nothing is active.
      // (The whole body, so a rail of cards followed by a shared demo stage keeps its subtopic.)
      const last = document.getElementById(ids[ids.length - 1])
      const end = last?.closest<HTMLElement>('.chapter-body') ?? last
      if (end && end.getClientRects().length && end.getBoundingClientRect().bottom < line) current = ''
      setActive(previous => previous === current ? previous : current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('resize', schedule) }
  }, [ids])
  return active
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const mix = (from: number, to: number, t: number) => from + (to - from) * t
const mixColor = (from: string, to: string, t: number) => `color-mix(in srgb, ${to} ${(t * 100).toFixed(1)}%, ${from})`

/**
 * Scroll-driven morph: the chapter index (list under the title) turns into the sticky pill.
 * Only one of them is ever on screen; in between, a fixed layer of "ghost" items travels
 * from each list row to its place in the pill, shrinking to the number as it goes.
 * The pill's track sits exactly where the list starts (margins measured here, with no net
 * effect on the layout), so it pins at the top at the same moment the list reaches it and
 * the morph happens only there, in a short stretch of scroll.
 */
function useIndexMorph(chapterId: string, anchor: RefObject<HTMLDivElement | null>, pill: RefObject<HTMLElement | null>, layer: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const chapter = document.getElementById(chapterId)
    const list = chapter?.querySelector<HTMLElement>('.chapter-nav ol')
    if (!chapter || !list || !anchor.current || !pill.current || !layer.current) return
    const track = anchor.current, nav = pill.current, ghostLayer = layer.current
    const rows = [...list.querySelectorAll<HTMLElement>('a')]
    const targets = [...nav.querySelectorAll<HTMLElement>('ol a')]
    const targetList = nav.querySelector<HTMLElement>('ol')!
    const box = ghostLayer.querySelector<HTMLElement>('.subnav-morph-box')!
    const ghosts = [...ghostLayer.querySelectorAll<HTMLElement>('.subnav-morph-row')]
    let stage = ''
    let frame = 0
    let offset = 0

    const setStage = (next: string) => {
      if (next === stage) return
      stage = next
      chapter.dataset.subnav = next
    }

    const update = () => {
      frame = 0
      const top = list.getBoundingClientRect().top
      // Outside the chapter: nothing to compute.
      if (top > innerHeight * 2) { setStage('list'); return }
      const stickyTop = parseFloat(getComputedStyle(track).top) || 0
      // Align the track with the top of the list whenever it is not pinned (its box then shows its place in the flow).
      const trackTop = track.getBoundingClientRect().top
      if (trackTop > stickyTop + .5 && Math.abs(trackTop - top) > .5) {
        offset += trackTop - top
        track.style.marginTop = `${-offset}px`
        track.style.marginBottom = `${offset - 1}px` // 1px: the track's border, which keeps both margins apart
      }
      // Morph only while the list crosses the top of the screen.
      const start = stickyTop + 70, end = stickyTop - 170
      const progress = clamp((start - top) / (start - end))
      const motion = document.documentElement.classList.contains('motion-enabled')
      if (progress >= 1) { setStage('pill'); return }
      if (progress <= 0 || !motion) { setStage('list'); return }
      setStage('morph')

      const from = list.getBoundingClientRect()
      const to = nav.getBoundingClientRect()
      const clip = targetList.getBoundingClientRect()
      const boxT = ease(clamp((progress - .15) / .85))
      Object.assign(box.style, {
        left: `${mix(from.left, to.left, boxT)}px`, top: `${mix(from.top, to.top, boxT)}px`,
        width: `${mix(from.width, to.width, boxT)}px`, height: `${mix(from.height, to.height, boxT)}px`,
        borderRadius: `${mix(0, to.height / 2, boxT)}px`,
      })
      box.style.setProperty('--p', boxT.toFixed(3))

      const count = rows.length
      const stagger = Math.min(.05, .4 / count)
      const listColor = getComputedStyle(rows[0]).color
      const listAccent = getComputedStyle(rows[0].querySelector('span')!).color
      rows.forEach((row, index) => {
        const ghost = ghosts[index], target = targets[index]
        const order = index // top rows, already next to the pill, go first
        const t = ease(clamp((progress - order * stagger) / (1 - (count - 1) * stagger)))
        const a = row.getBoundingClientRect(), b = target.getBoundingClientRect()
        const current = target.getAttribute('aria-current') === 'true'
        const targetColor = getComputedStyle(target).color
        const outside = b.right > clip.right + 1 || b.left < clip.left - 1
        Object.assign(ghost.style, {
          left: `${mix(a.left, b.left, t)}px`, top: `${mix(a.top, b.top, t)}px`,
          width: `${mix(a.width, b.width, t)}px`, height: `${mix(a.height, b.height, t)}px`,
          paddingLeft: `${mix(2, 10, t)}px`, gap: `${mix(14, current ? 8 : 0, t)}px`,
          borderRadius: `${mix(0, b.height / 2, t)}px`,
          color: mixColor(listColor, targetColor, t),
          opacity: outside ? String(1 - t) : '1',
          background: current ? `color-mix(in srgb, var(--gazin-blue) ${(t * 100).toFixed(1)}%, transparent)` : 'transparent',
          borderTopColor: `color-mix(in srgb, var(--ch-line) ${((1 - t) * 100).toFixed(1)}%, transparent)`,
        })
        const number = ghost.firstElementChild as HTMLElement, title = ghost.lastElementChild as HTMLElement
        number.style.minWidth = `${mix(32, 0, t)}px`
        number.style.color = mixColor(listAccent, targetColor, t)
        title.style.fontSize = `${mix(13, 12, t)}px`
        title.style.opacity = current ? '1' : String(clamp(1 - t * 1.8))
      })
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      delete chapter.dataset.subnav
    }
  }, [chapterId, anchor, pill, layer])
}

/**
 * Contextual index of every chapter: the list under the title morphs into a sticky pill
 * that marks the current subtopic. Links are ordinary anchors, so the global smooth-scroll handles them.
 */
export function ChapterSubnav({ chapter }: { chapter: Chapter }) {
  const ids = useMemo(() => chapter.subsections.map(subsection => subsection.id), [chapter])
  const active = useActiveSubsection(ids)
  const anchor = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  useIndexMorph(chapter.id, anchor, pill, layer)

  // Keep the active item visible in the horizontally scrolling list (mobile) without moving the page.
  useEffect(() => {
    const scroller = list.current
    const item = scroller?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!scroller || !item || scroller.scrollWidth <= scroller.clientWidth) return
    const left = item.offsetLeft - scroller.clientWidth / 2 + item.offsetWidth / 2
    scroller.scrollTo({ left, behavior: document.documentElement.classList.contains('motion-enabled') ? 'smooth' : 'auto' })
  }, [active])

  return <>
    <div ref={anchor} className="chapter-subnav-track">
      <nav ref={pill} className={`vi-subnav ${active ? 'is-active' : ''}`} aria-label={`${chapter.title}: navegação entre os subtópicos`}>
        <span className="vi-subnav-label" aria-hidden="true">{chapter.number}</span>
        <ol ref={list}>
          {chapter.subsections.map(subsection => <li key={subsection.id}>
            <a href={`#${subsection.id}`} aria-current={active === subsection.id ? 'true' : undefined}>
              <b>{subsection.number}</b><span>{subsection.title}</span>
            </a>
          </li>)}
        </ol>
      </nav>
    </div>
    <div ref={layer} className="subnav-morph" aria-hidden="true">
      <span className="subnav-morph-box"><span className="subnav-morph-label">{chapter.number}</span></span>
      {chapter.subsections.map(subsection => <a key={subsection.id} href={`#${subsection.id}`} tabIndex={-1} className="subnav-morph-row">
        <b>{subsection.number}</b><span>{subsection.title}</span>
      </a>)}
    </div>
  </>
}
