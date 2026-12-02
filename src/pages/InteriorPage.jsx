import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Band, SectionHead, Eyebrow, Arrow, Media, PageHero, CTASection, Testimonials, Lightbox, useLightbox } from "../components/ui.jsx";
import { Breadcrumbs } from "../components/layout.jsx";
import { CONTENT } from "../data/content.js";
import { TESTIMONIALS } from "../data/home.js";
import { img, slug, cx } from "../lib/assets.js";
import { ENQUIRY_URL, PHONES } from "../data/site.js";
import { useFormSubmit, fileToAttachment, ATTACHMENT_ACCEPT } from "../lib/useFormSubmit.js";

/* ---- individual block renderers ---- */

/* Each entry is either a plain string paragraph, or {bold:true, text} for a short inline title line. */
const ParaList = ({ paras }) => paras.map((p, i) => (typeof p === "object" && p.bold)
  ? <p key={i} className="prose__bold">{p.text}</p>
  : <p key={i}>{p}</p>
);

const Prose = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "About"} title={b.title} />}
    <div className="prose">
      {b.heading && <h3 className={b.headingClass}>{b.heading}</h3>}
      <ParaList paras={b.paras} />
    </div>
  </>
);

/* Text-left, image-right split (image-left when b.imageLeft; text-on-top when b.stacked) — used where a prose block needs an accompanying photo. */
const ProseMedia = ({ b }) => {
  const copy = (
    <div className="split__copy prose">
      {b.heading && <h3>{b.heading}</h3>}
      <ParaList paras={b.paras} />
    </div>
  );
  const media = <Media src={img(b.image)} alt={b.alt || "DWPS photograph"} ratio={b.ratio || "4 / 3"} className="split__media" />;
  return b.imageLeft ? <>{media}{copy}</> : <>{copy}{media}</>;
};

const Cards = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow="Explore" title={b.title} aside={b.aside} />}
    <div className="grid grid--3">
      {b.items.map((c) => {
        const inner = (
          <>
            <Media src={img("explore-" + slug(c.name) + ".jpg")} alt={c.name} ratio="4 / 3" className="card__media" />
            <div className="card__body">
              <span className="card__title card__title--sm">{c.name}</span>
              <p className="card__desc">{c.note}</p>
              {c.to && <span className="card__more">Read more <Arrow /></span>}
            </div>
          </>
        );
        return c.to
          ? <Link key={c.name} to={c.to} className="card">{inner}</Link>
          : <div key={c.name} className="card">{inner}</div>;
      })}
    </div>
  </>
);

/* One relevant icon per Explore topic. */
const xIconProps = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const StoryIcon = () => (<svg {...xIconProps}><path d="M12 6.5c-1.8-1.3-4-2-7-2v13c3 0 5.2.7 7 2 1.8-1.3 4-2 7-2V4.5c-3 0-5.2.7-7 2Z" /><path d="M12 6.5v13" /></svg>);
const VisionIcon = () => (<svg {...xIconProps}><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>);
const MissionIcon = () => (<svg {...xIconProps}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".6" fill="currentColor" stroke="none" /></svg>);
const ValuesIcon = () => (<svg {...xIconProps}><path d="M20.8 6.6a5.5 5.5 0 0 0-7.8 0L12 7.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 23l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" /></svg>);
const PhilosophyIcon = () => (<svg {...xIconProps}><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 .9 1.1 1.6l.1.5h4.6l.1-.5c.1-.7.5-1.2 1.1-1.6A6 6 0 0 0 12 3Z" /><path d="M9.8 18.5h4.4M10.6 21h2.8" /></svg>);
const XBOX_ICONS = { "Our Story": StoryIcon, "Vision": VisionIcon, "Mission": MissionIcon, "Core Values": ValuesIcon, "School Philosophy": PhilosophyIcon };

/* 5 white, shadowed cards on a grey band — used for the About Us "Explore" section (no inner links). */
const ExploreSplit = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow="Explore" title={b.title} aside={b.aside} />}
    <div className="xboxes">
      {b.items.map((c) => {
        const Icon = XBOX_ICONS[c.name] || StoryIcon;
        return (
          <div key={c.name} className="xbox">
            <span className="xbox__icon"><Icon /></span>
            <h3 className="xbox__name">{c.name}</h3>
            {(Array.isArray(c.note) ? c.note : [c.note]).map((t, i) => (
              <p key={i} className="xbox__note" style={i ? { marginTop: ".75rem" } : undefined}>{t}</p>
            ))}
          </div>
        );
      })}
    </div>
  </>
);

