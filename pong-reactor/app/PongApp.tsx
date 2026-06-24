"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AWAY_COLORS, ROSTERS } from "./playerData";

type Screen = "home" | "credits" | "teams" | "game" | "results";
type Lang = "en"|"es"|"de"|"fr"|"it"|"pt"|"ja"|"zh"|"hi"|"ta"|"ar"|"he";
type Team = { code:string; name:string; flag:string; color:string };
type GoalEvent = { side:0|1; player:string; minute:number; ownGoal:boolean };
type Stats = { score:[number,number]; possession:[number,number]; touches:[number,number]; goals:GoalEvent[] };
type Formation = { name:"4-4-2"|"4-3-3"|"5-3-2"; lines:[number,number,number] };
type FieldPlayer = { x:number; y:number; w:number; h:number; side:0|1; name:string };

const FORMATIONS:Formation[] = [
  {name:"4-4-2",lines:[4,4,2]},
  {name:"4-3-3",lines:[4,3,3]},
  {name:"5-3-2",lines:[5,3,2]},
];
const GOAL_LABELS:Record<Lang,{goal:string;ownGoal:string}> = {
  en:{goal:"Goal by",ownGoal:"Own goal by"},
  es:{goal:"Gol de",ownGoal:"Autogol de"},
  de:{goal:"Tor von",ownGoal:"Eigentor von"},
  fr:{goal:"But de",ownGoal:"But contre son camp de"},
  it:{goal:"Gol di",ownGoal:"Autogol di"},
  pt:{goal:"Gol de",ownGoal:"Gol contra de"},
  ja:{goal:"ゴール",ownGoal:"オウンゴール"},
  zh:{goal:"进球",ownGoal:"乌龙球"},
  hi:{goal:"गोल",ownGoal:"आत्मघाती गोल"},
  ta:{goal:"கோல்",ownGoal:"சுய கோல்"},
  ar:{goal:"هدف بواسطة",ownGoal:"هدف ذاتي بواسطة"},
  he:{goal:"שער של",ownGoal:"שער עצמי של"},
};
const CREDIT_GUIDES:Record<Lang,{title:string;steps:string[]}> = {
  en:{title:"How to play",steps:["Choose two different national teams.","Left team: Q/A to move and W/S to change formation.","Right team: O/L to move and I/K to change formation.","Get the ball through the rival formation to score."]},
  es:{title:"Cómo jugar",steps:["Elige dos selecciones diferentes.","Equipo izquierdo: Q/A para moverse y W/S para cambiar formación.","Equipo derecho: O/L para moverse e I/K para cambiar formación.","Haz pasar la pelota por la formación rival para anotar."]},
  de:{title:"Spielanleitung",steps:["Wähle zwei verschiedene Nationalteams.","Linkes Team: Q/A bewegen, W/S Formation wechseln.","Rechtes Team: O/L bewegen, I/K Formation wechseln.","Spiele den Ball durch die gegnerische Formation, um zu treffen."]},
  fr:{title:"Comment jouer",steps:["Choisissez deux équipes nationales différentes.","Équipe gauche : Q/A pour bouger et W/S pour changer de formation.","Équipe droite : O/L pour bouger et I/K pour changer de formation.","Faites passer le ballon à travers la formation adverse pour marquer."]},
  it:{title:"Come giocare",steps:["Scegli due nazionali diverse.","Squadra sinistra: Q/A per muoversi e W/S per cambiare formazione.","Squadra destra: O/L per muoversi e I/K per cambiare formazione.","Fai passare la palla attraverso la formazione avversaria per segnare."]},
  pt:{title:"Como jogar",steps:["Escolha duas seleções diferentes.","Equipe esquerda: Q/A para mover e W/S para mudar a formação.","Equipe direita: O/L para mover e I/K para mudar a formação.","Passe a bola pela formação rival para marcar."]},
  ja:{title:"遊び方",steps:["異なる2つの代表チームを選びます。","左チーム：Q/Aで移動、W/Sでフォーメーション変更。","右チーム：O/Lで移動、I/Kでフォーメーション変更。","相手のフォーメーションを抜いてボールを通すと得点です。"]},
  zh:{title:"游戏方法",steps:["选择两支不同的国家队。","左队：Q/A 移动，W/S 切换阵型。","右队：O/L 移动，I/K 切换阵型。","让球穿过对方阵型即可得分。"]},
  hi:{title:"कैसे खेलें",steps:["दो अलग राष्ट्रीय टीमें चुनें।","बायां दल: Q/A से चलें और W/S से फॉर्मेशन बदलें।","दायां दल: O/L से चलें और I/K से फॉर्मेशन बदलें।","गोल करने के लिए गेंद को विरोधी फॉर्मेशन से पार करें।"]},
  ta:{title:"விளையாடுவது எப்படி",steps:["இரண்டு வெவ்வேறு தேசிய அணிகளைத் தேர்ந்தெடுக்கவும்.","இடது அணி: Q/A நகர்வு, W/S அமைப்பு மாற்றம்.","வலது அணி: O/L நகர்வு, I/K அமைப்பு மாற்றம்.","கோல் அடிக்க பந்தை எதிரணி அமைப்பின் வழியாக அனுப்பவும்."]},
  ar:{title:"طريقة اللعب",steps:["اختر منتخبين مختلفين.","الفريق الأيسر: Q/A للحركة وW/S لتغيير الخطة.","الفريق الأيمن: O/L للحركة وI/K لتغيير الخطة.","مرر الكرة عبر خطة الخصم لتسجيل هدف."]},
  he:{title:"איך משחקים",steps:["בחרו שתי נבחרות שונות.","קבוצה שמאלית: Q/A לתנועה ו-W/S לשינוי מערך.","קבוצה ימנית: O/L לתנועה ו-I/K לשינוי מערך.","העבירו את הכדור דרך מערך היריב כדי להבקיע."]},
};
const PLAYER_WIDTH=16,PLAYER_HEIGHT=42,PLAYER_SPACING=70,FIELD_MARGIN=12;

