import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';
import { business, services } from '../data/content';

const initial = {
  name: '',
  phone: '',
  contact: '',
  brand: '',
  model: '',
  part: '',
  color: '',
  service: '',
  message: '',
};
const fields = [
  ['name', 'Your name', 'Your full name', 'text', 'name'],
  ['phone', 'Contact number', 'Your phone number', 'tel', 'tel'],
  ['contact', 'Email or Facebook name', 'Email address or Facebook profile', 'text', 'email'],
  ['brand', 'Motorcycle brand', 'e.g. Yamaha, Honda, Kawasaki', 'text', 'off'],
  ['model', 'Motorcycle model', 'e.g. NMAX, Click, Mio Soulty', 'text', 'off'],
  ['part', 'Part to be painted', 'e.g. Full bike, fairings, wheels', 'text', 'off'],
  ['color', 'Preferred color', 'Got a color in mind?', 'text', 'off'],
];

function buildQuoteMessage(values, file) {
  const lines = [
    "Hi GARWORKZ! I'd like to request a quote:",
    '',
    `Name: ${values.name.trim()}`,
    `Contact: ${values.phone.trim()}`,
    `Email / Facebook: ${values.contact.trim()}`,
    `Motorcycle: ${values.brand.trim()} ${values.model.trim()}`,
    `Service: ${values.service.trim()}`,
    `Part(s): ${values.part.trim()}`,
    `Preferred Color: ${values.color.trim() || 'Open to suggestions'}`,
  ];
  if (values.message.trim()) lines.push(`Details: ${values.message.trim()}`);
  if (file) lines.push(`Reference Photo: ${file.name} (will attach in chat)`);
  return lines.join('\n');
}

