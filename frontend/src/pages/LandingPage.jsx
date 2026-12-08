import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/landing.css';

export const BrandMark = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <rect x="10" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <rect x="2" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <rect x="10" y="10" width="6" height="6" rx="1" fill="var(--accent)" />
  </svg>
);

const HUB_DIAGRAM = JSON.stringify({
  layout: 'hub',
  alt: 'ConvergeDesk connects Quill, Yjs, Excalidraw, Monaco and LiveKit inside one project.',
  center: { label: 'ConvergeDesk', icon: 'ui:layers' },
  spokes: [
    { label: 'Quill + Yjs', icon: 'ui:doc' },
    { label: 'Excalidraw', icon: 'ui:shapes' },
    { label: 'Monaco', icon: 'ui:code' },
    { label: 'LiveKit', icon: 'ui:video' },
    { label: 'Tasks', icon: 'ui:check' },
  ],
});

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const primaryHref = isAuthenticated ? '/dashboard' : '/signup';
  const primaryLabel = isAuthenticated ? 'Open workspace' : 'Start free workspace';

  useEffect(() => {
    document.documentElement.classList.add('m-enter-done');
    const scripts = [
      '/assets/system.js',
      '/assets/motion/motion.js',
      '/assets/layout/layout.js',
      '/assets/diagrams/mount.js',
      '/assets/moments/moments.js',
    ];
    scripts.forEach((src) => {
      if (document.querySelector(`script[data-kit-src="${src}"]`)) return;
      const s = document.createElement('script');
      s.type = 'module';
      s.src = src;
      s.dataset.kitSrc = src;
      document.body.appendChild(s);
    });
  }, []);

  return (
    <>
      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <a className="nav__logo" href="#top">
            <span className="mark" data-mark="arc" aria-hidden="true" />
            ConvergeDesk
          </a>

          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#workspace">
                Workspace
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#workflow">
                Workflow
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#modules">
                Modules
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#faq">
                Questions
              </a>
            </div>
          </nav>

          <div className="nav__actions">
            {!isAuthenticated && (
              <Link className="nav__link" to="/login">
                Sign in
              </Link>
            )}
            <Link className="btn btn--primary" to={primaryHref}>
              {primaryLabel}
            </Link>
          </div>

          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M2 5h14M2 13h14"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero hero--centred" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__c">
                <a className="pill" href="#workspace">
                  <span>ConvergeDesk 2.4</span>
                  <span className="muted">Five modules in one room</span>
                </a>
                <h1 id="hero-h" aria-label="Collaborative workspace for teams">
                  <span className="ly-mark" aria-hidden="true" /> Collaborative workspace for teams
                </h1>
                <p className="hero__lead">
                  Write collaborative specs, sketch on multiplayer whiteboards, track sprint tasks,
                  and edit code in one project room. Five modules connected by default.
                </p>
                <div className="btn-row">
                  <Link className="btn btn--primary" to={primaryHref}>
                    {primaryLabel}
                  </Link>
                  <Link className="btn btn--secondary" to={isAuthenticated ? '/code' : '/login'}>
                    {isAuthenticated ? 'Open code editor' : 'Sign in'}
                  </Link>
                </div>
              </div>

              <div
                className="hero__window"
                data-fx="gradient-mesh"
                data-fx-seed="7"
                role="img"
                aria-label="ConvergeDesk workspace showing project rooms, live document sync, and sprint tasks"
              >
                <div className="ly-piece d-win d-win--dark" aria-hidden="true">
                  <div className="d-win__bar">
                    <span className="d-win__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>
                      <b>converge-core</b> · Release 2.4
                    </span>
                    <span className="sp" />
                    <span>Yjs · LiveKit</span>
                  </div>
                  <div className="d-win__body">
                    <div className="inbox">
                      <div className="q">Search workspace</div>
                      <div className="t is-on">
                        <i style={{ background: '#8fd1a7' }}>DC</i>
                        <b>Documents</b>
                        <time>Live</time>
                        <span>specs/realtime-sync.md</span>
                      </div>
                      <div className="t">
                        <i style={{ background: '#d4d4d4' }}>WB</i>
                        <b>Whiteboards</b>
                        <time>2m</time>
                        <span>System topology canvas</span>
                      </div>
                      <div className="t">
                        <i style={{ background: '#e8c490' }}>CD</i>
                        <b>Code</b>
                        <time>5m</time>
                        <span>CollaborativeEditor.jsx</span>
                      </div>
                    </div>

                    <div className="convo">
                      <div className="d-chat" data-ly-steps="900">
                        <div className="d-msg d-msg--me">
                          Connect Hocuspocus room auth before the Sprint 14 board review.
                          <small>10:42</small>
                        </div>
                        <div className="d-tool" data-step>
                          Syncing specs/realtime-sync.md and Sprint 14 tasks
                        </div>
                        <div className="d-msg d-msg--bot" data-step>
                          Document room bound to Y.Doc, board permissions updated, and Monaco
                          workspace linked to the same project.
                          <small>Synced · 3 collaborators</small>
                        </div>
                        <div className="acts" data-step>
                          <span>Open board</span>
                          <span>View diff</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: App Frame */}
        <section className="section" id="workspace" aria-labelledby="workspace-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="workspace-h">
                Every project artifact in one window.{' '}
                <span className="muted">Specs, canvases, tasks, and code stay linked.</span>
              </h2>
            </div>

            <div className="panel panel--flush" data-visual>
              <div className="stage">
                <div
                  className="ui ui-panel ui-win"
                  data-ui="window"
                  data-open="Open"
                  data-work="In progress"
                  data-done="Done"
                >
                  <div className="ui-win__bar">
                    <span className="ui-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="ui-win__crumb">
                      ConvergeDesk <i>/</i> <b>converge-core</b>
                    </span>
                    <span className="ui-spacer" />
                    <span className="ui-win__search" aria-hidden="true">
                      <span className="ui-win__ph">Search workspace</span>
                      <span className="ui-kbd">⌘K</span>
                    </span>
                  </div>
                  <div className="ui-win__body">
                    <nav className="ui-win__side" aria-hidden="true">
                      <span className="ui-win__nav is-on">
                        Projects<em>4</em>
                      </span>
                      <span className="ui-win__nav">
                        Documents<em>12</em>
                      </span>
                      <span className="ui-win__nav">
                        Whiteboards<em>5</em>
                      </span>
                      <span className="ui-win__nav">
                        Tasks<em>18</em>
                      </span>
                      <span className="ui-win__label">Studio</span>
                      <span className="ui-win__nav">
                        <span className="ui-win__hash">#</span>Code workspace
                      </span>
                      <span className="ui-win__nav">
                        <span className="ui-win__hash">#</span>Meetings
                      </span>
                    </nav>
                    <div className="ui-win__main">
                      <div className="ui-win__cols" aria-hidden="true">
                        <span>Owner</span>
                        <span>Artifact</span>
                        <span>Status</span>
                        <span>Age</span>
                      </div>
                      <ul className="ui-win__rows">
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="1">
                            NM
                          </span>
                          <span className="ui-win__who">Nischal Mahajan</span>
                          <span className="ui-win__sub">specs/realtime-sync.md</span>
                          <span className="ui-win__st is-done" data-st>
                            Synced
                          </span>
                          <span className="ui-win__age">2m</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="3">
                            NA
                          </span>
                          <span className="ui-win__who">Naitik</span>
                          <span className="ui-win__sub">boards/system-topology.excalidraw</span>
                          <span className="ui-win__st" data-st>
                            Open
                          </span>
                          <span className="ui-win__age">6m</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="4">
                            CD
                          </span>
                          <span className="ui-win__who">Sprint 14</span>
                          <span className="ui-win__sub">Wire LiveKit picture-in-picture</span>
                          <span className="ui-win__st is-you" data-st>
                            In progress
                          </span>
                          <span className="ui-win__age">14m</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="2">
                            MC
                          </span>
                          <span className="ui-win__who">Monaco</span>
                          <span className="ui-win__sub">src/components/CollaborativeEditor.jsx</span>
                          <span className="ui-win__st is-done" data-st>
                            Saved
                          </span>
                          <span className="ui-win__age">21m</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Pinned Chapters Moment */}
        <section
          className="section ground-surface"
          id="workflow"
          style={{ '--h': 2 }}
          data-moment="pinned-chapters"
          aria-labelledby="workflow-h"
        >
          <div className="wrap mo-pc__grid">
            <div className="mo-pc__text">
              <h2 id="workflow-h">From rough sketch to shipped code</h2>
              <ol className="mo-pc__steps">
                <li className="mo-pc__step">
                  <h3>1. Sketch the architecture</h3>
                  <p>
                    Map system flows on shared Excalidraw boards before opening a single ticket.
                  </p>
                  <div className="mo-pc__visual">
                    <div className="dg" data-diagram={HUB_DIAGRAM} />
                  </div>
                </li>
                <li className="mo-pc__step">
                  <h3>2. Write the shared spec</h3>
                  <p>
                    Edit Quill documents together over Yjs and Hocuspocus, or import existing DOCX
                    and PDF files.
                  </p>
                  <div className="mo-pc__visual">
                    <div className="ui ui-panel ui-doc" data-ui="doc">
                      <article className="ui-doc__page">
                        <div className="ui-doc__label">Release 2.4 spec</div>
                        <div className="ui-doc__title">Real-time document sync</div>
                        <div className="ui-doc__text">
                          Each project opens a shared{' '}
                          <mark className="ui-doc__mark is-on">Y.Doc room</mark> backed by
                          Hocuspocus WebSockets.
                        </div>
                        <div className="ui-doc__text">
                          Offline edits merge automatically when your connection returns.
                        </div>
                      </article>
                    </div>
                  </div>
                </li>
                <li className="mo-pc__step">
                  <h3>3. Ship in the code workspace</h3>
                  <p>
                    Open the in-browser Monaco editor right beside the project specs and keep a
                    LiveKit huddle docked.
                  </p>
                  <div className="mo-pc__visual">
                    <div className="ui ui-panel ui-code" data-ui="code">
                      <div className="ui-code__tabs">
                        <span className="ui-code__tab is-on">
                          <i className="ui-code__lang">JS</i>CollaborativeEditor.jsx
                        </span>
                        <span className="ui-spacer" />
                        <span className="ui-chip ui-chip--plain ui-code__chip">Synced</span>
                      </div>
                      <pre className="ui-code__pre">
                        <code>
                          <span className="ui-code__ln" data-n="1">
                            <span className="k">const</span> ydoc = <span className="k">new</span>{' '}
                            <span className="f">Y.Doc</span>();
                          </span>
                          <span className="ui-code__ln is-mark" data-n="2">
                            <span className="k">const</span> provider ={' '}
                            <span className="k">new</span>{' '}
                            <span className="f">HocuspocusProvider</span>(&#123; url, name &#125;);
                          </span>
                          <span className="ui-code__ln" data-n="3">
                            <span className="k">new</span>{' '}
                            <span className="f">QuillBinding</span>(ydoc.getText(), quill);
                          </span>
                        </code>
                      </pre>
                    </div>
                  </div>
                </li>
              </ol>
            </div>
            <div className="mo-pc__visuals frame" />
          </div>
        </section>

        {/* Section 4: Features 2x2 on Dark Band */}
        <section
          className="section ground-inverse"
          id="modules"
          style={{ '--h': 2 }}
          aria-labelledby="modules-h"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="modules-h">
                Built for real-time collaboration.{' '}
                <span className="muted">Four engines working together.</span>
              </h2>
            </div>

            <div className="grid">
              <article className="card card--row span-6 m-nolift">
                <h3>Edits documents concurrently</h3>
                <p>
                  Quill, Yjs, and Hocuspocus keep specs synced across browsers with DOCX and PDF
                  import built in.
                </p>
                <div className="panel panel--flush">
                  <div className="stage stage--fade-b">
                    <div
                      className="at-rise fit"
                      style={{ '--fit-max': '340px', '--ax': 'max(24px, 50% - 170px)', '--ay': '32px' }}
                    >
                      <div className="ui ui-panel ui-doc" data-ui="doc">
                        <article className="ui-doc__page">
                          <div className="ui-doc__label">Architecture note</div>
                          <div className="ui-doc__title">Workspace sync</div>
                          <div className="ui-doc__text">
                            Collaborators edit the same document without locking or manual merges.
                          </div>
                        </article>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card card--row span-6 m-nolift">
                <h3>Sketches systems on shared boards</h3>
                <p>
                  Multiplayer Excalidraw canvases sit inside each project with
                  drawing-to-code assistance.
                </p>
                <div className="panel panel--flush">
                  <div className="dg" data-diagram={HUB_DIAGRAM} />
                </div>
              </article>

              <article className="card card--row span-6 m-nolift">
                <h3>Tracks sprint tasks by priority</h3>
                <p>
                  Move tasks across To Do, In Progress, Review, and Done with due dates and project
                  member roles.
                </p>
                <div className="panel panel--flush">
                  <div className="stage stage--fade-b">
                    <div
                      className="at-rise fit"
                      style={{ '--fit-max': '340px', '--ax': 'max(24px, 50% - 170px)', '--ay': '32px' }}
                    >
                      <div className="ui ui-panel ui-checks" data-ui="checklist">
                        <div className="ui-checks__head">
                          <div className="ui-title">Sprint 14</div>
                          <span className="ui-spacer" />
                          <div className="ui-meta">3 of 4</div>
                        </div>
                        <div className="ui-checks__bar">
                          <i style={{ '--k': '0.75' }} />
                        </div>
                        <ul className="ui-checks__list">
                          <li className="ui-check is-done">
                            <span className="ui-check__box" />
                            <span className="ui-check__label">Connect Hocuspocus doc room</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box" />
                            <span className="ui-check__label">Add DOCX and PDF import</span>
                          </li>
                          <li className="ui-check is-done">
                            <span className="ui-check__box" />
                            <span className="ui-check__label">Wire Excalidraw board sync</span>
                          </li>
                          <li className="ui-check">
                            <span className="ui-check__box" />
                            <span className="ui-check__label">Review Monaco file tree</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card card--row span-6 m-nolift">
                <h3>Keeps video huddles docked</h3>
                <p>
                  LiveKit meetings run in a persistent layer so calls stay connected while you switch
                  between boards and code.
                </p>
                <div className="panel panel--flush">
                  <div className="stage stage--fade-b">
                    <div
                      className="at-rise fit"
                      style={{ '--fit-max': '340px', '--ax': 'max(24px, 50% - 170px)', '--ay': '32px' }}
                    >
                      <div className="ui ui-panel ui-voice" data-ui="voice">
                        <div className="ui-voice__top">
                          <span className="ui-chip ui-chip--ink">In huddle</span>
                          <span className="ui-spacer" />
                          <span className="ui-voice__time">14:20</span>
                        </div>
                        <div className="ui-voice__who">
                          <span className="ui-voice__name">converge-core</span>
                          <span className="ui-voice__with">with Naitik &amp; Nischal</span>
                        </div>
                        <div className="ui-voice__cap">
                          Walking through the Yjs document binding before sprint sign-off.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 5: FAQ + Architecture Panel */}
        <section className="section" id="faq" aria-labelledby="faq-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="faq-h">Architecture and setup questions.</h2>
            </div>

            <div className="grid grid--top">
              <dl className="faq span-7">
                <div>
                  <dt>How does real-time document editing work?</dt>
                  <dd>
                    Documents use Quill bound to a Yjs shared document over Hocuspocus WebSockets,
                    so multiple team members can edit concurrently and import existing DOCX or PDF
                    files.
                  </dd>
                </div>
                <div>
                  <dt>Which whiteboard tools are included?</dt>
                  <dd>
                    ConvergeDesk includes collaborative Excalidraw boards, backed by Yjs and
                    Hocuspocus, along with an AI drawing-to-code panel inside board views.
                  </dd>
                </div>
                <div>
                  <dt>Can teams edit code inside ConvergeDesk?</dt>
                  <dd>
                    Yes. The code workspace embeds a Monaco editor with multi-file project trees
                    alongside your project documents and task boards.
                  </dd>
                </div>
                <div>
                  <dt>Who built ConvergeDesk?</dt>
                  <dd>
                    ConvergeDesk is a modular full-stack project developed by Naitik, with the
                    collaborative documents module credited to Nischal Mahajan.
                  </dd>
                </div>
              </dl>

                              <div className="panel panel--flush span-5" data-visual>
                  <div className="dg" data-diagram={HUB_DIAGRAM} />
                </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="closing footer--dark ground-inverse" id="contact">
        <div className="wrap">
          <div className="closing__cta close--word">
            <div className="closing__head">
              <h2>Start a shared project workspace</h2>
              <Link className="btn btn--primary" to={primaryHref}>
                {primaryLabel}
              </Link>
            </div>
            <div className="cd-word-close" aria-hidden="true">
              ConvergeDesk
            </div>
          </div>

          <div className="footer__dir">
            <div className="grid">
              <div className="span-4">
                <a className="nav__logo" href="#top">
                  <span className="mark" data-mark="arc" aria-hidden="true" />
                  ConvergeDesk
                </a>
              </div>
              <div className="footer__col span-2">
                <h3>Workspace</h3>
                <a href="#workspace">Overview</a>
                <Link to="/projects">Projects</Link>
                <Link to="/tasks">Tasks</Link>
              </div>
              <div className="footer__col span-2">
                <h3>Workflow</h3>
                <a href="#workflow">Sketch</a>
                <Link to="/documents">Documents</Link>
                <Link to="/whiteboards">Whiteboards</Link>
              </div>
              <div className="footer__col span-2">
                <h3>Modules</h3>
                <a href="#modules">Engines</a>
                <Link to="/code">Code editor</Link>
                <Link to="/meetings">Meetings</Link>
              </div>
              <div className="footer__col span-2">
                <h3>Account</h3>
                <a href="#faq">Questions</a>
                <Link to="/login">Sign in</Link>
                <Link to="/signup">Sign up</Link>
              </div>
            </div>

            <div className="footer__legal">
              <span>ConvergeDesk · Naitik &amp; Nischal Mahajan</span>
              <span>{new Date().getFullYear()}</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
