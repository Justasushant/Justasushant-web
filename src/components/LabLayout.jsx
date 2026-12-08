import { Outlet } from 'react-router'
import Nav from './Nav.jsx'
import LabSidebar from './LabSidebar.jsx'
import './LabSidebar.css'

// This shell stays mounted while navigating between the index and component pages.
export default function LabLayout() {
  return <><Nav /><div className="lab-shell"><aside className="lab-shell__sidebar"><LabSidebar /></aside><div className="lab-shell__content"><Outlet /></div></div></>
}
