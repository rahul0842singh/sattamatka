"use client";



export default function ContactClient() {
  return (
    <main>
    
      <div className="container">
        {/* Top Ads */}
        <div className="ad ad--short">Ads Place 2</div>

        {/* Title */}
        <h1 className="page-title">contact Us</h1>

        {/* Big middle Ads */}
        <div className="ad ad--tall">Ads Place 3</div>

        {/* Gmail line */}
        <p className="gmail-row">
          <span className="gmail-label">Gmail</span>
          <span className="gmail-colon"> : </span>
          <a href="mailto:testmail@gmail.com" className="gmail-value">
            testmail@gmail.com
          </a>
        </p>

        {/* Bottom Ads */}
        <div className="ad ad--short">Ads Place 5</div>
      </div>

  

      {/* Styles */}
      <style jsx>{`
        main { background:#f3f3f3; min-height:100vh; }

        /* NAVBAR */
        .topbar{
          width:100%;
          height:80px;
          background:#000;
          display:flex;
          align-items:center;
          justify-content:center;
        }
        .logo{ object-fit:contain; }

        .container { max-width:1100px; margin:0 auto; padding:0 16px; }
        .ad { background:#52565e; color:#fff; text-align:center; display:flex; align-items:center; justify-content:center; border-radius:2px; }
        .ad--short { height:90px; margin:20px 0; }
        .ad--tall { height:300px; margin:18px 0 24px; }
        .page-title { font-size:28px; font-weight:800; margin:8px 0 10px; color:#111; }
        .gmail-row { font-size:18px; margin:10px 0 26px; }
        .gmail-label { color:#e44d42; font-weight:700; }
        .gmail-colon { color:#222; margin:0 6px; }
        .gmail-value { color:#111; font-weight:700; text-decoration:none; }

        /* (kept footer styles if you decide to add a footer later) */
        footer { background:#0d0d0d; color:#fff; margin-top:18px; padding:24px 0; }
        .footer-text { color:#ddd; margin:0 0 14px 0; line-height:1.6; }
        .footer-flex { display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; }
        .social .social_link { display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:8px; background:#2c2c2c; color:#fff; margin-right:10px; }
        .social .social_link:hover { background:#444; }
        .pagelinks a { color:#ddd; margin-right:10px; background:#1f1633; padding:8px 12px; border-radius:8px; display:inline-block; text-decoration:none; }
        .pagelinks a:hover { color:#fff; background:#2a1d4c; }
        .copyrights { margin-top:16px; border-top:1px solid #2b2b2b; padding-top:16px; color:#ddd; }

        .refresh { position:fixed; right:18px; bottom:18px; background:#ff7a29; color:#fff; border:none; border-radius:8px; padding:10px 14px; cursor:pointer; box-shadow:0 4px 10px rgba(0,0,0,.2); }
        .refresh:hover { filter:brightness(1.05); }

        @media (max-width:700px){
          .page-title{ font-size:24px; }
          .ad--tall{ height:240px; }
        }
      `}</style>
    </main>
  );
}
