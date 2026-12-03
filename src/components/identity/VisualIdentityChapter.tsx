import type { Chapter } from '../../data/brandChapters'
import { LogoSection } from './LogoSection'
import { BrandColors } from './BrandColors'
import { TypographyShowcase } from './TypographyShowcase'
import { LogoVariants } from './LogoVariants'
import { ClearSpaceDemo } from './ClearSpaceDemo'
import { MinimumSizeDemo } from './MinimumSizeDemo'
import { IncorrectUsageGallery } from './IncorrectUsageGallery'
import { GraphicLanguage } from './GraphicLanguage'
import { BrandArchitecture } from './BrandArchitecture'
import { IconographySection } from './iconography/IconographySection'
import '../../styles/identity.css'

/** Chapter 02 body: ten interactive subtopics built from src/data/visualIdentity.ts. */
export function VisualIdentityBody({ chapter }: { chapter: Chapter }) {
  const [logo, graphics, colors, type, versions, clearSpace, sizes, misuse, iconography, group] = chapter.subsections
  return <div className="chapter-body layout-identity">
    <LogoSection subsection={logo} />
    <GraphicLanguage subsection={graphics} />
    <BrandColors subsection={colors} />
    <TypographyShowcase subsection={type} />
    <LogoVariants subsection={versions} />
    <ClearSpaceDemo subsection={clearSpace} />
    <MinimumSizeDemo subsection={sizes} />
    <IncorrectUsageGallery subsection={misuse} />
    <IconographySection subsection={iconography} />
    <BrandArchitecture subsection={group} />
  </div>
}
