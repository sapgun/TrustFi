/**
 * TrustPort — The Origin · 2025
 * Historical archive, reconstructed as a static gallery.
 * This is NOT a working app. The original TrustPort source code does not
 * survive; what you see here is recovered images and documents from
 * June–October 2025, presented with honest labels.
 */

const IMAGES: { file: string; caption: string }[] = [
  {
    caption: "TrustPort v1 — early product mockup",
    file: "TrustPortv1.png",
  },
  {
    caption: "TrustPort v3 — later product mockup",
    file: "TrustPortv3.png",
  },
  {
    caption: "TrustPort v3 — alternate product mockup",
    file: "TrustPortv3 (2).png",
  },
  {
    caption: "The road to Web3 — onboarding concept art",
    file: "WEB3으로 향하는 길.png",
  },
  {
    caption: "A character holding future technology — concept art",
    file: "미래의 기술을 지닌 캐릭터.png",
  },
  {
    caption: "Connecting to a blockchain network — concept art",
    file: "블록체인 네트워크 연결.png",
  },
  {
    caption: "Trust and security — concept art",
    file: "신뢰와 보안을 상징하는 이미지.png",
  },
  {
    caption: "The future of trust, connecting Web3 — concept art",
    file: "신뢰의 미래, Web3 연결.png",
  },
  {
    caption: "A guide to the Web3 access gateway — concept art",
    file: "웹3 접근 게이트웨이 안내.png",
  },
  {
    caption: "A trustworthy road into Web3 — concept art",
    file: "웹3로 가는 믿을 수 있는 길.png",
  },
  {
    caption: "Transitioning to Web3 — concept art",
    file: "웹3로의 전환.png",
  },
  {
    caption: "TrustPort cybersecurity — concept art",
    file: "트러스트포트 사이버 보안 이슈.png",
  },
  {
    caption: "TrustPort Web3 wallet abstraction — concept art",
    file: "트러스트포트 웹3 지갑 추상화.png",
  },
  {
    caption: "TrustPort Web3 access gateway — concept art",
    file: "트러스트포트_ Web3 접근 게이트웨이.png",
  },
  {
    caption: "TrustPort and a shining portal — concept art",
    file: "트러스트포트와 빛나는 포털.png",
  },
  {
    caption: "TrustPort Web3 integration — concept art",
    file: "트러스트포트의 Web3 통합 정보.png",
  },
  {
    caption: "Concept render — June 1, 2025, 22:33",
    file: "ChatGPT Image 2025년 6월 1일 오후 10_33_42.png",
  },
  {
    caption: "Concept render — June 1, 2025, 22:45",
    file: "ChatGPT Image 2025년 6월 1일 오후 10_45_16.png",
  },
  {
    caption: "Concept render — June 1, 2025, 23:00",
    file: "ChatGPT Image 2025년 6월 1일 오후 11_00_07.png",
  },
  {
    caption: "Concept render — October 2, 2025, 18:11",
    file: "ChatGPT Image 2025년 10월 2일 오후 06_11_04.png",
  },
];

const FLOW = [
  {
    num: "STEP 01",
    text: "Carrier PASS real-name authentication verifies who you are — off-chain, before anything touches a wallet.",
    title: "PASS real-name authentication",
  },
  {
    num: "STEP 02",
    text: "A verified DID wallet is issued automatically. No seed phrase to write down, no wallet setup to figure out.",
    title: "DID wallet issued",
  },
  {
    num: "STEP 03",
    text: "Participation is recorded on-chain and distilled into a Trust Score — reputation you carry between services.",
    title: "Trust Score",
  },
  {
    num: "STEP 04",
    text: "The verified wallet connects to Web3 services — voting, NFT minting, payments — with cross-chain messaging behind it.",
    title: "Web3 services",
  },
];

