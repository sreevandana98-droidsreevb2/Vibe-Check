import { useState, useEffect, useRef, useCallback } from "react";

// ── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const C = {
  ink:"#080809", deep:"#0d0d10", card:"#131316", lift:"#1a1a1f",
  edge:"rgba(255,255,255,0.06)", edgeFaint:"rgba(255,255,255,0.03)",
  white:"#f4f3ef", offwhite:"#c6c4be", muted:"#686762", dim:"#323130",
  amber:"#e8a830", amberSoft:"rgba(232,168,48,0.10)", amberBorder:"rgba(232,168,48,0.22)",
  cyan:"#00CEC4", rose:"#FF4D6D", green:"#18D46A", violet:"#9B6DFF",
  grad:"linear-gradient(135deg,#e8a830,#FF4D6D)",
};
const BORDER = `1px solid ${C.edge}`;
const F = {
  serif: "'Instrument Serif',serif",
  sans:  "'DM Sans',sans-serif",
  mono:  "'DM Mono',monospace",
};

// ── FOUNDER ONBOARDING SCRIPT ─────────────────────────────────────────────────
const SCRIPT = [
  { expr:"wave",    text:"hey. i'm V.\ni built VibeCheck.\nwelcome — genuinely." },
  { expr:"talk",    text:"this isn't another social app.\nno ads. no noise.\nno algorithm stealing your time." },
  { expr:"serious", text:"this is a real life game.\nand you just entered it." },
  { expr:"explain", text:"everything runs on Aura.\nyour score. your status.\nyour skin in the game." },
  { expr:"think",   text:"you start at 2,000 aura.\nclean slate. no advantage money can buy." },
  { expr:"serious", text:"if your aura drops below the floor —\nthere's a small fee to stay in.\nnot a punishment. just the cost of going quiet." },
  { expr:"explain", text:"payment gives you zero aura.\nno shortcuts.\nyou earn your way back." },
  { expr:"think",   text:"delete and come back?\nyou're still at 2,000.\nbut the floor moved." },
  { expr:"happy",   text:"keep your aura up?\nyou will never pay a single cent. ever." },
  { expr:"wave",    text:"that's the deal.\nnot a terms of service.\na gentleman's agreement." },
];

