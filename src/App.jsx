import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const PHONE_DISPLAY = '344 656 3819'
const PHONE_TEL = 'tel:+393446563819'
const WA_NUMBER = '393446563819'
const ADDRESS = 'Via di Fontana Candida 24, 00132 Roma'
const MAPS = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Moona Sushi, Via di Fontana Candida 24, 00132 Roma')

function useOpenStatus() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  return useMemo(() => {
    const parts = new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(now)
    const h = Number(parts.find(p => p.type === 'hour').value) % 24
    const m = Number(parts.find(p => p.type === 'minute').value)
    const t = h * 60 + m
    if (t >= 720 && t < 900) return { open: true, label: 'Aperto ora · chiude alle 15:00' }
    if (t >= 1140 && t < 1410) return { open: true, label: 'Aperto ora · chiude alle 23:30' }
    if (t < 720) return { open: false, label: 'Chiuso ora · riapre alle 12:00' }
    if (t < 1140) return { open: false, label: 'Chiuso ora · riapre alle 19:00' }
    return { open: false, label: 'Chiuso ora · riapre domani alle 12:00' }
  }, [now])
}

const MENU = [
  { id: 'crudo', label: 'Crudo', items: [
    ['Sashimi', 'Tagli di pesce crudo, serviti al naturale.'],
    ['Nigiri', 'Pesce su riso, un boccone alla volta.'],
    ['Tartare', 'Pesce battuto al coltello, condito in sala.'],
    ['Uramaki', 'Roll rivisitati, la parte più scenografica del menu.'],
  ]},
  { id: 'cotto', label: 'Cotto e senza pesce', items: [
    ['Piatti cotti', 'Proposte calde per chi non mangia pesce crudo.'],
    ['Opzioni di carne', 'Alternative di carne, per tavoli con gusti diversi.'],
    ['Specialità rivisitate', 'Classici nipponici reinterpretati dalla cucina.'],
  ]},
  { id: 'bar', label: 'Cocktail bar', items: [
    ['Drink e cocktail', 'Una selezione pensata per accompagnare ogni portata.'],
    ['Formula all you can eat', 'A pranzo e a cena: chiedi in sala i dettagli del giorno.'],
  ]},
]

const GALLERY = [
  ['photos/uramaki.jpg', 'Uramaki serviti da Moona Sushi, presi con le bacchette'],
  ['photos/roll-rosa.jpg', 'Roll con topping rosa e lime, su piatto azzurro'],
  ['photos/gunkan.jpg', 'Gunkan e roll con salmone in primo piano'],
  ['photos/selezione.jpg', 'Selezione di roll e nigiri su piatto scuro'],
  ['photos/piatto-misto.jpg', 'Grande piatto misto di sushi con nigiri al salmone'],
]