export default function QuoteForm() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const form = useRef(null);
  const upload = useRef(null);
  const endpoint = import.meta.env.VITE_QUOTE_ENDPOINT;
  useEffect(() => {
    const selectService = (event) => {
      if (event.detail) setValues((current) => ({ ...current, service: event.detail }));
    };
    window.addEventListener('quote-service', selectService);
    return () => window.removeEventListener('quote-service', selectService);
  }, []);
  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const update = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: undefined }));
    setStatus('');
    setSummary('');
    setCopied(false);
  };
  const selectFile = (event) => {
    const candidate = event.target.files[0];
    setStatus('');
    setSummary('');
    setCopied(false);
    if (!candidate) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(candidate.type) ||
      candidate.size > 10 * 1024 * 1024
    ) {
      setErrors((current) => ({
        ...current,
        image: 'Choose a JPG, PNG, or WebP image under 10 MB.',
      }));
      setFile(null);
      event.target.value = '';
      return;
    }
    setFile(candidate);
    setErrors((current) => ({ ...current, image: undefined }));
  };
  const copySummary = async (text = summary) => {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      return false;
    }
  };
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    ['name', 'phone', 'contact', 'brand', 'model', 'part', 'service'].forEach((key) => {
      if (!values[key].trim()) next[key] = 'Please complete this field.';
    });
    if (values.phone.trim() && !/^[+\d\s().-]{7,25}$/.test(values.phone.trim()))
      next.phone = 'Enter a valid contact number.';
    if (values.contact.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact.trim()))
      next.contact = 'Enter a valid email address or use your Facebook profile name.';
    if (errors.image) next.image = errors.image;
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.current.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    setFailed(false);
    setStatus('');
    try {
      if (endpoint) {
        const data = new FormData();
        Object.entries(values).forEach(([key, value]) => data.append(key, value.trim()));
        if (file) data.append('reference', file);
        const response = await fetch(endpoint, {
          method: 'POST',
          body: data,
          signal: AbortSignal.timeout(20000),
        });
        if (!response.ok) throw new Error('Unable to send your request. Please try again.');
        setStatus('Your quote request has been sent.');
      } else {
        const text = buildQuoteMessage(values, file);
        setSummary(text);
        const didCopy = await copySummary(text);
        setStatus(
          didCopy
            ? 'Quote summary copied! Open Facebook to paste and send it, or tap Send via SMS.'
            : 'Your quote summary is ready below. Copy it to send on Facebook, or tap Send via SMS.',
        );
      }
    } catch (error) {
      setFailed(true);
      setStatus(
        error.name === 'TimeoutError'
          ? 'The request timed out. Please try again.'
          : 'We couldn’t send your request. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };
  const smsHref =
    business.phone && summary ? `sms:${business.phone}?body=${encodeURIComponent(summary)}` : null;
  return (
    <form ref={form} className="quote-form" noValidate onSubmit={submit}>
      <div className="form-heading">
        <h3>LET’S HEAR YOUR IDEA.</h3>
        <p>Fields marked * are required.</p>
      </div>
      <div className="form-grid">
        {fields.map(([name, label, placeholder, type, autoComplete]) => (
          <div className="field" key={name}>
            <label htmlFor={`quote-${name}`}>
              {label}
              {name !== 'color' && ' *'}
            </label>
            <input
              id={`quote-${name}`}
              name={name}
              type={type}
              autoComplete={autoComplete}
              placeholder={placeholder}
              value={values[name]}
              onChange={update}
              maxLength={name === 'phone' ? 25 : 200}
              required={name !== 'color'}
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
            />
            {errors[name] && (
              <span className="field-error" id={`${name}-error`}>
                {errors[name]}
              </span>
            )}
          </div>
        ))}
        <div className="field">
          <label htmlFor="service">Type of service *</label>
          <select
            id="service"
            name="service"
            value={values.service}
            onChange={update}
            required
            aria-invalid={!!errors.service}
            aria-describedby={errors.service ? 'service-error' : undefined}
          >
            <option value="">Choose a service</option>
            {services.map((service) => (
              <option key={service.title}>{service.title}</option>
            ))}
            <option>Help me choose</option>
          </select>
          {errors.service && (
            <span className="field-error" id="service-error">
              {errors.service}
            </span>
          )}
        </div>
        <div className="field full-width">
          <label htmlFor="message">Tell us more</label>
          <textarea
            id="message"
            name="message"
            placeholder="Your idea, your inspiration, the details that matter…"
            rows="4"
            maxLength="3000"
            value={values.message}
            onChange={update}
          />
        </div>
        <div className="field full-width">
          <label htmlFor="reference">
            Reference image <span className="muted">(optional)</span>
          </label>
          <div className="upload-field">
            {previewUrl ? (
              <img className="upload-preview" src={previewUrl} alt="Selected reference preview" />
            ) : (
              <Upload size={22} />
            )}
            <span>
              {file ? file.name : 'Choose an image for your inspiration'}
              <small>JPG, PNG, or WebP · Up to 10 MB</small>
            </span>
            <input
              ref={upload}
              id="reference"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={selectFile}
              aria-invalid={!!errors.image}
              aria-describedby={errors.image ? 'image-error' : undefined}
            />
          </div>
          {file && (
            <button
              type="button"
              className="remove-file"
              onClick={() => {
                setFile(null);
                setSummary('');
                upload.current.value = '';
              }}
            >
              <X size={14} />
              Remove image
            </button>
          )}
          {errors.image && (
            <span className="field-error" id="image-error">
              {errors.image}
            </span>
          )}
        </div>
      </div>
      <p className="form-note">
        {endpoint
          ? 'Your details will only be used to respond to your project request.'
          : 'We’ll format and copy your quote so you can paste it straight into Facebook or send it by SMS.'}
      </p>
      <button type="submit" className="button button-purple submit-button" disabled={busy}>
        {busy ? 'Sending…' : endpoint ? 'Request a quote' : 'Prepare my quote'}
        <ArrowUpRight size={19} />
      </button>
      {status && (
        <p className="form-status" role={failed ? 'alert' : 'status'}>
          {failed ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
          {status}
        </p>
      )}
      {summary && (
        <div className="quote-handoff">
          <div className="quote-handoff-top">
            <span>YOUR QUOTE SUMMARY</span>
            <button type="button" className="copy-button" onClick={() => copySummary()}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy text'}
            </button>
          </div>
          <pre className="quote-preview">{summary}</pre>
          {file && (
            <p className="handoff-tip">
              Tip: attach <strong>{file.name}</strong> directly in Facebook chat after pasting.
            </p>
          )}
          <div className="handoff-actions">
            {business.facebook && (
              <a
                className="facebook-button"
                href={business.facebook}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => copySummary()}
              >
                <span className="facebook-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1z" />
                  </svg>
                </span>
                <span>Open Facebook &amp; Paste</span>
                <ArrowUpRight size={16} />
              </a>
            )}
            {smsHref && (
              <a className="button button-outline sms-button" href={smsHref}>
                <MessageSquare size={16} />
                <span>Send via SMS</span>
              </a>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
