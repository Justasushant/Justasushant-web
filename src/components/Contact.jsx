import { useState } from 'react'
import Reveal from './Reveal.jsx'
import Section from './Section.jsx'
import Modal from './Modal.jsx'
import { site } from '../data/site.js'

function ContactIcon({ name }) {
  return <span className="contact-channel-icon">{name === 'email' ? <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v1l-10 6L2 7V6a2 2 0 0 1 2-2Zm-2 5.3 9.5 5.7a1 1 0 0 0 1 0L22 9.3V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" /></svg> : <img src={`/icons/${name}.svg`} width="24" height="24" alt="" />}</span>
}

export default function Contact() {
  const [instagram, setInstagram] = useState(false)

  return (
    <Section
      id="contact"
      label="Contact"
      title="Have a project in mind?"
      intro="Send me what you’re working on."
    >
      <Reveal className="contact-editorial">
        <div className="contact-primary"><span className="contact-primary__label"><ContactIcon name="email"/>For project enquiries</span><a className="contact-email" href={`mailto:${site.email}`}>{site.email}<span aria-hidden="true">↗</span></a><p>A short brief is enough to get started.</p></div>
        <div className="contact-channels"><p className="contact-channels__label">Or find me here</p>
          <a href={site.whatsapp.link} target="_blank" rel="noreferrer"><ContactIcon name="whatsapp"/><span><strong>WhatsApp</strong><small>{site.whatsapp.display} · Messages only</small></span><span aria-hidden="true">↗</span></a>
          <a href={site.discord} target="_blank" rel="noreferrer"><ContactIcon name="discord"/><span><strong>Discord</strong><small>Send me a message</small></span><span aria-hidden="true">↗</span></a>
          <button onClick={() => setInstagram(true)}><ContactIcon name="instagram"/><span><strong>Instagram</strong><small>Personal & secondary profiles</small></span><span aria-hidden="true">↗</span></button>
        </div>
      </Reveal>
      {instagram && <Modal title="Find me on Instagram" onClose={() => setInstagram(false)}><div className="instagram-profiles">{site.instagram.map(profile => <a key={profile.handle} href={profile.url} target="_blank" rel="noreferrer" className="instagram-profile"><div className="instagram-profile__portrait"><img src="/images/sushant-avatar-mobile.webp" width="100" height="100" alt="Sushant Sharma" /></div><div><span>{profile.label}</span><h3>@{profile.handle}</h3><p>Sushant Sharma</p></div><span aria-hidden="true">↗</span></a>)}</div></Modal>}
    </Section>
  )
}
