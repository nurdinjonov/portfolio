import { lazy, useState } from 'react'
import {
  ArrowDown,
  Check,
  ChevronRight,
  Database,
  Layers,
  MonitorSmartphone,
  Play,
  QrCode,
  Workflow,
} from 'lucide-react'
import { useApp } from '../../context/language'
import { planner } from '../../data/projects'
import { apkUrl, projectPaths } from '../../seo/site'
import { Dialog, LoadingStatus, OptionalFeature } from '../../components/common/Shared'
import { DownloadLink } from '../dailyplanner/components/DownloadLink'
import { Gallery } from './Gallery'
import { ProjectCard, RepositoryLink, TechTags } from './ProjectCard'

const Code = lazy(() => import('qrcode.react').then((module) => ({ default: module.QRCodeSVG })))
const layerIcons = [MonitorSmartphone, Workflow, Database]

function Architecture() {
  const { t } = useApp()
  return (
    <div className="layers">
      {planner.layers.map((name, i) => {
        const Icon = layerIcons[i] ?? Layers
        return (
          <div key={name}>
            <Icon size={20} />
            <div>
              <b>{name}</b>
              <p>{t.layers[i]}</p>
            </div>
            {i < planner.layers.length - 1 && <ArrowDown size={16} />}
          </div>
        )
      })}
    </div>
  )
}

export function DailyPlannerCard() {
  const { t, ready, lang } = useApp()
  const platform = ready ? document.documentElement.dataset.platform : 'desktop'
  const android = platform === 'android'
  const ios = platform === 'ios'
  const [modal, setModal] = useState<'qr' | 'layers' | null>(null)
  const architectureLabel = (
    <>
      <Layers size={17} />
      {t.architecture}
      <ChevronRight size={17} />
    </>
  )
  return (
    <>
      <ProjectCard gallery={<Gallery />}>
        <div className="product">
          <img alt="" width="52" height="52" src={planner.icon} />
          <div>
            <h3>
              <a href={projectPaths[lang]}>
                {planner.name} <ChevronRight size={18} />
              </a>
            </h3>
            <small>
              Android <span>·</span> v{planner.version} <span>·</span> {planner.fileSizeMiB} MiB
            </small>
          </div>
        </div>
        <p>{t.projectDesc}</p>
        <ul>
          {t.highlights.map((line) => (
            <li key={line}>
              <Check size={17} />
              {line}
            </li>
          ))}
        </ul>
        <TechTags tech={planner.tech} />
        {ios && <p className="device-hint">{t.androidOnly}</p>}
        <div className={'project-actions' + (android || ios ? ' mobile-actions' : '')}>
          {ios ? (
            <a className="button primary" href="#demo">
              <Play size={18} />
              {t.live}
            </a>
          ) : (
            <DownloadLink>{android ? t.androidDownload : t.download}</DownloadLink>
          )}
          {ready && platform === 'desktop' && (
            <button
              className="button qr"
              title={t.scan}
              aria-label={t.scan}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setModal('qr')
              }}
            >
              <QrCode size={21} />
            </button>
          )}
          <RepositoryLink href={planner.repo} />
        </div>
        {ready ? (
          <button
            className="more"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setModal('layers')
            }}
          >
            {architectureLabel}
          </button>
        ) : (
          <details className="architecture">
            <summary className="more">{architectureLabel}</summary>
            <Architecture />
          </details>
        )}
      </ProjectCard>
      {modal === 'layers' && (
        <Dialog title={t.archTitle} close={() => setModal(null)}>
          <Architecture />
        </Dialog>
      )}
      {modal === 'qr' && (
        <Dialog title={t.scan} close={() => setModal(null)}>
          <div className="qr-box">
            <OptionalFeature
              pending={
                <div className="qr-loading">
                  <LoadingStatus />
                </div>
              }
              fallback={<p>{t.unavailable}</p>}
            >
              <Code value={apkUrl} marginSize={4} level="M" size={210} />
            </OptionalFeature>
            <p>{t.qrText}</p>
            <a href={apkUrl}>{apkUrl}</a>
          </div>
        </Dialog>
      )}
    </>
  )
}
