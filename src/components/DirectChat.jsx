import { useEffect, useRef, useState } from 'react'
import './DirectChat.css'
import PaperPlaneSend from '../registry/components/paper-plane-send.tsx'

const storageKey='sushant-direct-chat-v1'
function restored(){try{return JSON.parse(localStorage.getItem(storageKey))}catch{return null}}
function newSession(name){const bytes=crypto.getRandomValues(new Uint8Array(32));return {id:crypto.randomUUID(),token:btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''),name,started:false,seen:0}}
function Avatar(){return <span className="direct-chat__avatar"><img src="/images/sushant-chat-doodle.webp" width="48" height="48" alt="Sushant"/></span>}

export default function DirectChat(){
  const [open,setOpen]=useState(false),[session,setSession]=useState(restored),[messages,setMessages]=useState([]),[name,setName]=useState(''),[draft,setDraft]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState(''),[unread,setUnread]=useState(0)
  const end=useRef(null),toggle=useRef(null),input=useRef(null),pending=useRef(null),panel=useRef(null)
  function save(value){setSession(value);try{localStorage.setItem(storageKey,JSON.stringify(value))}catch{}}
  useEffect(()=>{
    if(!session?.started)return
    let disposed=false,controller
    async function refresh(){
      if(document.hidden)return
      controller?.abort();const active=new AbortController();controller=active
      const timeout=setTimeout(()=>active.abort(),8000)
      try{
        const response=await fetch(`/api/chat?id=${session.id}`,{headers:{Authorization:`Bearer ${session.token}`},signal:active.signal})
        if(response.status===404){if(!disposed){setError('This chat expired. Send a message to start again.');save({...session,started:false});setMessages([])}return}
        if(!response.ok)throw new Error('Connection lost. Retrying…')
        const result=await response.json()
        if(!disposed){setMessages(result.messages);setError('');setUnread(open?0:result.messages.filter(m=>m.role==='sushant'&&m.seq>(session.seen||0)).length)}
      }catch{if(!disposed&&!active.signal.aborted)setError('Connection lost. Retrying…')}
      finally{clearTimeout(timeout)}
    }
    refresh();const interval=setInterval(refresh,open?4000:15000)
    document.addEventListener('visibilitychange',refresh)
    return()=>{disposed=true;controller?.abort();clearInterval(interval);document.removeEventListener('visibilitychange',refresh)}
  },[session?.id,session?.started,open])
  useEffect(()=>{end.current?.scrollIntoView({block:'nearest'});if(open)setUnread(0)},[messages.at(-1)?.id,open])
  useEffect(()=>{if(open)input.current?.focus()},[open])
  useEffect(()=>{
    if(!open||!matchMedia('(max-width:600px)').matches)return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    const update=()=>{const view=window.visualViewport;if(panel.current&&view){panel.current.style.setProperty('--chat-viewport-height',`${view.height}px`);panel.current.style.setProperty('--chat-keyboard-offset',`${Math.max(0,innerHeight-view.height-view.offsetTop)}px`)}}
    update();window.visualViewport?.addEventListener('resize',update)
    return()=>{document.body.style.overflow=previous;window.visualViewport?.removeEventListener('resize',update)}
  },[open])
  function close(){if(session&&messages.length)save({...session,seen:messages.at(-1).seq});setOpen(false);toggle.current?.focus()}
  async function send(){
    const text=draft.trim();if(!text||sending)return false
    let current=session||newSession(name.trim())
    if(!session)save(current)
    if(pending.current?.text!==text)pending.current={text,id:crypto.randomUUID()}
    setSending(true);setError('')
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${current.token}`},body:JSON.stringify({action:current.started?'send':'start',id:current.id,name:current.name||name,text,clientId:pending.current.id}),signal:AbortSignal.timeout(12000)})
      const result=await response.json();if(!response.ok)throw new Error(result.error||'Message not sent. Please retry.')
      save({...current,started:true});setMessages(result.messages);setDraft('');pending.current=null;return true
    }catch(cause){setError(cause.name==='TimeoutError'?'Could not confirm delivery. Retry to send safely.':cause.message||'Message not sent. Please retry.');return false}
    finally{setSending(false);input.current?.focus()}
  }
  return <div className="direct-chat" data-open={open}>
    {open&&<button type="button" className="direct-chat__backdrop" aria-label="Close message sheet" onClick={close}/>}
    {open&&<section id="direct-chat-panel" ref={panel} className="direct-chat__panel" role="dialog" aria-label="Message Sushant" onKeyDown={event=>{if(event.key==='Escape')close()}}>
      <div className="direct-chat__handle" aria-hidden="true"/>
      <header><Avatar/><div><h2>Message Sushant</h2><p>It’s me. No bot in between.</p></div><button type="button" className="direct-chat__close" aria-label="Close chat" onClick={close}>×</button></header>
      <div className="direct-chat__messages" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions text">
        {!messages.length&&<div className="direct-chat__welcome"><p>Hey, what’s on your mind?</p><span>Ask a question, share an idea, or just say hi. I’ll reply here when I’m at my desk.</span></div>}
        {messages.map(message=><article className="direct-chat__message" data-author={message.role} key={message.id}><span>{message.role==='sushant'?'Sushant':'You'}</span><p>{message.text}</p><time dateTime={new Date(message.createdAt).toISOString()}>{new Date(message.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</time></article>)}<div ref={end}/>
      </div>
      <form onSubmit={event=>{event.preventDefault();event.currentTarget.querySelector("[data-paper-plane]")?.click()}}>
        {!session?.started&&<label className="direct-chat__name"><span>Your name <small>(optional)</small></span><input maxLength="60" value={name} onChange={e=>setName(e.target.value)} autoComplete="given-name" placeholder="What should I call you?"/></label>}
        <label className="sr-only" htmlFor="direct-chat-message">Your message</label><div className="direct-chat__composer"><textarea id="direct-chat-message" ref={input} maxLength="2000" rows="2" placeholder="Write to me…" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form.requestSubmit()}}}/><PaperPlaneSend iconOnly flightLeft label="Send message" sentLabel="Message sent" disabled={sending||!draft.trim()} onSend={send} /></div>
        {error&&<p className="direct-chat__error" role="status">{error}</p>}<p className="direct-chat__privacy">Replies stay in this browser. Chats expire after 7 days.</p>
      </form>
    </section>}
    <button ref={toggle} className="direct-chat__toggle" aria-label={open?'Close message window':'Message Sushant directly'} aria-expanded={open} aria-controls="direct-chat-panel" onClick={()=>open?close():setOpen(true)}><Avatar/><span>Message me</span>{unread>0&&<b aria-label={`${unread} unread replies`}>{unread}</b>}</button>
  </div>
}
