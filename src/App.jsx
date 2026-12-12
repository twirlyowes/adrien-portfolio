import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { site, links, techStack, setup } from './config.js'
import { DashboardMock, ServerMock } from './Mocks.jsx'
import './stack.css'
import './mocks.css'
import './features.css'
import './lab.css'

const ease = [0.22, 1, 0.36, 1]

const roles = ['Developer', 'Creator', 'Builder']

const sectionCards = [
  ['01', 'Work', '#work', 'Projects I have built and am still building', '#EAE6F5'],
  ['02', 'About', '#about', 'Who I am and how I learn', '#E7EFF8'],
  ['03', 'Craft', '#craft', 'Tools I use and things I am learning', '#F5E9DF'],
  ['04', 'Contact', '#contact', 'Start a conversation or find a collaborator', '#FFFFFF'],
]

const interests = [
  'Software development',
  'Web development',
  'Discord bots',
  'Automation',
  'Backend systems',
  'Databases & infrastructure',
  'UI/UX design',
  'PC hardware',
  'Gaming technology',
  'Minecraft modding & optimisation',
]

const principles = [
  ['Build something real', 'I learn fastest from projects that actually run, break and get fixed.'],
  ['Keep it honest', 'I call things what they are: a bot in progress is in progress, not finished.'],
  ['Small, then bigger', 'Start with one feature that works, then grow it into a system.'],
]

const ecosystem = [
  {
    id: 'bot',
    label: 'Bot',
    kicker: '01 — DISCORD BOT / ACTIVE',
    title: 'FRIDAY V2',
    body: 'A multipurpose Discord bot for keeping servers organised, safe and easy to configure. It is the core of the ecosystem and still evolving.',
    features: ['Moderation', 'Anti-nuke protection', 'Verification & captcha', 'ModMail', 'Temporary voice channels', 'Per-server configuration'],
    tech: ['Node.js', 'discord.js v14', 'Firebase / Firestore'],
    learned: 'Keeping a bot reliable means designing for failure: rate limits, storage quotas and settings that change while the bot is running.',
    linkLabel: 'View source code',
    href: links.fridayRepo,
    visual: 'server',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    kicker: '02 — MANAGEMENT INTERFACE / LIVE',
    title: 'FRIDAY Dashboard',
    body: 'A web panel for picking a server and changing its settings without typing commands. It signs in with Discord so you only see servers you manage.',
    features: ['Server selection', 'Moderation settings', 'Security controls'],
    tech: ['HTML', 'CSS', 'JavaScript', 'Discord OAuth2'],
    learned: 'Sign-in and permissions are where mistakes are costly, so the server has to check access, not just the interface.',
    linkLabel: 'Visit live dashboard',
    href: links.fridayDashboard,
    visual: 'dashboard',
  },
  {
    id: 'legal',
    label: 'Legal & docs',
    kicker: '03 — DOCUMENTATION / LIVE',
    title: 'FRIDAY Legal',
    body: 'A separate documentation site with the Terms of Service and Privacy Policy for FRIDAY, published on GitHub Pages.',
    features: ['Terms of Service', 'Privacy Policy'],
    tech: ['GitHub Pages'],
    learned: 'Public bots need plain, findable legal pages. Keeping them in their own repo makes them easy to update without touching the bot.',
    linkLabel: 'Visit legal site',
    href: links.fridayLegal,
    visual: 'legal',
  },
]

const permissionBits = [
  ['Create invite', 0],
  ['Kick members', 1],
  ['Ban members', 2],
  ['Administrator', 3],
  ['Manage channels', 4],
  ['Manage server', 5],
  ['Add reactions', 6],
  ['View audit log', 7],
  ['View channel', 10],
  ['Send messages', 11],
  ['Manage messages', 13],
  ['Embed links', 14],
  ['Attach files', 15],
  ['Read history', 16],
  ['Connect', 20],
  ['Speak', 21],
  ['Mute members', 22],
  ['Manage roles', 28],
  ['Manage webhooks', 29],
]

const defaultPermissions = [10, 11, 16]

const terminalHelp = 'Commands: help, whoami, stack, python, clear'

function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light'
    try { return localStorage.getItem('twirlyverse-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') } catch { return 'light' }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('twirlyverse-theme', theme) } catch { /* Theme still works for this session. */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#201e1c' : '#fffaf6')
  }, [theme])

  return [theme, () => setTheme((current) => current === 'light' ? 'dark' : 'light')]
}

function Reveal({ children, className = '', delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 34, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduce ? 0 : 0.95, delay: reduce ? 0 : delay, ease }}
    >
      {children}
    </motion.div>
  )
}

