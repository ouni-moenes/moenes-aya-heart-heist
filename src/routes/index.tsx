import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Heart, RotateCcw, Sparkles, Flower2, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { collectHeart, escapeDuration, HEART_GOAL, hasWon, yesScale } from "@/lib/gift-game";
import loveLetterUrl from "@/assets/love-letter.png?url";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "For Aya, with love · From Moenes" },
    { name: "description", content: "A little gift for Aya: a favorite memory, six little hearts, and a question from Moenes." },
    { property: "og:title", content: "For Aya, with love · From Moenes" },
    { property: "og:description", content: "A favorite memory and a little love letter, just for you." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Gift,
});

type Stage = "intro" | "game" | "question" | "yes";
const quote = "If I love you, I ask for nothing but to love you. Yet even the gentlest heart deserves to be chosen, not left in uncertainty.";

function Decorations() {
  return <div className="floating-decoration" aria-hidden="true">{[0,1,2,3].map(i => <Heart key={i} className="floating-heart" fill="currentColor" />)}{[0,1,2,3].map(i => <Sparkles key={`s${i}`} className="sparkle" />)}</div>;
}
function Confetti() {
  const reduced = useReducedMotion();
  return <div className="confetti" aria-hidden="true">{Array.from({ length: reduced ? 8 : 48 }, (_, i) => <motion.div className="confetti-heart" key={i} initial={{ left: `${(i * 37) % 100}%`, y: -30, rotate: 0 }} animate={{ y: "110vh", rotate: i % 2 ? 240 : -240, x: (i % 5 - 2) * 35 }} transition={{ duration: 4 + i % 4, delay: i * .045, repeat: 1 }}><Heart size={12 + (i % 4) * 5} fill="currentColor" /></motion.div>)}{[0,1,2].map(i => <motion.div key={`f${i}`} className="firework" initial={{ left: `${20+i*30}%`, top: `${20+i*15}%`, scale: 0, opacity: 1 }} animate={{ scale: [0, 2, 2.5], opacity: [0, 1, 0] }} transition={{ duration: 1.7, delay: i*.7, repeat: 2 }}><Sparkles size={70}/></motion.div>)}</div>;
}
function Gift() {
  const [stage, setStage] = useState<Stage>("intro");
  const reduced = useReducedMotion();
  const step = stage === "intro" ? 0 : stage === "game" ? 1 : 2;
  return <div className={`gift-page ${stage === "yes" ? "celebration" : ""}`}>
    <Decorations />
    <header className="gift-header"><div className="gift-brand"><Heart /> A little love letter</div><span className="gift-dedication">For Aya, from Moenes</span></header>
    <main className="gift-main"><AnimatePresence mode="wait"><motion.section key={stage} className={`gift-screen ${stage === "game" ? "game-screen" : stage === "question" ? "question-screen" : ""}`} initial={{ opacity: 0, y: reduced ? 0 : 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -12 }} transition={{ duration: .55 }}>
      {stage === "intro" && <><div className="eyebrow">Something from the heart</div><h1 className="gift-title">I made something<br/><em>small for you…</em></h1><p className="gift-subtitle">A little memory. A little magic.<br/>And something I’ve been meaning to say.</p><img className="letter-art" src={loveLetterUrl} alt="A watercolor love letter surrounded by blush roses and lavender"/><Button variant="romantic" onClick={() => setStage("game")}>Start <ArrowRight /></Button><p className="signature">With love, Moenes</p></>}
      {stage === "game" && <HeartGame onWin={() => setStage("question")} />}
      {stage === "question" && <Question onYes={() => setStage("yes")} />}
      {stage === "yes" && <><Confetti/><Heart className="celebration-icon" fill="currentColor"/><div className="eyebrow">The beginning of our story</div><h1 className="gift-title">You chose <em>us.</em></h1><p className="promise">Thank you for choosing me.<br/>I promise to cherish you every day. 💖</p><p className="signature">Always yours, Moenes</p><Button variant="keepsake" className="replay-button" onClick={() => setStage("intro")}><RotateCcw/> Replay <Heart/></Button></>}
    </motion.section></AnimatePresence></main>
    <footer className="gift-footer"><div className="story-dots" aria-label={`Part ${step+1} of 3`}>{[0,1,2].map(i => <span key={i} className={`story-dot ${i===step ? "active" : ""}`}/>)}</div><div className="footer-note">Made with <Heart/> just for you</div></footer>
  </div>;
}

