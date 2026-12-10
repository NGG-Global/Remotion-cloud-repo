import type React from "react";
import type { Enter, Exit } from "../../gacy/engine/shot";
import { JACK_KID } from "../cast";
import * as A from "../shots/Aftermath";
import * as EB from "../shots/Bar";
import * as Fm from "../shots/Farm";
import * as I from "../shots/Intro";
import { ClassShot } from "../shots/Lesson";
import * as T from "../shots/Trip";
import * as U from "../shots/Underground";
import { mk } from "../shots/common";
import { JACK_DIRTY, JACK_TRIP, STEVE, local } from "./cast";
import * as B from "./shots/Barn";
import * as Ce from "./shots/Cellar";
import * as C from "./shots/Colorado";
import * as Cr from "./shots/Crawl";
import * as G from "./shots/GasStation";
import * as Gr from "./shots/Grove";
import * as H from "./shots/Home";
import * as R from "./shots/Road";

export const FPS = 24;
/** The narration, decoded: 2159.909 s. */
export const AUDIO_SECONDS = 2159.909;
export const TOTAL_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);

export type Shot = {
  readonly id: string;
  /** Seconds into the narration. */
  readonly at: number;
  readonly C: React.FC;
  readonly enter?: Enter;
  readonly exit?: Exit;
};

export const D = (s: number): Enter => ({ kind: "dissolve", s });

// ----------------------------------------------------------- reusable shots

type Lamp = "torch" | "slits" | "none" | "moon";
const RING = [STEVE, local(1), local(2), local(3), local(4)];
const lap = (frame: "wide" | "medium" | "close", mood: "plain" | "smirk" | "grave" = "plain") => mk(I.Laptop, { frame, mood, drink: true });
const gas = (spot: G.GasSpot, mood: G.LadyMood, jackTalks = false) => mk(G.GasInside, { spot, mood, jackTalks });
const car = (tod: R.Tod, beat: R.InBeat, land: "mountains" | "plains" | "trees" = "plains", driver: "jack" | "steve" = "jack") => mk(R.CarInside, { tod, beat, land, driver });
const road = (leg: R.Leg, tod: R.Tod) => mk(R.RoadDrive, { leg, tod });
const town = (beat: R.TownBeat) => mk(R.TownStreet, { beat });
const bar = (spot: C.BarSpot) => mk(C.LocalsBar, { spot });
const ext = (beat: B.ExtBeat) => mk(B.BarnExt, { beat });
const ins = (beat: B.InBeat) => mk(B.BarnInside, { beat });
const out = (beat: B.OutBeat) => mk(B.Outside, { beat });
const cel = (beat: Ce.CellarBeat) => mk(Ce.Cellar, { beat });
const hole = (beat: Ce.HoleBeat) => mk(Ce.HoleView, { beat });
const face = (mood: Ce.FaceMood, lightFrom: Lamp = "torch") => mk(Ce.DarkFace, { mood, lightFrom, look: JACK_TRIP });
const dface = (mood: Ce.FaceMood, lightFrom: Lamp = "slits") => mk(Ce.DarkFace, { mood, lightFrom, look: JACK_DIRTY });
const side = (beat: Cr.SideBeat) => mk(Cr.CrawlSide, { beat });
const crawl = (beat: Cr.CrawlBeat) => mk(Cr.Crawl, { beat });
const kid = (beat: Cr.KidBeat) => mk(Cr.TunnelChild, { beat });
const close = (beat: Cr.CloseBeat) => mk(Cr.ChildClose, { beat });
const door = (beat: Cr.OldDoorBeat) => mk(Cr.OldDoor, { beat });
const grove = (beat: Gr.GroveBeat) => mk(Gr.Grove, { beat });
const camp = (teller: typeof JACK_TRIP, ring: readonly (typeof JACK_TRIP)[], frame: "wide" | "close") => mk(I.CampfireCircle, { teller, ring, frame });
const STORY = mk(ClassShot, { mode: "candle", frame: "wide", mays: "desk" });
const STORY_DESK = mk(ClassShot, { mode: "candle", frame: "desk", mays: "desk" });
const MAZE = mk(T.FieldMaze, { car: H.STEVE_CAR });
const POUR = mk(H.Nightcap, { beat: "pour" });

type Row = readonly [number, string, React.FC, Enter?, Exit?];

