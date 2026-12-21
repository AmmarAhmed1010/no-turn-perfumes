import AuthGate from './AuthGate.jsx'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'
import './style.css'

gsap.registerPlugin(ScrollTrigger)

function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, anchors: true })
      const tick = time => lenis.raf(time * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      return () => {
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    })
    return () => media.revert()
  }, [])
  return null
}

const links = [
  { label: 'The Opening', id: 'top' },
  { label: 'Signature Fragrance', id: 'fragrance' },
  { label: 'Scent Notes', id: 'notes' },
  { label: 'Our Story', id: 'story' },
]

const notes = [
  { name: 'Bergamot', layer: 'Top notes', image: 'bergamot', detail: 'A bright, green citrus opening with a delicate bitter edge.' },
  { name: 'Rose', layer: 'Heart notes', image: 'rose', detail: 'Velvety petals bring a dark, softly spiced floral warmth.' },
  { name: 'Jasmine', layer: 'Heart notes', image: 'jasmine', detail: 'Luminous white flowers lend an opulent, intimate sweetness.' },
  { name: 'Oud', layer: 'Base notes', image: 'oud', detail: 'Resinous agarwood leaves a deep, smoky and enduring trail.' },
  { name: 'Sandalwood', layer: 'Base notes', image: 'sandalwood', detail: 'Creamy, smooth woods settle close to the skin with quiet warmth.' },
]

function Mark() {
  return <svg className="brand-mark" viewBox="0 0 44 48" fill="none" aria-hidden="true">
    <path d="M22 2 41 24 22 46 3 24 22 2Z" stroke="currentColor" strokeWidth="1" />
    <path d="M13 33V15l18 18V15M13 15l18 18" stroke="currentColor" strokeWidth="1.5" />
  </svg>
}

function Brand() {
  return <a className="brand" href="#top" aria-label="Noturn Parfumes, back to top">
    <Mark /><span className="brand-type">NOTURN<span>PARFUMES</span></span>
  </a>
}

function Arrow() {
  return <svg viewBox="0 0 24 16" width="24" height="16" fill="none" aria-hidden="true">
    <path d="M1 8h20m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.2" />
  </svg>
}

function Action({ href, children }) {
  return <a className="action" href={href}><span>{children}</span><Arrow /></a>
}

function Header() {
  const index = useRef(null)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  function openIndex() {
    index.current?.showModal()
    setOpen(true)
  }
  function closeIndex() {
    index.current?.close()
    setOpen(false)
  }
  return <header className={'site-header' + (scrolled ? ' is-scrolled' : '')}>
    <div className="header-inner">
      <span className="masthead-edition">Fragrance atelier</span>
      <Brand />
      <nav className="main-nav" aria-label="Main navigation">
        {links.filter(link => link.id !== 'top').map(({ label, id }) => <a key={id} href={'#' + id}>{label}</a>)}
      </nav>
      <button className="index-toggle" type="button" aria-haspopup="dialog" aria-expanded={open} onClick={openIndex}>
        Index <span className="index-icon" aria-hidden="true"><i /><i /></span>
      </button>
    </div>
    <dialog ref={index} className="index-dialog" data-lenis-prevent aria-labelledby="index-title" onClose={() => setOpen(false)}
      onClick={event => { if (event.target === index.current) closeIndex() }}>
      <div className="index-panel">
        <div className="index-heading"><span id="index-title">Collection index</span>
          <button type="button" className="index-close" onClick={closeIndex} aria-label="Close index">×</button>
        </div>
        <nav aria-label="Collection index">
          {links.map(({ label, id }, i) => <a key={id} href={'#' + id} onClick={closeIndex}>
            <span className="index-number">0{i + 1}</span><span>{label}</span><Arrow />
          </a>)}
        </nav>
        <p className="index-signature">NOTURN PARFUMES</p>
      </div>
    </dialog>
  </header>
}

