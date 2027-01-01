// Every way to lay photos out, and the viewer behind them. Drawn stand-ins for the photos.
import * as F from "../react/index";
import { PhotoLabel, PhotoViewer, PhotoWall, type WallPhoto } from "../react/photos";
import type { Shot } from "../react/fields";

export function Photos({ shots }: { shots: Shot[] }) {
  const title = (t: string) => <F.SectionTitle>{t}</F.SectionTitle>;
  const all: WallPhoto[] = Array.from({ length: 12 }, (_, n) => ({ ...shots[n % shots.length]!, by: "A. Sample", about: "A drawn stand-in for a photo, with a sentence about what it shows.", facts: [{ icon: "folder", tone: "sky", name: "Album", value: "Country" }, { icon: "person", tone: "violet", name: "Photographer", value: "A. Sample" }, { icon: "scan", tone: "green", name: "Size", value: "1500 x 1000" }], file: "#file" }));
  const some = (n: number) => all.slice(0, n);
  return <F.PageStack>
    <F.Band title={title("Photo set")} cols={3}>{[12, 1, 2, 3, 4].map((n) => <PhotoWall key={n} look="set" label={`${n} photos`} photos={some(n)} />)}<div><PhotoWall look="fan" label="A fan of photos" photos={some(4)} /></div></F.Band>
    <F.Band title={title("The viewer")}><PhotoViewer photos={all} at={2} open onClose={() => {}} place="here" details /></F.Band>
    <F.Band title={title("Lead and strip")}><PhotoWall look="lead" label="The house" photos={all} /><PhotoWall look="strip" label="Coast and country" photos={some(6)} /></F.Band>
    <F.Band title={title("Rows, columns, squares and one")} cols={2}><PhotoWall look="rows" label="In rows" photos={all} /><PhotoWall look="columns" label="In columns" photos={all} /><PhotoWall look="grid" label="In squares" photos={some(9)} /><PhotoWall look="one" label="One at a time" photos={some(6)} /></F.Band>
    <F.Band title={title("Labels")}><PhotoWall look="grid" label="Labeled" photos={some(4).map((p, n) => ({ ...p, label: { title: p.name!, end: ["Dec 3, 2026", "8 photos", "Dec 18, 2026", "Sold"][n], fill: (["red", "sky", "rust", "green"] as const)[n], look: n > 1 ? "foot" : "pill" } }))} /><div><PhotoLabel title="Coast and country" end="12 photos" fill="sky" /> <PhotoLabel title="Green bicycle" end="Sold" fill="green" /> <PhotoLabel title="Side street" end="Draft" fill="amber" /> <PhotoLabel title="Hay day" end="0:24" fill="ink" /></div></F.Band>
    <F.Band title={title("States")}><PhotoWall look="grid" label="States" photos={[{ ...all[0]!, state: "loading" }, { ...all[1]!, state: "failed" }, { ...all[2]!, state: "picked" }, { ...all[0]!, video: { time: "0:24" } }]} /></F.Band>
  </F.PageStack>;
}
