import csharp from 'devicon/icons/csharp/csharp-original.svg'
import dotnet from 'devicon/icons/dotnetcore/dotnetcore-original.svg'
import android from 'devicon/icons/android/android-original.svg'
import sqlite from 'devicon/icons/sqlite/sqlite-original.svg'
import postgres from 'devicon/icons/postgresql/postgresql-original.svg'
import react from 'devicon/icons/react/react-original.svg'
import ts from 'devicon/icons/typescript/typescript-original.svg'
import node from 'devicon/icons/nodejs/nodejs-original.svg'
import git from 'devicon/icons/git/git-original.svg'
import docker from 'devicon/icons/docker/docker-original.svg'
import linux from 'devicon/icons/linux/linux-plain.svg'
import postman from 'devicon/icons/postman/postman-original.svg'
import vite from 'devicon/icons/vitejs/vitejs-original.svg'

const preview = {
  uz: 'DailyPlanner · Matndan vazifa va vaqtni ajratish',
  en: 'DailyPlanner · Parsing tasks and times',
  ru: 'DailyPlanner · Разбор задач и времени',
}
const study = {
  uz: 'PDP · REST API va server dasturlash amaliyoti',
  en: 'PDP · REST API and server programming exercises',
  ru: 'PDP · Практика REST API и серверной разработки',
}
const portfolio = { uz: 'Ushbu portfolio', en: 'This portfolio', ru: 'Это портфолио' }
const tools = {
  uz: 'Server muhitini sozlash',
  en: 'Server environment setup',
  ru: 'Настройка серверной среды',
}
const mobile = {
  uz: 'DailyPlanner · Mobil interfeys',
  en: 'DailyPlanner · Mobile UI',
  ru: 'DailyPlanner · Мобильный интерфейс',
}

type Skill = {
  name: string
  logo: string
  color: string
  usage: typeof preview
  target?: 'projects' | 'home'
}
export const skills: Skill[][] = [
  [
    { name: 'C#', logo: csharp, color: '#b073f0', target: 'projects', usage: preview },
    {
      name: 'ASP.NET Core',
      logo: dotnet,
      color: '#9561ff',
      usage: {
        uz: 'Web API · Mustaqil o‘rganish',
        en: 'Web API · Independent study',
        ru: 'Web API · Самостоятельное изучение',
      },
    },
    { name: 'Node.js', logo: node, color: '#79ba51', usage: study },
  ],
  [
    { name: '.NET MAUI', target: 'projects', logo: dotnet, color: '#9561ff', usage: mobile },
    {
      name: 'Android',
      logo: android,
      color: '#47dc88',
      target: 'projects',
      usage: {
        uz: 'DailyPlanner · Fon eslatmalari',
        en: 'DailyPlanner · Background reminders',
        ru: 'DailyPlanner · Фоновые напоминания',
      },
    },
  ],
  [
    {
      name: 'SQLite',
      logo: sqlite,
      color: '#48bdff',
      target: 'projects',
      usage: {
        uz: 'DailyPlanner · Oflayn saqlash',
        en: 'DailyPlanner · Offline storage',
        ru: 'DailyPlanner · Локальное хранение',
      },
    },
    {
      name: 'PostgreSQL',
      logo: postgres,
      color: '#599ccd',
      usage: { uz: 'PDP · SQL so‘rovlari', en: 'PDP · SQL queries', ru: 'PDP · Запросы SQL' },
    },
  ],
  [
    { name: 'React', logo: react, color: '#61dafb', target: 'home', usage: portfolio },
    { name: 'TypeScript', logo: ts, color: '#3178c6', target: 'home', usage: portfolio },
    { name: 'Vite', logo: vite, color: '#9e67ff', target: 'home', usage: portfolio },
  ],
  [
    { name: 'Git', logo: git, color: '#f55a39', target: 'home', usage: portfolio },
    { name: 'Docker', logo: docker, color: '#259cf3', usage: tools },
    { name: 'Linux', logo: linux, color: '#ffd455', usage: tools },
    { name: 'Postman', logo: postman, color: '#ff6c37', usage: study },
  ],
]
