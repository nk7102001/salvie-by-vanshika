import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Heart,
  X,
  Grid2X2,
  Pause,
  Play,
} from "lucide-react";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";

const looks = [
  [
    "Gigi",
    "Gold",
    "257aaafbfa8d1cc6",
    "Dg2andVhE_B",
    "Champagne shimmer, a crystal-trimmed neckline and a softly draped waist.",
    "#77142b",
  ],
  [
    "Midnight",
    "Blue",
    "dce2bb678b1f0420",
    "DhDS9LWzAYf",
    "Blue sequins meet a square neckline and delicate strands of beads at the shoulders.",
    "#203855",
  ],
  [
    "Candlelit",
    "Soirée",
    "e6802b24c9ec118c",
    "DgXjWXrzjI-",
    "Ivory florals and icy blue chevrons. Two looks for a birthday dinner by candlelight.",
    "#8b4933",
  ],
];
const ig = "https://www.instagram.com/salviebyvanshika/";
const photo = (l) => "./" + l[2] + ".jpg";
function Orders({ look, size = "" }) {
  const text =
    "Hi Salvie! I would like to order " +
    look[0] +
    " " +
    look[1] +
    (size ? " in size " + size : "") +
    ". Please confirm price and availability. " +
    ig +
    "reel/" +
    look[3] +
    "/";
  return (
    <div className="orders">
      <a
        href={"https://wa.me/?text=" + encodeURIComponent(text)}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp <ArrowUpRight size={16} />
      </a>
      <a
        href="https://ig.me/m/salviebyvanshika"
        target="_blank"
        rel="noreferrer"
      >
        Instagram DM <ArrowUpRight size={16} />
      </a>
    </div>
  );
}
const films = import.meta.glob("./films/*.mp4", {
  eager: true,
  import: "default",
});
function Campaign({ look, active, paused }) {
  const player = useRef();
  const src = films["./films/" + look[3] + ".mp4"];
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    if (!active || paused) video.pause();
    else video.play().catch(() => {});
    if (!active && video.readyState) video.currentTime = 0;
  }, [active, paused]);
  return (
    <div
      className={"campaign" + (active ? " current" : "")}
      aria-hidden={!active}
    >
      <img src={photo(look)} alt={look[4]} />
      {src && (
        <video
          ref={player}
          muted
          playsInline
          loop
          preload="metadata"
          poster={photo(look)}
          src={src}
        />
      )}
    </div>
  );
}
function App() {
  const [size, choose] = useState("");
  const [i, select] = useState(0),
    [panel, set] = useState(""),
    [paused, pause] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const [saved, save] = useState(() => {
    try {
      return JSON.parse(localStorage.salvie) || [];
    } catch {
      return [];
    }
  });
  const front = useRef(),
    dialog = useRef(),
    start = useRef(),
    canvas = useRef(),
    motion = useRef({});
  const l = looks[i],
    next = (d) => select((n) => (n + d + 3) % 3);
  function toggle() {
    const a = saved.includes(i) ? saved.filter((n) => n !== i) : [...saved, i];
    save(a);
    try {
      localStorage.salvie = JSON.stringify(a);
    } catch {}
  }
  useEffect(() => {
    let release,
      dispose,
      live = true;
    import("./drape.js")
      .then((m) => {
        if (live) dispose = m.mountDrape(front.current, motion);
      })
      .catch(() => {});
    import("./silk.js")
      .then((m) => {
        if (live) release = m.mount(canvas.current, motion);
      })
      .catch(() => {});
    return () => {
      live = false;
      dispose?.();
      release?.();
    };
  }, []);
  useEffect(() => {
    motion.current = { i, paused: paused || !!panel, color: l[5] };
    if (panel) dialog.current.showModal();
    else dialog.current.close();
    const handle = (e) => {
      if (!panel && ["ArrowRight", "ArrowLeft"].includes(e.key))
        next(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [panel, i, paused]);
  useEffect(() => {
    choose("");
  }, [i]);
  return (
    <>
      <main
        className="fashion"
        data-look={i}
        id="top"
        onPointerDown={(e) => {
          if (
            e.pointerType === "mouse" &&
            !e.target.closest("button,a,dialog")
          ) {
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerUp={(e) => {
          if (
            e.pointerType === "mouse" &&
            e.currentTarget.hasPointerCapture(e.pointerId)
          ) {
            const dx = start.current - e.clientX;
            if (Math.abs(dx) > 50) next(Math.sign(dx));
          }
        }}
        style={{ "--tone": l[5] }}
        onTouchStart={(e) => (start.current = e.touches[0])}
        onTouchEnd={(e) => {
          const end = e.changedTouches[0],
            dx = start.current.clientX - end.clientX;
          if (
            !panel &&
            Math.abs(dx) > 55 &&
            Math.abs(dx) > Math.abs(start.current.clientY - end.clientY)
          )
            next(Math.sign(dx));
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {looks.map((look, n) => (
          <Campaign
            key={look[3]}
            look={look}
            active={i === n}
            paused={paused || !!panel}
          />
        ))}
        <canvas className="drape" ref={front} aria-hidden="true" />
        <header>
          <button onClick={() => set("Collection")}>
            <Grid2X2 size={17} />
            Collection
          </button>
          <div className="logo">
            SALVIE<small>BY VANSHIKA</small>
          </div>
          <nav>
            <button aria-label="Saved looks" onClick={() => set("Saved looks")}>
              <Heart size={19} fill={saved.length ? "currentColor" : "none"} />
              {saved.length || ""}
            </button>
            <button className="order" onClick={() => set("How to order")}>
              How to order <ArrowUpRight size={17} />
            </button>
          </nav>
        </header>
        <article key={l[0]} aria-live="polite">
          <small>BIRTHDAY GIRL　 /　 0{i + 1}</small>
          <h1>
            {l[0]}
            <br />
            <em>{l[1]}</em>
          </h1>
          <button className="cta" onClick={() => set("Look details")}>
            Explore the look <ArrowRight size={20} />
          </button>
          <Orders look={l} />
          <a
            className="filmLink"
            href={ig + "reel/" + l[3] + "/"}
            target="_blank"
            rel="noreferrer"
          >
            <Play size={13} />
            Watch reel ↗
          </a>
        </article>
        <a className="shoplink" href="#shop">
          Shop collection ↓
        </a>
        <footer>
          <div>
            <button
              className="circle"
              aria-label="Previous look"
              onClick={() => next(-1)}
            >
              <ArrowLeft />
            </button>
            0{i + 1}
            <span>/ 03</span>
            <button
              className="circle"
              aria-label="Next look"
              onClick={() => next(1)}
            >
              <ArrowRight />
            </button>
          </div>
          <button
            className="motion"
            onClick={() => pause(!paused)}
            aria-label={paused ? "Play motion" : "Pause motion"}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            <span>Motion {paused ? "off" : "on"}</span>
          </button>
          <div>
            {looks.map((a, n) => (
              <button
                key={n}
                aria-label={a[0] + " " + a[1]}
                aria-pressed={n === i}
                onClick={() => select(n)}
              >
                <img src={photo(a)} />
              </button>
            ))}
          </div>
        </footer>
        <dialog
          ref={dialog}
          aria-label={panel}
          onCancel={() => set("")}
          onClick={(e) => {
            if (e.target === dialog.current) set("");
          }}
        >
          <section>
            <button
              className="close"
              onClick={() => set("")}
              aria-label="Close"
            >
              <X />
            </button>
            <small>SALVIE BY VANSHIKA</small>
            <h2>{panel === "Look details" ? l[0] + " " + l[1] : panel}</h2>
            {["Collection", "Saved looks"].includes(panel) ? (
              <>
                {panel === "Saved looks" && !saved.length && (
                  <p>Open a look and tap the heart to save it here.</p>
                )}
                {looks.map((a, n) =>
                  panel === "Collection" || saved.includes(n) ? (
                    <button
                      className="row"
                      key={n}
                      onClick={() => {
                        select(n);
                        set("Look details");
                      }}
                    >
                      <img src={photo(a)} />
                      {a[0]} {a[1]} <ArrowRight />
                    </button>
                  ) : null,
                )}
                <button
                  className="more"
                  onClick={() =>
                    set(panel === "Collection" ? "How to order" : "Collection")
                  }
                >
                  {panel === "Collection" ? "How to order" : "View collection"}{" "}
                  <ArrowRight />
                </button>
              </>
            ) : (
              <>
                <img
                  className="detail"
                  src={
                    panel === "Look details"
                      ? photo(l)
                      : "./f9d956c8340ef2ac.jpg"
                  }
                  alt={panel === "Look details" ? l[4] : "Salvie packaging"}
                />
                {panel === "Look details" && (
                  <>
                    <p>{l[4]}</p>
                    <button onClick={toggle}>
                      <Heart
                        size={19}
                        fill={saved.includes(i) ? "currentColor" : "none"}
                      />
                      {saved.includes(i) ? "Saved · Remove" : "Save look"}
                    </button>
                  </>
                )}
                <label>
                  Preferred size{" "}
                  <select value={size} onChange={(e) => choose(e.target.value)}>
                    <option value="">Ask about fit</option>
                    {["XS", "S", "M", "L", "XL", "XXL"].map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <p>
                  Ask for pricing and availability. WhatsApp opens a draft to
                  share with your chosen contact. For Instagram, send a
                  screenshot and your preferred size.
                </p>
                <Orders look={l} size={size} />
                <a
                  className="more"
                  href={
                    panel === "Look details" ? ig + "reel/" + l[3] + "/" : ig
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {panel === "Look details"
                    ? "Watch original reel"
                    : "@salviebyvanshika"}{" "}
                  ↗
                </a>
              </>
            )}
          </section>
        </dialog>
      </main>
      <div id="shop">
        <small>SALVIE　 /　 OCCASIONWEAR</small>
        <h2>
          Shop the <em>collection</em>
        </h2>
        <div className="grid">
          {looks.map((a, n) => (
            <div key={a[0]}>
              <button
                className="card"
                onClick={() => {
                  select(n);
                  set("Look details");
                }}
              >
                <img loading="lazy" src={photo(a)} alt={a[4]} />
                <span>
                  {a[0]} {a[1]} <ArrowUpRight />
                </span>
              </button>
              <p>Price on request</p>
              <button
                className="spin"
                onClick={() => {
                  select(n);
                  document.getElementById("top").scrollIntoView();
                }}
              >
                View campaign ↗
              </button>
              <Orders look={a} />
            </div>
          ))}
        </div>
      </div>
      <div className="studio">
        <img
          loading="lazy"
          src="./6cec231866b69113.jpg"
          alt="Embellished dresses on the Salvie rail"
        />
        <div>
          <small>BEHIND SALVIE</small>
          <h2>
            By <em>Vanshika</em>
          </h2>
          <p>
            From a candlelit birthday to an evening reception, explore sequins,
            beaded shoulders and soft draping for your next celebration.
          </p>
          <a href={ig} target="_blank" rel="noreferrer">
            Visit @salviebyvanshika ↗
          </a>
        </div>
      </div>
      <div className="faq">
        <h2>Before you order</h2>
        {[
          [
            "How do I order?",
            "Choose your look and preferred size. Message Salvie on Instagram with a screenshot, your event date and city. WhatsApp is a demo share link until a store number is connected.",
          ],
          [
            "Which size should I choose?",
            "Ask Salvie for garment measurements and size guidance before ordering. Check the original campaign reel for a closer look at the fit and finish.",
          ],
          [
            "When will my order arrive?",
            "Confirm delivery timing, shipping fees and exchange terms directly with Salvie before payment.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <div className="end">
          <a href={ig}>Salvie by Vanshika ↗</a>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
import "./shop.css";