export default function TrustPortArchive() {
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <a className="wordmark" href="#top">
            Trust<span>Port</span>
          </a>
          <span className="origin-label">The Origin · 2025</span>
        </div>
      </header>

      <main id="top">
        {/* ---------- hero + archive notice ---------- */}
        <div className="hero">
          <div className="wrap">
            <h1>
              TrustPort<span>.</span>
              <br />
              Where TrustFi began.
            </h1>
            <p className="lede">
              In June 2025, TrustPort imagined a simple doorway into Web3: prove
              who you are once, get a trusted wallet, and carry your reputation
              with you. This page preserves that idea — nothing more.
            </p>
            <div className="notice" role="note">
              <strong>
                Historical Prototype / 역사적 아카이브 — this is not a working
                app.
              </strong>
              <p>
                The original TrustPort code does not survive. What you see here
                is a reconstructed archive: recovered images and documents from
                June–October 2025, presented as they were found. Nothing on this
                page is live, connected, or transactable — there is no wallet,
                no login, and no service behind it. Concept mockups are shown as
                concepts, not as products that shipped.
              </p>
            </div>
          </div>
        </div>

        {/* ---------- the idea ---------- */}
        <section id="idea">
          <div className="wrap">
            <h2>The idea</h2>
            <p className="section-sub">
              Summarised honestly from the surviving June 2025 pitch and project
              documents. The wording below follows those documents; anything they
              describe as a plan is labelled a plan.
            </p>

            <div className="flow">
              {FLOW.map((step) => (
                <article className="flow-step" key={step.num}>
                  <span className="num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>

            <div className="idea-grid">
              <article className="idea-card">
                <span className="tag">The problem · 2025</span>
                <h3>Web3 was hard to enter — and hard for institutions to trust</h3>
                <p>
                  Creating a wallet, passing KYC, and using a dApp was a steep
                  first climb for newcomers. For public institutions, anonymous
                  wallets made trust-based voting or benefit payments difficult
                  to run. TrustPort&apos;s answer was a real-name onboarding
                  gateway: verify once with PASS, then participate under a
                  verified identity.
                </p>
              </article>
              <article className="idea-card">
                <span className="tag">The concept · B2G gateway</span>
                <h3>An onboarding gateway for the public sector</h3>
                <p>
                  The pitch imagined TrustPort as the front door between Web2
                  citizens and Web3 services — one verified wallet that could
                  vote in a local DAO, receive a conditional benefit, mint an
                  NFT, or pay with stablecoins. These were proposed scenarios
                  in a hackathon pitch, not shipped features.
                </p>
              </article>
              <article className="idea-card">
                <span className="tag">Proposed uses · from the pitch</span>
                <h3>Where a verified wallet could have gone</h3>
                <ul>
                  <li>DAO voting — one person, one vote, real-name based</li>
                  <li>Welfare payments — conditional benefits tied to a Trust Score</li>
                  <li>NFT minting — minting limited to verified users</li>
                  <li>Airdrops — filtered to authenticated participants</li>
                  <li>Payments — Web3 transfers between verified wallets</li>
                </ul>
              </article>
              <article className="idea-card">
                <span className="tag">Design notes · from the docs</span>
                <h3>Modular, cross-chain, privacy-aware — on paper</h3>
                <ul>
                  <li>Cross-chain messaging via CCIP, LayerZero, Axelar, Wormhole, IBC</li>
                  <li>Chain-specific ideas: Solana rewards, Polygon voting, Cosmos local DAOs</li>
                  <li>Planned zk-KYC: prove you are verified without revealing who you are</li>
                  <li>Hackathon MVP was mocked UI plus a Trust Score simulator</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <hr className="divider" />

        {/* ---------- gallery ---------- */}
        <section id="gallery">
          <div className="wrap">
            <h2>Recovered images · 20</h2>
            <p className="section-sub">
              Every surviving image from the TrustPort archive, June–October
              2025. Captions describe the file — they are not claims about a
              product. Tap any image to open the full-size original.
            </p>
            <div className="gallery">
              {IMAGES.map((img) => (
                <figure className="figure" key={img.file}>
                  <a
                    className="thumb"
                    href={`/archive/${encodeURIComponent(img.file)}`}
                  >
                    <img
                      alt={img.caption}
                      loading="lazy"
                      src={`/archive/${encodeURIComponent(img.file)}`}
                    />
                  </a>
                  <figcaption>
                    {img.caption}
                    <span className="fname">{img.file}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <hr className="divider" />

        {/* ---------- what survives ---------- */}
        <section id="survives">
          <div className="wrap">
            <h2>What survives — and what doesn&apos;t</h2>
            <p className="section-sub">
              An archive is only useful if it is honest about its gaps.
            </p>
            <div className="survival">
              <article className="survival-card original">
                <h3>Original · survives</h3>
                <ul>
                  <li>20 recovered images (June–October 2025)</li>
                  <li>Pitch deck notes — TrustPort_Pitch_Notion.md</li>
                  <li>Project template — TrustPort_Notion_Template.md</li>
                  <li>The core flow: PASS → DID wallet → Trust Score → Web3 services</li>
                </ul>
              </article>
              <article className="survival-card reconstructed">
                <h3>Reconstructed · this page</h3>
                <ul>
                  <li>This static gallery site, built in 2026 from the recovered files</li>
                  <li>Layout, captions, and summaries written for the archive</li>
                  <li>No code, design, or text here is from the original app</li>
                </ul>
              </article>
              <article className="survival-card unavailable">
                <h3>Unavailable · lost</h3>
                <ul>
                  <li>The original TrustPort source code — does not survive</li>
                  <li>Any running deployment, wallet, or backend</li>
                  <li>Verification of partnerships, users, or market figures shown in old mockups</li>
                  <li>TrustFi v1 (October 2025) — being restored separately</li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- footer / reverse navigation ---------- */}
      <footer className="site-footer">
        <div className="wrap">
          <h2>TrustPort led to TrustFi.</h2>
          <p>
            The idea continued as TrustFi v2 — a confidential settlement layer
            on Solana. This archive is the origin; the live project is the
            destination.
          </p>
          <a className="back-link" href="https://trust-port.vercel.app/">
            Back to TrustFi v2 →
          </a>
          <a
            className="back-link"
            href="https://trust-port-git-legacy-trustfi-v1-sapgun-s-projects.vercel.app/"
          >
            TrustFi v1 — Original Security Gateway →
          </a>
          <p className="fine">
            TrustPort origin archive · Reconstructed 2026 · Source material:
            June–October 2025 · Static site — no wallet, no login, no
            transactions, no external data.
          </p>
        </div>
      </footer>
    </>
  );
}