function Reservation() {
  const [form, setForm] = useState({ name: '', date: '', time: '20:00', guests: '2', note: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const today = useMemo(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date()), [])

  const message = useMemo(() => {
    const dateLabel = form.date
      ? new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }).format(new Date(form.date + 'T12:00:00'))
      : '…'
    return `Ciao Moona Sushi, vorrei prenotare un tavolo per ${form.guests} ${form.guests === '1' ? 'persona' : 'persone'} ${dateLabel} alle ${form.time}. Nome: ${form.name || '…'}.${form.note ? ' Note: ' + form.note : ''}`
  }, [form])

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }))
    setErrors(e => ({ ...e, [key]: undefined }))
    setSent(false)
  }

  function submit(ev) {
    ev.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Scrivi il nome per la prenotazione, così sappiamo chi accogliere.'
    if (!form.date) errs.date = 'Scegli il giorno: tocca il campo data e seleziona una data.'
    else if (form.date < today) errs.date = 'Questa data è già passata: scegli oggi o un giorno successivo.'
    const [hh, mm] = form.time.split(':').map(Number)
    const t = hh * 60 + mm
    if (!((t >= 720 && t <= 870) || (t >= 1140 && t <= 1380)))
      errs.time = 'Scegli un orario tra le 12:00 e le 14:30 oppure tra le 19:00 e le 23:00.'
    if (Object.keys(errs).length) {
      setErrors(errs)
      const first = Object.keys(errs)[0]
      document.getElementById('res-' + first)?.focus()
      return
    }
    setSending(true)
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message), '_blank', 'noopener')
    setTimeout(() => { setSending(false); setSent(true) }, 500)
  }

  return (
    <form className="res-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="res-name">Nome</label>
        <input id="res-name" name="name" autoComplete="name" value={form.name}
          onChange={e => set('name', e.target.value)} placeholder="Es. Giulia Rossi…"
          aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} />
        {errors.name && <p className="error" id="err-name" role="alert">{errors.name}</p>}
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="res-date">Giorno</label>
          <input id="res-date" name="date" type="date" min={today} value={form.date}
            onChange={e => set('date', e.target.value)}
            aria-invalid={!!errors.date} aria-describedby={errors.date ? 'err-date' : undefined} />
          {errors.date && <p className="error" id="err-date" role="alert">{errors.date}</p>}
        </div>
        <div className="field">
          <label htmlFor="res-time">Ora</label>
          <input id="res-time" name="time" type="time" step="900" value={form.time}
            onChange={e => set('time', e.target.value)}
            aria-invalid={!!errors.time} aria-describedby={errors.time ? 'err-time' : undefined} />
          {errors.time && <p className="error" id="err-time" role="alert">{errors.time}</p>}
        </div>
        <div className="field">
          <label htmlFor="res-guests">Persone</label>
          <select id="res-guests" name="guests" value={form.guests} onChange={e => set('guests', e.target.value)}>
            {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n}</option>)}
            <option value="9+">9 o più</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="res-note">Note <span className="optional">(facoltative)</span></label>
        <input id="res-note" name="note" value={form.note} onChange={e => set('note', e.target.value)}
          placeholder="Es. tavolo in un divanetto, occasione speciale…" />
      </div>
      <div className="preview" aria-live="polite">
        <span>Messaggio che invierai</span>
        <p>{message}</p>
      </div>
      <button className="btn btn-solid btn-wide" type="submit" disabled={sending}>
        {sending ? 'Apro WhatsApp…' : 'Prenota su WhatsApp'}
      </button>
      {sent && (
        <p className="thanks" role="status">
          Grazie{form.name ? ', ' + form.name.trim().split(' ')[0] : ''}. Abbiamo aperto WhatsApp con la tua richiesta:
          premi invio nella chat e ti confermiamo il tavolo. Se preferisci, chiamaci al{' '}
          <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>.
        </p>
      )}
      <p className="form-note">Nessun dato viene salvato da questo sito: il messaggio parte dal tuo telefono.</p>
    </form>
  )
}

