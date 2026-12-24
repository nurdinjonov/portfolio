import { ArrowUpRight } from 'lucide-react'
import { useApp } from '../context/language'
import type { Project } from '../data/projects'
import { DailyPlannerCard } from '../features/projects/DailyPlannerCard'
import { ProjectCard, RepositoryLink, TechTags } from '../features/projects/ProjectCard'

function externalUrl(value: string) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Project links must use HTTPS and contain no credentials')
  }
  return url.href
}

export function Projects({ projects }: { projects: readonly Project[] }) {
  const { t, lang } = useApp()
  return (
    <section id="projects" className="wrap section reveal">
      <h2 className="section-title">{t.selected}</h2>
      {projects.map((project) =>
        project.kind === 'dailyplanner' ? (
          <DailyPlannerCard key={project.id} />
        ) : (
          <ProjectCard key={project.id}>
            <div className="product">
              <h3>
                <a href={externalUrl(project.url)}>
                  {project.name} <ArrowUpRight size={18} />
                </a>
              </h3>
            </div>
            <p>{project.description[lang]}</p>
            <TechTags tech={project.tech} />
            {project.repo && (
              <div className="project-actions">
                <RepositoryLink href={externalUrl(project.repo)} />
              </div>
            )}
          </ProjectCard>
        ),
      )}
    </section>
  )
}