function linePositions(count:number,height:number){
  const total=PLAYER_HEIGHT+(count-1)*PLAYER_SPACING;
  const start=(height-total)/2;
  return Array.from({length:count},(_,index)=>start+index*PLAYER_SPACING);
}

function formationPlayers(side:0|1,formationIndex:number,shift:number,width:number,height:number,roster:string[]):FieldPlayer[]{
  const formation=FORMATIONS[formationIndex];
  const leftColumns=[36,width*.18,width*.39,width*.70];
  const columns=side===0?leftColumns:leftColumns.map(x=>width-PLAYER_WIDTH-x);
  const counts=[1,...formation.lines];
  let playerIndex=0;
  return counts.flatMap((count,column)=>linePositions(count,height).map(y=>({
    x:columns[column],
    y:y+shift,
    w:PLAYER_WIDTH,
    h:PLAYER_HEIGHT,
    side,
    name:roster[playerIndex++]||`${side===0?"Home":"Away"} ${playerIndex}`,
  })));
}

function movementLimits(formationIndex:number,height:number){
  const allY=[1,...FORMATIONS[formationIndex].lines].flatMap(count=>linePositions(count,height));
  const min=Math.min(...allY),max=Math.max(...allY)+PLAYER_HEIGHT;
  return {min:FIELD_MARGIN-min,max:height-FIELD_MARGIN-max};
}

function clampShift(shift:number,formationIndex:number,height:number){
  const limits=movementLimits(formationIndex,height);
  return Math.max(limits.min,Math.min(limits.max,shift));
}

function hexToRgb(hex:string){
  const value=hex.replace("#","");
  return [0,2,4].map(index=>parseInt(value.slice(index,index+2),16));
}

function colorsAreSimilar(first:string,second:string){
  const a=hexToRgb(first),b=hexToRgb(second);
  return Math.sqrt(a.reduce((sum,value,index)=>sum+(value-b[index])**2,0))<155;
}

function readableText(color:string){
  const [r,g,b]=hexToRgb(color);
  return (r*299+g*587+b*114)/1000>155?"#102d2a":"#fffdfb";
}

function shortPlayerName(name:string){
  const parts=name.replace(/\.$/,"").split(/\s+/);
  return parts.at(-1)||name;
}