function RotatingRole() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (reduce) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % roles.length), 2200)
    return () => clearInterval(timer)
  }, [reduce])
  return (
    <span className="role-word" aria-live="off">
      <AnimatePresence mode="wait">
        <motion.span
          key={roles[index]}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease }}
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function ThemeToggle({ theme, onToggle }) {
  return (
    <button className="theme-toggle" onClick={onToggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title="Change colour theme">
      <span className="theme-toggle-icon" aria-hidden="true">{theme === 'light' ? '☾' : '☼'}</span>
      <span>{theme === 'light' ? 'Night' : 'Day'}</span>
    </button>
  )
}

function Navigation({ theme, onToggle }) {
  const [open, setOpen] = useState(false)
  const items = [['Work', '#work'], ['About', '#about'], ['Playground', '#playground'], ['Craft', '#craft'], ['Setup', '#setup'], ['Contact', '#contact']]

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    return () => document.body.classList.remove('menu-open')
  }, [open])

  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Twirlyverse home">t<span>.</span></a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {items.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <ThemeToggle theme={theme} onToggle={onToggle} />
        <a className="header-contact" href="#contact">Let's talk <span>↗</span></a>
        <button className="menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((v) => !v)}>
          <span>{open ? 'Close' : 'Menu'}</span><i aria-hidden="true">{open ? '×' : '+'}</i>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            {items.map(([label, href], i) => (
              <a key={href} href={href} onClick={() => setOpen(false)}><span>0{i + 1}</span>{label}<b>↗</b></a>
            ))}
            <ThemeToggle theme={theme} onToggle={onToggle} />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Hero() {
  const reduce = useReducedMotion()
  return (
    <section className="hero" id="top">
      <div className="hero-meta"><span>INDEPENDENT CREATOR</span><span>{site.location.toUpperCase()}</span><span>ALWAYS IN PROGRESS</span></div>
      <div className="hero-main">
        <div className="hero-copy">
          <motion.p className="eyebrow" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>A LITTLE UNIVERSE OF THINGS BUILT.</motion.p>
          <motion.h1 initial={reduce ? false : { opacity: 0, y: 55, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1.15, delay: 0.12, ease }}>
            ADRIEN<span className="hero-period">.</span>
          </motion.h1>
          <motion.div className="hero-subline" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75, duration: 0.8 }}>
            <span className="hero-alias">aka Twirly</span><span className="hero-rule" /><span className="hero-role">I am a <RotatingRole /></span>
          </motion.div>
          <motion.p className="hero-description" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.8 }}>
            I turn curiosity into projects — from Discord systems to little experiments that teach me something new.
          </motion.p>
          <motion.div className="hero-links" initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}>
            <a className="button button-dark" href="#work">Explore selected work <span>↘</span></a>
            <a className="text-link" href={links.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
          </motion.div>
        </div>
        <motion.div className="hero-art" aria-label="Abstract orbital artwork representing Twirlyverse" role="img"
          initial={reduce ? false : { opacity: 0, scale: 0.82, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.5, delay: 0.25, ease }}>
          <div className="art-glow" /><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
          <div className="art-core"><span>t</span></div><span className="art-satellite satellite-one" /><span className="art-satellite satellite-two" />
          <span className="art-caption">FIG. 01 — A MIND IN MOTION</span>
        </motion.div>
      </div>
      <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /><span>01 / 07</span></div>
    </section>
  )
}

function SectionDoors() {
  return (
    <Reveal className="doors-wrap">
      <nav className="doors" aria-label="Jump to a section">
        {sectionCards.map(([num, label, href, text, colour]) => (
          <a key={href} className="door" href={href} style={{ '--c': colour }}>
            <span className="door-num">{num}</span>
            <div><h3>{label}</h3><p>{text}</p></div>
            <span className="door-arrow" aria-hidden="true">↘</span>
          </a>
        ))}
      </nav>
    </Reveal>
  )
}

function Marquee() {
  return <div className="marquee" aria-label="Curiosity, creativity, iteration"><div className="marquee-track">{Array.from({ length: 4 }, (_, i) => <span key={i}>CURIOUS BY NATURE <i>✳</i> BUILT THROUGH EXPERIMENTS <i>✳</i> ALWAYS IN PROGRESS <i>✳</i></span>)}</div></div>
}

function SectionIntro({ index, kicker, title, children }) {
  return (
    <div className="section-intro">
      <span className="section-index">{index} / 07</span>
      <div><p className="eyebrow">{kicker}</p><h2>{title}</h2>{children && <p className="section-description">{children}</p>}</div>
    </div>
  )
}

