import "./IconButton.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const IconButton = ({ icon, label, className = "", ...props }) => (
  <button type="button" className={`icon-btn ${className}`} title={label} aria-label={label} {...props}>
    <FontAwesomeIcon icon={icon} />
  </button>
);
export default IconButton;
