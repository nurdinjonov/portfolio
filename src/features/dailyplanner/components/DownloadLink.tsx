import type { ReactNode } from 'react'
import { Download } from 'lucide-react'
import { apkFileName, planner } from '../../../data/projects'

export function DownloadLink({ children }: { children: ReactNode }) {
  return (
    <a className="button primary" href={planner.apk} download={apkFileName(planner.version)}>
      <Download size={18} />
      {children}
    </a>
  )
}