const copy = {
  en:["Language","Start playing","Credits","Back","Pong Reactor created by quezadasergio 2026","Choose your teams","First choose Player 1, then Player 2","Player 1","Player 2","Choose a team","Continue","First half","Second half","Half time","GOAL!","Left: Q / A","Right: O / L","Match statistics","Full time","Goals","Possession","Ball touches","Replay match","Finish","wins the match!","The match ends in a draw"],
  es:["Idioma","Comenzar a jugar","Créditos","Atrás","Pong Reactor creado por quezadasergio 2026","Elige tus equipos","Primero elige al Jugador 1 y después al Jugador 2","Jugador 1","Jugador 2","Elige un equipo","Continuar","Primer tiempo","Segundo tiempo","Medio tiempo","¡GOL!","Izquierda: Q / A","Derecha: O / L","Estadísticas del partido","Final del partido","Goles","Posesión","Toques de balón","Repetir partido","Finalizar","¡gana el partido!","El partido termina en empate"],
  de:["Sprache","Spiel starten","Mitwirkende","Zurück","Pong Reactor erstellt von quezadasergio 2026","Wähle deine Teams","Wähle zuerst Spieler 1, dann Spieler 2","Spieler 1","Spieler 2","Team wählen","Weiter","Erste Halbzeit","Zweite Halbzeit","Halbzeit","TOR!","Links: Q / A","Rechts: O / L","Spielstatistik","Spielende","Tore","Ballbesitz","Ballkontakte","Nochmal spielen","Beenden","gewinnt das Spiel!","Das Spiel endet unentschieden"],
  fr:["Langue","Commencer à jouer","Crédits","Retour","Pong Reactor créé par quezadasergio 2026","Choisissez vos équipes","Choisissez d'abord le Joueur 1, puis le Joueur 2","Joueur 1","Joueur 2","Choisir une équipe","Continuer","Première mi-temps","Deuxième mi-temps","Mi-temps","BUT !","Gauche : Q / A","Droite : O / L","Statistiques du match","Fin du match","Buts","Possession","Touches de balle","Rejouer","Terminer","remporte le match !","Le match se termine par un nul"],
  it:["Lingua","Inizia a giocare","Crediti","Indietro","Pong Reactor creato da quezadasergio 2026","Scegli le squadre","Scegli prima il Giocatore 1, poi il Giocatore 2","Giocatore 1","Giocatore 2","Scegli una squadra","Continua","Primo tempo","Secondo tempo","Intervallo","GOL!","Sinistra: Q / A","Destra: O / L","Statistiche partita","Fine partita","Gol","Possesso","Tocchi di palla","Rigioca","Termina","vince la partita!","La partita finisce in parità"],
  pt:["Idioma","Começar a jogar","Créditos","Voltar","Pong Reactor criado por quezadasergio 2026","Escolha suas equipes","Primeiro escolha o Jogador 1, depois o Jogador 2","Jogador 1","Jogador 2","Escolha uma equipe","Continuar","Primeiro tempo","Segundo tempo","Intervalo","GOL!","Esquerda: Q / A","Direita: O / L","Estatísticas da partida","Fim de jogo","Gols","Posse","Toques na bola","Jogar novamente","Finalizar","vence a partida!","A partida termina empatada"],
  ja:["言語","ゲームを始める","クレジット","戻る","Pong Reactor 制作：quezadasergio 2026","チームを選択","プレイヤー1、次にプレイヤー2を選んでください","プレイヤー1","プレイヤー2","チームを選ぶ","続ける","前半","後半","ハーフタイム","ゴール！","左：Q / A","右：O / L","試合結果","試合終了","ゴール","ポゼッション","ボールタッチ","再試合","終了","の勝利！","引き分け"],
  zh:["语言","开始游戏","制作人员","返回","Pong Reactor 由 quezadasergio 于 2026 年创作","选择球队","先选择玩家 1，再选择玩家 2","玩家 1","玩家 2","选择球队","继续","上半场","下半场","中场休息","进球！","左侧：Q / A","右侧：O / L","比赛统计","比赛结束","进球","控球率","触球次数","重赛","结束","赢得比赛！","比赛以平局结束"],
  hi:["भाषा","खेलना शुरू करें","श्रेय","वापस","Pong Reactor quezadasergio द्वारा निर्मित 2026","अपनी टीमें चुनें","पहले खिलाड़ी 1, फिर खिलाड़ी 2 चुनें","खिलाड़ी 1","खिलाड़ी 2","टीम चुनें","जारी रखें","पहला हाफ","दूसरा हाफ","हाफ टाइम","गोल!","बायां: Q / A","दायां: O / L","मैच के आंकड़े","मैच समाप्त","गोल","पोज़ेशन","बॉल टच","फिर से खेलें","समाप्त","ने मैच जीता!","मैच ड्रॉ रहा"],
  ta:["மொழி","விளையாடத் தொடங்கு","நன்றி","பின்செல்","Pong Reactor உருவாக்கியவர் quezadasergio 2026","உங்கள் அணிகளைத் தேர்ந்தெடுக்கவும்","முதலில் வீரர் 1, பின்னர் வீரர் 2","வீரர் 1","வீரர் 2","அணியைத் தேர்வு செய்","தொடரவும்","முதல் பாதி","இரண்டாம் பாதி","இடைவேளை","கோல்!","இடது: Q / A","வலது: O / L","போட்டி புள்ளிவிவரங்கள்","போட்டி முடிந்தது","கோல்கள்","பந்துக் கட்டுப்பாடு","பந்து தொடுதல்கள்","மீண்டும் விளையாடு","முடி","போட்டியில் வெற்றி!","போட்டி சமனில் முடிந்தது"],
  ar:["اللغة","ابدأ اللعب","الاعتمادات","رجوع","Pong Reactor من إنشاء quezadasergio 2026","اختر فريقك","اختر اللاعب 1 أولاً، ثم اللاعب 2","اللاعب 1","اللاعب 2","اختر فريقاً","متابعة","الشوط الأول","الشوط الثاني","استراحة","هدف!","اليسار: Q / A","اليمين: O / L","إحصائيات المباراة","نهاية المباراة","الأهداف","الاستحواذ","لمسات الكرة","إعادة المباراة","إنهاء","يفوز بالمباراة!","تنتهي المباراة بالتعادل"],
  he:["שפה","התחלת משחק","קרדיטים","חזרה","Pong Reactor נוצר על ידי quezadasergio 2026","בחירת קבוצות","בחרו קודם שחקן 1, ואז שחקן 2","שחקן 1","שחקן 2","בחירת קבוצה","המשך","מחצית ראשונה","מחצית שנייה","מחצית","גול!","שמאל: Q / A","ימין: O / L","סטטיסטיקת משחק","סיום","שערים","החזקה בכדור","נגיעות בכדור","משחק חוזר","סיום","מנצחת במשחק!","המשחק מסתיים בתיקו"],
} as const;

