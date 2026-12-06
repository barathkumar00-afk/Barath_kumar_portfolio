import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy, media, projects, site, skills, timeline } from './content.js';
import { useReducedMotion } from './lib/useReducedMotion';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Header from './components/Header';
import ProjectCanvas from './components/ProjectCanvas';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckIcon,
  CopyIcon,
} from './components/Icons';

const ThermalField = lazy(() => import('./components/ThermalField'));

gsap.registerPlugin(ScrollTrigger);

function formatLocalTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const [preloaded, setPreloaded] = useState(reducedMotion);
  const [activeChannel, setActiveChannel] = useState(0);
  const [activeProject, setActiveProject] = useState(0);
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState(formatLocalTime);

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const emailBtnRef = useRef<HTMLButtonElement>(null);

  const handlePreloadDone = useCallback(() => {
    setPreloaded(true);
  }, []);

  // Live IST clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(formatLocalTime());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Lenis + GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from('.hero-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // About paragraphs
      gsap.from('.about-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#about',
          start: 'top 78%',
          once: true,
        },
      });

      // Skills panel
      gsap.from('.skills-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#skills',
          start: 'top 78%',
          once: true,
        },
      });

      // Timeline vertical trace + rows
      gsap.from('.timeline-line-fill', {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.timeline-row', {
        x: -20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top 76%',
          once: true,
        },
      });

      // Projects showcase
      gsap.from('.projects-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#projects',
          start: 'top 78%',
          once: true,
        },
      });

      // Contact finale
      gsap.from('.contact-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top 80%',
          once: true,
        },
      });
    }, mainRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleNavigate = (href: string) => {
    if (href === '#top') {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      return;
    }

    const target = document.querySelector(href);
    if (!target) return;
    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(target as HTMLElement, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleChannelKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveChannel((idx + 1) % skills.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveChannel((idx - 1 + skills.length) % skills.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveChannel(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveChannel(skills.length - 1);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !emailBtnRef.current) return;
    const rect = emailBtnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    emailBtnRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };

  const handleMagneticLeave = () => {
    if (!emailBtnRef.current) return;
    emailBtnRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const currentSkillGroup = skills[activeChannel];
  const currentProject = projects[activeProject];

  return (
    <div id="top" className="site-shell">
      <a href="#main-content" className="skip-link">
        {copy.skip}
      </a>

      {!preloaded ? (
        <Preloader reducedMotion={reducedMotion} onComplete={handlePreloadDone} />
      ) : null}

      <Cursor reducedMotion={reducedMotion} />
      <Header onNavigate={handleNavigate} />

      <main id="main-content" ref={mainRef}>
        {/* Hero */}
        <section className="hero-section" aria-label="Introduction">
          <div className="hero-backdrop" aria-hidden="true">
            <Suspense fallback={null}>
              <ThermalField reducedMotion={reducedMotion} />
            </Suspense>

            {!reducedMotion ? (
              <video
                className="hero-video"
                autoPlay
                loop
                muted
                playsInline
                poster={media.heroVideo.poster}
              >
                <source src={media.heroVideo.webm} type="video/webm" />
                <source src={media.heroVideo.mp4} type="video/mp4" />
              </video>
            ) : (
              <img
                src={media.heroVideo.poster}
                alt=""
                className="hero-video"
              />
            )}
            <div className="hero-scrim" />
          </div>

          <div className="container hero-content">
            <div className="hero-meta hero-reveal">
              <span>{site.role}</span>
              <span className="meta-dot" aria-hidden="true" />
              <span>{site.education.cgpa} CGPA</span>
            </div>

            <h1 className="hero-title hero-reveal">{site.name}</h1>

            <p className="hero-bio hero-reveal">{site.bio}</p>

            <div className="hero-actions hero-reveal">
              <a
                href="#projects"
                className="btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('#projects');
                }}
              >
                <span>View projects</span>
                <ArrowRight />
              </a>
              <a
                href="#contact"
                className="btn-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('#contact');
                }}
              >
                <span>Get in touch</span>
              </a>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="section" aria-labelledby="about-heading">
          <div className="container split-grid">
            <div className="split-left about-reveal">
              <h2 id="about-heading" className="section-title">
                Small systems, real constraints.
              </h2>

              <dl className="fact-card">
                <div className="fact-row">
                  <dt>Program</dt>
                  <dd>{site.education.degree}</dd>
                </div>
                <div className="fact-row">
                  <dt>Standing</dt>
                  <dd>{site.education.year}</dd>
                </div>
                <div className="fact-row">
                  <dt>CGPA</dt>
                  <dd>{site.education.cgpa}</dd>
                </div>
                <div className="fact-row">
                  <dt>Graduation</dt>
                  <dd>{site.education.graduation}</dd>
                </div>
              </dl>
            </div>

            <div className="split-right">
              {site.about.map((paragraph, index) => (
                <p key={index} className="about-paragraph about-reveal">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="section" aria-labelledby="skills-heading">
          <div className="container">
            <div className="section-head skills-reveal">
              <h2 id="skills-heading" className="section-title">
                The tools I reach for.
              </h2>
              <p className="section-note">
                Three channels across data, modeling, and application delivery.
              </p>
            </div>

            <div className="skills-shell skills-reveal">
              <div
                className="channel-tabs"
                role="tablist"
                aria-label="Skill categories"
              >
                {skills.map((group, idx) => {
                  const selected = idx === activeChannel;
                  return (
                    <button
                      key={group.title}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`skill-panel-${idx}`}
                      id={`skill-tab-${idx}`}
                      tabIndex={selected ? 0 : -1}
                      className={`channel-tab${selected ? ' is-active' : ''}`}
                      onClick={() => setActiveChannel(idx)}
                      onKeyDown={(e) => handleChannelKeyDown(e, idx)}
                    >
                      <span className="channel-title">{group.title}</span>
                      <span className="channel-verb">{group.verb}</span>
                    </button>
                  );
                })}
              </div>

              <div
                id={`skill-panel-${activeChannel}`}
                role="tabpanel"
                aria-labelledby={`skill-tab-${activeChannel}`}
                className="channel-panel"
              >
                <p className="channel-panel-verb">{currentSkillGroup.verb}</p>
                <ul className="skill-list">
                  {currentSkillGroup.skills.map((item) => (
                    <li key={item} className="skill-pill">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Education Timeline */}
        <section
          id="experience"
          className="section"
          aria-labelledby="education-heading"
        >
          <div className="container split-grid">
            <div className="split-left">
              <h2 id="education-heading" className="section-title">
                The record so far.
              </h2>
              <p className="section-note">
                Coursework and school, kept strictly factual.
              </p>
            </div>

            <div className="split-right timeline-wrap">
              <div className="timeline-line" aria-hidden="true">
                <div className="timeline-line-fill" />
              </div>

              <ol className="timeline-list">
                {timeline.map((entry) => (
                  <li key={entry.when} className="timeline-row">
                    <span className="timeline-dot" aria-hidden="true" />
                    <span className="timeline-when">{entry.when}</span>
                    <h3 className="timeline-what">{entry.what}</h3>
                    <p className="timeline-detail">{entry.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section
          id="projects"
          className="section"
          aria-labelledby="projects-heading"
        >
          <div className="container">
            <div className="projects-header projects-reveal">
              <div>
                <h2 id="projects-heading" className="section-title">
                  Three builds, scope intact.
                </h2>
                <p className="section-note">
                  Each case links directly to its repository where public.
                </p>
              </div>

              <div className="project-controls">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous project"
                  onClick={() =>
                    setActiveProject(
                      (activeProject - 1 + projects.length) % projects.length,
                    )
                  }
                >
                  <ArrowLeft />
                </button>
                <span className="project-counter">
                  {activeProject + 1} / {projects.length}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Next project"
                  onClick={() =>
                    setActiveProject((activeProject + 1) % projects.length)
                  }
                >
                  <ArrowRight />
                </button>
              </div>
            </div>

            <article className="project-stage projects-reveal">
              <div className="project-visual-frame" data-cursor="interactive">
                <ProjectCanvas
                  variant={currentProject.visual}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div className="project-body">
                <div className="project-meta-row">
                  <span className="project-field">{currentProject.field}</span>
                  <span className="project-status">{currentProject.status}</span>
                </div>

                <h3 className="project-name">{currentProject.name}</h3>
                {currentProject.title !== currentProject.name ? (
                  <p className="project-subtitle">{currentProject.title}</p>
                ) : null}

                <p className="project-desc">{currentProject.description}</p>

                {currentProject.features ? (
                  <ul className="project-features">
                    {currentProject.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                ) : null}

                {currentProject.disclaimer ? (
                  <p className="project-disclaimer">
                    {currentProject.disclaimer}
                  </p>
                ) : null}

                <ul className="tech-list" aria-label="Technologies used">
                  {currentProject.technologies.map((tech) => (
                    <li key={tech} className="tech-tag">
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="project-footer">
                  {currentProject.repository ? (
                    <a
                      href={currentProject.repository}
                      target="_blank"
                      rel="noreferrer"
                      className="repo-link"
                    >
                      <span>{currentProject.repoLabel ?? 'View repository'}</span>
                      <ArrowUpRight />
                    </a>
                  ) : (
                    <span className="repo-unavailable">
                      {currentProject.status}
                    </span>
                  )}

                  <div className="project-dots" role="tablist" aria-label="Select project">
                    {projects.map((proj, idx) => (
                      <button
                        key={proj.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeProject}
                        aria-label={proj.name}
                        className={`project-dot${idx === activeProject ? ' is-active' : ''}`}
                        onClick={() => setActiveProject(idx)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="section contact-section"
          aria-labelledby="contact-heading"
        >
          <div className="container contact-inner">
            <h2 id="contact-heading" className="contact-title contact-reveal">
              Make something that works.
            </h2>

            <p className="contact-note contact-reveal">
              For project questions, technical discussion, or collaboration,
              email is the fastest route.
            </p>

            <div className="contact-actions contact-reveal">
              <button
                ref={emailBtnRef}
                type="button"
                className="email-magnetic"
                onClick={handleCopyEmail}
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
              >
                <span>{copied ? 'Address copied' : site.email}</span>
                {copied ? <CheckIcon /> : <CopyIcon />}
              </button>

              <a
                href={`mailto:${site.email}`}
                className="btn-secondary"
              >
                <span>Open mail client</span>
                <ArrowUpRight />
              </a>
            </div>

            <div className="contact-footer-bar contact-reveal">
              <div className="social-links">
                <a href={site.github} target="_blank" rel="noreferrer">
                  <span>GitHub</span>
                  <ArrowUpRight />
                </a>
                <a href={site.linkedin} target="_blank" rel="noreferrer">
                  <span>LinkedIn</span>
                  <ArrowUpRight />
                </a>
              </div>

              <div className="local-time">
                <span className="time-label">Local time (IST)</span>
                <time className="time-value">{localTime}</time>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>{site.name}</span>
          <span>{site.role}</span>
        </div>
      </footer>
    </div>
  );
}