/* Alternating full-bleed rows, same treatment as Facilities but for topics with no sub-page (image set explicitly, not clickable).
   variant "fit" (Academics Stages, Admissions Information, Student Life, Kindergarten) drops the fixed 4/3 image ratio and instead
   crops the image to match the text column's height. pad30 (Academics Stages, Admissions Information) additionally tightens each
   row's vertical padding to 30px. mediaHeight (px, Co-Curricular) fixes the image to an exact height instead. */
const LifeRows = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "Explore"} title={b.title} />}
    <div
      className={cx("facilities", "facilities--life", b.variant && `facilities--${b.variant}`, b.pad30 && "facilities--pad30", b.mediaHeight && "facilities--media-h")}
      style={b.mediaHeight ? { "--media-h": b.mediaHeight + "px" } : undefined}
    >
      {b.items.map((f) => {
        const inner = (
          <div className="fac__inner">
            <div className="fac__mediawrap">
              <Media src={img(f.image)} alt={f.name + " — DWPS photograph"} ratio={b.variant === "fit" || b.mediaHeight ? null : "4 / 3"} focus={f.focus} className="card__media" />
              <span className="fac__badge">{f.n}</span>
            </div>
            <div className="fac__body">
              <h3 className="fac__name">{f.name}</h3>
              <p className="fac__note">{f.note}</p>
              {f.to && <span className="card__more">Read more <Arrow /></span>}
            </div>
          </div>
        );
        return f.to
          ? <Link key={f.n} to={f.to} className="fac">{inner}</Link>
          : <div key={f.n} className="fac">{inner}</div>;
      })}
    </div>
  </>
);

/* Same alternating row layout as LifeRows, but each row links to a sub-page. variant "fit" matches image height to the text column. */
const Facilities = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "Explore"} title={b.title} />}
    <div className={cx("facilities", "facilities--campus", b.variant && `facilities--${b.variant}`)} style={b.variant === "fit" ? { "--fit-ratio": "4 / 2.55" } : undefined}>
      {b.items.map((f) => (
        <Link key={f.n} to={f.to} className="fac">
          <div className="fac__inner">
            <div className="fac__mediawrap">
              <Media src={img("campus-" + slug(f.name) + ".jpg")} alt={f.name + " — DWPS photograph"} ratio={b.variant === "fit" ? null : "4 / 2.55"} className="card__media" />
              <span className="fac__badge">{f.n}{f.cat && <em> · {f.cat}</em>}</span>
            </div>
            <div className="fac__body">
              <h3 className="fac__name">{f.name}</h3>
              <p className="fac__note">{f.note}</p>
              {f.bullets && (
                <ul className="fac__bullets">
                  {f.bullets.map((bl, i) => <li key={i}>{bl}</li>)}
                </ul>
              )}
              <span className="card__more">Read more <Arrow /></span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  </>
);

const Features = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "Details"} title={b.title} />}
    <div className="featurelist">
      {b.items.map((f) => (
        <div key={f.name} className="feature">
          <span className="feature__ic">{f.icon}</span>
          <div><strong className="feature__name">{f.name}</strong><p className="feature__note">{f.note}</p></div>
        </div>
      ))}
    </div>
  </>
);