const languages:[Lang,string,string][] = [
  ["en","English","EN"],["es","Español","ES"],["de","Deutsch","DE"],["fr","Français","FR"],
  ["it","Italiano","IT"],["pt","Português","PT"],["ja","日本語","JA"],["zh","中文","ZH"],
  ["hi","हिन्दी","HI"],["ta","தமிழ்","TA"],["ar","العربية","AR"],["he","עברית","HE"],
];
const rawTeams = [
["ARG","Argentina","🇦🇷","#75AADB"],["AUS","Australia","🇦🇺","#FFCD00"],["AUT","Austria","🇦🇹","#ED2939"],["BEL","Belgium","🇧🇪","#E30613"],
["BIH","Bosnia & Herzegovina","🇧🇦","#002395"],["BRA","Brazil","🇧🇷","#FFDF00"],["CAN","Canada","🇨🇦","#D80621"],["CPV","Cape Verde","🇨🇻","#003893"],
["COL","Colombia","🇨🇴","#FCD116"],["CUW","Curaçao","🇨🇼","#0B5AA6"],["CIV","Côte d’Ivoire","🇨🇮","#F77F00"],["CRO","Croatia","🇭🇷","#E31B23"],
["CZE","Czechia","🇨🇿","#D7141A"],["COD","DR Congo","🇨🇩","#007FFF"],["ECU","Ecuador","🇪🇨","#FFD100"],["EGY","Egypt","🇪🇬","#CE1126"],
["ENG","England","🏴","#F2F2F2"],["FRA","France","🇫🇷","#1A2D5A"],["GER","Germany","🇩🇪","#F5F5F5"],["GHA","Ghana","🇬🇭","#FCD116"],
["HAI","Haiti","🇭🇹","#00209F"],["IRN","IR Iran","🇮🇷","#FFFFFF"],["IRQ","Iraq","🇮🇶","#017B3D"],["ALG","Algeria","🇩🇿","#006633"],
["JPN","Japan","🇯🇵","#1D294D"],["JOR","Jordan","🇯🇴","#CE1126"],["KOR","Korea Republic","🇰🇷","#E51B23"],["MEX","Mexico","🇲🇽","#006847"],
["MAR","Morocco","🇲🇦","#C1272D"],["NED","Netherlands","🇳🇱","#F36C21"],["NZL","New Zealand","🇳🇿","#111111"],["NOR","Norway","🇳🇴","#BA0C2F"],
["PAN","Panama","🇵🇦","#DA121A"],["PAR","Paraguay","🇵🇾","#D52B1E"],["POR","Portugal","🇵🇹","#C8102E"],["QAT","Qatar","🇶🇦","#8A1538"],
["KSA","Saudi Arabia","🇸🇦","#006C35"],["SCO","Scotland","🏴","#003078"],["SEN","Senegal","🇸🇳","#00853F"],["RSA","South Africa","🇿🇦","#FFB81C"],
["ESP","Spain","🇪🇸","#C60B1E"],["SWE","Sweden","🇸🇪","#FFCD00"],["SUI","Switzerland","🇨🇭","#D52B1E"],["TUN","Tunisia","🇹🇳","#E70013"],
["TUR","Türkiye","🇹🇷","#E30A17"],["URU","Uruguay","🇺🇾","#5BC0EB"],["USA","USA","🇺🇸","#1A2D5A"],["UZB","Uzbekistan","🇺🇿","#0099B5"],
] as const;
const teams:Team[] = rawTeams.map(([code,name,flag,color])=>({code,name,flag,color}));

