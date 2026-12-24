import { planner, screens, screenshotBase, type ScreenIndex } from '../../../data/projects'

type ScreenshotProps = {
  index: ScreenIndex
  alt: string
  sizes: string
  priority?: boolean
  className?: string
}

export function Screenshot({ index, alt, sizes, priority, className }: ScreenshotProps) {
  const base = screenshotBase(screens[index].key)
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={planner.widths.map((width) => base + '-' + width + '.avif ' + width + 'w').join(', ')}
        sizes={sizes}
      />
      <img
        className={className}
        src={base + '-480.webp'}
        width="1152"
        height="2560"
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}
