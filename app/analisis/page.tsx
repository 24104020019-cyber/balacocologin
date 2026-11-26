import { Sparkles, BookOpenCheck } from "lucide-react";
import { analyses } from "@/lib/data";
const digits = (value: number) => String(value).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

export default function AnalisisPage() {
  return <div className="container page-container arabic-page" dir="rtl" lang="ar">
    <div className="page-heading"><div><span className="eyebrow">التَّعَلُّمُ مِنْ خِلَالِ النُّصُوصِ</span><h1>النَّمَاذِجُ وَالتَّحْلِيلُ الْبَلَاغِيُّ</h1><p>تَأَمَّلِ النَّصَّ، وَحَدِّدِ الْأُسْلُوبَ، وَارْبِطْ بَيْنَ التَّرْكِيبِ وَالْمَعْنَى وَالْأَثَرِ الْبَلَاغِيِّ.</p></div><div className="heading-stat"><BookOpenCheck size={20}/><span><b>{digits(analyses.length)}</b><small>نَمُوذَجًا تَحْلِيلِيًّا</small></span></div></div>
    <div className="analysis-intro"><Sparkles size={20}/><p>مَرَاحِلُ التَّحْلِيلِ: <b>النَّصُّ ← تَحْدِيدُ الْأُسْلُوبِ ← الْقَرِينَةُ ← الْمَعْنَى ← الْأَثَرُ الْبَلَاغِيُّ.</b></p></div>
    <div className="analysis-list">{analyses.map((item, index) => <article className="analysis-card" key={item.id}>
      <div className="analysis-card-head"><span className="analysis-index">{digits(index + 1)}</span><span className="tag-pill">{item.category}</span></div>
      <div className="analysis-arabic-wrap"><p className="arabic analysis-arabic" dir="rtl" lang="ar">{item.arabic}</p><span>{item.source}</span></div>
      <div className="analysis-details"><div><small>الْعُنْصُرُ الْبَلَاغِيُّ</small><h3 dir="rtl" lang="ar">{item.element}</h3><small>التَّعْلِيلُ وَالْقَرِينَةُ</small><p>{item.explanation}</p></div><div className="beauty-note"><small><Sparkles size={13}/> الْقِيمَةُ الْجَمَالِيَّةُ</small><p>{item.beauty}</p></div></div>
    </article>)}</div>
    <div className="page-footnote">يَنْبَغِي فِي تَحْلِيلِ الْآيَاتِ الْقُرْآنِيَّةِ مُرَاعَاةُ سِيَاقِ الْآيَةِ وَمَا قَرَّرَتْهُ كُتُبُ التَّفْسِيرِ وَالْبَلَاغَةِ. وَالْأَمْثِلَةُ التَّعْلِيمِيَّةُ لَيْسَتْ بَدِيلًا عَنِ الْبَحْثِ الْمُتَخَصِّصِ.</div>
  </div>;
}