function Logo({small=false}:{small?:boolean}) {
  return <div className={`logo ${small?"small":""}`}><div className="atom"><i/><i/><b/></div><div><span>PONG</span><strong>REACTOR</strong></div></div>;
}
const Arrow=({right=false}:{right?:boolean})=><span className="arrow">{right?"→":"←"}</span>;
const Badge=({team}:{team:Team})=><span className="badge"><span>{team.flag}</span>{team.name}</span>;

function Home({lang,setLang,go}:{lang:Lang;setLang:(l:Lang)=>void;go:(s:Screen)=>void}) {
  const t=copy[lang], [open,setOpen]=useState(false), current=languages.find(x=>x[0]===lang)!;
  return <main className="home"><section className="brand-panel"><div className="rings"/><Logo/><small>PONG · FOOTBALL · REACT</small></section><section className="action-panel">
    <div className="lang-wrap"><button className="lang-btn" onClick={()=>setOpen(!open)} aria-label={t[0]}>◎ <b>{current[2]}</b>⌄</button>{open&&<div className="lang-menu">{languages.map(x=><button className={x[0]===lang?"active":""} key={x[0]} onClick={()=>{setLang(x[0]);setOpen(false)}}>{x[1]}<small>{x[2]}</small></button>)}</div>}</div>
    <div className="main-actions"><em>2026 EDITION</em><button className="primary hero" onClick={()=>go("teams")}>{t[1]}<Arrow right/></button><button className="link-btn" onClick={()=>go("credits")}>{t[2]} ↗</button></div><div className="ghost">26</div>
  </section></main>;
}

function Credits({lang,go}:{lang:Lang;go:(s:Screen)=>void}) {
  const t=copy[lang],guide=CREDIT_GUIDES[lang]; return <main className="credits"><section><button className="back" onClick={()=>go("home")}><Arrow/> {t[3]}</button><div className="credit-content"><div className="quick-guide"><em>{guide.title}</em><h1>{guide.title}</h1><ol>{guide.steps.map((step,index)=><li key={step}><span>{String(index+1).padStart(2,"0")}</span><p>{step}</p></li>)}</ol></div><div className="credit-signature"><i className="rule"/><p>{t[4]}</p><small>DESIGNED FOR THE BEAUTIFUL GAME</small></div></div></section><aside><div className="rings"/><Logo/></aside></main>;
}

function SelectTeams({lang,selected,setSelected,go}:{lang:Lang;selected:[Team|null,Team|null];setSelected:(s:[Team|null,Team|null])=>void;go:(s:Screen)=>void}) {
  const t=copy[lang];
  const choose=(team:Team)=>{if(!selected[0])setSelected([team,null]);else if(!selected[1]&&selected[0].code!==team.code)setSelected([selected[0],team]);else if(selected[0].code===team.code)setSelected([null,selected[1]]);else if(selected[1]?.code===team.code)setSelected([selected[0],null])};
  return <main className="select"><header><Logo small/><div><em>48 TEAMS · 1 MATCH</em><h1>{t[5]}</h1><p>{t[6]}</p></div><div className="chosen"><div><small>{t[7]}</small>{selected[0]?<Badge team={selected[0]}/>:t[9]}</div><b>VS</b><div><small>{t[8]}</small>{selected[1]?<Badge team={selected[1]}/>:t[9]}</div></div></header>
    <section className="team-grid">{teams.map(team=>{const p=selected[0]?.code===team.code?1:selected[1]?.code===team.code?2:0;return <button key={team.code} className={p?"picked":""} disabled={p===1&&!selected[1]} onClick={()=>choose(team)} style={{"--team":team.color} as React.CSSProperties}><span>{team.flag}</span><b>{team.name}</b><small>{team.code}</small>{p>0&&<i>P{p}</i>}</button>})}</section>
    <footer><button className="secondary" onClick={()=>{setSelected([null,null]);go("home")}}><Arrow/> {t[3]}</button><span>{selected.filter(Boolean).length} / 2</span><button className="primary" disabled={!selected[0]||!selected[1]} onClick={()=>go("game")}>{t[10]} <Arrow right/></button></footer>
  </main>;
}

