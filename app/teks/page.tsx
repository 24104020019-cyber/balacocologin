"use client";
import { useMemo, useState } from "react";
import { Search, BookMarked, Filter } from "lucide-react";
import { texts } from "@/lib/data";

const allFilter = "الْكُلُّ";
const filters = [allFilter, ...Array.from(new Set(texts.map((item) => item.type)))];
export default function TeksPage() {
  const [filter, setFilter] = useState(allFilter);
  const [search, setSearch] = useState("");
  const visible = useMemo(() => texts.filter((item) => (filter === allFilter || item.type === filter) && `${item.title} ${item.arabic} ${item.tag} ${item.source}`.toLowerCase().includes(search.toLowerCase())), [filter, search]);
  return <div className="container page-container arabic-page" dir="rtl" lang="ar">
    <div className="page-heading"><div><span className="eyebrow">مَكْتَبَةُ النُّصُوصِ</span><h1>مَجْمُوعَةُ النُّصُوصِ الْعَرَبِيَّةِ</h1><p>مَكْتَبَةٌ تَطْبِيقِيَّةٌ تَضُمُّ آيَاتٍ قُرْآنِيَّةً وَحِكَمًا عَرَبِيَّةً وَنُصُوصًا تَدْرِيبِيَّةً لِلتَّحْلِيلِ مِنْ مَنْظُورِ عِلْمِ الْمَعَانِي.</p></div><div className="heading-stat"><BookMarked size={20}/><span><b>{String(texts.length).replace(/[0-9]/g,(d)=>"٠١٢٣٤٥٦٧٨٩"[Number(d)])}</b><small>نَصًّا فِي الْمَكْتَبَةِ</small></span></div></div>
    <div className="library-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="اِبْحَثْ بِالْعُنْوَانِ أَوِ الْمَوْضُوعِ أَوِ الْأُسْلُوبِ..." aria-label="بَحْثٌ"/></div><div className="filter-row"><Filter size={15}/>{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={`filter-chip ${filter === item ? "active" : ""}`}>{item}</button>)}</div></div>
    <div className="text-library-grid">{visible.map((item) => <article className="text-card" key={item.id}><div className="text-card-top"><span className="tag-pill">{item.type}</span><span className="text-tag">{item.tag}</span></div><h3>{item.title}</h3><p className="arabic text-card-arabic" dir="rtl" lang="ar">{item.arabic}</p><p className="text-source">{item.source}</p><div className="text-card-note"><b>وَجْهُ التَّحْلِيلِ</b><p>{item.note}</p></div></article>)}</div>
    {visible.length === 0 && <div className="empty-state">لَمْ يُعْثَرْ عَلَى نَصٍّ مُنَاسِبٍ. جَرِّبْ كَلِمَةً أُخْرَى أَوِ اخْتَرْ تَصْنِيفًا مُخْتَلِفًا.</div>}
    <div className="page-footnote">مُلَاحَظَةٌ: الْآيَاتُ مَذْكُورَةٌ بِمَرَاجِعِهَا. وَالْحِكَمُ مَنْسُوبَةٌ إِلَى التَّدَاوُلِ الشَّائِعِ دُونَ تَعْيِينِ قَائِلٍ، أَمَّا النُّصُوصُ الشِّعْرِيَّةُ فَمُؤَلَّفَةٌ لِلتَّدْرِيبِ فِي هَذِهِ الْمِنَصَّةِ وَلَا تُنْسَبُ إِلَى شَاعِرٍ تُرَاثِيٍّ.</div>
  </div>;
}
