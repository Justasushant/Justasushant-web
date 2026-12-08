import { useState } from 'react'
import Reveal from './Reveal.jsx'
import Section from './Section.jsx'
import Modal from './Modal.jsx'
import { site } from '../data/site.js'

function ContactIcon({ name }) {
  return <span className="contact-icon">{name === 'email' ? <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v1l-10 6L2 7V6a2 2 0 0 1 2-2Zm-2 5.3 9.5 5.7a1 1 0 0 0 1 0L22 9.3V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" /></svg> : <img src={`/icons/${name}.svg`} width="28" height="28" alt="" />}</span>
}

export default function Contact() {
  const [instagram, setInstagram] = useState(false)

  return (
    <Section
      id="contact"
      label="Contact"
      title="Let’s build something."
      intro="Email for project details. WhatsApp or Discord for a message. No calls, please."
    >
      <Reveal className="contact-grid">
        <a className="contact-card" href={`mailto:${site.email}`}><ContactIcon name="email" /><h3>Email</h3><p>{site.email}</p><span>Send a brief ↗</span></a>
        <a className="contact-card" href={site.whatsapp.link} target="_blank" rel="noreferrer"><ContactIcon name="whatsapp" /><h3>WhatsApp</h3><p>{site.whatsapp.display}</p><span>Messages only ↗</span></a>
        <a className="contact-card" href={site.discord} target="_blank" rel="noreferrer"><ContactIcon name="discord" /><h3>Discord</h3><p>Find me on Discord</p><span>Open my profile ↗</span></a>
        <button className="contact-card" onClick={() => setInstagram(true)}><ContactIcon name="instagram" /><h3>Instagram</h3><p>Two profiles, one me.</p><span>Choose a profile ↗</span></button>
      </Reveal>
      {instagram && <Modal title="Find me on Instagram" onClose={() => setInstagram(false)}><div className="instagram-profiles">{site.instagram.map(profile => <a key={profile.handle} href={profile.url} target="_blank" rel="noreferrer" className="instagram-profile"><div className="instagram-profile__portrait"><img src="/images/sushant-avatar-mobile.webp" width="100" height="100" alt="Sushant Sharma" /></div><div><span>{profile.label}</span><h3>@{profile.handle}</h3><p>Sushant Sharma</p></div><span aria-hidden="true">↗</span></a>)}</div></Modal>}
    </Section>
  )
}
