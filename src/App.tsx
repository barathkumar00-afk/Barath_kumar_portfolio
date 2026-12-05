import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  ExternalLink,
  Gauge,
  GitBranch,
  GraduationCap,
  Mail,
  Menu,
  Pause,
  Radio,
  X,
} from 'lucide-react'
import type { LocationId } from './WorldScene'
import './App.css'

const WorldScene = lazy(() => import('./WorldScene'))

const projectData = {
  firevision: {
    id: 'firevision',
    name: 'FireVision AI',
    title: 'TinyML-Based Predictive Fire Risk Detection and Smart Prevention System',
    description:
      'An AI and IoT-based project focused on monitoring environmental conditions and identifying potential fire risks using sensor data and machine learning.',
    tagline: 'Predict. Prevent. Protect.',
    technologies: ['Python', 'Machine Learning', 'ESP32', 'DHT22', 'MQ-2 Gas Sensor', 'Streamlit', 'Computer Vision experimentation'],
    repository: 'https://github.com/Aswin-GB/firevisionai',
    visual: 'sensor',
  },
  'brain-disease': {
    id: 'brain-disease',
    name: 'Brain Disease AI',
    title: 'Brain Disease AI',
    description:
      'An AI-focused research and development project exploring brain disease-related data and machine learning approaches.',
    technologies: ['Python', 'FastAPI', 'NumPy', 'Pandas', 'FAISS'],
    repository: 'https://github.com/barathkumar00-afk/mmai-papers',
    disclaimer: 'Research and development project; not clinically validated or intended for medical diagnosis.',
    visual: 'research',
  },
  'smart-queue': {
    id: 'smart-queue',
    name: 'Smart Queue Management System',
    title: 'Smart Queue Management System',
    description:
      'A Java-based digital queue management application that manages queue tokens and different user roles.',
    technologies: ['Java', 'JavaFX', 'FXML', 'CSS', 'MySQL', 'JDBC', 'Maven'],
    features: ['USER, STAFF, and ADMIN roles', 'Digital queue token generation', 'Queue management workflow'],
    visual: 'queue',
  },
} as const

type ProjectId = keyof typeof projectData
type Project = (typeof projectData)[ProjectId]

