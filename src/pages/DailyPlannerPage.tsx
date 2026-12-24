import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Check,
  Play,
  QrCode,
  RotateCcw,
  Timer,
  WifiOff,
} from 'lucide-react'
import { planner, screens, screenshotBase } from '../data/projects'
import { QRCodeSVG } from 'qrcode.react'
import { components, content, testedVersion, versions } from './plannerContent'
import { parseTask } from '../features/dailyplanner/utils/planner'
import { apkUrl, authorName, locales, paths, projectPaths } from '../seo/site'
import { languages, translations, type Language } from '../locales/index'
import { DownloadLink } from '../features/dailyplanner/components/DownloadLink'
import { Screenshot } from '../features/dailyplanner/components/Screenshot'
import { Brand, GithubIcon } from '../components/common/Shared'

function ParserDemo({ lang }: { lang: Language }) {
  const t = translations[lang]
  const copy = content[lang]
  const sample = parseTask(t.example, new Date(2026, 0, 1))!
  const values = [
    sample.title,
    t.tomorrow + ' · ' + sample.time,
    '#' + sample.tag,
    t.priority[sample.priority],
  ]
  return (
    <section id="try" className="parser-section">
      <div>
        <span className="project-kicker">
          <Play size={14} /> {t.live}
        </span>
        <h2>{copy.demoTitle}</h2>
        <p>{copy.problem}</p>
        <a className="project-text-link" href={paths[lang] + '#demo'}>
          {copy.full}
          <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="parser-panel" data-priority={JSON.stringify(t.priority)}>
        <div className="parser-tools">
          <label htmlFor="sentence">{copy.input}</label>
          <button hidden type="button" title={copy.reset} aria-label={copy.reset}>
            <RotateCcw size={16} />
          </button>
        </div>
        <textarea
          id="sentence"
          rows={2}
          readOnly
          defaultValue={t.example}
          maxLength={160}
          aria-describedby="parser-hint"
          data-today={t.today}
          data-tomorrow={t.tomorrow}
        />
        <div aria-live="polite" aria-atomic="true">
          <dl>
            {copy.fields.map((field, i) => (
              <div key={field}>
                <dt>{field}</dt>
                <dd>{values[i]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p role="alert" hidden>
          {t.invalid}
        </p>
        <p id="parser-hint">{copy.hint}</p>
      </div>
    </section>
  )
}

function ReleaseNotes({ lang }: { lang: Language }) {
  const copy = content[lang]
  return (
    <section className="release-notes">
      <div>
        <span className="project-kicker">v{testedVersion} · Xiaomi 14 Ultra · Android 16</span>
        <h2>{copy.results}</h2>
        <dl className="test-metrics">
          {['549/549', '30', '932'].map((value, i) => (
            <div key={value}>
              <dt>{copy.metrics[i]}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>{copy.observation}</p>
      </div>
      <div>
        <span className="project-kicker">DailyPlanner · Android</span>
        <h2>{copy.history}</h2>
        <ol>
          {versions.map((version, i) => (
            <li key={version}>
              <h3>v{version}</h3>
              <p>{copy.changes[i]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function DailyPlannerPage({ lang }: { lang: Language }) {
  const t = translations[lang]
  const label = t.page
  const copy = content[lang]
  const home = paths[lang]
  const name = authorName(lang)
  return (
    <div className="planner-page wrap">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header className="header-row">
        <Brand href={home} />
        <nav aria-label={t.lang}>
          {locales.map((l) => (
            <a
              key={l}
              href={projectPaths[l]}
              lang={l}
              hrefLang={l}
              aria-label={l.toUpperCase() + ' · ' + languages[l]}
              aria-current={lang === l ? 'page' : undefined}
            >
              {l.toUpperCase()}
            </a>
          ))}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <nav aria-label={label.navigation}>
          <a href={home}>{t.home}</a>
          <ChevronRight size={15} />
          <span aria-current="page">{planner.name}</span>
        </nav>
        <div className="planner-lead">
          <div>
            <div className="planner-version">
              <img alt="" width="42" height="42" src={planner.icon} />
              Android · v{planner.version} · {label.free}
            </div>
            <h1>
              {planner.shortName + ' '}
              <span>&amp; Focus</span>
            </h1>
            <p>
              <a href={home + '#about'}>{name}</a> {t.seo.projectText}
            </p>
            <div className="planner-links">
              <DownloadLink>
                <span className="android-label">{t.androidDownload}</span>
                <span className="desktop-label">{t.download}</span>
              </DownloadLink>
              <a className="button qr-jump" href="#install" aria-label={t.scan} title={t.scan}>
                <QrCode size={20} />
              </a>
              <a className="button ios-demo primary" href="#try">
                <Play size={16} />
                {t.live}
              </a>
              <a className="button standard-demo" href="#try">
                <Play size={16} />
                {t.live}
              </a>
              <a className="button project-source" href={planner.repo} aria-label="GitHub">
                <GithubIcon />
                <span>GitHub</span>
                <ArrowUpRight size={16} />
              </a>
            </div>
            <small className="ios-hint">{t.androidOnly}</small>
            <details className="apk-integrity">
              <summary>
                APK · {planner.fileSizeMiB} MiB · SHA-256 <ChevronDown size={15} />
              </summary>
              <code>{planner.sha256}</code>
            </details>
          </div>
          <div className="device-stage">
            <div className="device-orbits" aria-hidden="true" />
            <a className="planner-shot" href={screenshotBase(screens[0].key) + '.jpg'}>
              <Screenshot index={0} alt={t.imageAlt[0]} sizes="(max-width: 760px) 214px, 240px" priority />
            </a>
            <div className="device-focus" aria-hidden="true">
              <i>
                <Timer size={20} />
              </i>
              <div>
                Pomodoro<strong>25:00</strong>
              </div>
            </div>
            <div className="device-offline">
              <WifiOff size={16} />
              {copy.offline}
            </div>
          </div>
        </div>
        <ParserDemo lang={lang} />
        <section id="screens">
          <h2>{label.screens}</h2>
          <p>{t.projectDesc}</p>
          <div className="planner-screens">
            {screens.map(({ key: image, index: i }) => (
              <div key={image}>
                <a href={screenshotBase(image) + '.jpg'}>
                  <Screenshot
                    index={i}
                    alt={t.imageAlt[i]}
                    sizes="(min-width: 541px) and (max-width: 850px) 27vw, 226px"
                  />
                  {t.screenshots[i]} <ArrowUpRight size={16} />
                </a>
                <p>{copy.features[i]}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="architecture">
          <h2>{t.archTitle}</h2>
          <ul className="project-stack">
            {planner.tech.map((tech) => (
              <li key={tech}>
                <Check size={14} />
                {tech}
              </li>
            ))}
          </ul>
          <div className="planner-steps">
            {components.map((layer, i) => (
              <div key={layer}>
                <h3>{layer}</h3>
                <p>{copy.system[i]}</p>
              </div>
            ))}
          </div>
        </section>
        <ReleaseNotes lang={lang} />
        <section className="planner-install" id="install">
          <div>
            <span className="project-kicker">
              {planner.name} · v{planner.version}
            </span>
            <h2>{copy.install}</h2>
            <p>{t.qrText}</p>
            <div className="planner-links">
              <DownloadLink>
                {t.download} · {planner.fileSizeMiB} MiB
              </DownloadLink>
              <a className="button" href={planner.repo}>
                <GithubIcon />
                GitHub
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <a className="install-qr" aria-label={t.scan} href={planner.apk}>
            <QRCodeSVG value={apkUrl} level="M" marginSize={4} size={164} title={t.scan} />
          </a>
        </section>
      </main>
      <footer>
        <a href={home}>{name}</a>
        <a href={home + '#contact'}>
          {t.contact} <ArrowUpRight size={16} />
        </a>
      </footer>
    </div>
  )
}