function Game({lang,teams,onFinish}:{lang:Lang;teams:[Team,Team];onFinish:(s:Stats)=>void}) {
  const canvas=useRef<HTMLCanvasElement>(null),frame=useRef(0),started=useRef(0),paused=useRef(0),pauseAt=useRef(0),half=useRef(false),done=useRef(false),keys=useRef(new Set<string>()),stats=useRef<Stats>({score:[0,0],possession:[0,0],touches:[0,0],goals:[]}),lastTouch=useRef<{side:0|1;player:string}|null>(null);
  const formationRefs=useRef<[number,number]>([0,0]),state=useRef({w:1000,h:500,leftShift:0,rightShift:0,x:500,y:250,vx:390,vy:150,last:0});
  const [score,setScore]=useState<[number,number]>([0,0]),[minute,setMinute]=useState(0),[message,setMessage]=useState(""),[party,setParty]=useState(false),[formationDisplay,setFormationDisplay]=useState<[number,number]>([0,0]),[goalAnnouncement,setGoalAnnouncement]=useState<GoalEvent|null>(null),t=copy[lang];
  const pause=useCallback((msg:string,ms:number,celebrate=false,onResume?:()=>void)=>{setMessage(msg);setParty(celebrate);pauseAt.current=performance.now();setTimeout(()=>{paused.current+=performance.now()-pauseAt.current;pauseAt.current=0;setMessage("");setParty(false);state.current.last=performance.now();onResume?.()},ms)},[]);

  useEffect(()=>{
    const cycleFormation=(side:0|1,direction:number)=>{
      const next=(formationRefs.current[side]+direction+FORMATIONS.length)%FORMATIONS.length;
      formationRefs.current[side]=next;
      if(side===0)state.current.leftShift=clampShift(state.current.leftShift,next,state.current.h);
      else state.current.rightShift=clampShift(state.current.rightShift,next,state.current.h);
      setFormationDisplay([...formationRefs.current] as [number,number]);
    };
    const down=(e:KeyboardEvent)=>{
      const key=e.key.toLowerCase();
      if("qaolwsik".includes(key))e.preventDefault();
      keys.current.add(key);
      if(!e.repeat){
        if(key==="w")cycleFormation(0,-1);
        if(key==="s")cycleFormation(0,1);
        if(key==="i")cycleFormation(1,-1);
        if(key==="k")cycleFormation(1,1);
      }
    };
    const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());
    addEventListener("keydown",down);addEventListener("keyup",up);
    return()=>{removeEventListener("keydown",down);removeEventListener("keyup",up)};
  },[]);

  useEffect(()=>{
    const el=canvas.current;if(!el)return;const c=el.getContext("2d");if(!c)return;const MATCH=180000,R=10;
    const rosters:[string[],string[]]=[ROSTERS[teams[0].code],ROSTERS[teams[1].code]];
    const playerColors:[string,string]=[teams[0].color,colorsAreSimilar(teams[0].color,teams[1].color)?AWAY_COLORS[teams[1].code]:teams[1].color];
    started.current=performance.now();state.current.last=started.current;
    const serve=(dir:number)=>{const s=state.current;s.x=s.w/2;s.y=s.h/2;s.vx=dir*(350+Math.random()*60);s.vy=Math.random()*260-130||100;lastTouch.current=null};
    const getPlayers=()=>{
      const s=state.current;
      return [
        ...formationPlayers(0,formationRefs.current[0],s.leftShift,s.w,s.h,rosters[0]),
        ...formationPlayers(1,formationRefs.current[1],s.rightShift,s.w,s.h,rosters[1]),
      ];
    };
    const resize=()=>{const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),s=state.current;el.width=r.width*d;el.height=r.height*d;s.w=r.width;s.h=r.height;s.leftShift=clampShift(s.leftShift,formationRefs.current[0],s.h);s.rightShift=clampShift(s.rightShift,formationRefs.current[1],s.h);c.setTransform(d,0,0,d,0,0)};
    resize();addEventListener("resize",resize);
    const draw=()=>{const s=state.current;c.clearRect(0,0,s.w,s.h);c.fillStyle="#014b43";c.fillRect(0,0,s.w,s.h);for(let i=0;i<10;i+=2){c.fillStyle="rgba(9,144,120,.1)";c.fillRect(i*s.w/10,0,s.w/10,s.h)}c.strokeStyle="rgba(249,236,229,.8)";c.lineWidth=2;c.beginPath();c.moveTo(s.w/2,0);c.lineTo(s.w/2,s.h);c.stroke();c.beginPath();c.arc(s.w/2,s.h/2,Math.min(s.w,s.h)*.15,0,Math.PI*2);c.stroke();c.fillStyle="#f9ece5";c.fillRect(0,0,s.w,8);c.fillRect(0,s.h-8,s.w,8);c.shadowBlur=10;c.shadowColor="#001";for(const player of getPlayers()){const color=playerColors[player.side];c.fillStyle=color;c.fillRect(player.x,player.y,player.w,player.h);c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=1;c.strokeRect(player.x+.5,player.y+.5,player.w-1,player.h-1);c.save();c.shadowBlur=0;c.translate(player.x+player.w/2,player.y+player.h/2);c.rotate(-Math.PI/2);c.fillStyle=readableText(color);c.font="700 6.5px Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(shortPlayerName(player.name).slice(0,12),0,0,PLAYER_HEIGHT-4);c.restore()}c.shadowBlur=18;c.shadowColor="#fff";c.fillStyle="#fff";c.beginPath();c.arc(s.x,s.y,R,0,Math.PI*2);c.fill();c.shadowBlur=0};
    const collide=()=>{
      const s=state.current;
      for(const player of getPlayers()){
        const closestX=Math.max(player.x,Math.min(s.x,player.x+player.w)),closestY=Math.max(player.y,Math.min(s.y,player.y+player.h)),dx=s.x-closestX,dy=s.y-closestY;
        if(dx*dx+dy*dy>R*R)continue;
        const centerX=player.x+player.w/2,centerY=player.y+player.h/2,normalizedX=Math.abs((s.x-centerX)/(player.w/2+R)),normalizedY=Math.abs((s.y-centerY)/(player.h/2+R));
        if(normalizedX>=normalizedY){
          const direction=s.x<centerX?-1:1;
          s.vx=direction*Math.min(Math.max(Math.abs(s.vx)*1.035,350),700);
          s.vy+=((s.y-centerY)/(player.h/2))*105;
          s.x=direction<0?player.x-R-1:player.x+player.w+R+1;
        }else{
          const direction=s.y<centerY?-1:1;
          s.vy=direction*Math.max(Math.abs(s.vy),170);
          s.y=direction<0?player.y-R-1:player.y+player.h+R+1;
        }
        stats.current.touches[player.side]++;
        lastTouch.current={side:player.side,player:player.name};
        return;
      }
    };
    const loop=(now:number)=>{const s=state.current,dt=Math.min((now-s.last)/1000,.03);s.last=now;const elapsed=now-started.current-paused.current-(pauseAt.current?now-pauseAt.current:0);setMinute(Math.min(90,Math.floor(elapsed/MATCH*90)));
      if(elapsed>=MATCH&&!done.current){done.current=true;const total=stats.current.possession[0]+stats.current.possession[1]||1;onFinish({score:stats.current.score,possession:[Math.round(stats.current.possession[0]/total*100),Math.round(stats.current.possession[1]/total*100)],touches:stats.current.touches,goals:stats.current.goals});return}
      if(elapsed>=MATCH/2&&!half.current&&!pauseAt.current){
        half.current=true;
        pause(t[13],4400,false,()=>{
          const currentScore=stats.current.score;
          const direction=currentScore[0]>currentScore[1]?-1:currentScore[1]>currentScore[0]?1:Math.random()<.5?-1:1;
          state.current.leftShift=0;
          state.current.rightShift=0;
          serve(direction);
        });
      }
      if(!pauseAt.current){const speed=Math.max(230,s.h*.55),leftDirection=(keys.current.has("q")?-1:0)+(keys.current.has("a")?1:0),rightDirection=(keys.current.has("o")?-1:0)+(keys.current.has("l")?1:0);s.leftShift=clampShift(s.leftShift+leftDirection*speed*dt,formationRefs.current[0],s.h);s.rightShift=clampShift(s.rightShift+rightDirection*speed*dt,formationRefs.current[1],s.h);s.x+=s.vx*dt;s.y+=s.vy*dt;stats.current.possession[s.x<s.w/2?0:1]+=dt;
        if(s.y-R<=8||s.y+R>=s.h-8){s.vy*=-1;s.y=Math.max(18,Math.min(s.h-18,s.y))}
        collide();
        if(s.x<-R||s.x>s.w+R){const scorer=(s.x<0?1:0) as 0|1,goalMinute=Math.max(1,Math.min(90,Math.ceil(elapsed/MATCH*90))),ownGoal=Boolean(lastTouch.current&&lastTouch.current.side!==scorer),player=lastTouch.current?.player||rosters[scorer][9],goalEvent:GoalEvent={side:scorer,player,minute:goalMinute,ownGoal};stats.current.score[scorer]++;stats.current.goals.push(goalEvent);setScore([...stats.current.score] as [number,number]);s.leftShift=0;s.rightShift=0;setGoalAnnouncement(goalEvent);serve(scorer===0?-1:1);pause(t[14],1800,true,()=>setGoalAnnouncement(null))}
      }draw();frame.current=requestAnimationFrame(loop)};
    frame.current=requestAnimationFrame(loop);return()=>{removeEventListener("resize",resize);cancelAnimationFrame(frame.current)}
  },[onFinish,pause,t,teams]);
  return <main className="game"><section className="pitch"><canvas ref={canvas}/><div className="pitch-label left">{teams[0].flag} {teams[0].code} · {FORMATIONS[formationDisplay[0]].name}</div><div className="pitch-label right">{FORMATIONS[formationDisplay[1]].name} · {teams[1].code} {teams[1].flag}</div>{message&&<div className="overlay">{party&&<div className="confetti">{Array.from({length:30},(_,i)=><i key={i}/>)}</div>}<b>{message}</b></div>}</section>
    <section className="scoreboard"><div className="score-team"><Badge team={teams[0]}/><strong>{score[0]}</strong><small>{t[15]} · W / S: {FORMATIONS[formationDisplay[0]].name}</small></div><div className="clock">{goalAnnouncement?<div className="goal-credit"><small>{goalAnnouncement.ownGoal?GOAL_LABELS[lang].ownGoal:GOAL_LABELS[lang].goal}</small><strong>{goalAnnouncement.player}</strong><time>{goalAnnouncement.minute}&apos;</time></div>:<><small>{minute<45?t[11]:t[12]}</small><time>{String(minute).padStart(2,"0")}:00</time><i><b style={{width:`${minute/90*100}%`}}/></i></>}</div><div className="score-team away"><strong>{score[1]}</strong><Badge team={teams[1]}/><small>{t[16]} · I / K: {FORMATIONS[formationDisplay[1]].name}</small></div></section>
  </main>;
}

