import { MapPin, Clock, Phone, ArrowUpRight } from 'lucide-react';
import { business } from '../data/content';
import QuoteForm from '../components/QuoteForm';

export default function Contact() {
  return (
    <section id="quote" className="quote-section section">
      <div className="container quote-layout">
        <div className="quote-copy">
          <p className="eyebrow">
            <span /> YOUR NEXT CHAPTER
          </p>
          <h2>
            GOT A VISION?
            <br />
            <span className="purple">LET’S PAINT IT.</span>
          </h2>
          <p className="section-description">
            A color you can’t stop thinking about.
            <br />A bike that deserves a fresh start.
            <br />
            It starts with a conversation.
          </p>
          <div id="contact" className="contact-details">
            <h3>COME TALK SHOP.</h3>
            <div>
              <MapPin size={19} />
              <p>
                <span>THE SHOP</span>
                {business.location || 'Shop location coming soon'}
              </p>
            </div>
            <div>
              <Clock size={19} />
              <p>
                <span>SHOP HOURS</span>
                {business.hours || 'Business hours coming soon'}
              </p>
            </div>
            <div>
              <Phone size={19} />
              <p>
                <span>GET IN TOUCH</span>
                {business.phone ? (
                  <a href={`tel:${business.phone}`}>{business.phone}</a>
                ) : (
                  'Contact number coming soon'
                )}
                {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
              </p>
            </div>
            <div className="social-links">
              {business.facebook && (
                <a
                  className="facebook-button"
                  href={business.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="facebook-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1z" />
                    </svg>
                  </span>
                  <span>Follow us on Facebook</span>
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
        <QuoteForm />
      </div>
    </section>
  );
}
