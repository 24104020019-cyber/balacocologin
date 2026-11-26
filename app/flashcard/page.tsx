"use client";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, RotateCcw, Layers3, X } from "lucide-react";
import { flashcards } from "@/lib/data";
import { markFlashcardKnown, readProgress } from "@/lib/progress";
const digits = (value: number) => String(value).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

export default function FlashcardPage() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  useEffect(() => { setKnown(readProgress().knownFlashcards); }, []);
  const card = flashcards[index];
  const move = (direction: number) => { setIndex((index + direction + flashcards.length) % flashcards.length); setFlipped(false); };
  const mark = (isKnown: boolean) => { if (isKnown) { markFlashcardKnown(card.id); setKnown((prev) => prev.includes(card.id) ? prev : [...prev, card.id]); } move(1); };
  return <div className="container page-container narrow-container arabic-page" dir="rtl" lang="ar">
    <div className="page-heading"><div><span className="eyebrow">التَّعَلُّمُ بِالْمُرَاجَعَةِ</span><h1>بِطَاقَاتُ عِلْمِ الْمَعَانِي</h1><p>اِقْرَأِ السُّؤَالَ، ثُمَّ اقْلِبِ الْبِطَاقَةَ لِتَرَى التَّعْرِيفَ وَالْمِثَالَ. وَرَاجِعِ الْبِطَاقَاتِ حَتَّى تَثْبُتَ الْمَفَاهِيمُ.</p></div><div className="heading-stat"><Layers3 size={20}/><span><b>{digits(flashcards.length)}</b><small>بِطَاقَةً تَعْلِيمِيَّةً</small></span></div></div>
    <div className="flashcard-progress-row"><span>الْبِطَاقَةُ {digits(index + 1)} مِنْ {digits(flashcards.length)}</span><span>{digits(known.length)} مَعْلُومَةٌ</span></div><div className="flashcard-progress"><span style={{width: `${(index + 1) / flashcards.length * 100}%`}}/></div>
    <button className={`flashcard ${flipped ? "flipped" : ""}`} onClick={() => setFlipped(!flipped)} aria-label="اقْلِبِ الْبِطَاقَةَ"><span className="flashcard-kicker">{flipped ? "الْإِجَابَةُ وَالتَّعْرِيفُ" : "السُّؤَالُ أَوِ الْمُصْطَلَحُ"}</span><span className="flashcard-main arabic" dir="rtl" lang="ar">{flipped ? card.back : card.front}</span><span className="flashcard-hint"><RotateCcw size={15}/> {flipped ? "اِضْغَطْ لِلرُّجُوعِ إِلَى السُّؤَالِ" : "اِضْغَطْ عَلَى الْبِطَاقَةِ لِقَلْبِهَا"}</span></button>
    <div className="flashcard-controls"><button className="round-control" onClick={() => move(-1)} aria-label="الْبِطَاقَةُ السَّابِقَةُ"><ChevronRight/></button><button className="button button-soft" onClick={() => setFlipped(!flipped)}><RotateCcw size={16}/> قَلْبُ الْبِطَاقَةِ</button><button className="round-control" onClick={() => move(1)} aria-label="الْبِطَاقَةُ التَّالِيَةُ"><ChevronLeft/></button></div>
    {flipped && <div className="flashcard-rating"><span>هَلْ أَتْقَنْتَ هَذَا الْمُصْطَلَحَ؟</span><div><button className="rating-again" onClick={() => mark(false)}><X size={16}/> أَحْتَاجُ إِلَى مُرَاجَعَةٍ</button><button className="rating-known" onClick={() => mark(true)}><Check size={16}/> أَتْقَنْتُهُ</button></div></div>}
    <p className="page-footnote">تُحْسَبُ الْبِطَاقَاتُ الَّتِي تَخْتَارُ «أَتْقَنْتُهُ» ضِمْنَ تَقَدُّمِكَ الدِّرَاسِيِّ. وَيُمْكِنُكَ مُرَاجَعَةُ الْبِطَاقَاتِ فِي أَيِّ وَقْتٍ.</p>
  </div>;
}