const skillGroups = [
  {
    title: 'Programming and data',
    icon: Code2,
    skills: ['Python', 'Java', 'NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    title: 'Machine learning',
    icon: BrainCircuit,
    skills: ['Regression fundamentals', 'Data preprocessing', 'Exploratory Data Analysis', 'Model evaluation', 'Scikit-learn'],
  },
  {
    title: 'Development and tools',
    icon: Cpu,
    skills: ['Git', 'GitHub', 'Streamlit', 'FastAPI', 'JavaFX', 'MySQL', 'JDBC'],
  },
]

const navigation = [
  { href: '#world', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
]

function ProjectArtwork({ project }: { project: Project }) {
  if (project.visual === 'sensor') {
    return (
      <div className="project-artwork artwork-sensor" role="img" aria-label="Illustrative sensor-to-model system diagram, not a project screenshot">
        <div className="sensor-inputs">
          <span><Activity size={18} /> Temperature</span>
          <span><Radio size={18} /> Gas sensor</span>
          <span><Cpu size={18} /> ESP32</span>
        </div>
        <div className="sensor-flow" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="sensor-model"><BrainCircuit size={25} /><span>Risk model</span></div>
        <div className="artwork-caption">System concept / sensor data to risk indication</div>
      </div>
    )
  }

  if (project.visual === 'research') {
    return (
      <div className="project-artwork artwork-research" role="img" aria-label="Abstract research data and retrieval pipeline concept, not a clinical visualization">
        <div className="research-field" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className="research-pipeline">
          <span>Source data</span><ArrowUpRight size={15} /><span>Embeddings</span>
          <ArrowUpRight size={15} /><span>Retrieval</span>
        </div>
        <div className="artwork-caption">Research concept / data and retrieval flow</div>
      </div>
    )
  }

  return (
    <div className="project-artwork artwork-queue" role="img" aria-label="Illustrative queue management interface concept, not a project screenshot">
      <div className="queue-window">
        <div className="queue-window-top"><span>Queue desk</span><span>Role access</span></div>
        <div className="queue-roles">
          <span><i />USER</span><span><i />STAFF</span><span><i />ADMIN</span>
        </div>
        <div className="queue-flow">
          <span>Issue token</span><ArrowUpRight size={15} /><span>Manage queue</span>
          <ArrowUpRight size={15} /><span>Serve next</span>
        </div>
      </div>
      <div className="artwork-caption">Interface concept / role-based queue workflow</div>
    </div>
  )
}

function ProjectDetails({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <>
      <p className="project-description">{project.description}</p>
      {'tagline' in project && <p className="project-tagline">{project.tagline}</p>}
      {'disclaimer' in project && <p className="project-disclaimer">{project.disclaimer}</p>}
      <h4 className="detail-label">Technologies</h4>
      <ul className="technology-list">
        {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
      </ul>
      {'features' in project && (
        <>
          <h4 className="detail-label">Features</h4>
          <ul className="feature-list">
            {project.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}
          </ul>
        </>
      )}
      {!compact && 'repository' in project && (
        <a className="repository-link" href={project.repository} target="_blank" rel="noreferrer">
          <GitBranch size={17} /> View project on GitHub <ExternalLink size={14} />
        </a>
      )}
    </>
  )
}

function LocationPanel({ location, onClose }: { location: LocationId; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [location])

  let title = 'Barath Kumar'
  let content = (
    <>
      <p className="panel-lede">Second-year B.Tech student specializing in Artificial Intelligence and Machine Learning.</p>
      <p>I enjoy working with machine learning, Python, problem-solving, and building practical AI applications.</p>
      <div className="panel-fact"><span>Current CGPA</span><strong>8.54 / 10</strong></div>
    </>
  )

  if (location === 'skills') {
    title = 'Skills and tools'
    content = (
      <div className="panel-skill-groups">
        {skillGroups.map((group) => {
          const Icon = group.icon
          return <div key={group.title}><h3><Icon size={17} />{group.title}</h3><p>{group.skills.join(' · ')}</p></div>
        })}
      </div>
    )
  } else if (location === 'firevision' || location === 'brain-disease' || location === 'smart-queue') {
    const project = projectData[location]
    title = project.name
    content = <ProjectDetails project={project} />
  } else if (location === 'education') {
    title = 'Learning observatory'
    content = (
      <>
        <p className="panel-lede">B.Tech — Artificial Intelligence and Machine Learning</p>
        <div className="panel-fact"><span>Year</span><strong>Second year</strong></div>
        <div className="panel-fact"><span>Current CGPA</span><strong>8.54 / 10</strong></div>
        <div className="panel-fact"><span>Graduation year</span><strong>2029</strong></div>
      </>
    )
  } else if (location === 'contact') {
    title = 'Find me online'
    content = (
      <div className="panel-links">
        <a href="mailto:barathkumareswaran@gmail.com"><Mail size={17} />barathkumareswaran@gmail.com</a>
        <a href="https://github.com/barathkumar00-afk" target="_blank" rel="noreferrer"><GitBranch size={17} />GitHub profile<ExternalLink size={14} /></a>
        <a href="https://www.linkedin.com/in/barath-kumar-e-65512b446/" target="_blank" rel="noreferrer"><BriefcaseBusiness size={17} />LinkedIn profile<ExternalLink size={14} /></a>
      </div>
    )
  }

  return (
    <aside className="location-panel" role="dialog" aria-modal="false" aria-labelledby="location-panel-title">
      <div className="panel-topline"><span>Campus location</span><span>FIELD NOTE / 01</span></div>
      <button className="panel-close" type="button" onClick={onClose} ref={closeRef} aria-label="Close location panel"><X size={19} /></button>
      <h2 id="location-panel-title">{title}</h2>
      <div className="panel-content">{content}</div>
      <span className="panel-footnote">Barath’s AI World</span>
    </aside>
  )
}

function App() {
  const [activeLocation, setActiveLocation] = useState<LocationId | null>(null)
  const [, setNearbyLocation] = useState<LocationId | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lowQuality, setLowQuality] = useState(false)
  const [quietMode, setQuietMode] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!activeLocation) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveLocation(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activeLocation])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <>
      <a className="skip-link" href="#about">Skip to portfolio content</a>
      <header className="site-header" id="top">
        <a className="wordmark" href="#world" onClick={closeMenu} aria-label="Barath Kumar, home">
          <span className="wordmark-mark" aria-hidden="true">BK</span>
          <span>Barath Kumar</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={`site-navigation${menuOpen ? ' is-open' : ''}`} id="site-navigation" aria-label="Main navigation">
          {navigation.map((item) => <a href={item.href} key={item.href} onClick={closeMenu}>{item.label}</a>)}
        </nav>
      </header>

      <main>
        <section className="world-experience" id="world" aria-labelledby="hero-title">
          <Suspense fallback={<div className="world-loading" role="status">Preparing the campus</div>}>
            <WorldScene
              lowQuality={lowQuality}
              quietMode={quietMode}
              onInteract={setActiveLocation}
              onNearby={setNearbyLocation}
            />
          </Suspense>
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-intro">
            <p className="hero-overline"><span />Student developer / AI + ML</p>
            <h1 id="hero-title">Hi, I’m <span>Barath Kumar</span></h1>
            <p className="hero-description">
              An Artificial Intelligence and Machine Learning student who enjoys turning ideas into practical technology.
            </p>
            <p className="hero-education">B.Tech · Artificial Intelligence and Machine Learning · Second year</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#world" onClick={() => setQuietMode(false)}>
                Explore My World <ArrowDownRight size={17} />
              </a>
              <a className="button button-secondary" href="#projects">
                View My Projects <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-cgpa"><span>Current CGPA</span><strong>8.54 / 10</strong></div>
          </div>

          <div className="experience-tools" aria-label="3D experience settings">
            <button type="button" onClick={() => setQuietMode((quiet) => !quiet)} aria-pressed={quietMode}>
              {quietMode ? <Activity size={16} /> : <Pause size={16} />}
              <span>{quietMode ? 'Enable movement' : 'Quiet view'}</span>
            </button>
            <button type="button" onClick={() => setLowQuality((low) => !low)} aria-pressed={lowQuality}>
              <Gauge size={16} /><span>{lowQuality ? 'Low graphics on' : 'Low graphics'}</span>
            </button>
          </div>

          <a className="world-scroll" href="#about"><span>Scroll for the readable portfolio</span><ChevronDown size={16} /></a>
          {activeLocation && <LocationPanel location={activeLocation} onClose={() => setActiveLocation(null)} />}
        </section>

        <section className="about-section content-section" id="about" aria-labelledby="about-title">
          <div className="section-index"><span>Profile</span><span>01 / 06</span></div>
          <div className="about-grid">
            <div>
              <h2 id="about-title">Building practical ideas, one experiment at a time</h2>
              <p className="section-lede">
                I’m Barath Kumar, a second-year B.Tech student specializing in Artificial Intelligence and Machine Learning.
              </p>
            </div>
            <div className="about-copy">
              <p>
                I’m an aspiring AI/ML engineer interested in machine learning, Python, problem-solving, and building practical AI applications.
              </p>
              <p>This portfolio brings together my current skills, academic details, and projects.</p>
              <div className="academic-snapshot">
                <GraduationCap size={19} />
                <span>B.Tech / Artificial Intelligence and Machine Learning</span>
                <strong>8.54 / 10</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="skills-section content-section" id="skills" aria-labelledby="skills-title">
          <div className="section-index"><span>Skill lab</span><span>02 / 06</span></div>
          <div className="section-heading">
            <div><h2 id="skills-title">Tools I’m learning and building with</h2><p>Current technical skills, grouped by the kind of work they support.</p></div>
            <a className="section-link" href="#projects">See them in my projects <ArrowDownRight size={16} /></a>
          </div>
          <div className="skill-groups">
            {skillGroups.map((group, index) => {
              const Icon = group.icon
              return (
                <article className="skill-group" key={group.title}>
                  <div className="skill-group-heading"><span>0{index + 1}</span><Icon size={18} /></div>
                  <h3>{group.title}</h3>
                  <ul>{group.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                </article>
              )
            })}
          </div>
        </section>

        <section className="projects-section content-section" id="projects" aria-labelledby="projects-title">
          <div className="section-index"><span>Project island</span><span>03 / 06</span></div>
          <div className="section-heading project-section-heading">
            <div><h2 id="projects-title">Projects</h2><p>Experiments and applications I’ve worked on, with scope kept honest.</p></div>
            <span className="concept-note">Interface diagrams are illustrative, not screenshots</span>
          </div>
          <div className="project-cards">
            {(Object.values(projectData) as Project[]).map((project) => (
              <article className={`portfolio-project project-${project.visual}`} key={project.id}>
                <div className="portfolio-project-topline"><span>{project.id === 'firevision' ? '01' : project.id === 'brain-disease' ? '02' : '03'}</span><span>Project</span></div>
                <ProjectArtwork project={project} />
                <div className="portfolio-project-copy">
                  <h3>{project.name}</h3>
                  {project.id === 'firevision' && <p className="project-long-title">{project.title}</p>}
                  <ProjectDetails project={project} compact />
                  <div className="portfolio-project-actions">
                    {'repository' in project ? (
                      <a className="repository-link" href={project.repository} target="_blank" rel="noreferrer">
                        <GitBranch size={16} /> GitHub <ExternalLink size={14} />
                      </a>
                    ) : <span className="repository-unlisted">Repository not provided</span>}
                    <button className="text-action" type="button" onClick={() => setActiveLocation(project.id)}>
                      Details <ArrowUpRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="education-section content-section" id="education" aria-labelledby="education-title">
          <div className="section-index"><span>Learning observatory</span><span>04 / 06</span></div>
          <div className="education-grid">
            <div className="education-heading">
              <GraduationCap size={23} />
              <h2 id="education-title">Education</h2>
              <p>B.Tech — Artificial Intelligence and Machine Learning</p>
            </div>
            <dl className="education-facts">
              <div><dt>Current year</dt><dd>Second year</dd></div>
              <div><dt>Current CGPA</dt><dd>8.54 / 10</dd></div>
              <div><dt>Graduation year</dt><dd>2029</dd></div>
            </dl>
            <div className="resume-placeholder">
              <span>Resume</span>
              <p>Resume PDF not added yet</p>
              <small>This section is ready for the real PDF when available</small>
            </div>
          </div>
        </section>

        <section className="contact-section content-section" id="contact" aria-labelledby="contact-title">
          <div className="section-index"><span>Signal point</span><span>05 / 06</span></div>
          <div className="contact-grid">
            <div className="contact-copy">
              <h2 id="contact-title">Let’s connect</h2>
              <p>For project conversations, collaboration, or a thoughtful technical question.</p>
            </div>
            <div className="contact-links">
              <a href="mailto:barathkumareswaran@gmail.com"><Mail size={18} /><span>Email</span><strong>barathkumareswaran@gmail.com</strong><ArrowUpRight size={16} /></a>
              <a href="https://github.com/barathkumar00-afk" target="_blank" rel="noreferrer"><GitBranch size={18} /><span>GitHub</span><strong>barathkumar00-afk</strong><ExternalLink size={15} /></a>
              <a href="https://www.linkedin.com/in/barath-kumar-e-65512b446/" target="_blank" rel="noreferrer"><BriefcaseBusiness size={18} /><span>LinkedIn</span><strong>Barath Kumar E</strong><ExternalLink size={15} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark" href="#top"><span className="wordmark-mark" aria-hidden="true">BK</span><span>Barath Kumar</span></a>
        <span>AI &amp; ML student / portfolio</span>
        <a href="#top">Back to top <ArrowUpRight size={14} /></a>
      </footer>
    </>
  )
}

export default App