type FallingItem = { id: number; x: number; kind: "heart" | "flower" | "bag" };
function HeartGame({ onWin }: { onWin: () => void }) {
  const [hearts, setHearts] = useState(0);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [position, setPosition] = useState(50);
  const [bonus, setBonus] = useState("");
  const next = useRef(0);
  const caught = useRef(new Set<number>());
  const area = useRef<HTMLDivElement>(null);
  const won = hasWon(hearts);
  useEffect(() => {
    if (won) { const timeout = setTimeout(onWin, 2400); return () => clearTimeout(timeout); }
    function spawn() {
      const id = next.current++;
      const kind = id % 5 === 3 ? "flower" : id % 5 === 4 ? "bag" : "heart";
      setItems(previous => [...previous, { id, x: 9 + Math.random()*72, kind }]);
    }
    spawn();
    const timer = setInterval(spawn, 850);
    return () => clearInterval(timer);
  }, [won, onWin]);
  function catchItem(item: FallingItem) {
    if (won || caught.current.has(item.id)) return;
    caught.current.add(item.id);
    setItems(previous => previous.filter(value => value.id !== item.id));
    if (item.kind === "heart") setHearts(collectHeart);
    else setBonus(item.kind === "flower" ? "A little flower, just for you." : "Even the little moments meant everything.");
  }
  function move(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = area.current?.getBoundingClientRect();
    if (!bounds || won) return;
    setPosition(Math.max(10, Math.min(90, (event.clientX - bounds.left)/bounds.width*100)));
    if (event.buttons || event.pointerType === "touch") {
      area.current?.querySelectorAll<HTMLElement>("[data-item]").forEach(element => {
        const rect = element.getBoundingClientRect();
        if (Math.abs(event.clientX-(rect.left+rect.width/2)) < 38 && Math.abs(event.clientY-(rect.top+rect.height/2)) < 48) {
          const item = items.find(value => value.id === Number(element.dataset['item']));
          if (item) catchItem(item);
        }
      });
    }
  }
  const message = won ? "That day was special. So are you. 💖" : hearts >= 5 ? "Walking you home was my favorite part" : hearts >= 3 ? "That day felt like a small forever" : bonus || "Just you, me, and a day I wish I could keep.";
  return <><div className="eyebrow">A favorite memory</div><h1 className="gift-title">The Day I <em>Never Forgot</em></h1><p className="gift-subtitle">Six little hearts. One unforgettable day.</p><div className="heart-meter" role="progressbar" aria-label="Hearts collected" aria-valuenow={hearts} aria-valuemin={0} aria-valuemax={HEART_GOAL}>{Array.from({length: HEART_GOAL}, (_,i) => <Heart key={i} fill="currentColor" className={i<hearts ? "collected" : ""}/>)}</div><div className="progress-label">{hearts} / {HEART_GOAL} hearts</div><div ref={area} className="garden-game" onPointerMove={move}>
    <div className="path"/><span className="garden-flower left" aria-hidden="true">🌷</span><span className="garden-flower right" aria-hidden="true">🌷</span>
    {!won && items.map(item => <motion.div key={item.id} data-item={item.id} className="falling-item" initial={{ left: `${item.x}%`, y: -45 }} animate={{ y: 290, rotate: [-8,8,-8] }} transition={{ y: {duration: 5.5, ease: "linear"}, rotate: {duration: 2, repeat: 3} }} onAnimationComplete={() => setItems(previous => previous.filter(value => value.id !== item.id))}><Button variant="ghost" className="falling-item" aria-label={`Catch ${item.kind}`} onPointerDown={event => { event.preventDefault(); catchItem(item); }} onClick={() => catchItem(item)}>{item.kind === "heart" ? <Heart fill="currentColor"/> : item.kind === "flower" ? <Flower2/> : <ShoppingBag/>}</Button></motion.div>)}
    <motion.div className="walking-couple" animate={{ left: `${position}%` }} transition={{ duration: .12 }}><motion.span animate={{ y: [0,-3,0] }} transition={{duration: .7, repeat: Infinity}}>👫</motion.span><span className="couple-label">Moenes & Aya</span></motion.div>
  </div><AnimatePresence mode="wait"><motion.p key={message} className="memory-message" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>{message}</motion.p></AnimatePresence>{won && <Confetti/>}</>;
}
function Question({ onYes }: { onYes: () => void }) {
  const [typed, setTyped] = useState(0);
  const [escapes, setEscapes] = useState(0);
  const [location, setLocation] = useState({x:0,y:0});
  const [origin, setOrigin] = useState({x:0,y:0});
  const [dashing, setDashing] = useState(false);
  const dashLock = useRef(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!escapes) return;
    const timer = setTimeout(() => { dashLock.current = false; setDashing(false); }, escapeDuration()*1000);
    return () => clearTimeout(timer);
  }, [escapes]);
  useEffect(() => {
    if (reduced) { setTyped(quote.length); return; }
    const timer = setInterval(() => setTyped(previous => Math.min(quote.length,previous+1)), 35);
    return () => clearInterval(timer);
  }, [reduced]);
  function runAway(event: React.PointerEvent<HTMLDivElement>) {
    if (dashLock.current) return;
    dashLock.current = true;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!escapes) setOrigin({x:bounds.left,y:bounds.top});
    const width = window.innerWidth;
    const height = window.innerHeight;
    const side = bounds.left+ bounds.width/2 < width/2 ? width-64 : 20;
    setLocation({ x: side, y: Math.max(100, Math.min(height-105, bounds.top)) });
    setDashing(true);
    setEscapes(previous => previous+1);
  }
  const noCharacter = <motion.div className={`no-character ${escapes ? "running" : ""} ${dashing ? "dashing" : ""}`} aria-label="No, a playful runaway character" onPointerEnter={runAway} onPointerDown={event => {event.preventDefault();runAway(event);}} initial={escapes ? {left:origin.x,top:origin.y} : false} animate={escapes ? {left:location.x,top:location.y} : {}} transition={{duration:escapeDuration(),ease:"linear"}}><span className="no-body">No{escapes>0 && <><span className="no-eyes"/><span className="no-cheek left"/><span className="no-cheek right"/><span className="no-arm left"/><span className="no-arm right"/><span className="no-leg left"/><span className="no-leg right"/></>}</span>{escapes>0 && <><span className="eep">eep!</span><span className="no-dust" aria-hidden="true">✧</span></>}</motion.div>;
  return <><Heart className="question-heart"/><div className="eyebrow">One thing, from my heart</div><p className="love-quote">{quote.slice(0,typed)}{typed<quote.length && <span className="typing-cursor"/>}</p><motion.div initial={{opacity:0}} animate={{opacity:typed===quote.length ? 1 : 0}}><h1 className="gift-title">Will you <em>choose me?</em></h1></motion.div><div className="answer-row"><motion.div animate={{scale:yesScale(escapes)}}><Button variant="romantic" onClick={onYes}>Yes 💖</Button></motion.div>{escapes ? createPortal(noCharacter, document.body) : noCharacter}</div></>;
}