/**
 * Every cut sits in a pause of the voice (transcripts/cuts.txt holds the
 * pause midpoints). Grouped by the narration's movements. No on-screen
 * text anywhere, the closing call to action included.
 */
const ROWS: readonly Row[] = [
  // --- the narrator, a drink beside the laptop
  [0.0, "nightcap", POUR, { kind: "fromBlack", s: 2.0 }],
  [5.5, "lap-wide", lap("wide"), D(0.8)],
  [9.29, "lap-med", lap("medium")],
  [11.7, "hospital", mk(EB.Hospital, { frame: "wide" }), D(0.6)],
  [15.79, "hospital-family", mk(EB.Hospital, { frame: "family" })],
  [19.62, "bar-memory", mk(EB.Bar, { frame: "two", mays: "drunk", jack: "listen", friends: "none", late: true }), D(0.6)],
  [25.43, "gave-up", lap("close", "grave"), D(0.5)],
  // --- graduation, the money, Steve, the road west
  [27.94, "graduation", mk(H.Graduation, {}), D(0.8)],
  [32.44, "campus", mk(A.Campus, { jack: true })],
  [38.91, "savings", mk(H.CarLoad, { beat: "money" })],
  [44.81, "meet-steve", mk(H.CarLoad, { beat: "meet" })],
  [49.14, "pack", mk(H.CarLoad, { beat: "load" })],
  [51.86, "rockies", road("rockies", "day")],
  [53.6, "littleton", mk(C.Vista, { beat: "kid" }), D(0.6)],
  [59.5, "lookout", mk(C.Vista, { beat: "lookout" }), D(0.5)],
  [62.72, "trip-good", car("day", "laugh", "mountains", "steve")],
  // --- Estes Park
  [64.53, "cabin", mk(C.Cabin, { beat: "day" }), D(0.6)],
  [70.09, "hike", mk(C.Vista, { beat: "hike" })],
  [77.41, "cabin-load", mk(C.Cabin, { beat: "load" })],
  // --- the locals
  [83.29, "bar-wide", bar("wide"), D(0.6)],
  [87.77, "bar-table", bar("table")],
  [93.38, "bar-pay", bar("pay")],
  [98.65, "bar-late", bar("wide")],
  [102.52, "bar-ask", bar("ask")],
  [104.3, "bar-invite", bar("invite")],
  [109.24, "follow", road("follow", "night")],
  // --- the party, the campfire, the story told straight
  [114.69, "party", camp(local(1), [JACK_TRIP, STEVE, local(2), local(3)], "wide"), D(0.8)],
  [121.08, "ghost-stories", camp(local(3), [JACK_TRIP, STEVE, local(1), local(2)], "close")],
  [125.33, "attention-kid", mk(I.Sleepover, { teller: JACK_KID, acting: true }), D(0.5)],
  [130.17, "encouraged", camp(JACK_TRIP, RING.slice(0, 4), "wide"), D(0.5)],
  [131.8, "jack-tells", camp(JACK_TRIP, RING.slice(0, 4), "close")],
  [136.98, "the-showers", STORY, D(0.8)],
  [139.84, "every-time", camp(JACK_TRIP, RING.slice(1, 5), "close"), D(0.5)],
  [143.55, "embellished", mk(I.WhisperChain, {})],
  [148.44, "exactly", STORY_DESK, D(0.6)],
  [156.68, "favourite", camp(JACK_TRIP, RING.slice(0, 4), "wide"), D(0.6)],
  // --- five in the morning: Steve's idea
  [162.47, "dawn-drive", car("dawn", "quiet", "mountains"), D(0.8)],
  [167.53, "steve-asks", car("dawn", "steve", "mountains")],
  [169.14, "told-him", mk(ClassShot, { mode: "day", mays: "onDesk", beat: "laugh" }), D(0.5)],
  [175.4, "suggests", car("dawn", "steve", "mountains"), D(0.5)],
  [180.15, "not-keen", car("dawn", "think", "mountains")],
  [183.11, "wander", MAZE, D(0.5)],
  [191.76, "days-later", mk(C.Cabin, { beat: "porch" }), D(0.6)],
  [197.63, "one-chance", mk(C.Cabin, { beat: "dusk" })],
  [203.61, "back-of-mind", mk(ClassShot, { mode: "day", mays: "board", beat: "grin", frame: "jack" }), D(0.5)],
  [205.81, "tribute", mk(ClassShot, { mode: "day", mays: "board", beat: "rapt", frame: "wide" })],
  [208.81, "writer", lap("medium"), D(0.5)],
  [212.79, "long-drive", road("plains", "day"), D(0.6)],
  [220.58, "hell-on-earth", mk(T.HeadlightRoad, { reach: 0.3 }), D(0.5)],
  // --- Broken Bow
  [224.99, "motel", mk(R.MotelCar, { beat: "arrive", tod: "dusk" }), D(0.6)],
  [228.09, "every-day", MAZE],
  [232.41, "outside-town", road("corn", "day")],
  [236.64, "not-specific", car("day", "think")],
  [239.22, "ask-town", town("ask"), D(0.5)],
  [242.79, "explain", town("shrug")],
  [246.86, "eye-rolls", town("eyeroll")],
  // --- the woman at the gas station
  [250.7, "gas-arrive", mk(G.GasExt, { beat: "arrive" }), D(0.6)],
  [253.91, "gas-wide", gas("wide", "smile")],
  [257.5, "lady", gas("lady", "smile")],
  [267.12, "steve-pays", gas("steve", "talk")],
  [270.0, "plate", gas("plate", "talk")],
  [274.91, "chat", gas("two", "talk")],
  [281.11, "tell-her", gas("jack", "talk", true)],
  [286.22, "blank", gas("lady", "puzzled")],
  [288.93, "mays-name", STORY_DESK, D(0.5)],
  [294.75, "describe", gas("jack", "puzzled", true), D(0.5)],
  [298.82, "interrupts", gas("lady", "serious")],
  [301.5, "tone", gas("jack", "serious")],
  [304.16, "curt", gas("two", "speak")],
  [310.0, "people-here", gas("lady", "speak")],
  [314.97, "long-ago", gas("steve", "speak")],
  [318.07, "cheerful-again", gas("lady", "forced")],
  [322.38, "restroom", gas("wide", "leave")],
  // --- silence in the car; Steve's theory
  [327.95, "walk-out", mk(G.GasExt, { beat: "walkout" })],
  [331.18, "thinking", car("day", "quiet")],
  [333.88, "not-angry", mk(G.GasExt, { beat: "window" })],
  [336.56, "no-more", car("day", "think")],
  [340.67, "to-motel", road("plains", "dusk"), D(0.5)],
  [345.06, "theory", car("dusk", "steve")],
  [357.63, "scare-them", car("dusk", "laugh")],
  [360.69, "kept-driving", road("plains", "dusk")],
  [363.1, "didnt-fit", car("dusk", "think")],
  [366.24, "local-legend", town("wide"), D(0.5)],
  [368.92, "nobody-knew", town("shrug")],
  [372.07, "put-aside", mk(R.MotelCar, { beat: "parked", tod: "night" }), D(0.5)],
  [376.9, "not-afraid", car("day", "laugh", "plains", "steve"), D(0.6)],
  [379.59, "treasure-hunt", MAZE],
  [384.41, "nice-ending", road("corn", "day")],
  [388.62, "tourists", car("day", "look", "plains", "steve")],
  [394.31, "small-hope", road("plains", "day")],
  [400.22, "day-off", town("dayoff"), D(0.6)],
  [404.37, "not-so-bad", mk(R.RoadDrive, { leg: "corn", tod: "day", slow: true }), D(0.5)],
  [407.8, "not-exciting", mk(R.MotelCar, { beat: "back", tod: "day" })],
  [410.82, "bar-day-off", bar("dayoff"), D(0.5)],
  [416.23, "back-roads", road("gravel", "day"), D(0.6)],
  [420.47, "not-the-highway", car("day", "jack", "plains", "steve")],
  [424.38, "gravel-detail", STORY_DESK, D(0.5)],
  [428.29, "gravel-search", road("gravel", "day"), D(0.5)],
  [430.4, "all-gravel", MAZE],
  // --- the grove
  [436.89, "grove", grove("oasis"), D(0.8)],
  [441.52, "loosely", grove("approach")],
  [444.45, "oasis", grove("edge")],
  [448.15, "dense", grove("inside")],
  [453.0, "sunset", grove("dusk")],
  [455.15, "agreed", car("dusk", "look", "trees")],
  [463.66, "old-path", grove("approach")],
  [468.73, "drive-it", grove("inside")],
  [470.61, "rockies-car", car("dusk", "laugh", "trees")],
  [477.11, "slowly", grove("dusk")],
  [480.05, "watch-branches", car("dusk", "look", "trees")],
  [486.2, "sun-gone", grove("night"), D(0.6)],
  [491.81, "night-came", car("night", "quiet", "trees")],
  [495.86, "right-place", car("night", "think", "trees")],
  [500.1, "kept-going", grove("night")],
  [503.91, "light-beams", grove("branches")],
  [510.28, "grabbing", grove("grab")],
  [514.78, "as-mays-said", mk(T.ForestPass, { reach: 1.1 }), D(0.4)],
  [517.88, "eyes-invented", mk(T.HeadlightRoad, { reach: 0.9, eyes: 1 })],
  [523.33, "rabbit", grove("rabbit"), D(0.5)],
  [528.35, "no-marks", grove("rabbitClose")],
  [536.62, "long-dark", grove("night")],
  [541.97, "move-branches", grove("branches")],
  [547.03, "before-exit", car("night", "look", "trees")],
  [549.39, "dead-tree", grove("deadtree")],
  [554.55, "high-beams", grove("highbeams")],
  // --- the shed
  [560.33, "fifteen-metres", ext("reveal")],
  [568.79, "stood-there", ext("building")],
  [577.42, "not-typical", car("night", "look", "trees")],
  [585.92, "warehouse", ext("reveal")],
  [594.66, "through-bushes", ext("approach")],
  [600.74, "bare-strip", ext("bare")],
  [612.86, "sliding-door", ext("door")],
  [617.63, "steve-torches", ext("steve")],
  [626.02, "half-laugh", ext("laugh")],
  [629.39, "small-torch", mk(Ce.TorchOff, { offAt: 99 })],
  [638.42, "torch-mouth", ext("mouth")],
  [642.48, "pull", ext("pull")],
  [649.36, "one-two-three", ext("count")],
  [657.94, "slide", ext("slide")],
  [667.34, "slam", ext("slam")],
  [672.22, "steve-follows", ext("steveIn")],
  // --- inside: nothing
  [676.68, "empty", ins("empty"), D(0.5)],
  [681.7, "enter", ins("enter")],
  [691.46, "no-bottles", ins("floor")],
  [700.55, "big-space", ins("empty")],
  [714.61, "steve-deeper", ins("wander")],
  [719.15, "remembered", ins("remember")],
  [725.03, "silo", mk(Fm.Clearing, { beat: "silo" }), D(0.4)],
  [727.61, "ran-out", ins("runout")],
  [733.04, "searching", ext("search")],
  [738.74, "nothing", ext("nothing")],
  [744.38, "only-bushes", ext("bushes")],
  [751.98, "back-inside", ins("back")],
  [755.9, "a-shower-head", ins("steve")],
  [767.6, "his-excitement", ins("remember")],
  [775.92, "strange-yes", ins("empty")],
  [782.06, "not-the-place", ins("wander")],
  [788.59, "dude", ins("tell")],
  [795.32, "deflated", ins("deflate")],
  [803.69, "pat", ins("pat")],
  [811.16, "old-habits", ins("tell")],
  [814.05, "laughed", ins("laugh")],
  [820.59, "photos", ins("tell")],
  [824.95, "camera", ins("cameraRun")],
  [831.29, "alone", ins("alone")],
  [841.75, "silence", ext("night"), D(0.5)],
  [849.61, "deeper", ins("deeper"), D(0.5)],
  [861.02, "hollow", ins("floor")],
  [866.55, "stomp", ins("stomp")],
  [877.07, "inspect", ins("inspect")],
  [886.67, "hidden-door", ins("floor")],
  [891.93, "call-steve", ins("call")],
  [899.89, "hop", ins("hop")],
  [908.77, "collapse", ins("collapse")],
  [911.55, "falling", hole("fall")],
  // --- the cellar: waking, Steve at the hole
  [924.15, "out-cold", cel("wake"), { kind: "fromBlack", s: 1.5 }],
  [931.88, "bright-light", mk(Ce.WhiteLight, { kind: "bloom" }), D(0.6)],
  [935.7, "the-tunnel", mk(Ce.WhiteLight, { kind: "tunnel" })],
  [940.39, "really-jack", mk(Ce.WhiteLight, { kind: "recede" })],
  [947.79, "steve-voice", hole("glare"), D(0.6)],
  [953.94, "can-you-hear", hole("talk")],
  [960.83, "lifted-head", cel("lift")],
  [964.77, "head-pain", face("pain", "moon")],
  [967.09, "knee", cel("knee")],
  [971.06, "concussion", face("dazed", "moon")],
  [976.84, "found-torch", cel("find")],
  [983.45, "im-ok", cel("talkup")],
  [990.16, "thought-dead", hole("talk")],
  [997.44, "laughed-a-bit", face("relief")],
  [1001.55, "nausea", face("sick")],
  [1006.59, "rope", hole("steve")],
  [1013.5, "walls", cel("walls")],
  [1020.55, "get-the-rope", cel("talkup")],
  [1028.79, "hold-on", hole("steve")],
  [1033.91, "ran-off", cel("alone")],
  // --- waiting in the dark
  [1043.07, "ringing", face("breath")],
  [1052.53, "lean", cel("lean")],
  [1060.17, "cold", cel("cold")],
  [1069.35, "hindsight", cel("lean")],
  [1075.95, "waiting", cel("alone"), D(0.5)],
  [1080.87, "uneasy", face("pain")],
  [1087.95, "changed", cel("lean")],
  [1092.83, "to-my-left", cel("listen")],
  [1099.2, "breathing", face("listen")],
  [1105.76, "mays-story", mk(A.Children, { frame: "reveal" }), D(0.5)],
  [1109.55, "that-class", STORY, D(0.5)],
  [1115.78, "in-nebraska", cel("alone"), D(0.5)],
  [1119.88, "remembered-eyes", mk(A.Children, { frame: "eyes" })],
  [1123.26, "terror", face("fear")],
  [1131.62, "aim-left", cel("aimLeft")],
  [1140.01, "nothing-there", face("breath")],
  [1146.7, "another-noise", cel("listen")],
  [1152.17, "my-body", face("listen")],
  [1156.38, "scrape", cel("aimLeft")],
  [1166.87, "nearer", face("fear")],
  [1173.7, "not-real", cel("alone")],
  [1181.86, "rationalise", face("dazed")],
  [1191.01, "brain-fills", cel("lean")],
  [1200.67, "it-worked", face("breath")],
  [1205.28, "flash", cel("glint")],
  [1211.78, "feet-again", face("fear")],
  [1223.01, "cant-see-me", cel("lean")],
  [1229.41, "switch-off", cel("off")],
  [1232.74, "filament", mk(Ce.TorchOff, { offAt: 0.4 })],
  [1235.63, "stood-up", cel("stand")],
  [1244.6, "one-leg", face("pain", "none")],
  [1251.13, "limp", mk(Ce.Cellar, { beat: "limp", span: [280, 420] })],
  [1256.53, "called-steve", face("scream", "none")],
  [1259.39, "at-the-car", ext("night"), D(0.5)],
  [1264.96, "ladder", mk(Ce.Cellar, { beat: "limp", span: [440, 530] }), D(0.5)],
  [1268.8, "humming", face("breath", "none")],
  [1275.7, "along-wall", mk(Ce.Cellar, { beat: "limp", span: [550, 680] })],
  [1282.24, "hit", cel("hit")],
  [1290.03, "pain", face("pain", "none")],
  [1295.4, "forehead", cel("forehead")],
  [1301.42, "no-cut", face("dazed", "none")],
  [1310.9, "torch-on", cel("torchOn")],
  [1319.16, "wet-floor", cel("puddle")],
  [1327.2, "my-blood", face("fear")],
  [1329.9, "another-drop", cel("puddle")],
  [1335.17, "no-words-for-it", face("sick")],
  [1340.07, "drop-again", cel("puddle")],
  [1343.62, "knew", face("dazed")],
  [1351.18, "the-pipe", cel("pipe")],
  [1360.12, "shower-head", cel("head")],
  [1372.22, "stomach", face("sick")],
  [1379.59, "sick", cel("sick")],
  [1390.64, "noises", face("listen")],
  [1397.22, "duck", cel("along")],
  [1404.32, "endless", cel("row")],
  [1412.36, "another-head", cel("thick")],
  [1418.91, "smell", face("sick")],
  [1421.65, "mays-described", mk(ClassShot, { mode: "candle", frame: "rows", mays: "desk", beat: "rapt" }), D(0.4)],
  [1424.69, "shirt-over-nose", cel("nose"), D(0.4)],
  [1431.03, "the-smell", cel("along")],
  // --- the opening, the old door, the crawl
  [1438.3, "opening", cel("opening")],
  [1442.64, "dirt-floor", door("land")],
  [1450.24, "aimed", door("aim")],
  [1455.18, "old-door", door("door")],
  [1463.82, "knocker", door("knocker")],
  [1467.67, "peeling", door("peel")],
  [1472.9, "burst", door("burst")],
  [1479.93, "panel", crawl("panel")],
  [1483.85, "roofing", crawl("crawl")],
  [1489.26, "beams", side("crawl")],
  [1494.26, "dont-slip", crawl("low")],
  [1501.95, "crawled", side("bump")],
  [1507.15, "snaking", crawl("snake")],
  [1511.49, "no-idea", face("breath")],
  [1519.55, "crawling", side("crawl")],
  [1524.12, "under-a-metre", side("low")],
  [1532.7, "deliberate", crawl("low")],
  [1540.23, "nothing-behind", side("look")],
  [1546.94, "at-my-feet", side("feet")],
  [1555.72, "even-today", crawl("back")],
  [1562.35, "kept-crawling", crawl("crawl")],
  [1564.88, "slope", side("slope")],
  [1570.11, "exit-door", crawl("slope")],
  [1577.74, "headlights", crawl("door")],
  [1584.12, "found-exit", dface("relief")],
  [1588.88, "shoulder", side("shoulder")],
  [1594.44, "croak", dface("croak")],
  [1604.3, "collapsed", side("collapse")],
  [1609.71, "so-close", dface("dazed")],
  [1617.54, "a-noise", side("noise")],
  [1623.7, "dragging", dface("listen")],
  [1632.06, "retching", dface("sick")],
  [1637.65, "aim-torch", side("aim")],
  [1644.53, "what-i-saw", kid("empty")],
  [1654.47, "hallucination", dface("fear")],
  // --- the child
  [1657.39, "a-child", kid("reveal")],
  [1661.82, "gown", close("gown")],
  [1669.32, "emaciated", close("thin")],
  [1675.7, "one-eye", close("eye")],
  [1684.49, "fingertips", close("thin")],
  [1691.87, "approached", kid("approach")],
  [1705.05, "the-eye", close("eye")],
  [1715.73, "hatred", dface("fear")],
  [1721.69, "no-words", side("child")],
  [1728.68, "kept-coming", kid("approach")],
  [1734.05, "closer", kid("near")],
  // --- the voice behind the door
  [1740.41, "voice", dface("listen")],
  [1744.94, "steve", dface("relief")],
  [1747.65, "tried-to-answer", dface("croak")],
  [1752.33, "gibberish", side("shoulder")],
  [1759.53, "clawed", side("claw")],
  [1766.78, "torch-rolled", side("eyesShut")],
  [1771.91, "what-do-you-see", dface("croak")],
  [1774.32, "closed-eyes", dface("shut")],
  [1778.84, "just-look", side("child")],
  [1782.1, "muttered", dface("croak")],
  [1787.72, "rest", side("eyesShut")],
  [1792.66, "took-a-moment", dface("dazed")],
  [1794.89, "eyes-shut", dface("shut")],
  [1800.84, "please", side("close")],
  [1805.03, "open-it", dface("scream")],
  [1810.64, "black-hair", close("hair")],
  [1820.79, "glint", close("eye")],
  [1823.04, "screamed", dface("scream")],
  [1827.93, "door-opens", side("open")],
  // --- out
  [1831.94, "fell-out", out("fallout")],
  [1838.26, "shut-it", out("shut")],
  [1843.28, "opened-eyes", out("lying")],
  [1847.7, "barn-lit", out("open")],
  [1851.35, "throbbing", dface("pain", "moon")],
  [1858.16, "knee-gone", out("lying")],
  [1862.5, "outside", dface("relief", "moon")],
  [1868.1, "why-didnt-you", out("shout")],
  [1872.41, "no-answer", dface("listen", "moon")],
  [1875.43, "seriously", out("shout")],
  [1885.65, "looked-behind", dface("fear", "moon")],
  [1891.32, "just-bushes", out("behind")],
  [1898.28, "angry", out("shout")],
  [1904.27, "shout-front", out("steve")],
  [1914.4, "runs-in", ext("steveIn")],
  [1919.17, "fainted", out("faint")],
  [1922.36, "woke", out("wake"), D(0.8)],
  [1930.22, "to-the-car", ext("rescue")],
  [1935.33, "my-torch", out("torch")],
  [1939.93, "fading", mk(Ce.TorchOff, { offAt: 1.2 })],
  [1946.43, "asleep", car("night", "asleep", "trees", "steve"), D(0.6)],
  [1948.31, "an-hour", road("gravel", "night")],
  // --- after
  [1952.89, "never-told", lap("medium", "grave"), D(0.8)],
  [1959.36, "never-asked", lap("close", "grave")],
  [1963.78, "drifted", mk(H.CarLoad, { beat: "part" }), D(0.6)],
  [1971.99, "never-understood", lap("wide", "grave"), D(0.6)],
  [1978.97, "doesnt-fit", kid("reveal"), D(0.4)],
  [1981.91, "heads-real", cel("row")],
  [1985.26, "door-real", door("door")],
  [1987.11, "tunnel-real", crawl("crawl")],
  [1989.05, "explained", lap("medium", "grave"), D(0.4)],
  [1992.78, "a-concussion", face("dazed", "moon")],
  [1999.99, "one-thing", lap("close", "grave")],
  [2003.11, "locked", side("shoulder"), D(0.4)],
  [2006.44, "then-not", side("open")],
  [2011.12, "still-sceptic", lap("medium"), D(0.6)],
  [2016.78, "not-a-hermit", lap("wide")],
  [2021.86, "i-drink", POUR],
  [2024.59, "never-nebraska", road("plains", "night"), D(0.6)],
  [2031.53, "no-horror", lap("close"), D(0.5)],
  [2039.6, "no-ending", lap("medium", "grave")],
  [2045.09, "fight-back", close("eye"), D(0.4)],
  [2049.79, "trying-for-years", lap("close", "grave"), D(0.4)],
  [2057.85, "never-left-class", STORY, D(0.6)],
  [2066.52, "no-one-told", mk(I.WhisperChain, {})],
  [2071.81, "not-known", ext("night"), D(0.5)],
  [2074.28, "first-hand", lap("medium"), D(0.5)],
  [2081.99, "drunk-logic", POUR],
  [2085.07, "kid-inside", mk(I.Sleepover, { teller: JACK_KID, acting: true }), D(0.5)],
  [2089.45, "dont-care", lap("close", "smirk"), D(0.5)],
  [2092.3, "out-there", lap("wide")],
  [2100.22, "out-of-my-head", lap("medium")],
  [2104.45, "another-drink", POUR],
  [2108.07, "cheers", mk(H.Nightcap, { beat: "raise" })],
  // --- the channel's closing questions (no text on screen)
  [2111.99, "concussion-q", mk(A.Children, { frame: "eyes" }), D(0.6)],
  [2118.58, "who-opened", crawl("door")],
  [2122.2, "the-voice", dface("shut")],
  [2130.32, "never-know", out("torch"), D(0.6)],
  [2135.32, "irony", mk(ClassShot, { mode: "day", mays: "board", beat: "grin", frame: "jack" }), D(0.6)],
  [2142.66, "tell-us", mk(U.LastDoor, { from: 31, to: 34 }), D(0.8)],
  [2151.41, "subscribe", ext("night"), D(0.6)],
  [2156.02, "white-night", mk(U.LastDoor, { from: 35.5, to: 36.6, open: [0.3, 0], fade: 1.5 }), D(0.6), { kind: "toBlack", s: 1.6 }],
];

export const SHOTS: readonly Shot[] = ROWS.map(([at, id, C, enter, exit]) => ({ id, at, C, enter, exit }));

export const shotEnd = (i: number): number => (i + 1 < SHOTS.length ? SHOTS[i + 1].at : AUDIO_SECONDS);