const Steps = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow="Process" title={b.title} />}
    <div className="steps">
      {b.items.map((s, i) => (
        <div key={i} className="step">
          <span className="step__n">{s.n}</span>
          <div><strong className="step__name">{s.name}</strong><p className="step__note">{s.note}</p></div>
        </div>
      ))}
    </div>
  </>
);

const Stages = ({ b }) => (
  <div className="grid grid--4">
    {b.items.map((st) => (
      <div key={st.n} className="stage">
        <span className="stage__n">{st.n}</span>
        <Media src={img("academics-" + slug(st.name) + ".jpg")} alt={st.name} ratio="1 / 1" className="stage__media" />
        <h3 className="stage__name">{st.name}</h3>
        <p className="stage__note">{st.note}</p>
      </div>
    ))}
  </div>
);

function Faqs({ b }) {
  const [open, setOpen] = useState(0);
  return (
    <>
      {b.title && <SectionHead eyebrow="Reference" title={b.title} />}
      <div className="accordion">
        {b.items.map((f, i) => (
          <div key={i} className={"acc" + (open === i ? " is-open" : "")}>
            <button className="acc__q" onClick={() => setOpen(open === i ? -1 : i)}>{f.q}<span>+</span></button>
            <div className="acc__a"><p>{f.a}</p></div>
          </div>
        ))}
      </div>
    </>
  );
}

/* Column count set once via a custom property (inherited by every .dlrow, header included) rather than
   an inline grid-template-columns per row — so the mobile @media override in global.css can still win. */
const DownloadsLike = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow="Reference" title={b.title} />}
    <div className="dltable" style={{ "--dl-cols": `repeat(${b.head.length}, 1fr)` }}>
      <div className="dlrow dlrow--head">{b.head.map((h) => <span key={h}>{h}</span>)}</div>
      {b.rows.map((r, i) => (
        <div key={i} className="dlrow">
          {r.map((c, j) => j === 0
            ? <b key={j} data-th={b.head[j]}>{c}</b>
            : <span key={j} data-th={b.head[j]}>{c}</span>)}
        </div>
      ))}
    </div>
  </>
);

/* A single, consistent red PDF file icon for every document card. */
const PdfIcon = () => (
  <svg width="57" height="57" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#E5484D" />
    <path d="M15 2v5h5" fill="#fff" opacity=".35" />
    <rect x="6.4" y="13.1" width="11.2" height="5.6" rx="1.1" fill="#fff" />
    <text x="12" y="17.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="4" fill="#E5484D">PDF</text>
  </svg>
);
const DownloadIcon = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4" /><path d="M4 19h16" /></svg>);

/* One flat grid, every document listed one by one — no category sections. */
const Downloads = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow="Downloads" title={b.title} />}
    <div className="dlgrid">
      {b.items.map((d, i) => {
        const meta = <>
          <span className="dlcard__icon"><PdfIcon /></span>
          <span className="dlcard__title">{d.title}</span>
          {d.date && d.date !== "—" && <span className="dlcard__meta"><span className="dlcard__date">{d.date}</span></span>}
        </>;
        return d.file ? (
          <a key={i} className="dlcard" href={d.file} target="_blank" rel="noopener noreferrer">
            {meta}
            <span className="dlcard__btn">Download <DownloadIcon /></span>
          </a>
        ) : (
          <article key={i} className="dlcard dlcard--disabled">
            {meta}
            <span className="dlcard__btn">Coming soon</span>
          </article>
        );
      })}
    </div>
  </>
);

const News = ({ b }) => (
  <div className="grid grid--3">
    {b.items.map((e, i) => {
      const inner = (
        <>
          <Media src={img("event-" + slug(e.cat) + ".jpg")} alt={e.cat} ratio="4 / 3" className="card__media" />
          <div className="ncard__meta"><span className="ncard__cat">{e.cat}</span><span className="ncard__date">{e.date}</span></div>
          <p className="ncard__title">{e.title}</p>
          {e.to && <span className="card__more">View More <Arrow /></span>}
        </>
      );
      return e.to
        ? <Link key={i} to={e.to} className="ncard">{inner}</Link>
        : <div key={i} className="ncard">{inner}</div>;
    })}
  </div>
);

