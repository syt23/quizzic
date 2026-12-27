import "./Navbar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faGraduationCap, faTableList, faVolumeHigh, faVolumeXmark } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { isMuted, setMuted } from "../../services/audio";

const Navbar = ({ page, go }) => {
  const [muted, setMute] = useState(isMuted);
  const toggle = () => { setMuted(!muted); setMute(!muted); };
  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark px-4 sticky-top">
      <span className="navbar-brand mb-0 h1">Quizzic</span>
      <div className="navbar-nav ms-auto">
        {[["quiz", faGraduationCap], ["lists", faBookmark], ["data", faTableList]].map(([p, icon]) => (
          <button key={p} className={`nav-link btn btn-link ${page === p ? "active fw-bold" : ""}`}
            onClick={() => go(p)}>
            <FontAwesomeIcon icon={icon} /> <span>{p[0].toUpperCase() + p.slice(1)}</span>
          </button>
        ))}
        <button className="nav-link btn btn-link" onClick={toggle} aria-pressed={muted}
          title={muted ? "Unmute sounds" : "Mute sounds"} aria-label="Mute sounds">
          <FontAwesomeIcon icon={muted ? faVolumeXmark : faVolumeHigh} />
        </button>
      </div>
    </nav>
  );
};
export default Navbar;