function Hero() {
  const ref = useRef(null)
  const copy = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 75])
  useLayoutEffect(() => {
    if (reduced) return
    const context = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        opacity: 0, y: 12, duration: 0.85, stagger: 0.09, ease: 'power2.out', clearProps: 'all',
      })
    }, copy)
    return () => context.revert()
  }, [reduced])
  return <section id="top" ref={ref} className="hero">
    <motion.div className="hero-image" style={reduced ? undefined : { y }} aria-hidden="true" />
    <div className="hero-shade" aria-hidden="true" />
    <div className="hero-content">
      <div ref={copy}>
        <p className="eyebrow" data-hero-reveal><span className="gold-line" />The Signature Collection</p>
        <h1 data-hero-reveal>A Scent Beyond<br />Time.</h1>
        <p className="hero-description" data-hero-reveal>An intimate expression of amber, oud and rose. Crafted for those who leave an unforgettable trail.</p>
        <div data-hero-reveal><Action href="#fragrance">Discover the Fragrance</Action></div>
      </div>
    </div>
    <div className="hero-bottom">
      <a href="#fragrance" className="scroll-cue"><span className="scroll-line" />Scroll to explore</a>
      <span className="hero-edition">Nocturne No. 01 <span> / </span> Extrait de Parfum</span>
    </div>
  </section>
}

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(ref.current, { opacity: 0, y: 18 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power2.out', clearProps: 'opacity,transform',
        scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
      })
    })
    return () => media.revert()
  }, [])
  return <div ref={ref} className={className}>{children}</div>
}

function Signature() {
  return <section id="fragrance" className="signature section-pad">
    <div className="signature-grid">
      <Reveal className="signature-image">
        <img src="/images/signature.webp" alt="Nocturne No. 01 on dark stone beside silk" loading="lazy" width="900" height="1350" />
      </Reveal>
      <Reveal className="signature-copy">
        <p className="eyebrow"><span className="gold-line" />The Signature Fragrance</p>
        <h2>Nocturne<br />No. 01</h2>
        <p className="body-copy">A study in contrast. Sparkling bergamot opens into a bouquet of rose and jasmine, settling into the rich embrace of oud and sandalwood.</p>
        <dl className="specs">
          <div><dt>Fragrance family</dt><dd>Woody Amber</dd></div>
          <div><dt>Concentration</dt><dd>Extrait de Parfum</dd></div>
        </dl>
        <a className="text-link" href="#notes">Explore the scent notes <Arrow /></a>
      </Reveal>
    </div>
  </section>
}

function Notes() {
  const [selected, setSelected] = useState(0)
  return <section id="notes" className="notes section-pad">
    <Reveal className="notes-heading">
      <p className="eyebrow"><span className="gold-line" />The Composition</p>
      <h2>Notes of the Night</h2>
      <p className="body-copy">Explore the ingredients that unfold from first impression to lasting warmth.</p>
    </Reveal>
    <div className="notes-grid">
      {notes.map((note, index) => <button key={note.name} type="button" className={'note-card' + (selected === index ? ' selected' : '')}
        aria-pressed={selected === index} aria-controls="note-detail" onClick={() => setSelected(index)}>
        <span className="note-image"><img src={'/images/' + note.image + '.webp'} alt="" loading="lazy" width="434" height="724" /></span>
        <span className="note-layer">{note.layer}</span><span className="note-name">{note.name}</span>
      </button>)}
    </div>
    <div className="note-detail" id="note-detail" aria-live="polite">
      <span>{notes[selected].name}</span><p>{notes[selected].detail}</p>
    </div>
  </section>
}

function Story() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-45, 45])
  return <section id="story" ref={ref} className="story">
    <motion.div className="story-image" style={reduced ? undefined : { y }} aria-hidden="true" />
    <div className="story-shade" aria-hidden="true" />
    <Reveal className="story-copy">
      <p className="eyebrow"><span className="gold-line" />Our Story</p>
      <h2>Crafted in the<br />quiet of the night.</h2>
      <p className="body-copy">Noturn Parfumes explores the poetry of scent. Each composition brings precious materials together with patience and precision, creating fragrances that linger in memory.</p>
    </Reveal>
  </section>
}

function Closing() {
  return <>
    <section className="closing">
      <Reveal>
        <p className="eyebrow centered"><span className="gold-line" />Noturn Parfumes<span className="gold-line" /></p>
        <h2>Leave a Lasting Impression.</h2>
        <Action href="#fragrance">Discover the Fragrance</Action>
      </Reveal>
    </section>
    <footer className="footer">
      <div className="footer-signature" aria-label="Noturn Parfumes">
        <span>NOTURN</span><span>PARFUMES</span>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Noturn Parfumes</p>
        <a className="back-top" href="#top">Back to the opening <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </>
}

function App() {
  return <MotionConfig reducedMotion="user"><SmoothScroll /><Header /><main><Hero /><Signature /><Notes /><Story /><Closing /></main></MotionConfig>
}

createRoot(document.getElementById('root')).render(<AuthGate brand="NOTURN PARFUMES"><App /></AuthGate>)