const AchStats = ({ b }) => (
  <div className="achrow">
    {b.items.map((a, i) => (<div key={i} className="achstat"><strong>{a.v}</strong><span>{a.l}</span></div>))}
  </div>
);

/* Alternating full-bleed rows, same left-right / right-left pattern as the Campus page's facility rows. */
/* l.quote is either a short pull-quote (string, wrapped in “”) or a full message (array of paragraphs, printed as-is). */
const Leaders = ({ b }) => (
  <div
    className={cx("facilities", "facilities--life", "facilities--leaders", b.mediaHeight && "facilities--media-h")}
    style={b.mediaHeight ? { "--media-h": b.mediaHeight + "px" } : undefined}
  >
    {b.items.map((l) => (
      <div key={l.role} className="fac">
        <div className="fac__inner">
          <div className="fac__mediawrap" style={l.mediaHeight ? { "--media-h": l.mediaHeight + "px" } : undefined}>
            <Media src={img("leader-" + slug(l.role) + ".jpg")} alt={l.role} ratio={b.mediaHeight ? null : "1 / 1"} focus={l.focus} className="card__media" />
          </div>
          <div className="fac__body">
            <h3 className="fac__name">{l.role}'s Message</h3>
            <blockquote className="fac__quote">
              {Array.isArray(l.quote)
                ? l.quote.map((p, pi) => <p key={pi}>{p}</p>)
                : <p>“{l.quote}”</p>}
              <p className="fac__signoff">Regards,<br />{l.name}<br /><span className="fac__signoff-role">{l.role}</span></p>
            </blockquote>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const Members = ({ b }) => (
  <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "Members"} title={b.title} />}
    <div className="mgrid">
      {b.items.map((m, i) => (
        <div key={i} className="mcard">
          <Media src={"/images/Members/" + m.photo} alt={m.name} ratio="1 / 1" className="mcard__media" />
          <strong className="mcard__name">{m.name}</strong>
          <span className="mcard__role">{m.role}</span>
        </div>
      ))}
    </div>
  </>
);

const Jobs = ({ b }) => (
  <div className="jobs">
    {b.items.map((j, i) => (
      <div key={i} className="job">
        <div>
          <div className="job__role">{j.role}</div>
          <div className="job__meta"><span>◦ {j.dept}</span><span>◦ {j.loc}</span><span>◦ {j.type}</span></div>
        </div>
        <a href="#career-form" className="btn btn--outline-green">Apply</a>
      </div>
    ))}
  </div>
);

function CareerForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", position: "", experience: "", linkedin: "", message: "", company: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const { status, submit } = useFormSubmit("career");
  const busy = status === "sending" || status === "success";

  const [resume, setResume] = useState(null); // { filename, contentBase64 } once read, else null
  const [resumeError, setResumeError] = useState("");
  const [resumeBusy, setResumeBusy] = useState(false);
  const onResumeChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // let the same file be re-picked after an error, without needing a different name
    if (!file) return;
    setResumeError("");
    setResumeBusy(true);
    try {
      setResume(await fileToAttachment(file));
    } catch (err) {
      setResume(null);
      setResumeError(err.message);
    } finally {
      setResumeBusy(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    submit({
      name: form.name,
      email: form.email,
      fields: {
        "Full name": form.name,
        "Email address": form.email,
        "Phone number": form.phone,
        "Position applying for": form.position,
        "Years of experience": form.experience,
        "LinkedIn / portfolio": form.linkedin,
        "Cover message": form.message,
      },
      honeypot: form.company,
      attachment: resume || undefined,
    });
  };
  return (
    <form id="career-form" className="formcard" onSubmit={onSubmit}>
      <h3 style={{ marginTop: 0 }}>Career Application Form</h3>
      <input className="hp" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set("company")} />
      <div className="grid grid--2" style={{ gap: "1rem" }}>
        <div className="fld"><label>Full name</label><input required value={form.name} onChange={set("name")} placeholder="Your name" disabled={busy} /></div>
        <div className="fld"><label>Email address</label><input required type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" disabled={busy} /></div>
        <div className="fld"><label>Phone number</label><input required value={form.phone} onChange={set("phone")} placeholder="Mobile number" disabled={busy} /></div>
        <div className="fld"><label>Position applying for</label><input required value={form.position} onChange={set("position")} placeholder="e.g. PRT / TGT / PGT" disabled={busy} /></div>
        <div className="fld"><label>Years of experience</label><input value={form.experience} onChange={set("experience")} placeholder="e.g. 3 years" disabled={busy} /></div>
        <div className="fld"><label>LinkedIn / portfolio link</label><input value={form.linkedin} onChange={set("linkedin")} placeholder="Optional" disabled={busy} /></div>
      </div>
      <div className="fld"><label>Cover message</label><textarea value={form.message} onChange={set("message")} placeholder="Tell us why you'd be a good fit" disabled={busy} /></div>
      <div className="fld">
        <label>Resume / CV <span style={{ fontWeight: 400, color: "var(--slate)" }}>(optional, 4MB max)</span></label>
        {resume ? (
          <div className="fld__file-picked">
            <span>📎 {resume.filename}</span>
            <button type="button" className="fld__file-clear" onClick={() => { setResume(null); setResumeError(""); }} disabled={busy} aria-label="Remove selected file">✕</button>
          </div>
        ) : (
          <input type="file" accept={ATTACHMENT_ACCEPT} onChange={onResumeChange} disabled={busy || resumeBusy} />
        )}
        {resumeBusy && <p className="form-status">Reading file…</p>}
        {resumeError && <p className="form-status form-status--err">{resumeError}</p>}
      </div>
      {status === "success" ? (
        <p className="form-status form-status--ok">✓ Thank you! Your application has been sent to our HR team.</p>
      ) : (
        <>
          <button type="submit" className="btn btn--green btn--lg" disabled={status === "sending"} style={{ width: "100%" }}>
            {status === "sending" ? "Sending…" : "Submit Application →"}
          </button>
          {status === "error" && <p className="form-status form-status--err">Something went wrong — please email info@delhiworldpublicschool.in directly instead.</p>}
          <p className="band__note band__note--dark" style={{ marginTop: ".8rem" }}>Submitting sends these details straight to info@delhiworldpublicschool.in.</p>
        </>
      )}
    </form>
  );
}

/* b.items (explicit filenames) gives a page its own dedicated photo set; otherwise falls back to the shared numbered gallery-XX.jpg pool (44 photos).
   b.equal keeps every tile the same 4/3 ratio (skips the staggered tall/short masonry mix) so all boxes come out the same size.
   b.rows lays tiles out row by row instead of column by column, so the first items fill the top of the page.
   b.focus (optional map of filename -> "x% y%") overrides the crop position for individual off-center photos. */
const GALLERY_POOL_SIZE = 44;
function Gallery({ b }) {
  const count = b.items ? b.items.length : b.count;
  const files = Array.from({ length: count }, (_, i) => b.items ? b.items[i] : "gallery-" + String((i % GALLERY_POOL_SIZE) + 1).padStart(2, "0") + ".jpg");
  const srcs = files.map(img);
  const lightbox = useLightbox(count);
  return (
    <>
    {b.title && <SectionHead eyebrow={b.eyebrow || "Gallery"} title={b.title} />}
    <div className={cx("masonry", b.rows && "masonry--rows")}>
      {files.map((file, i) => {
        const tall = !b.equal && i % 3 === 1;
        return (
          <button key={i} type="button" className="mtile mtile--btn" onClick={() => lightbox.open(i)}>
            <Media src={srcs[i]} alt="DWPS gallery image" ratio={tall ? "3 / 4" : "4 / 3"} focus={b.focus && b.focus[file]} className="mtile__media" />
          </button>
        );
      })}
      {lightbox.props && <Lightbox srcs={srcs} {...lightbox.props} />}
    </div>
    </>
  );
}

const Note = ({ b }) => <p className="band__note band__note--dark">{b.text}</p>;

function Enquiry() {
  const { status, submit } = useFormSubmit("admissions-enquiry");
  const busy = status === "sending" || status === "success";
  const onSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    submit({
      name: f.get("studentName"),
      fields: {
        "Student's name": f.get("studentName"),
        "Grade applying for": f.get("grade"),
        "Parent's phone": f.get("phone"),
        "Message": f.get("message"),
      },
      honeypot: f.get("company"),
    });
  };
  return (
    <div className="grid grid--2" style={{ alignItems: "center" }}>
      <div className="prose">
        <h3>Start your enquiry</h3>
        <p>Submit the form and our Admissions Office will get in touch. Prefer to talk? Call {PHONES[0]} or {PHONES[1]}.</p>
        <a href={ENQUIRY_URL} target="_blank" rel="noopener noreferrer" className="btn btn--gold btn--lg">Open Enquiry Form</a>
      </div>
      <form className="formcard" onSubmit={onSubmit}>
        <input className="hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="fld"><label>Student's name</label><input required name="studentName" placeholder="Full name" disabled={busy} /></div>
        <div className="fld"><label>Grade applying for</label><input required name="grade" placeholder="e.g. Grade I" disabled={busy} /></div>
        <div className="fld"><label>Parent's phone</label><input required name="phone" placeholder="Mobile number" disabled={busy} /></div>
        <div className="fld"><label>Message</label><textarea name="message" placeholder="Anything you'd like us to know" disabled={busy} /></div>
        {status === "success" ? (
          <p className="form-status form-status--ok">✓ Thank you! Our Admissions Office will get back to you shortly.</p>
        ) : (
          <>
            <button type="submit" className="btn btn--green btn--lg" disabled={status === "sending"} style={{ width: "100%" }}>
              {status === "sending" ? "Sending…" : "Submit Enquiry →"}
            </button>
            {status === "error" && <p className="form-status form-status--err">Something went wrong — please call us at {PHONES[0]} instead.</p>}
            <p className="band__note band__note--dark" style={{ marginTop: ".8rem" }}>Your details go straight to our Admissions Office.</p>
          </>
        )}
      </form>
    </div>
  );
}