// ── CSS ────────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@300;400&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
::-webkit-scrollbar{width:0;}
@keyframes slideUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes popIn{0%{opacity:0;transform:scale(0.88) translateY(8px)}100%{opacity:1;transform:none}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes glowPulse{0%,100%{box-shadow:0 0 20px rgba(232,168,48,0.08)}50%{box-shadow:0 0 48px rgba(232,168,48,0.22)}}
@keyframes auraRing{0%{transform:scale(0.85);opacity:0}40%{opacity:1}100%{transform:scale(2);opacity:0}}
@keyframes countUp{from{opacity:0;transform:scale(0.5)}to{opacity:1;transform:scale(1)}}
@keyframes breatheBody{0%,100%{transform:scaleY(1) translateY(0)}50%{transform:scaleY(1.008) translateY(-3px)}}
@keyframes idleSway{0%,100%{transform:rotate(0deg)}33%{transform:rotate(0.6deg)}66%{transform:rotate(-0.4deg)}}
@keyframes walkCycle{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes armSwingL{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(18deg)}}
@keyframes armSwingR{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-18deg)}}
@keyframes legSwingL{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(16deg)}}
@keyframes legSwingR{0%,100%{transform:rotate(12deg)}50%{transform:rotate(-16deg)}}
@keyframes talkArm{0%,100%{transform:rotate(0deg)}50%{transform:rotate(-22deg)}}
@keyframes thinkArm{0%,100%{transform:rotate(0deg) translateY(0)}50%{transform:rotate(10deg) translateY(-8px)}}
@keyframes waveArm{0%,100%{transform:rotate(-5deg)}25%{transform:rotate(-42deg)}75%{transform:rotate(-18deg)}}
@keyframes headNod{0%,100%{transform:rotate(0deg)}50%{transform:rotate(4deg)}}
@keyframes headShake{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
@keyframes blinkEye{0%,88%,100%{transform:scaleY(1)}94%{transform:scaleY(0.05)}}
@keyframes lipSync{0%{transform:scaleY(1) scaleX(1)}33%{transform:scaleY(0.15) scaleX(1.1)}66%{transform:scaleY(0.9) scaleX(0.95)}100%{transform:scaleY(1) scaleX(1)}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
input::placeholder{color:#323130;font-family:'DM Sans',sans-serif;}
button{cursor:pointer;transition:opacity 0.2s,transform 0.15s;}
button:active{transform:scale(0.97);}
`;

// ── 3D FULL BODY AVATAR ────────────────────────────────────────────────────────
function Avatar3D({ expr="idle", walking=false, skin="#f5c89a", hair="#1a1008",
  shirt="#1a1a2c", pants="#101018", isFounder=false }) {
  const isTalking = expr==="talk"||expr==="respond"||expr==="explain";
  const isWaving  = expr==="wave";
  const isThink   = expr==="think";
  const isHappy   = expr==="happy";
  const isSerious = expr==="serious";

  const skinLight  = skin==="#f5c89a"?"#fde0b8":skin==="#c8855a"?"#e09870":skin==="#8a5a30"?"#b07848":"#7a5038";
  const skinShadow = skin==="#f5c89a"?"#d4a070":skin==="#c8855a"?"#a86040":skin==="#8a5a30"?"#704830":"#4a2c18";
  const hairHi     = hair==="#f5e6c8"?"#fffff0":hair==="#e83030"?"#ff7060":hair==="#4a6ad0"?"#7090f0":"#5a4030";
  const shirtHi    = shirt+"cc";
  const pantsHi    = pants+"cc";

  const bodyAnim = walking ? "walkCycle 0.55s ease infinite" : "breatheBody 3.5s ease infinite";

  return (
    <svg viewBox="0 0 220 420" style={{width:"100%",height:"100%",overflow:"visible",filter:"drop-shadow(0 8px 24px rgba(0,0,0,0.5))"}}>
      <defs>
        <radialGradient id="skinG" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor={skinLight}/><stop offset="55%" stopColor={skin}/><stop offset="100%" stopColor={skinShadow}/>
        </radialGradient>
        <radialGradient id="hairG" cx="40%" cy="20%" r="70%">
          <stop offset="0%" stopColor={hairHi}/><stop offset="100%" stopColor={hair}/>
        </radialGradient>
        <linearGradient id="shirtG" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={shirtHi}/><stop offset="100%" stopColor={shirt}/>
        </linearGradient>
        <linearGradient id="pantsG" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pantsHi}/><stop offset="100%" stopColor={pants}/>
        </linearGradient>
        <radialGradient id="neckG" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor={skin}/><stop offset="100%" stopColor={skinShadow}/>
        </radialGradient>
        <linearGradient id="shoeG" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3a3a3a"/><stop offset="100%" stopColor="#111"/>
        </linearGradient>
        <radialGradient id="shadowG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.35)"/><stop offset="100%" stopColor="rgba(0,0,0,0)"/>
        </radialGradient>
        <filter id="softBlur"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="ambientOcc"><feGaussianBlur stdDeviation="1.5"/></filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="110" cy="410" rx="55" ry="10" fill="url(#shadowG)"/>

      {/* WHOLE BODY GROUP */}
      <g style={{transformOrigin:"110px 380px", animation:bodyAnim}}>

        {/* LEFT LEG */}
        <g style={{transformOrigin:"95px 310px", animation:walking?"legSwingL 0.55s ease infinite":"none"}}>
          <rect x="78" y="285" width="30" height="70" rx="14" fill="url(#pantsG)"/>
          <ellipse cx="93" cy="340" rx="10" ry="8" fill="rgba(255,255,255,0.05)"/>
          <rect x="80" y="345" width="26" height="55" rx="12" fill={pants}/>
          <ellipse cx="92" cy="400" rx="18" ry="8" fill="url(#shoeG)"/>
          <ellipse cx="96" cy="398" rx="8" ry="4" fill="rgba(255,255,255,0.08)"/>
        </g>

        {/* RIGHT LEG */}
        <g style={{transformOrigin:"125px 310px", animation:walking?"legSwingR 0.55s ease infinite":"none"}}>
          <rect x="112" y="285" width="30" height="70" rx="14" fill="url(#pantsG)"/>
          <ellipse cx="127" cy="340" rx="10" ry="8" fill="rgba(255,255,255,0.05)"/>
          <rect x="114" y="345" width="26" height="55" rx="12" fill={pants}/>
          <ellipse cx="126" cy="400" rx="18" ry="8" fill="url(#shoeG)"/>
          <ellipse cx="130" cy="398" rx="8" ry="4" fill="rgba(255,255,255,0.08)"/>
        </g>

        {/* TORSO */}
        <rect x="68" y="185" width="84" height="106" rx="22" fill="url(#shirtG)"/>
        <ellipse cx="110" cy="195" rx="35" ry="10" fill="rgba(0,0,0,0.15)" filter="url(#ambientOcc)"/>
        <ellipse cx="110" cy="188" rx="22" ry="7" fill="rgba(0,0,0,0.2)"/>
        {isFounder&&(
          <>
            <path d="M88 188 L110 210 L132 188" fill="rgba(0,0,0,0.25)"/>
            <path d="M96 190 L110 208 L124 190" fill="rgba(255,255,255,0.04)"/>
            <circle cx="115" cy="198" r="3.5" fill={C.amber} opacity="0.8"/>
            <circle cx="115" cy="198" r="1.5" fill={C.white} opacity="0.6"/>
          </>
        )}
        <rect x="68" y="278" width="84" height="12" rx="4" fill="rgba(0,0,0,0.4)"/>
        <rect x="102" y="279" width="16" height="10" rx="3" fill="rgba(180,140,80,0.5)"/>

        {/* LEFT ARM */}
        <g style={{transformOrigin:"75px 200px",
          animation:walking?"armSwingL 0.55s ease infinite":isWaving?"waveArm 0.45s ease infinite":isTalking?"talkArm 0.6s ease infinite":isThink?"thinkArm 2s ease infinite":"none"}}>
          <rect x="46" y="188" width="26" height="62" rx="13" fill="url(#shirtG)"/>
          <ellipse cx="59" cy="250" rx="9" ry="7" fill="rgba(0,0,0,0.12)"/>
          <rect x="48" y="246" width="22" height="52" rx="11" fill="url(#skinG)"/>
          <ellipse cx="59" cy="302" rx="13" ry="16" fill="url(#skinG)"/>
          <ellipse cx="50" cy="294" rx="5" ry="9" fill={skin}/>
          <ellipse cx="56" cy="289" rx="5" ry="10" fill={skin}/>
          <ellipse cx="62" cy="288" rx="5" ry="10" fill={skin}/>
          <ellipse cx="68" cy="292" rx="5" ry="9" fill={skin}/>
          <ellipse cx="52" cy="308" rx="5" ry="7" fill={skin}/>
          <ellipse cx="59" cy="305" rx="11" ry="5" fill="rgba(0,0,0,0.1)" filter="url(#ambientOcc)"/>
        </g>

        {/* RIGHT ARM */}
        <g style={{transformOrigin:"145px 200px",
          animation:walking?"armSwingR 0.55s ease infinite":isTalking?"talkArm 0.7s ease 0.1s infinite":"none"}}>
          <rect x="148" y="188" width="26" height="62" rx="13" fill="url(#shirtG)"/>
          <ellipse cx="161" cy="250" rx="9" ry="7" fill="rgba(0,0,0,0.12)"/>
          <rect x="150" y="246" width="22" height="52" rx="11" fill="url(#skinG)"/>
          <ellipse cx="161" cy="302" rx="13" ry="16" fill="url(#skinG)"/>
          <ellipse cx="152" cy="294" rx="5" ry="9" fill={skin}/>
          <ellipse cx="158" cy="289" rx="5" ry="10" fill={skin}/>
          <ellipse cx="164" cy="288" rx="5" ry="10" fill={skin}/>
          <ellipse cx="170" cy="292" rx="5" ry="9" fill={skin}/>
          <ellipse cx="154" cy="308" rx="5" ry="7" fill={skin}/>
          <ellipse cx="161" cy="305" rx="11" ry="5" fill="rgba(0,0,0,0.1)" filter="url(#ambientOcc)"/>
        </g>

        {/* NECK */}
        <rect x="96" y="155" width="28" height="36" rx="10" fill="url(#neckG)"/>
        <ellipse cx="110" cy="155" rx="13" ry="5" fill="rgba(0,0,0,0.15)"/>

        {/* HEAD GROUP */}
        <g style={{transformOrigin:"110px 120px",
          animation:isTalking?"headNod 0.7s ease infinite":isSerious?"headShake 3s ease infinite":isThink?"headShake 4s ease infinite":"idleSway 6s ease infinite"}}>

          {/* Head */}
          <ellipse cx="110" cy="112" rx="52" ry="58" fill="url(#skinG)"/>

          {/* HAIR */}
          <ellipse cx="110" cy="68" rx="52" ry="30" fill="url(#hairG)"/>
          <rect x="58" y="64" width="104" height="28" fill="url(#hairG)"/>
          <ellipse cx="110" cy="65" rx="50" ry="26" fill="url(#hairG)"/>
          <ellipse cx="60" cy="80" rx="11" ry="26" fill="url(#hairG)"/>
          <ellipse cx="160" cy="80" rx="11" ry="26" fill="url(#hairG)"/>
          <ellipse cx="94" cy="63" rx="22" ry="9" fill="rgba(255,255,255,0.06)"/>

          {/* EARS */}
          <ellipse cx="58" cy="115" rx="9" ry="13" fill={skin}/>
          <ellipse cx="58" cy="115" rx="5" ry="8" fill={skinShadow} opacity="0.4"/>
          <ellipse cx="162" cy="115" rx="9" ry="13" fill={skin}/>
          <ellipse cx="162" cy="115" rx="5" ry="8" fill={skinShadow} opacity="0.4"/>

          {/* EYES */}
          {[72,148].map((cx,i)=>(
            <g key={i} style={{transformOrigin:`${cx}px 108px`, animation:`blinkEye ${3.8+i*0.7}s ease infinite`}}>
              <ellipse cx={cx} cy="108" rx="13" ry="12" fill="white"/>
              <ellipse cx={cx} cy="109" rx="8" ry="8" fill="#1e1408"/>
              <ellipse cx={cx} cy="109" rx="5" ry="5" fill="#080806"/>
              <ellipse cx={cx+3} cy="106" rx="2.5" ry="2.5" fill="white"/>
              <ellipse cx={cx-2} cy="112" rx="1.2" ry="1.2" fill="rgba(255,255,255,0.4)"/>
              <path d={`M${cx-12} 101 Q${cx} 96 ${cx+12} 101`} stroke={skinShadow} strokeWidth="1" fill="none"/>
              <path d={`M${cx-12} 100 Q${cx} 95 ${cx+12} 100`} stroke="#1a1008" strokeWidth="2" fill="none"/>
              <path d={`M${cx-10} 117 Q${cx} 120 ${cx+10} 117`} stroke="#1a1008" strokeWidth="1" fill="none" opacity="0.4"/>
            </g>
          ))}

          {/* EYEBROWS */}
          {isSerious||isThink ? (
            <>
              <path d="M59 90 Q72 84 85 88" stroke="#1a1008" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
              <path d="M135 88 Q148 84 161 90" stroke="#1a1008" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
              <path d="M80 89 L84 93" stroke={skinShadow} strokeWidth="1.5" fill="none" opacity="0.5"/>
              <path d="M140 89 L136 93" stroke={skinShadow} strokeWidth="1.5" fill="none" opacity="0.5"/>
            </>
          ) : isHappy||isWaving ? (
            <>
              <path d="M59 88 Q72 82 85 87" stroke="#1a1008" strokeWidth="3" fill="none" strokeLinecap="round"/>
              <path d="M135 87 Q148 82 161 88" stroke="#1a1008" strokeWidth="3" fill="none" strokeLinecap="round"/>
            </>
          ) : (
            <>
              <path d="M59 91 Q72 86 85 90" stroke="#1a1008" strokeWidth="3" fill="none" strokeLinecap="round"/>
              <path d="M135 90 Q148 86 161 91" stroke="#1a1008" strokeWidth="3" fill="none" strokeLinecap="round"/>
            </>
          )}

          {/* NOSE */}
          <path d="M105 122 Q110 135 115 122" stroke={skinShadow} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <ellipse cx="103" cy="131" rx="5" ry="3" fill={skinShadow} opacity="0.18"/>
          <ellipse cx="117" cy="131" rx="5" ry="3" fill={skinShadow} opacity="0.18"/>

          {/* MOUTH */}
          {isTalking ? (
            <g style={{transformOrigin:"110px 148px", animation:"lipSync 0.28s ease infinite"}}>
              <ellipse cx="110" cy="148" rx="16" ry="10" fill="#6a2a1a"/>
              <ellipse cx="110" cy="145" rx="14" ry="4" fill="#c86050" opacity="0.7"/>
              <ellipse cx="110" cy="152" rx="10" ry="5" fill="#8a3a2a" opacity="0.6"/>
              <rect x="97" y="141" width="26" height="7" rx="3" fill="rgba(255,255,255,0.88)"/>
              <path d="M94 144 Q110 140 126 144" stroke="#c87060" strokeWidth="1.5" fill="none"/>
            </g>
          ) : isHappy||isWaving ? (
            <>
              <path d="M88 146 Q110 166 132 146" stroke="#8a3a2a" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
              <ellipse cx="110" cy="154" rx="14" ry="5" fill="#c86050" opacity="0.15"/>
              <circle cx="84" cy="142" r="3" fill={skinShadow} opacity="0.18"/>
              <circle cx="136" cy="142" r="3" fill={skinShadow} opacity="0.18"/>
              <ellipse cx="76" cy="128" rx="14" ry="8" fill="#ff8090" opacity="0.12"/>
              <ellipse cx="144" cy="128" rx="14" ry="8" fill="#ff8090" opacity="0.12"/>
            </>
          ) : isSerious ? (
            <path d="M94 148 Q110 148 126 148" stroke="#8a3a2a" strokeWidth="2" fill="none" strokeLinecap="round"/>
          ) : (
            <path d="M93 147 Q110 156 127 147" stroke="#8a3a2a" strokeWidth="2" fill="none" strokeLinecap="round"/>
          )}

          {/* Face definition */}
          <ellipse cx="76" cy="125" rx="16" ry="8" fill={skinShadow} opacity="0.08"/>
          <ellipse cx="144" cy="125" rx="16" ry="8" fill={skinShadow} opacity="0.08"/>
          <ellipse cx="62" cy="100" rx="10" ry="16" fill={skinShadow} opacity="0.1"/>
          <ellipse cx="158" cy="100" rx="10" ry="16" fill={skinShadow} opacity="0.1"/>
          <ellipse cx="110" cy="163" rx="20" ry="6" fill={skinShadow} opacity="0.12"/>

          {/* FOUNDER BADGE */}
          {isFounder&&(
            <g>
              <rect x="80" y="174" width="60" height="16" rx="8" fill="rgba(232,168,48,0.18)" stroke={C.amber} strokeWidth="0.8"/>
              <text x="110" y="185" textAnchor="middle" fill={C.amber} fontSize="7" fontFamily={F.mono} letterSpacing="1">FOUNDER</text>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

// ── TYPEWRITER ─────────────────────────────────────────────────────────────────
function Typewriter({ text, speed=22, onDone }) {
  const [out, setOut] = useState("");
  const [done, setDone] = useState(false);
  useEffect(()=>{
    setOut(""); setDone(false);
    let i=0;
    const iv=setInterval(()=>{ i++; setOut(text.slice(0,i)); if(i>=text.length){clearInterval(iv);setDone(true);onDone?.();} }, speed);
    return()=>clearInterval(iv);
  },[text]);
  return <span style={{whiteSpace:"pre-line"}}>{out}{!done&&<span style={{opacity:0.5}}>|</span>}</span>;
}

// ── SPEECH BUBBLE ──────────────────────────────────────────────────────────────
function Bubble({ text, side="left", dim=false }) {
  return (
    <div style={{maxWidth:240, animation:"popIn 0.3s cubic-bezier(0.34,1.56,0.64,1)"}}>
      <div style={{background:dim?C.lift:C.white, borderRadius:18, borderBottomLeftRadius:side==="left"?4:18, borderBottomRightRadius:side==="right"?4:18, padding:"10px 14px"}}>
        <p style={{fontFamily:F.sans, fontSize:13, fontWeight:400, color:C.ink, lineHeight:1.5}}>{text}</p>
      </div>
      <div style={{width:13,height:9,background:dim?C.lift:C.white,clipPath:side==="left"?"polygon(0 0,100% 0,0 100%)":"polygon(0 0,100% 0,100% 100%)",marginLeft:side==="left"?12:"auto",marginRight:side==="right"?12:0}}/>
    </div>
  );
}

// ── SPLASH ─────────────────────────────────────────────────────────────────────
function StepSplash({ onNext }) {
  const [p, setP] = useState(0);
  useEffect(()=>{
    const ts=[setTimeout(()=>setP(1),400),setTimeout(()=>setP(2),1100),setTimeout(()=>setP(3),1900),setTimeout(onNext,2800)];
    return()=>ts.forEach(clearTimeout);
  },[]);
  return (
    <div style={{height:"100%",background:C.ink,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:0,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(${C.edgeFaint} 1px,transparent 1px),linear-gradient(90deg,${C.edgeFaint} 1px,transparent 1px)`,backgroundSize:"32px 32px",opacity:0.5}}/>
      <div style={{position:"absolute",width:300,height:300,borderRadius:"50%",background:`radial-gradient(circle,${C.amberSoft},transparent 70%)`,opacity:p>=1?1:0,transition:"opacity 0.8s"}}/>
      <div style={{fontSize:54,opacity:p>=1?1:0,transition:"opacity 0.6s",animation:"float 3s ease infinite"}}>⏳</div>
      <div style={{marginTop:22,opacity:p>=1?1:0,transition:"opacity 0.7s 0.1s"}}>
        <span style={{fontFamily:F.serif,fontSize:38,fontStyle:"italic",color:C.amber}}>Vibe</span>
        <span style={{fontFamily:F.sans,fontSize:38,fontWeight:300,color:C.white}}>Check</span>
      </div>
      <div style={{marginTop:10,opacity:p>=2?1:0,transition:"opacity 0.5s"}}>
        <span style={{fontFamily:F.sans,fontSize:12,fontWeight:300,color:C.muted,letterSpacing:"0.2em"}}>your aura. your story.</span>
      </div>
      <div style={{position:"absolute",bottom:44,opacity:p>=3?1:0,transition:"opacity 0.4s",display:"flex",gap:8}}>
        {[0,1,2].map(i=><div key={i} style={{width:i===1?20:5,height:5,borderRadius:3,background:i===1?C.amber:C.dim}}/>)}
      </div>
    </div>
  );
}