function About() {
  const values = [['01', 'Build to understand', 'The fastest way I learn is by making something real, then improving it.'], ['02', 'Stay curious', 'I like exploring how systems work, why they fail and what could work better.'], ['03', 'Keep it honest', 'Progress is progress. I would rather show the real process than pretend everything is finished.']]
  return (
    <section className="about-section section-pad" id="about">
      <SectionIntro index="02" kicker="A LITTLE ABOUT ME" title={<>Curiosity is the<br /><em>starting point.</em></>} />
      <div className="about-layout">
        <Reveal className="about-statement"><p>I'm Adrien — a self-driven creator from Mumbai, learning by building, breaking, fixing and trying again.</p><p className="about-small">I’m interested in the space where technology, creativity and practical problem-solving meet.</p></Reveal>
        <Reveal className="about-details" delay={0.12}>
          <div className="detail-block"><span className="micro-label">THINGS THAT PULL ME IN</span><div className="interest-list">{interests.map((item) => <span key={item}>{item}</span>)}</div></div>
          <div className="detail-block"><span className="micro-label">A FEW PRINCIPLES</span><div className="principle-list">{values.map(([n, title, body]) => <article key={n}><span>{n}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></div>
        </Reveal>
      </div>
    </section>
  )
}

function ProjectArtwork({ variant = 'friday' }) {
  return (
    <div className={`project-artwork artwork-${variant}`} aria-hidden="true">
      <div className="artwork-top"><span>TWIRLYVERSE / SELECTED WORK</span><span>0{variant === 'friday' ? '1' : variant === 'web' ? '2' : '3'}</span></div>
      {variant === 'friday' ? <><div className="friday-orbit"><i /><i /><i /><b>F</b></div><span className="artwork-word">SYSTEMS<br /><em>in motion.</em></span><div className="artwork-bottom"><span>DISCORD AUTOMATION</span><span>NODE.JS · FIRESTORE</span></div></> :
      variant === 'web' ? <><div className="web-window"><div className="window-bar"><i /><i /><i /><span>COMMAND / CENTER</span></div><div className="window-content"><span>CONTROL YOUR SPACE.</span><b>FRIDAY<br />DASHBOARD.</b><i /><i /><i /></div></div><div className="artwork-bottom"><span>WEB INTERFACE</span><span>OAUTH2 · JAVASCRIPT</span></div></> :
      <><div className="legal-mark">§</div><span className="artwork-word legal-word">CLARITY<br /><em>by design.</em></span><div className="artwork-bottom"><span>DOCUMENTATION</span><span>GITHUB PAGES</span></div></>}
    </div>
  )
}

function EcosystemVisual({ kind }) {
  if (kind === 'server') return <ServerMock />
  if (kind === 'dashboard') return <DashboardMock />
  return <ProjectArtwork variant="legal" />
}

function Work() {
  const [tab, setTab] = useState('bot')
  const current = ecosystem.find((item) => item.id === tab) ?? ecosystem[0]
  return (
    <section className="work-section section-pad" id="work">
      <SectionIntro index="03" kicker="SELECTED WORK" title={<>One ecosystem,<br /><em>three parts.</em></>}><span>FRIDAY is a Discord bot with a dashboard and documentation. Each part solves a different problem.</span></SectionIntro>
      <Reveal className="ecosystem">
        <div className="eco-tabs" role="tablist" aria-label="FRIDAY parts">
          {ecosystem.map((item) => (
            <button key={item.id} id={`tab-${item.id}`} role="tab" className="eco-tab" aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} onClick={() => setTab(item.id)}>{item.label}</button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={current.id} id={`panel-${current.id}`} role="tabpanel" aria-labelledby={`tab-${current.id}`} className="eco-panel"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
            <div className="eco-copy">
              <span className="micro-label">{current.kicker}</span>
              <h3>{current.title}</h3>
              <p>{current.body}</p>
              <span className="micro-label">ARCHITECTURE HIGHLIGHTS</span>
              <ul>{current.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <span className="micro-label">BUILT WITH</span>
              <div className="tags">{current.tech.map((t) => <span key={t}>{t}</span>)}</div>
              <span className="micro-label">WHAT I LEARNED</span>
              <p>{current.learned}</p>
              <a className="eco-link" href={current.href} target="_blank" rel="noreferrer">{current.linkLabel} ↗</a>
            </div>
            <div className="eco-visual" aria-hidden="true"><EcosystemVisual kind={current.visual} /></div>
          </motion.div>
        </AnimatePresence>
      </Reveal>
      <div className="eco-extra">
        <Reveal className="eco-slot">
          <span className="micro-label">STANDALONE BUILD / SLOT 1</span>
          <div><h3>Coming next</h3><p>A smaller build that stands on its own. Send me the repo link and I'll add it here.</p></div>
        </Reveal>
        <Reveal className="eco-slot" delay={0.1}>
          <span className="micro-label">UTILITY / SLOT 2</span>
          <div><h3>Coming next</h3><p>A quick utility or script. Send me the repo link and I'll add it here.</p></div>
        </Reveal>
      </div>
      <p className="concept-note">FRIDAY Premium remains an unlaunched concept and is not presented as a live product.</p>
    </section>
  )
}

function PermissionPreviewer() {
  const [selected, setSelected] = useState(defaultPermissions)
  const value = selected.reduce((total, bit) => total | (1n << BigInt(bit)), 0n)
  const toggle = (bit) => setSelected((current) => current.includes(bit) ? current.filter((b) => b !== bit) : [...current, bit])
  return (
    <div className="lab-box">
      <span className="micro-label">LAB / 001</span>
      <h3>Permission bitfield</h3>
      <p>Pick Discord permissions and see the combined integer your bot would send. Values follow Discord's bit positions.</p>
      <div className="perm-grid">
        {permissionBits.map(([name, bit]) => (
          <button key={name} aria-pressed={selected.includes(bit)} onClick={() => toggle(bit)}>
            <span>{name}</span><i>{bit}</i>
          </button>
        ))}
      </div>
      <div className="perm-result" aria-live="polite">
        <span>Decimal: <code>{value.toString()}</code></span>
        <span>Hex: <code>0x{value.toString(16).toUpperCase()}</code></span>
        <button className="perm-reset" onClick={() => setSelected([])}>Clear all</button>
      </div>
    </div>
  )
}

function MiniTerminal() {
  const [history, setHistory] = useState([{ type: 'out', text: 'Welcome to the Twirlyverse terminal. ' + terminalHelp }])
  const [input, setInput] = useState('')
  const outRef = useRef(null)

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight
  }, [history])

  const responses = {
    help: terminalHelp,
    whoami: 'Adrien, aka Twirly. Developer in progress, builder by instinct, based in Mumbai.',
    stack: 'JavaScript, HTML, CSS, Node.js, discord.js v14, Firebase / Firestore, Git, GitHub, Render. Learning: Python.',
    python: "print('hello, twirlyverse')  # still learning, so this is where it starts",
  }

  const run = (event) => {
    event.preventDefault()
    const command = input.trim().toLowerCase()
    if (!command) return
    if (command === 'clear') {
      setHistory([])
    } else {
      const reply = responses[command] ?? `command not found: ${command}. Try 'help'.`
      setHistory((current) => [...current, { type: 'in', text: command }, { type: 'out', text: reply }])
    }
    setInput('')
  }

  return (
    <div className="lab-box">
      <span className="micro-label">LAB / 002</span>
      <h3>Mini terminal</h3>
      <p>A tiny command line. Try help, whoami, stack, python or clear.</p>
      <div className="terminal" role="region" aria-label="Interactive terminal">
        <div className="terminal-out" ref={outRef} aria-live="polite">
          {history.map((line, i) => (
            <p key={i} className={line.type === 'in' ? 'prompt' : undefined}>{line.type === 'in' ? `twirly@web:~$ ${line.text}` : line.text}</p>
          ))}
        </div>
        <form className="terminal-form" onSubmit={run}>
          <label htmlFor="term-input">$</label>
          <input id="term-input" value={input} onChange={(e) => setInput(e.target.value)} autoComplete="off" spellCheck="false" aria-label="Terminal command" />
        </form>
      </div>
    </div>
  )
}

function Playground() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(true)
  return (
    <section className="playground-section section-pad" id="playground">
      <SectionIntro index="04" kicker="THE PLAYGROUND" title={<>Small things<br /><em>you can play with.</em></>}><span>Two quick experiments built into the page. They run in the browser, with no backend.</span></SectionIntro>
      <button className="playground-toggle" aria-expanded={open} aria-controls="lab-widgets" onClick={() => setOpen((v) => !v)}>{open ? 'Hide experiments' : 'Show experiments'}</button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id="lab-widgets" className="lab-widgets" key="lab"
            initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 10 }} transition={{ duration: 0.5, ease }}>
            <PermissionPreviewer />
            <MiniTerminal />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

const techPaths = {
  'Node.js': <><path d='M12 2.5 20.5 7.4v9.8L12 22.1 3.5 17.2V7.4Z' /><path d='M9 15.5V8.5l6 7V8.5' /></>,
  'discord.js v14': <><path d='M4.5 7.5c2-1 4.6-1.6 7.5-1.6s5.5.6 7.5 1.6c1.2 2.3 1.9 5.2 2 8.2-1.8 1.4-3.7 2.2-5.5 2.6l-1.2-1.8M4.5 7.5c-1.2 2.3-1.9 5.2-2 8.2 1.8 1.4 3.7 2.2 5.5 2.6l1.2-1.8' /><circle cx='9' cy='13' r='1.2' /><circle cx='15' cy='13' r='1.2' /></>,
  'Firebase': <><path d='M5 19 9 3.5l3 5.5 3 4z' /><path d='M5 19l10-6 4 6-7 3z' /></>,
  'GitHub': <><circle cx='12' cy='12' r='9.5' /><path d='M9.5 19.5v-2.6c0-.9.3-1.6.8-2.1 2.4-.3 4.9-1.2 4.9-5.3 0-1.1-.4-2-1.1-2.8.1-.8.1-1.8-.3-2.6 0 0-.9-.3-2.9 1a10 10 0 0 0-5.2 0C7.3 4.3 6.4 4.6 6.4 4.6c-.4.8-.4 1.8-.3 2.6-.7.8-1.1 1.7-1.1 2.8 0 4.1 2.5 5 4.9 5.3-.5.5-.8 1.2-.9 2.1v2.6' /></>,
}

function TechIcon({ name }) {
  const paths = techPaths[name]
  if (!paths) return null
  return (
    <svg className="tech-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths}
    </svg>
  )
}

function Craft() {
  return (
    <section className="craft-section section-pad" id="craft">
      <SectionIntro index="05" kicker="TOOLS & CURIOSITY" title={<>Learning by<br /><em>making.</em></>}><span>A living snapshot of the tools I use and the technologies I'm exploring.</span></SectionIntro>
      <div className="craft-grid">{Object.entries(techStack).map(([group, items], i) => <Reveal key={group} delay={i * 0.08} className="craft-group"><span className="micro-label">0{i + 1} / {group.toUpperCase()}</span><div>{items.map((item) => <span key={item} className={techPaths[item] ? 'tech-chip' : undefined}><TechIcon name={item} />{item}</span>)}</div></Reveal>)}</div>
    </section>
  )
}

function Setup() {
  const now = [
    ['BUILDING', 'FRIDAY V2 and its dashboard'],
    ['LEARNING', 'Python'],
    ['EDITOR & WORKFLOW', 'VS Code, Git and GitHub'],
    ['OFF THE MAIN THREAD', 'Minecraft modding & optimisation'],
  ]
  return (
    <section className="setup-section section-pad" id="setup">
      <SectionIntro index="06" kicker="BEHIND THE SCREEN" title={<>The tools behind<br /><em>the tinkering.</em></>}><span>The hardware I build, test and play on, and what I'm working on right now.</span></SectionIntro>
      <div className="setup-layout">
        <Reveal className="setup-specs"><dl>{setup.map(([label, value], i) => <div key={label}><span>0{i + 1}</span><dt>{label}</dt><dd>{value}</dd></div>)}</dl></Reveal>
        <Reveal className="setup-note">
          <span className="micro-label">NOW / WORKFLOW</span>
          <ul className="now-list">{now.map(([k, v]) => <li key={k}><span>{k}</span><strong>{v}</strong></li>)}</ul>
          <span className="setup-stamp">MUMBAI / INDIA</span>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact-section section-pad" id="contact">
      <div className="contact-top"><span className="section-index">07 / 07</span><span className="eyebrow">HAVE SOMETHING INTERESTING?</span></div>
      <Reveal className="contact-main"><h2>Let's make<br /><em>something matter.</em></h2><a className="contact-email" href={`mailto:${links.email}`}>{links.email} <span>↗</span></a></Reveal>
      <div className="contact-bottom"><p>Looking for collaborators on Discord bots.</p><div><a href={links.github} target="_blank" rel="noreferrer">GitHub ↗</a>{links.discordHandle && <span>Discord · {links.discordHandle}</span>}</div></div>
    </section>
  )
}

function Footer() {
  return <footer className="site-footer"><a href="#top" className="footer-mark">t.</a><span>DESIGNED IN CURIOSITY · BUILT IN PROGRESS</span><span>© {new Date().getFullYear()} {site.name} / {site.alias}</span><a href="#top">BACK TO TOP ↑</a></footer>
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  return (
    <div className="site-shell">
      <Navigation theme={theme} onToggle={toggleTheme} />
      <main>
        <Hero />
        <SectionDoors />
        <Marquee /><About /><Work /><Playground /><Craft /><Setup /><Contact />
      </main>
      <Footer />
    </div>
  )
}
