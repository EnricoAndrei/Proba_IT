import "./Footer.css";
import instagramIcon from "../assets/instagram.png";
import facebookIcon from "../assets/facebook.png";
import youtubeIcon from "../assets/youtube.png";
import twitchIcon from "../assets/twitch.png";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-links">
        <a
          href="https://www.instagram.com/lsacbucuresti/"
          target="_blank"
          rel="noreferrer"
          className="site-footer-link"
        >
          <img src={instagramIcon} alt="Instagram" className="site-footer-icon" />
        </a>
        <a
          href="https://www.facebook.com/LsacBucuresti/"
          target="_blank"
          rel="noreferrer"
          className="site-footer-link"
        >
          <img src={facebookIcon} alt="Facebook" className="site-footer-icon" />
        </a>
        <a
          href="https://www.youtube.com/@LSACBucuresti"
          target="_blank"
          rel="noreferrer"
          className="site-footer-link"
        >
          <img src={youtubeIcon} alt="YouTube" className="site-footer-icon" />
        </a>
        <a
          href="https://www.twitch.tv/lsac_bucuresti"
          target="_blank"
          rel="noreferrer"
          className="site-footer-link"
        >
          <img src={twitchIcon} alt="Twitch" className="site-footer-icon" />
        </a>
      </div>
    </footer>
  );
}