// ── FOUNDER WALK-IN ────────────────────────────────────────────────────────────
function StepFounder({ onNext }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [talking, setTalking] = useState(false);
  const [walking, setWalking] = useState(true);
  const [typeDone, setTypeDone] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [listening, setListening] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [showAiReply, setShowAiReply] = useState(false);
  const [phase, setPhase] = useState("script");
  const synthRef = useRef(window.speechSynthesis);
  const recRef = useRef(null);

  const isLast = lineIdx===SCRIPT.length-1;
  const line = SCRIPT[lineIdx];

  const getVoice = useCallback(()=>{
    const voices=synthRef.current?.getVoices()||[];
    return voices.find(v=>v.name.includes("Samantha")||v.name.includes("Karen")||(v.lang==="en-US"&&v.localService));
  },[]);

  const speakText = useCallback((text, onEnd)=>{
    synthRef.current?.cancel();
    const utt=new SpeechSynthesisUtterance(text.replace(/\n/g," "));
    utt.rate=1.02; utt.pitch=1.08;
    const v=getVoice(); if(v)utt.voice=v;
    utt.onstart=()=>setTalking(true);
    utt.onend=()=>{setTalking(false);onEnd?.();};
    synthRef.current?.speak(utt);
  },[getVoice]);

  useEffect(()=>{
    const t1=setTimeout(()=>setWalking(false),1200);
    const t2=setTimeout(()=>speakText(SCRIPT[0].text,()=>setTypeDone(true)),1400);
    return()=>{clearTimeout(t1);clearTimeout(t2);synthRef.current?.cancel();};
  },[]);

  useEffect(()=>{
    if(lineIdx===0)return;
    setTypeDone(false);setTalking(true);
    speakText(line.text,()=>setTypeDone(true));
  },[lineIdx]);

  const advance=()=>{
    if(!typeDone){setTypeDone(true);return;}
    if(isLast){setPhase("converse");return;}
    setLineIdx(i=>i+1);
  };

  const askClaude=async(msg)=>{
    setShowAiReply(false);setAiResponse("");setTalking(true);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        model:"claude-sonnet-4-20250514",max_tokens:180,
        system:"You are V, the founder of VibeCheck — a next-gen social app built around real-life aura points. Speak like a cool, calm, visionary founder. Short, punchy replies. Max 2 sentences.",
        messages:[{role:"user",content:msg}]
      })});
      const data=await res.json();
      const reply=data.content?.[0]?.text||"interesting — you'll feel it once you're inside.";
      setAiResponse(reply);setShowAiReply(true);speakText(reply);
    }catch{
      const fb="great question — you'll feel it once you're inside.";
      setAiResponse(fb);setShowAiReply(true);speakText(fb);
    }
  };

  const handleSend=()=>{if(!userInput.trim())return;const msg=userInput.trim();setUserInput("");askClaude(msg);};

  const startListening=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR)return;
    synthRef.current?.cancel();
    const rec=new SR();rec.lang="en-US";rec.interimResults=false;
    rec.onresult=e=>{const said=e.results[0][0].transcript;setUserInput(said);setListening(false);askClaude(said);};
    rec.onend=()=>setListening(false);
    rec.start();recRef.current=rec;setListening(true);
  };

  const expr=talking?"talk":line.expr;

  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:`linear-gradient(180deg,${C.deep},${C.ink})`,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:"5%",left:"50%",transform:"translateX(-50%)",width:280,height:280,borderRadius:"50%",background:`radial-gradient(circle,${C.amberSoft},transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{padding:"12px 18px 0",flexShrink:0}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:7,background:C.amberSoft,border:C.amberBorder,borderRadius:20,padding:"5px 12px"}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:C.amber,animation:"blink 2s ease infinite"}}/>
          <span style={{fontFamily:F.mono,fontSize:9,color:C.amber,letterSpacing:"0.15em"}}>FOUNDER · LIVE</span>
        </div>
      </div>

      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
        {phase==="script"&&(
          <div style={{position:"absolute",top:12,left:16,right:16,display:"flex",justifyContent:"flex-start",zIndex:2}}>
            <Bubble text={<Typewriter key={lineIdx} text={line.text} speed={20} onDone={()=>setTypeDone(true)}/>} side="left"/>
          </div>
        )}
        {phase==="converse"&&showAiReply&&(
          <div style={{position:"absolute",top:12,left:16,right:16,zIndex:2}}>
            <Bubble text={aiResponse} side="left"/>
          </div>
        )}
        {listening&&(
          <div style={{position:"absolute",top:16,left:"50%",transform:"translateX(-50%)",display:"flex",alignItems:"center",gap:8,background:C.card,borderRadius:20,padding:"6px 14px",border:BORDER}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:C.amber,animation:"pulse 0.8s ease infinite"}}/>
            <span style={{fontFamily:F.sans,fontSize:11,color:C.amber}}>listening…</span>
          </div>
        )}
        <div style={{width:200,height:340,animation:walking?"walkCycle 0.55s ease infinite":"none"}}>
          <Avatar3D expr={expr} walking={walking} skin="#c8855a" hair="#1a0a08" shirt="#1c1c2c" pants="#101018" isFounder={true}/>
        </div>
      </div>

      <div style={{padding:"12px 18px 20px",flexShrink:0}}>
        {phase==="script" ? (
          <button onClick={advance} style={{width:"100%",padding:"14px",borderRadius:14,background:C.amber,border:"none",fontFamily:F.sans,fontSize:14,fontWeight:500,color:C.ink}}>
            {!typeDone?"tap to skip →":isLast?"i'm in →":"got it →"}
          </button>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <div style={{fontFamily:F.sans,fontSize:11,fontWeight:300,color:C.muted,textAlign:"center"}}>ask V anything — or continue</div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={startListening} style={{width:46,height:46,borderRadius:"50%",background:C.card,border:BORDER,fontSize:18}}>🎙</button>
              <input value={userInput} onChange={e=>setUserInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSend()} placeholder="type your question…" style={{flex:1,background:C.card,border:BORDER,borderRadius:12,padding:"0 14px",fontFamily:F.sans,fontSize:13,color:C.white,outline:"none"}}/>
              <button onClick={handleSend} style={{width:46,height:46,borderRadius:12,background:C.amber,border:"none",fontSize:18}}>→</button>
            </div>
            <button onClick={onNext} style={{width:"100%",padding:"13px",borderRadius:14,background:"transparent",border:BORDER,fontFamily:F.sans,fontSize:13,color:C.offwhite}}>continue to customise →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── AGREEMENT ──────────────────────────────────────────────────────────────────
function StepAgreement({ onNext }) {
  const [accepted, setAccepted] = useState(false);
  const [shake, setShake] = useState(false);
  const rules=[
    {ic:"🔥",t:"you start at 2,000 aura",d:"everyone does. clean slate."},
    {ic:"⚠️",t:"drop below the floor → small fee",d:"not a punishment. just the cost of slipping."},
    {ic:"💰",t:"payment ≠ aura",d:"no shortcuts. you earn your way back."},
    {ic:"🔄",t:"delete & return?",d:"still 2,000. but the floor moved."},
    {ic:"✦",t:"keep your aura up?",d:"you will never pay a cent. ever."},
  ];
  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:C.ink}}>
      <div style={{padding:"20px 20px 0",flexShrink:0,textAlign:"center"}}>
        <div style={{fontFamily:F.serif,fontSize:24,fontStyle:"italic",color:C.white}}>the deal.</div>
        <div style={{fontFamily:F.sans,fontSize:12,fontWeight:300,color:C.muted,marginTop:4}}>read it. mean it. then enter.</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 20px 0"}}>
        <div style={{flex:1,height:1,background:`linear-gradient(90deg,transparent,${C.amber})`}}/>
        <span style={{color:C.amber,fontSize:12}}>✦</span>
        <div style={{flex:1,height:1,background:`linear-gradient(90deg,${C.amber},transparent)`}}/>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"14px 20px",display:"flex",flexDirection:"column",gap:10}}>
        {rules.map((r,i)=>(
          <div key={i} style={{display:"flex",gap:14,padding:"13px",background:C.card,borderRadius:14,border:BORDER}}>
            <div style={{fontSize:20,flexShrink:0,width:30,textAlign:"center"}}>{r.ic}</div>
            <div>
              <div style={{fontFamily:F.sans,fontSize:13,fontWeight:500,color:C.white}}>{r.t}</div>
              <div style={{fontFamily:F.sans,fontSize:11,fontWeight:300,color:C.muted,marginTop:2}}>{r.d}</div>
            </div>
          </div>
        ))}
        <div style={{padding:"13px 15px",background:C.amberSoft,borderRadius:14,border:C.amberBorder}}>
          <p style={{fontFamily:F.serif,fontSize:13,fontStyle:"italic",color:C.amber,lineHeight:1.5}}>"this is a real life game. play it right and it's yours — forever, for free."</p>
          <p style={{fontFamily:F.mono,fontSize:9,color:C.amber,marginTop:6,letterSpacing:"0.1em"}}>— V, founder</p>
        </div>
      </div>
      <div style={{padding:"12px 20px 22px",flexShrink:0,display:"flex",flexDirection:"column",gap:8}}>
        <button onClick={()=>{setAccepted(true);setTimeout(onNext,500);}} style={{width:"100%",padding:"14px",borderRadius:14,background:accepted?C.green:C.amber,border:"none",fontFamily:F.sans,fontSize:14,fontWeight:500,color:C.ink}}>
          {accepted?"✓ deal accepted":"i accept the deal"}
        </button>
        <button onClick={()=>{setShake(true);setTimeout(()=>setShake(false),500);}} style={{width:"100%",padding:"11px",borderRadius:14,background:"transparent",border:BORDER,fontFamily:F.sans,fontSize:12,color:C.muted,animation:shake?"shake 0.4s ease":"none"}}>
          {shake?"you need to accept to use VibeCheck ✦":"i don't agree"}
        </button>
      </div>
    </div>
  );
}

// ── CUSTOMISE AVATAR ───────────────────────────────────────────────────────────
function StepCustomise({ onNext }) {
  const [name,setName]=useState("");
  const [skin,setSkin]=useState("#f5c89a");
  const [hair,setHair]=useState("#1a1008");
  const [shirt,setShirt]=useState("#1a2a3a");
  const [pants,setPants]=useState("#101018");
  const skins=["#f5c89a","#c8855a","#8a5a30","#5a3018","#fde0c0"];
  const hairs=["#1a1008","#080808","#c8a840","#e83030","#4a6ad0","#f5e6c8"];
  const shirts=["#1a2a3a","#1a3a2a","#3a1a1a","#2a2a3a","#1a1a1a","#3a2a1a"];
  const Sw=({col,sel,onSel,round})=>(
    <div onClick={()=>onSel(col)} style={{width:32,height:32,borderRadius:round?"50%":10,background:col,border:sel===col?`2.5px solid ${C.amber}`:`2px solid ${C.edge}`,cursor:"pointer",transform:sel===col?"scale(1.15)":"scale(1)",transition:"all 0.2s",boxShadow:sel===col?`0 0 10px ${C.amber}55`:"none"}}/>
  );
  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:C.ink}}>
      <div style={{padding:"16px 20px 0",flexShrink:0}}>
        <div style={{fontFamily:F.serif,fontSize:22,fontStyle:"italic",color:C.white}}>build your avatar.</div>
        <div style={{fontFamily:F.sans,fontSize:11,fontWeight:300,color:C.muted,marginTop:4}}>this is how the world sees you.</div>
      </div>
      <div style={{display:"flex",justifyContent:"center",padding:"10px 0 4px"}}>
        <div style={{width:120,height:200,animation:"breatheBody 4s ease infinite"}}>
          <Avatar3D expr="happy" skin={skin} hair={hair} shirt={shirt} pants={pants}/>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"0 20px 8px",display:"flex",flexDirection:"column",gap:14}}>
        <div>
          <label style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.15em"}}>YOUR NAME</label>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="what do we call you?" style={{width:"100%",background:C.card,border:BORDER,borderRadius:12,padding:"10px 14px",fontFamily:F.sans,fontSize:13,color:C.white,outline:"none",marginTop:6}}/>
        </div>
        {[{label:"SKIN TONE",items:skins,val:skin,set:setSkin,round:true},{label:"HAIR",items:hairs,val:hair,set:setHair,round:true},{label:"SHIRT",items:shirts,val:shirt,set:setShirt,round:false}].map(({label,items,val,set,round})=>(
          <div key={label}>
            <label style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.15em"}}>{label}</label>
            <div style={{display:"flex",gap:10,marginTop:8}}>{items.map(c=><Sw key={c} col={c} sel={val} onSel={set} round={round}/>)}</div>
          </div>
        ))}
      </div>
      <div style={{padding:"10px 20px 22px",flexShrink:0}}>
        <button onClick={()=>name.trim()&&onNext({name:name.trim(),skin,hair,shirt,pants})} style={{width:"100%",padding:"14px",borderRadius:14,background:name.trim()?C.amber:C.lift,border:name.trim()?"none":BORDER,fontFamily:F.sans,fontSize:14,fontWeight:500,color:name.trim()?C.ink:C.muted}}>
          {name.trim()?`this is me →`:"enter your name first"}
        </button>
      </div>
    </div>
  );
}

// ── AURA GRANT ─────────────────────────────────────────────────────────────────
function StepAuraGrant({ user, onNext }) {
  const [phase,setPhase]=useState(0);
  const [count,setCount]=useState(0);
  const synthRef=useRef(window.speechSynthesis);
  useEffect(()=>{
    const t1=setTimeout(()=>setPhase(1),300);
    const t2=setTimeout(()=>{
      setPhase(2);let n=0;
      const iv=setInterval(()=>{n=Math.min(n+43,2000);setCount(n);if(n>=2000)clearInterval(iv);},40);
    },1100);
    const t3=setTimeout(()=>{
      setPhase(3);
      synthRef.current?.cancel();
      const utt=new SpeechSynthesisUtterance(`${user.name}. your aura is activated. 2000 points. the game begins now.`);
      utt.rate=1.02;utt.pitch=1.1;
      const voices=synthRef.current?.getVoices()||[];
      const v=voices.find(v=>v.name.includes("Samantha")||(v.lang==="en-US"&&v.localService));
      if(v)utt.voice=v;
      synthRef.current?.speak(utt);
    },2600);
    const t4=setTimeout(()=>setPhase(4),4000);
    return()=>[t1,t2,t3,t4].forEach(clearTimeout);
  },[]);
  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:`linear-gradient(180deg,${C.deep},${C.ink})`,position:"relative",overflow:"hidden"}}>
      {phase>=2&&[0,1,2,3].map(i=>(
        <div key={i} style={{position:"absolute",width:180+i*70,height:180+i*70,borderRadius:"50%",border:`1px solid ${C.amberBorder}`,animation:"auraRing 2s ease infinite",animationDelay:`${i*0.4}s`}}/>
      ))}
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:0,zIndex:2}}>
        <div style={{width:160,height:270,opacity:phase>=1?1:0,transition:"opacity 0.6s"}}>
          <Avatar3D expr={phase>=3?"happy":"wave"} skin={user.skin} hair={user.hair} shirt={user.shirt} pants={user.pants}/>
        </div>
        {phase>=2&&(
          <div style={{marginTop:14,textAlign:"center",animation:"countUp 0.5s cubic-bezier(0.34,1.56,0.64,1)"}}>
            <div style={{fontFamily:F.mono,fontSize:56,color:C.amber,lineHeight:1}}>{count.toLocaleString()}</div>
            <div style={{fontFamily:F.sans,fontSize:11,fontWeight:300,color:C.muted,marginTop:4,letterSpacing:"0.1em"}}>AURA</div>
          </div>
        )}
        {phase>=3&&(
          <div style={{marginTop:14,textAlign:"center",animation:"up 0.5s ease"}}>
            <div style={{fontFamily:F.serif,fontSize:22,fontStyle:"italic",color:C.white}}>{user.name}.</div>
            <div style={{fontFamily:F.sans,fontSize:11,fontWeight:300,color:C.muted,marginTop:4}}>the game begins now.</div>
          </div>
        )}
      </div>
      {phase>=4&&(
        <div style={{position:"absolute",bottom:28,left:20,right:20,animation:"up 0.5s ease"}}>
          <button onClick={onNext} style={{width:"100%",padding:"15px",borderRadius:14,background:C.amber,border:"none",fontFamily:F.sans,fontSize:14,fontWeight:500,color:C.ink}}>enter VibeCheck →</button>
        </div>
      )}
    </div>
  );
}

// ── MAIN APP HOME ──────────────────────────────────────────────────────────────
const REELS=[
  {user:"@luna.builds",aura:3420,caption:"In my flow state — nothing stops me today ✦",tag:"FAM",accent:C.cyan,bg:"linear-gradient(180deg,#050d1a,#080609)"},
  {user:"@mindful.kai",aura:5210,caption:"Progress over perfection. Every single day.",tag:"PUBLIC",accent:C.violet,bg:"linear-gradient(180deg,#0d0518,#080609)"},
  {user:"@zero.noise",aura:1890,caption:"Gratitude hits different when you earn it.",tag:"FAM",accent:C.green,bg:"linear-gradient(180deg,#051209,#080609)"},
  {user:"@aura.queen",aura:7800,caption:"Building in silence. Aura doing the talking 🔥",tag:"PUBLIC",accent:C.rose,bg:"linear-gradient(180deg,#180509,#080609)"},
];

function HomePage({ user }) {
  const [aiMsg,setAiMsg]=useState("");
  const [userInput,setUserInput]=useState("");
  const [listening,setListening]=useState(false);
  const [avatarExpr,setAvatarExpr]=useState("happy");
  const [talking,setTalking]=useState(false);
  const [showChat,setShowChat]=useState(false);
  const [frame,setFrame]=useState(0);
  const synthRef=useRef(window.speechSynthesis);
  const recRef=useRef(null);
  const greetedRef=useRef(false);
  const txRef=useRef("");

  useEffect(()=>{const id=setInterval(()=>setFrame(f=>f+1),50);return()=>clearInterval(id);},[]);

  const getVoice=()=>{const voices=synthRef.current?.getVoices()||[];return voices.find(v=>v.name.includes("Samantha")||(v.lang==="en-US"&&v.localService));};

  const speakAvatar=useCallback((text,emo="talk")=>{
    synthRef.current?.cancel();
    setAiMsg(text);setAvatarExpr(emo);setTalking(true);
    const utt=new SpeechSynthesisUtterance(text);utt.rate=1.05;utt.pitch=1.15;
    const v=getVoice();if(v)utt.voice=v;
    utt.onend=()=>{setTalking(false);setAvatarExpr("happy");};
    synthRef.current?.speak(utt);
  },[]);

  const startListening=useCallback(()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){setShowChat(true);return;}
    recRef.current?.abort();
    const rec=new SR();rec.continuous=false;rec.interimResults=true;rec.lang="en-US";
    recRef.current=rec;txRef.current="";
    rec.onstart=()=>{setListening(true);setAvatarExpr("think");};
    rec.onresult=e=>{const t=Array.from(e.results).map(r=>r[0].transcript).join("");setUserInput(t);txRef.current=t;};
    rec.onerror=()=>{setListening(false);setAvatarExpr("happy");};
    rec.onend=async()=>{
      setListening(false);setUserInput("");
      const final=txRef.current;if(!final?.trim()){setAvatarExpr("happy");return;}
      setAvatarExpr("think");
      try{
        const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:120,
          system:`You are the user's personal AI avatar companion on VibeCheck. Warm, hype, real best friend energy. Max 2 short sentences. Their name is ${user?.name||"friend"}, aura is 2000, on a 5 day streak.`,
          messages:[{role:"user",content:final}]
        })});
        const data=await res.json();
        speakAvatar(data.content?.[0]?.text||"that energy! keep going 🔥","talk");
      }catch{speakAvatar("love that. let's make today count! 🔥","happy");}
    };
    try{rec.start();}catch{}
  },[speakAvatar,user]);

  useEffect(()=>{
    if(greetedRef.current)return;greetedRef.current=true;
    const greetings=[
      `hey ${user?.name||""}! you're on a 5-day streak — don't break it today. how you feeling?`,
      `${user?.name||"hey"}! aura at 2000 and climbing. what are we building today?`,
      `you showed up again. that's the whole vibe. talk to me.`,
    ];
    setTimeout(()=>{
      setAvatarExpr("wave");
      speakAvatar(greetings[Math.floor(Math.random()*greetings.length)],"talk");
    },800);
  },[]);

  return (
    <div style={{flex:1,overflowY:"auto",background:C.ink,scrollSnapType:"y mandatory"}}>
      {/* Avatar section */}
      <div style={{minHeight:640,background:`linear-gradient(180deg,${C.deep},${C.ink})`,scrollSnapAlign:"start",display:"flex",flexDirection:"column",flexShrink:0}}>
        {/* Top bar */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 18px 6px",flexShrink:0}}>
          <div>
            <span style={{fontFamily:F.serif,fontSize:20,fontStyle:"italic",color:C.amber}}>Vibe</span>
            <span style={{fontFamily:F.sans,fontSize:20,fontWeight:300,color:C.white}}>Check</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,background:C.amberSoft,border:C.amberBorder,borderRadius:20,padding:"5px 12px"}}>
            <span style={{fontFamily:F.mono,fontSize:11,color:C.amber}}>aura </span>
            <span style={{fontFamily:F.mono,fontSize:13,color:C.amber,fontWeight:500}}>2,000 🔥</span>
          </div>
        </div>

        {/* Avatar */}
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-end",position:"relative",paddingBottom:8}}>
          {aiMsg&&(
            <div style={{position:"absolute",top:8,left:"50%",transform:"translateX(-50%)",width:"85%",zIndex:10}}>
              <Bubble text={aiMsg} side="left"/>
            </div>
          )}
          {listening&&userInput&&(
            <div style={{position:"absolute",bottom:60,left:"50%",transform:"translateX(-50%)",maxWidth:220,background:C.card,border:BORDER,borderRadius:14,padding:"8px 14px",fontFamily:F.sans,fontSize:12,color:C.cyan,textAlign:"center",zIndex:10}}>{userInput}</div>
          )}
          <div style={{width:170,height:290,animation:talking?"none":"breatheBody 4s ease infinite"}}>
            <Avatar3D expr={talking?"talk":avatarExpr} skin={user?.skin||"#f5c89a"} hair={user?.hair||"#1a1008"} shirt={user?.shirt||"#1a2a3a"} pants={user?.pants||"#101018"}/>
          </div>
        </div>

        {/* Name + aura */}
        <div style={{textAlign:"center",paddingBottom:6,flexShrink:0}}>
          <div style={{fontFamily:F.serif,fontSize:18,fontStyle:"italic",color:C.white}}>{user?.name||"ONE$$$"}</div>
          <div style={{fontFamily:F.mono,fontSize:9,color:C.amber,letterSpacing:"0.15em",marginTop:2}}>AURA 🔥 2,000 · 5 DAY STREAK</div>
        </div>

        {/* Voice status */}
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,paddingBottom:10,flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 20px",borderRadius:24,background:listening?"rgba(255,77,109,0.08)":talking?"rgba(232,168,48,0.08)":"rgba(255,255,255,0.03)",border:`1px solid ${listening?"rgba(255,77,109,0.4)":talking?C.amberBorder:C.edge}`,transition:"all 0.3s"}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:listening?C.rose:talking?C.amber:C.dim,boxShadow:listening?`0 0 8px ${C.rose}`:talking?`0 0 8px ${C.amber}`:"none",animation:(listening||talking)?"blink 1s ease infinite":"none"}}/>
            <span style={{fontFamily:F.mono,fontSize:10,color:listening?C.rose:talking?C.amber:C.muted,letterSpacing:"0.15em",textTransform:"uppercase"}}>
              {listening?"listening…":talking?"speaking…":"just start talking…"}
            </span>
          </div>
          {!listening&&!talking&&(
            <button onClick={startListening} style={{background:"transparent",border:BORDER,borderRadius:20,padding:"5px 16px",fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.1em"}}>tap to start mic</button>
          )}
        </div>

        {/* Chat toggle */}
        {showChat&&(
          <div style={{marginInline:16,marginBottom:8,flexShrink:0}}>
            <div style={{display:"flex",gap:8}}>
              <input value={userInput} onChange={e=>setUserInput(e.target.value)}
                onKeyDown={async e=>{
                  if(e.key==="Enter"&&userInput.trim()){
                    const text=userInput.trim();setUserInput("");setAvatarExpr("think");
                    try{
                      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:120,system:`Best friend AI. 2 sentences max. Hype and real. User: ${user?.name}.`,messages:[{role:"user",content:text}]})});
                      const data=await res.json();
                      speakAvatar(data.content?.[0]?.text||"that energy! 🔥","talk");
                    }catch{speakAvatar("let's go! 🔥","happy");}
                  }
                }}
                placeholder="type instead…"
                style={{flex:1,background:C.card,border:BORDER,borderRadius:22,padding:"9px 16px",fontFamily:F.sans,fontSize:12,color:C.white,outline:"none"}}
              />
            </div>
          </div>
        )}

        {/* Scroll hint */}
        <div style={{textAlign:"center",marginBottom:10,display:"flex",alignItems:"center",justifyContent:"center",gap:5,flexShrink:0}}>
          <span style={{fontFamily:F.mono,fontSize:9,color:C.dim,letterSpacing:"0.15em"}}>SCROLL FOR VIBES</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 15l7 7 7-7"/></svg>
        </div>
      </div>

      {/* Reels */}
      {REELS.map((reel,i)=>(
        <div key={i} style={{height:580,position:"relative",background:reel.bg,scrollSnapAlign:"start",flexShrink:0,overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{width:56,height:56,borderRadius:"50%",background:"rgba(255,255,255,0.05)",backdropFilter:"blur(8px)",border:`1px solid rgba(255,255,255,0.1)`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><polygon points="6 3 20 12 6 21 6 3" fill={C.white} opacity="0.75"/></svg>
            </div>
          </div>
          <div style={{position:"absolute",top:16,left:16,display:"flex",gap:8}}>
            <div style={{background:"rgba(0,0,0,0.55)",backdropFilter:"blur(10px)",border:`1px solid ${reel.accent}50`,borderRadius:20,padding:"4px 12px",fontFamily:F.mono,fontSize:9,color:reel.accent,letterSpacing:"0.15em"}}>{reel.tag}</div>
            <div style={{background:"rgba(0,0,0,0.55)",backdropFilter:"blur(10px)",border:BORDER,borderRadius:20,padding:"4px 12px",fontFamily:F.mono,fontSize:9,color:C.muted}}>no likes ✦</div>
          </div>
          <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"80px 18px 22px",background:"linear-gradient(to top,rgba(5,6,8,0.97),transparent)"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <div style={{width:38,height:38,borderRadius:"50%",background:`${reel.accent}25`,border:`2px solid ${reel.accent}60`}}/>
              <div>
                <div style={{fontFamily:F.sans,fontSize:14,color:C.white,fontWeight:600}}>{reel.user}</div>
                <div style={{fontFamily:F.mono,fontSize:9,color:reel.accent,letterSpacing:"0.1em"}}>AURA 🔥 {reel.aura.toLocaleString()}</div>
              </div>
            </div>
            <div style={{fontFamily:F.sans,fontSize:13,color:"rgba(255,255,255,0.82)",lineHeight:1.55,marginBottom:14}}>{reel.caption}</div>
            <div style={{display:"flex",gap:8}}>
              <div style={{flex:1,background:"rgba(255,255,255,0.05)",border:BORDER,borderRadius:24,padding:"10px 16px",fontFamily:F.sans,fontSize:12,color:C.muted,cursor:"pointer"}}>Reply to their vibe…</div>
              <div style={{width:44,height:44,borderRadius:"50%",background:reel.accent,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div style={{height:60,display:"flex",alignItems:"center",justifyContent:"center",background:C.ink}}>
        <span style={{fontFamily:F.mono,fontSize:9,color:C.dim,letterSpacing:"0.2em"}}>YOU'RE ALL CAUGHT UP ✦</span>
      </div>
    </div>
  );
}

// ── SEARCH PAGE ────────────────────────────────────────────────────────────────
const FAM_LIST=[{n:"Mom",c:C.amber},{n:"Jay",c:C.cyan},{n:"Zara",c:C.rose},{n:"Kai",c:C.green},{n:"Sam",c:C.violet},{n:"Ria",c:"#F59E0B"}];
const TRENDING=[
  {user:"@aura.queen",aura:7800,tag:"🔥 Trending",accent:C.rose,bg:"linear-gradient(145deg,#180509,#0a0305)"},
  {user:"@luna.builds",aura:3420,tag:"✦ FAM",accent:C.cyan,bg:"linear-gradient(145deg,#050d1a,#020508)"},
  {user:"@zen.mode",aura:2100,tag:"🌊 Chill",accent:C.violet,bg:"linear-gradient(145deg,#0d0518,#050208)"},
  {user:"@grind.daily",aura:5500,tag:"⚡ Energy",accent:C.amber,bg:"linear-gradient(145deg,#181205,#080602)"},
];
function SearchPage(){
  const [q,setQ]=useState("");
  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",background:C.ink,overflowY:"auto"}}>
      <div style={{padding:"14px 20px 8px"}}><div style={{fontFamily:F.serif,fontSize:24,fontStyle:"italic",color:C.white}}>discover.</div></div>
      <div style={{paddingInline:18,marginBottom:14}}>
        <div style={{background:C.card,border:BORDER,borderRadius:14,display:"flex",alignItems:"center",gap:10,padding:"11px 16px"}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="search vibes, people, auras…" style={{background:"none",border:"none",outline:"none",fontFamily:F.sans,fontSize:13,color:C.white,flex:1}}/>
        </div>
      </div>
      <div style={{paddingInline:18,marginBottom:18}}>
        <div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.2em",marginBottom:10}}>FAM STORIES</div>
        <div style={{display:"flex",gap:14,overflowX:"auto",paddingBottom:4}}>
          {FAM_LIST.map(s=>(
            <div key={s.n} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,flexShrink:0,cursor:"pointer"}}>
              <div style={{width:52,height:52,borderRadius:"50%",padding:2,background:`linear-gradient(135deg,${s.c},${s.c}55)`}}>
                <div style={{width:"100%",height:"100%",borderRadius:"50%",background:C.card}}/>
              </div>
              <span style={{fontFamily:F.mono,fontSize:9,color:s.c}}>{s.n}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{marginInline:18,height:1,background:C.edge,marginBottom:14}}/>
      <div style={{paddingInline:18,marginBottom:14}}>
        <div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.2em",marginBottom:10}}>TRENDING VIBES</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {TRENDING.map((t,i)=>(
            <div key={i} style={{borderRadius:16,overflow:"hidden",background:t.bg,border:`1px solid ${t.accent}30`,cursor:"pointer",height:150,position:"relative"}}>
              <div style={{position:"absolute",top:10,left:10,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(8px)",border:`1px solid ${t.accent}40`,borderRadius:12,padding:"3px 10px",fontFamily:F.mono,fontSize:8,color:t.accent}}>{t.tag}</div>
              <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <div style={{width:34,height:34,borderRadius:"50%",background:"rgba(255,255,255,0.05)",border:BORDER,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polygon points="6 3 20 12 6 21 6 3" fill={C.white} opacity="0.6"/></svg>
                </div>
              </div>
              <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"28px 12px 10px",background:"linear-gradient(to top,rgba(5,6,8,0.95),transparent)"}}>
                <div style={{fontFamily:F.sans,fontSize:11,color:C.white,fontWeight:500}}>{t.user}</div>
                <div style={{fontFamily:F.mono,fontSize:8,color:t.accent,marginTop:1}}>🔥 {t.aura.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{marginInline:18,marginBottom:24,background:C.amberSoft,border:C.amberBorder,borderRadius:18,padding:"16px 18px"}}>
        <div style={{fontFamily:F.mono,fontSize:9,color:C.amber,letterSpacing:"0.2em",marginBottom:8}}>✦ VIBE OF THE DAY</div>
        <div style={{fontFamily:F.serif,fontSize:16,fontStyle:"italic",color:C.white,lineHeight:1.5,marginBottom:12}}>"What's one thing you're building today?"</div>
        <div style={{background:"rgba(0,0,0,0.2)",border:BORDER,borderRadius:10,padding:"9px 14px",fontFamily:F.sans,fontSize:12,color:C.muted,cursor:"pointer"}}>share your answer…</div>
      </div>
    </div>
  );
}

// ── PROFILE PAGE ───────────────────────────────────────────────────────────────
const HL=Array.from({length:18},(_,i)=>[C.amber,C.rose,C.cyan,C.violet,C.green][i%5]);
function ProfilePage({user,onEditAvatar}){
  const [tab,setTab]=useState("highlights");
  const [videoMode,setVideoMode]=useState(true);
  const [frame,setFrame]=useState(0);
  useEffect(()=>{const id=setInterval(()=>setFrame(f=>f+1),60);return()=>clearInterval(id);},[]);
  return(
    <div style={{flex:1,overflowY:"auto",background:C.ink}}>
      {/* Video/Picture banner */}
      <div style={{position:"relative",height:200,background:"linear-gradient(145deg,#090c18,#14091e,#080a0e)",flexShrink:0,overflow:"hidden"}}>
        <div style={{position:"absolute",top:12,left:12,zIndex:10,display:"flex",gap:6}}>
          <button onClick={()=>setVideoMode(true)} style={{padding:"4px 12px",borderRadius:20,border:"none",background:videoMode?"rgba(255,255,255,0.15)":"transparent",fontFamily:F.mono,fontSize:9,color:videoMode?C.white:C.muted,letterSpacing:"0.1em"}}>VIDEO</button>
          <button onClick={()=>setVideoMode(false)} style={{padding:"4px 12px",borderRadius:20,border:"none",background:!videoMode?"rgba(255,255,255,0.15)":"transparent",fontFamily:F.mono,fontSize:9,color:!videoMode?C.white:C.muted,letterSpacing:"0.1em"}}>PICTURE</button>
        </div>
        <button onClick={onEditAvatar} style={{position:"absolute",top:12,right:12,zIndex:10,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",border:BORDER,borderRadius:20,padding:"5px 14px",fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.1em"}}>Edit</button>
        {videoMode ? (
          <>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(160deg,#060a18,#0e0618,#060e08)"}}/>
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <div style={{width:50,height:50,borderRadius:"50%",background:"rgba(255,255,255,0.07)",backdropFilter:"blur(8px)",border:`1px solid rgba(255,255,255,0.12)`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polygon points="6 3 20 12 6 21 6 3" fill={C.white} opacity="0.8"/></svg>
              </div>
            </div>
            <div style={{position:"absolute",top:0,left:0,right:0,height:26,background:"rgba(0,0,0,0.6)"}}/>
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:26,background:"rgba(0,0,0,0.6)"}}/>
          </>
        ) : (
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(145deg,#0a0d18,#150a22)"}}>
            <div style={{transform:"scale(0.5)",transformOrigin:"center",marginTop:20}}>
              <Avatar3D expr="happy" skin={user?.skin||"#f5c89a"} hair={user?.hair||"#1a1008"} shirt={user?.shirt||"#1a2a3a"} pants={user?.pants||"#101018"}/>
            </div>
          </div>
        )}
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:60,background:`linear-gradient(to top,${C.ink},transparent)`}}/>
        {/* Circular avatar profile pic */}
        <div style={{position:"absolute",bottom:-26,left:16,zIndex:10}}>
          <div style={{width:64,height:64,borderRadius:"50%",padding:2.5,background:C.grad,boxShadow:`0 0 18px rgba(232,168,48,0.3)`}}>
            <div style={{width:"100%",height:"100%",borderRadius:"50%",background:C.card,overflow:"hidden",display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
              <div style={{transform:"scale(0.36)",transformOrigin:"bottom center",marginBottom:-2}}>
                <Avatar3D expr="idle" skin={user?.skin||"#f5c89a"} hair={user?.hair||"#1a1008"} shirt={user?.shirt||"#1a2a3a"} pants={user?.pants||"#101018"}/>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div style={{paddingTop:34,paddingInline:20,paddingBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontFamily:F.serif,fontSize:24,fontStyle:"italic",color:C.white}}>{user?.name||"ONE$$$"}</div>
            <div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.15em",textTransform:"uppercase",marginTop:2}}>Money · Public</div>
          </div>
          <div style={{background:C.amberSoft,border:C.amberBorder,borderRadius:14,padding:"8px 16px",textAlign:"center"}}>
            <div style={{fontFamily:F.mono,fontSize:9,color:C.amber,letterSpacing:"0.2em"}}>AURA 🔥</div>
            <div style={{fontFamily:F.mono,fontSize:28,color:C.amber,lineHeight:1.1}}>2,000</div>
          </div>
        </div>
        <div style={{fontFamily:F.sans,fontSize:12,color:C.muted,marginTop:10,lineHeight:1.6,maxWidth:210}}>A billion dollar company is built $</div>
        <div style={{display:"flex",gap:24,marginTop:12}}>
          {[["200M","Zommers",C.rose],["200M","Fam",C.cyan]].map(([v,l,c])=>(
            <div key={l}><span style={{fontFamily:F.mono,fontSize:18,color:c}}>{v} </span><div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.1em",textTransform:"uppercase",marginTop:2}}>{l}</div></div>
          ))}
        </div>
      </div>

      {/* Mood quote */}
      <div style={{marginInline:20,marginBottom:14,padding:"11px 16px",background:C.card,border:BORDER,borderRadius:14,borderLeft:`3px solid ${C.amber}`}}>
        <div style={{fontFamily:F.serif,fontSize:13,fontStyle:"italic",color:C.white,lineHeight:1.5}}>"I am a Billionaire, I attract Money"</div>
        <div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.1em",marginTop:5}}>TODAY'S VIBE</div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",paddingInline:20,gap:6,marginBottom:14,overflowX:"auto"}}>
        {["Highlights","Progress","Targets","Map"].map(t=>(
          <button key={t} onClick={()=>setTab(t.toLowerCase())} style={{flexShrink:0,padding:"8px 16px",background:tab===t.toLowerCase()?C.amber:C.card,border:tab===t.toLowerCase()?"none":BORDER,borderRadius:20,color:tab===t.toLowerCase()?C.ink:C.muted,fontFamily:F.sans,fontSize:12,fontWeight:tab===t.toLowerCase()?600:400}}>{t}</button>
        ))}
      </div>

      <div style={{paddingInline:20,paddingBottom:24}}>
        {tab==="highlights"&&(<div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>{HL.map((color,i)=><div key={i} style={{aspectRatio:"1",borderRadius:"50%",background:`radial-gradient(circle at 35% 35%,${color}22,${color}06)`,border:`1.5px solid ${color}30`,cursor:"pointer",transition:"transform 0.2s"}} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}/>)}</div>)}
        {tab==="progress"&&(<div style={{display:"flex",flexDirection:"column",gap:14}}>{[["Fitness",78,C.green],["Mind",65,C.cyan],["Body",52,C.amber],["Mood",88,C.rose],["Energy",41,C.violet]].map(([l,v,c])=>(<div key={l}><div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontFamily:F.sans,fontSize:12,color:C.muted}}>{l}</span><span style={{fontFamily:F.mono,fontSize:11,color:c}}>{v}%</span></div><div style={{height:6,background:C.lift,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${v}%`,background:`linear-gradient(90deg,${c}88,${c})`,borderRadius:3}}/></div></div>))}</div>)}
        {tab==="targets"&&(<div style={{display:"flex",flexDirection:"column",gap:10}}><div style={{background:C.card,border:BORDER,borderRadius:16,padding:14}}><div style={{fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.2em",marginBottom:10}}>VISION BOARD</div><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>{["Power of Ideas","Digital","Process","Community","Design Skills","Diversity"].map(v=><div key={v} style={{padding:"8px 6px",background:C.amberSoft,border:C.amberBorder,borderRadius:10,textAlign:"center",fontFamily:F.sans,fontSize:10,color:C.amber,lineHeight:1.4}}>{v}</div>)}</div></div>{["Launch VibeCheck MVP","Meet first 1,000 users","Close seed round"].map((task,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:C.card,border:BORDER,borderRadius:14}}><div style={{width:20,height:20,borderRadius:6,background:`linear-gradient(135deg,${C.green},${C.cyan})`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><svg width="10" height="10" viewBox="0 0 12 12" fill="none"><polyline points="2 6 5 9 10 3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/></svg></div><span style={{fontFamily:F.sans,fontSize:12,color:C.white}}>{task}</span></div>))}</div>)}
        {tab==="map"&&(<div><div style={{background:C.card,border:BORDER,borderRadius:18,overflow:"hidden",height:190,position:"relative",display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{position:"absolute",inset:0,background:"linear-gradient(145deg,#07090f,#0c0810)"}}/>{[{x:"18%",y:"38%",s:20,c:C.rose},{x:"42%",y:"30%",s:14,c:C.cyan},{x:"68%",y:"42%",s:28,c:C.amber},{x:"58%",y:"60%",s:10,c:C.violet},{x:"28%",y:"64%",s:12,c:C.green}].map((d,i)=><div key={i} style={{position:"absolute",left:d.x,top:d.y,transform:"translate(-50%,-50%)",width:d.s,height:d.s,borderRadius:"50%",background:d.c,opacity:0.55,boxShadow:`0 0 ${d.s*1.4}px ${d.c}70`}}/>)}<div style={{position:"relative",fontFamily:F.mono,fontSize:9,color:C.muted,letterSpacing:"0.22em",textTransform:"uppercase"}}>Fam Aura Map · Private</div></div><div style={{marginTop:10,display:"flex",gap:8}}>{[["Paris",C.rose,"820"],["Dubai",C.amber,"1.2K"],["Tokyo",C.cyan,"640"]].map(([city,c,aura])=>(<div key={city} style={{flex:1,padding:"11px",background:C.card,border:BORDER,borderRadius:12,textAlign:"center"}}><div style={{fontFamily:F.mono,fontSize:16,color:c}}>{aura}</div><div style={{fontFamily:F.mono,fontSize:9,color:C.muted,marginTop:2}}>{city}</div></div>))}</div></div>)}
      </div>
    </div>
  );
}

// ── MESSAGES PAGE ──────────────────────────────────────────────────────────────
const CONVOS=[{n:"Jay",sub:"your aura is on fire 🔥",dot:true,c:C.cyan},{n:"Zara",sub:"new highlight dropped",dot:false,c:C.rose},{n:"Mom",sub:"Story added · 2h ago",dot:true,c:C.amber},{n:"Kai",sub:"Mood: 88% today 📈",dot:false,c:C.green},{n:"Fam Group",sub:"6 new vibes shared",dot:false,c:C.violet},{n:"Alex",sub:"Just hit 1000 Aura!",dot:false,c:C.cyan}];
function MessagesPage(){
  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",background:C.ink}}>
      <div style={{padding:"12px 20px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{fontFamily:F.serif,fontSize:24,fontStyle:"italic",color:C.white}}>messages.</div>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.6" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </div>
      <div style={{marginInline:16,marginBottom:12,background:C.amberSoft,border:C.amberBorder,borderRadius:16,padding:"13px 16px",display:"flex",alignItems:"center",gap:12,cursor:"pointer"}}>
        <div style={{width:46,height:46,borderRadius:"50%",background:C.grad,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:`0 0 14px rgba(232,168,48,0.3)`}}>
          <span style={{fontSize:20}}>✦</span>
        </div>
        <div style={{flex:1}}>
          <div style={{fontFamily:F.sans,fontSize:13,color:C.amber,fontWeight:600}}>VibeCheck AI</div>
          <div style={{fontFamily:F.sans,fontSize:11,color:C.muted,marginTop:2}}>Your soul companion · Always listening</div>
        </div>
        <div style={{width:9,height:9,borderRadius:"50%",background:C.green,boxShadow:`0 0 8px ${C.green}`,flexShrink:0}}/>
      </div>
      <div style={{flex:1,overflowY:"auto"}}>
        {CONVOS.map((c,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:14,paddingInline:20,paddingBlock:13,borderBottom:`1px solid ${C.edgeFaint}`,cursor:"pointer",transition:"background 0.15s"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.card}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}
          >
            <div style={{width:46,height:46,borderRadius:"50%",background:`${c.c}18`,border:`1.5px solid ${c.c}40`,flexShrink:0}}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:F.sans,fontSize:13,color:C.white,fontWeight:c.dot?600:400}}>{c.n}</div>
              <div style={{fontFamily:F.sans,fontSize:11,color:C.muted,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.sub}</div>
            </div>
            {c.dot&&<div style={{width:8,height:8,borderRadius:"50%",background:C.amber,flexShrink:0,boxShadow:`0 0 6px ${C.amber}`}}/>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CAMERA PAGE ────────────────────────────────────────────────────────────────
function CameraPage(){
  const [filter,setFilter]=useState(0);
  const filters=["Raw","Warm","Haze","Noir","Aura"];
  const fx=["none","sepia(0.3) saturate(1.5)","saturate(0.6) brightness(0.88)","grayscale(0.9) contrast(1.2)","hue-rotate(25deg) saturate(1.6)"];
  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",background:"#000"}}>
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(160deg,#050810,#0d0518)",position:"relative",filter:fx[filter],transition:"filter 0.4s ease"}}>
        {[[0,0],[0,1],[1,0],[1,1]].map(([r,c],i)=>(
          <div key={i} style={{position:"absolute",top:r?"auto":24,bottom:r?24:"auto",left:c?"auto":24,right:c?24:"auto",width:24,height:24,borderTop:!r?`2px solid rgba(232,168,48,0.55)`:"none",borderBottom:r?`2px solid rgba(232,168,48,0.55)`:"none",borderLeft:!c?`2px solid rgba(232,168,48,0.55)`:"none",borderRight:c?`2px solid rgba(232,168,48,0.55)`:"none"}}/>
        ))}
        <div style={{position:"absolute",top:28,right:28,display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:C.rose,boxShadow:`0 0 7px ${C.rose}`}}/>
          <span style={{fontFamily:F.mono,fontSize:9,color:C.rose,letterSpacing:"0.15em"}}>REC</span>
        </div>
        <div style={{position:"absolute",left:"33%",top:0,bottom:0,width:1,background:"rgba(255,255,255,0.03)"}}/>
        <div style={{position:"absolute",left:"66%",top:0,bottom:0,width:1,background:"rgba(255,255,255,0.03)"}}/>
        <div style={{position:"absolute",top:"33%",left:0,right:0,height:1,background:"rgba(255,255,255,0.03)"}}/>
        <div style={{position:"absolute",top:"66%",left:0,right:0,height:1,background:"rgba(255,255,255,0.03)"}}/>
      </div>
      <div style={{background:C.deep,paddingBlock:11,paddingInline:16,display:"flex",gap:8,justifyContent:"center"}}>
        {filters.map((f,i)=><button key={f} onClick={()=>setFilter(i)} style={{padding:"7px 16px",borderRadius:20,background:filter===i?C.amber:"transparent",color:filter===i?C.ink:C.muted,border:filter===i?"none":BORDER,fontFamily:F.sans,fontSize:12,fontWeight:filter===i?600:400}}>{f}</button>)}
      </div>
      <div style={{background:C.ink,height:96,display:"flex",alignItems:"center",justifyContent:"space-between",paddingInline:40}}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.5" strokeLinecap="round"><path d="M1 4v6h6"/><path d="M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
        <div style={{width:68,height:68,borderRadius:"50%",padding:3,background:C.grad,cursor:"pointer",boxShadow:`0 0 28px rgba(232,168,48,0.28)`,flexShrink:0,transition:"transform 0.15s"}}
          onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"}
          onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}
        >
          <div style={{width:"100%",height:"100%",borderRadius:"50%",background:C.ink,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{width:48,height:48,borderRadius:"50%",background:C.grad}}/>
          </div>
        </div>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.5" strokeLinecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2.5" fill={C.ink} stroke={C.amber} strokeWidth="1.5"/><circle cx="15" cy="12" r="2.5" fill={C.ink} stroke={C.cyan} strokeWidth="1.5"/><circle cx="11" cy="18" r="2.5" fill={C.ink} stroke={C.rose} strokeWidth="1.5"/></svg>
      </div>
    </div>
  );
}

// ── BOTTOM NAV ─────────────────────────────────────────────────────────────────
function Nav({active,setActive}){
  const items=[
    {id:"camera",icon:(a)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?C.amber:C.dim} strokeWidth="1.6" strokeLinecap="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>},
    {id:"search",icon:(a)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?C.amber:C.dim} strokeWidth="1.6" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>},
    {id:"home",icon:(a)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?C.amber:C.dim} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>},
    {id:"profile",icon:(a)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?C.amber:C.dim} strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>},
    {id:"messages",icon:(a)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?C.amber:C.dim} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>},
  ];
  return(
    <div style={{height:70,background:C.deep,borderTop:BORDER,display:"flex",alignItems:"center",justifyContent:"space-around",paddingInline:4,paddingBottom:6,flexShrink:0}}>
      {items.map(({id,icon})=>(
        <button key={id} onClick={()=>setActive(id)} style={{background:active===id?C.amberSoft:"transparent",border:"none",borderRadius:14,padding:"8px 12px",display:"flex",flexDirection:"column",alignItems:"center",gap:5,transition:"all 0.2s"}}>
          {icon(active===id)}
          {active===id&&<div style={{width:4,height:4,borderRadius:"50%",background:C.amber}}/>}
        </button>
      ))}
    </div>
  );
}

// ── ROOT ────────────────────────────────────────────────────────────────────────
export default function VibeCheck() {
  const [step, setStep] = useState("splash");
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");
  const [editing, setEditing] = useState(false);
  const go = s => setStep(s);

  const isOnboarding = ["splash","founder","agreement","customise","grant"].includes(step);

  return (
    <div style={{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh",background:"#030404"}}>
      <style>{CSS}</style>
      <div style={{width:345,height:700,background:C.ink,borderRadius:46,overflow:"hidden",display:"flex",flexDirection:"column",position:"relative",boxShadow:`0 0 0 1px rgba(255,255,255,0.04),0 50px 120px rgba(0,0,0,0.95),0 0 60px rgba(232,168,48,0.04)`}}>
        {/* Status bar */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 24px 0",flexShrink:0}}>
          <span style={{fontFamily:F.mono,fontSize:10,color:C.dim}}>9:41</span>
          <div style={{width:72,height:18,background:"#000",borderRadius:10,border:`1px solid ${C.lift}`}}/>
          <span style={{fontFamily:F.mono,fontSize:10,color:C.dim}}>100%</span>
        </div>

        {/* Content */}
        <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
          {/* Onboarding flow */}
          {step==="splash"     && <StepSplash onNext={()=>go("founder")}/>}
          {step==="founder"    && <StepFounder onNext={()=>go("agreement")}/>}
          {step==="agreement"  && <StepAgreement onNext={()=>go("customise")}/>}
          {step==="customise"  && <StepCustomise onNext={u=>{setUser(u);go("grant");}}/>}
          {step==="grant"      && <StepAuraGrant user={user} onNext={()=>go("app")}/>}

          {/* Main app */}
          {step==="app" && !editing && (
            <>
              {tab==="camera"   && <CameraPage/>}
              {tab==="search"   && <SearchPage/>}
              {tab==="home"     && <HomePage user={user}/>}
              {tab==="profile"  && <ProfilePage user={user} onEditAvatar={()=>setEditing(true)}/>}
              {tab==="messages" && <MessagesPage/>}
            </>
          )}
          {step==="app" && editing && (
            <StepCustomise
              onNext={u=>{setUser(u);setEditing(false);}}
            />
          )}
        </div>

        {/* Bottom nav — only in main app */}
        {step==="app" && !editing && <Nav active={tab} setActive={setTab}/>}
      </div>
    </div>
  );
}