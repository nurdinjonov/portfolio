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
import type { Translations } from '../locales/index'

type Skill = {
  name: string
  logo: string
  color: string
  usage: keyof Translations['skillUsage']
  target?: 'planner' | 'portfolio'
}
export const skills: Skill[][] = [
  [
    { name: 'C#', logo: csharp, color: '#b073f0', target: 'planner', usage: 'preview' },
    { name: '.NET MAUI', logo: dotnet, color: '#9561ff', target: 'planner', usage: 'mobile' },
    { name: 'Android', logo: android, color: '#47dc88', target: 'planner', usage: 'reminders' },
    { name: 'SQLite', logo: sqlite, color: '#48bdff', target: 'planner', usage: 'offline' },
  ],
  [
    { name: 'React', logo: react, color: '#61dafb', target: 'portfolio', usage: 'portfolio' },
    { name: 'TypeScript', logo: ts, color: '#3178c6', target: 'portfolio', usage: 'portfolio' },
    { name: 'Vite', logo: vite, color: '#9e67ff', target: 'portfolio', usage: 'portfolio' },
    { name: 'Git', logo: git, color: '#f55a39', target: 'portfolio', usage: 'portfolio' },
  ],
  [
    { name: 'Node.js', logo: node, color: '#79ba51', usage: 'study' },
    { name: 'PostgreSQL', logo: postgres, color: '#599ccd', usage: 'sql' },
    { name: 'Postman', logo: postman, color: '#ff6c37', usage: 'postman' },
  ],
  [
    { name: 'Docker', logo: docker, color: '#259cf3', usage: 'tools' },
    { name: 'Linux', logo: linux, color: '#ffd455', usage: 'tools' },
  ],
  [{ name: 'ASP.NET Core', logo: dotnet, color: '#9561ff', usage: 'webApi' }],
]