function Results({lang,teams,stats,replay,finish}:{lang:Lang;teams:[Team,Team];stats:Stats;replay:()=>void;finish:()=>void}) {
  const t=copy[lang],winner=stats.score[0]===stats.score[1]?null:stats.score[0]>stats.score[1]?teams[0]:teams[1];
  return <main className="results"><header><Logo small/><em>{t[18]}</em></header><section className="final"><div><span>{teams[0].flag}</span><h2>{teams[0].name}</h2></div><p><b>{stats.score[0]}</b>—<b>{stats.score[1]}</b></p><div><span>{teams[1].flag}</span><h2>{teams[1].name}</h2></div></section><h3>{winner?`${winner.flag} ${winner.name} ${t[24]}`:t[25]}</h3>
    <section className="stats"><h1>{t[17]}</h1><div><b>{stats.score[0]}</b><span>{t[19]}</span><b>{stats.score[1]}</b></div><div><b>{stats.possession[0]}%</b><span>{t[20]}<i><strong style={{width:`${stats.possession[0]}%`}}/></i></span><b>{stats.possession[1]}%</b></div><div><b>{stats.touches[0]}</b><span>{t[21]}</span><b>{stats.touches[1]}</b></div></section>
    <section className="goal-timeline"><h2>{t[19]}</h2><div>{([0,1] as const).map(side=><article key={side}><h3>{teams[side].flag} {teams[side].name}</h3>{stats.goals.filter(goal=>goal.side===side).map((goal,index)=><p key={`${goal.player}-${goal.minute}-${index}`}><strong>{goal.ownGoal?`${GOAL_LABELS[lang].ownGoal}: ${goal.player}`:goal.player}</strong><time>{goal.minute}&apos;</time></p>)}{!stats.goals.some(goal=>goal.side===side)&&<p className="no-goals">—</p>}</article>)}</div></section>
    <footer><button className="secondary" onClick={replay}>↻ {t[22]}</button><button className="primary" onClick={finish}>{t[23]} <Arrow right/></button></footer>
  </main>;
}