function Contact() {
  const { status, submit } = useFormSubmit("contact");
  const busy = status === "sending" || status === "success";
  const onSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    submit({
      name: f.get("name"),
      email: f.get("email"),
      fields: {
        "Full name": f.get("name"),
        "Email address": f.get("email"),
        "Phone number": f.get("phone"),
        "Subject": f.get("subject"),
        "Message": f.get("message"),
      },
      honeypot: f.get("company"),
    });
  };
  return (
    <div className="grid grid--2" style={{ alignItems: "start", gap: "3rem" }}>
      <div>
        <dl className="contact__list">
          <div><dt>Address</dt><dd>Delhi World Public School, Tippenahalli, Bengaluru, Karnataka 560073</dd></div>
          <div><dt>Phone</dt><dd><a href={"tel:" + PHONES[0]}>{PHONES[0]}</a> · <a href={"tel:" + PHONES[1]}>{PHONES[1]}</a></dd></div>
          <div><dt>Email</dt><dd><a href="mailto:info@delhiworldpublicschool.in">info@delhiworldpublicschool.in</a>, <a href="mailto:info@delhiworldpublicschool.co.in">info@delhiworldpublicschool.co.in</a></dd></div>
          <div><dt>Office hours</dt><dd>Mon–Sat, 8:00 – 16:00</dd></div>
        </dl>
        <div className="frame" style={{ aspectRatio: "4 / 3" }}>
          <iframe
            title="Delhi World Public School — map location"
            src="https://www.google.com/maps?q=Delhi+World+Public+School,+Tippenahalli,+Bengaluru,+Karnataka+560073&output=embed"
            width="100%" height="100%" style={{ border: 0, display: "block" }}
            loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
      <form className="formcard" onSubmit={onSubmit}>
        <h3 style={{ marginTop: 0 }}>Send us a message</h3>
        <input className="hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="fld"><label>Full name</label><input required name="name" placeholder="Your name" disabled={busy} /></div>
        <div className="fld"><label>Email address</label><input required type="email" name="email" placeholder="you@example.com" disabled={busy} /></div>
        <div className="fld"><label>Phone number</label><input required name="phone" placeholder="Mobile number" disabled={busy} /></div>
        <div className="fld"><label>Subject</label><input name="subject" placeholder="What is this regarding?" disabled={busy} /></div>
        <div className="fld"><label>Message</label><textarea name="message" placeholder="Tell us how we can help" disabled={busy} /></div>
        {status === "success" ? (
          <p className="form-status form-status--ok">✓ Thank you! We'll get back to you shortly.</p>
        ) : (
          <>
            <button type="submit" className="btn btn--green btn--lg" disabled={status === "sending"} style={{ width: "100%" }}>
              {status === "sending" ? "Sending…" : "Submit Enquiry →"}
            </button>
            {status === "error" && <p className="form-status form-status--err">Something went wrong — please call us at {PHONES[0]} instead.</p>}
            <p className="band__note band__note--dark" style={{ marginTop: ".8rem" }}>Your message goes straight to our office.</p>
          </>
        )}
      </form>
    </div>
  );
}