export default function App() {
  const status = useOpenStatus()
  const [menuTab, setMenuTab] = useState('crudo')
  const [navOpen, setNavOpen] = useState(false)
  const [route, setRoute] = useState(() => window.location.hash)
  const rootRef = useRef(null)

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const is404 = route === '#404' || (route.startsWith('#/') && route !== '#/')

  useEffect(() => {
    document.title = is404
      ? 'Pagina non trovata — Moona Sushi'
      : 'Moona Sushi — Sushi a Fontana Candida, Roma | Prenota un tavolo'
  }, [is404])

  useEffect(() => {
    if (is404) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis = null
    let raf = null
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, respectReducedMotion: true })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      raf = tick
    }
    const ctx = gsap.context(() => {
      if (reduced) return
      gsap.from('.hero-photo img', { scale: 1.07, duration: 1.4, ease: 'power3.out' })
      gsap.from('.hero-copy > *', { y: 26, opacity: 0, duration: 0.85, ease: 'power3.out', stagger: 0.09, delay: 0.15 })
      gsap.utils.toArray('.reveal').forEach(el => {
        gsap.from(el, {
          y: 34, opacity: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        })
      })
      gsap.utils.toArray('.parallax img').forEach(img => {
        gsap.fromTo(img, { yPercent: -4 }, {
          yPercent: 4, ease: 'none',
          scrollTrigger: { trigger: img.closest('.parallax'), start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      })
      gsap.to('.moon-disc', {
        y: 46, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      })
    }, rootRef)
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => {
      window.removeEventListener('load', onLoad)
      ctx.revert()
      if (lenis) { gsap.ticker.remove(raf); lenis.destroy() }
    }
  }, [is404])

  if (is404) {
    return (
      <main className="notfound">
        <div className="moon-disc small" aria-hidden="true" />
        <h1>Questa pagina è andata in orbita.</h1>
        <p>Il tavolo, però, è ancora qui: {ADDRESS}.</p>
        <div className="hero-actions">
          <a className="btn btn-solid" href="#inizio" onClick={() => setRoute('')}>Torna alla home</a>
          <a className="btn btn-line" href={PHONE_TEL}>Chiama {PHONE_DISPLAY}</a>
        </div>
      </main>
    )
  }

  const activeMenu = MENU.find(m => m.id === menuTab)

  return (
    <div ref={rootRef}>
      <a className="skip" href="#menu">Vai al menu</a>
      <header className="topbar">
        <a className="brand" href="#inizio" aria-label="Moona Sushi, torna all'inizio">
          <span className="brand-moon" aria-hidden="true" />Moona<span className="brand-sub">sushi</span>
        </a>
        <nav className={navOpen ? 'nav open' : 'nav'} aria-label="Navigazione principale">
          <a href="#sala" onClick={() => setNavOpen(false)}>La sala</a>
          <a href="#menu" onClick={() => setNavOpen(false)}>Menu</a>
          <a href="#orari" onClick={() => setNavOpen(false)}>Orari e dove siamo</a>
          <a className="nav-cta" href="#prenota" onClick={() => setNavOpen(false)}>Prenota</a>
        </nav>
        <button className="burger" aria-expanded={navOpen} aria-label={navOpen ? 'Chiudi il menu di navigazione' : 'Apri il menu di navigazione'}
          onClick={() => setNavOpen(o => !o)}>
          <span /><span />
        </button>
      </header>

      <main id="inizio">
        <section className="hero">
          <div className="moon-disc" aria-hidden="true" />
          <div className="hero-copy">
            <p className="status"><span className={status.open ? 'dot on' : 'dot'} aria-hidden="true" />{status.label}</p>
            <h1>Sushi sotto<br />un cielo stellato.</h1>
            <p className="lede">Una sala ispirata alla luna a Fontana Candida: cristalli luminosi,
              divanetti e tavoli ben distanziati. Per una cena a due, in famiglia o con gli amici.</p>
            <div className="hero-actions">
              <a className="btn btn-solid" href="#prenota">Prenota un tavolo</a>
              <a className="btn btn-line" href="#menu">Guarda il menu</a>
            </div>
            <p className="hero-meta">{ADDRESS} · <a href={PHONE_TEL}>{PHONE_DISPLAY}</a></p>
          </div>
          <figure className="hero-photo parallax">
            <img src="photos/sala-stellata.jpg" width="800" height="533" fetchPriority="high"
              alt="La sala di Moona Sushi: soffitto stellato, archi e tavoli con divanetti" />
          </figure>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map(i => (
              <span key={i}>Sashimi · Nigiri · Uramaki · Tartare · Piatti cotti · Cocktail · All you can eat ·&nbsp;</span>
            ))}
          </div>
        </div>

        <section id="sala" className="section sala">
          <div className="sala-text reveal">
            <h2>La luna, sopra i tavoli.</h2>
            <p>Grandi cristalli luminosi, un cielo di stelle e una luna che veglia sulla sala.
              I tavoli sono distanziati, i divanetti pensati per restare: qui la cena
              si prende il suo tempo.</p>
            <p>A pochi minuti da Finocchio, Borghesiana, Due Leoni, Vermicino e Tor Vergata.</p>
            <a className="text-link" href={MAPS} target="_blank" rel="noopener noreferrer">Indicazioni stradali</a>
          </div>
          <figure className="sala-photo parallax reveal">
            <img src="photos/luna.jpg" width="800" height="533" loading="lazy"
              alt="La grande luna luminosa sul soffitto e i cristalli della sala di Moona Sushi" />
          </figure>
        </section>

        <section id="menu" className="section menu">
          <div className="menu-head reveal">
            <h2>Il menu</h2>
            <p>Crudo, cotto e cocktail. Anche per chi non mangia pesce crudo:
              al tavolo c'è posto per tutti i gusti.</p>
          </div>
          <div className="tabs" role="tablist" aria-label="Sezioni del menu">
            {MENU.map(m => (
              <button key={m.id} role="tab" id={'tab-' + m.id} aria-selected={menuTab === m.id}
                aria-controls={'panel-' + m.id} className={menuTab === m.id ? 'tab active' : 'tab'}
                onClick={() => setMenuTab(m.id)}>{m.label}</button>
            ))}
          </div>
          <div className="menu-panel" role="tabpanel" id={'panel-' + activeMenu.id} aria-labelledby={'tab-' + activeMenu.id} key={activeMenu.id}>
            {activeMenu.items.map(([name, desc]) => (
              <div className="menu-item" key={name}>
                <h3>{name}</h3><p>{desc}</p>
              </div>
            ))}
          </div>
          <p className="menu-note">Il menu completo, con i piatti del giorno, lo trovi in sala:
            lo staff ti consiglia e ti racconta ogni creazione. Per allergie e intolleranze, diccelo prima di ordinare.</p>
        </section>

        <section className="gallery" aria-label="Foto dei piatti di Moona Sushi">
          <div className="gallery-track">
            {GALLERY.map(([src, alt]) => (
              <figure key={src}><img src={src} width="1080" height="720" loading="lazy" alt={alt} /></figure>
            ))}
          </div>
          <p className="gallery-hint">Scorri per vedere i piatti</p>
        </section>

        <section id="orari" className="section orari reveal">
          <h2>Orari e dove siamo</h2>
          <div className="orari-grid">
            <div>
              <p className="status big"><span className={status.open ? 'dot on' : 'dot'} aria-hidden="true" />{status.label}</p>
              <table className="hours">
                <tbody>
                  <tr><th scope="row">Pranzo, tutti i giorni</th><td>12:00–15:00</td></tr>
                  <tr><th scope="row">Cena, tutti i giorni</th><td>19:00–23:30</td></tr>
                </tbody>
              </table>
            </div>
            <div>
              <p className="address">{ADDRESS}</p>
              <p>Zona Fontana Candida, Roma Est.</p>
              <div className="hero-actions">
                <a className="btn btn-line" href={MAPS} target="_blank" rel="noopener noreferrer">Apri in Maps</a>
                <a className="btn btn-line" href={PHONE_TEL}>Chiama {PHONE_DISPLAY}</a>
              </div>
              <p className="delivery">Preferisci restare a casa? Ci trovi anche a domicilio su Just Eat.</p>
            </div>
          </div>
        </section>

        <section id="prenota" className="section prenota">
          <div className="prenota-text reveal">
            <h2>Prenota il tuo tavolo</h2>
            <p>Dicci giorno, ora e quanti siete: prepariamo il messaggio, lo invii tu su WhatsApp
              e ti confermiamo. Per eventi in famiglia o tavoli numerosi, chiamaci:
              troviamo insieme la sistemazione giusta.</p>
            <p className="prenota-phone"><a href={PHONE_TEL}>{PHONE_DISPLAY}</a></p>
          </div>
          <div className="reveal"><Reservation /></div>
        </section>
      </main>

      <footer className="footer">
        <p className="footer-brand">Moona Sushi</p>
        <p>{ADDRESS} · <a href={PHONE_TEL}>{PHONE_DISPLAY}</a></p>
        <p>Tutti i giorni 12:00–15:00 e 19:00–23:30</p>
        <p className="privacy">Privacy e cookie: questo sito non usa cookie di profilazione e non salva i dati
          del modulo di prenotazione, che apre soltanto WhatsApp sul tuo telefono.
          Se in futuro verranno aggiunti strumenti di statistica, questa nota verrà aggiornata prima dell'attivazione.</p>
      </footer>

      <div className="mobile-cta">
        <a href={PHONE_TEL}>Chiama</a>
        <a className="mobile-cta-main" href="#prenota">Prenota un tavolo</a>
      </div>
    </div>
  )
}