export default function PongApp(){
  const [screen,setScreen]=useState<Screen>("home"),[lang,setLang]=useState<Lang>("en"),[selected,setSelected]=useState<[Team|null,Team|null]>([null,null]),[stats,setStats]=useState<Stats>({score:[0,0],possession:[50,50],touches:[0,0],goals:[]}),[gameKey,setGameKey]=useState(0);
  const rtl=lang==="ar"||lang==="he";
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=rtl?"rtl":"ltr"},[lang,rtl]);
  const finishGame=useCallback((s:Stats)=>{setStats(s);setScreen("results")},[]);
  const matchTeams=selected as [Team,Team];
  return <div dir={rtl?"rtl":"ltr"}>
    {screen==="home"&&<Home lang={lang} setLang={setLang} go={setScreen}/>}
    {screen==="credits"&&<Credits lang={lang} go={setScreen}/>}
    {screen==="teams"&&<SelectTeams lang={lang} selected={selected} setSelected={setSelected} go={setScreen}/>}
    {screen==="game"&&selected[0]&&selected[1]&&<Game key={gameKey} lang={lang} teams={matchTeams} onFinish={finishGame}/>}
    {screen==="results"&&selected[0]&&selected[1]&&<Results lang={lang} teams={matchTeams} stats={stats} replay={()=>{setGameKey(k=>k+1);setScreen("game")}} finish={()=>{setSelected([null,null]);setScreen("home")}}/>}
  </div>;
}