/* ---- band tone rotation so long pages don't feel flat ---- */
const TONES = ["paper", "paper2", "cream"];

const TestimonialsBlock = () => <Testimonials items={TESTIMONIALS} />;

function Block({ b, tone }) {
  const map = {
    prose: Prose, prose_media: ProseMedia, cards: Cards, explore_split: ExploreSplit, features: Features, facilities: Facilities, life: LifeRows, steps: Steps, stages: Stages,
    faqs: Faqs, downloads: Downloads, downloads_like: DownloadsLike, news: News,
    achstats: AchStats, leaders: Leaders, jobs: Jobs, gallery: Gallery, note: Note,
    enquiry: Enquiry, contact: Contact, career: CareerForm, members: Members,
    testimonials: TestimonialsBlock,
  };
  if (b.type === "cta") return <CTASection />;
  const Cmp = map[b.type];
  if (!Cmp) return null;
  const cls = b.type === "prose_media" ? cx("split", b.stacked && "split--stacked", b.shadow && "split--shadow") : b.type === "testimonials" ? "testi" : b.type === "explore_split" ? "explore-band" : undefined;
  const forcedTone = b.type === "testimonials" ? "cream" : tone;
  return <Band tone={forcedTone} className={cls}><Cmp b={b} /></Band>;
}

export default function InteriorPage({ slug: key }) {
  const page = CONTENT[key];
  if (!page) {
    const title = key.split("/").pop().replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    return (
      <>
        <PageHero eyebrow="DWPS" title={title} sub="This page is part of the DWPS site." />
        <Breadcrumbs trail={[{ label: title }]} />
        <Band tone="paper"><div className="prose"><p>Content for this page has not been added yet.</p></div></Band>
        <CTASection />
      </>
    );
  }
  let toneI = 0;
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} sub={page.sub} image={page.image} />
      <Breadcrumbs trail={page.trail} />
      {page.blocks.map((b, i) => {
        const tone = b.type === "cta" ? null : TONES[toneI++ % TONES.length];
        return <Block key={i} b={b} tone={tone} />;
      })}
    </>
  );
}
