/**
 * Sections that can be switched off without deleting their code.
 * To bring a section back, change its value to `true`: the page, the menus and the tests follow.
 */
export const features = {
  /** Árvore da Jornada de Sucesso (src/sections/SuccessTree.tsx, src/components/tree/, src/motion/TreeAnimations.ts). */
  successTree: false,
}

/** Whether a section listed in the navigation (brandContent.navigation) is shown on the site. */
export const isSectionVisible = (id: string) => id !== 'arvore' || features.successTree
