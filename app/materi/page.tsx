"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, BookOpen, ArrowLeft, ArrowRight, ListChecks, Sparkles } from "lucide-react";
import { lessons } from "@/lib/data";
import { completeLesson, readProgress } from "@/lib/progress";

const digits = (value: number | string) => String(value).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

export default function MateriPage() {
  const [selected, setSelected] = useState(lessons[0].id);
  const [completed, setCompleted] = useState<string[]>([]);
  useEffect(() => { setCompleted(readProgress().completedLessons); }, []);
  const active = lessons.find((lesson) => lesson.id === selected) ?? lessons[0];
  const markDone = () => { completeLesson(active.id); setCompleted(readProgress().completedLessons); };
  const activeIndex = lessons.findIndex((lesson) => lesson.id === active.id);
  const nextLesson = () => setSelected(lessons[(activeIndex + 1) % lessons.length].id);
  const previousLesson = () => setSelected(lessons[(activeIndex - 1 + lessons.length) % lessons.length].id);

  return <div className="container page-container arabic-page" dir="rtl" lang="ar">
    <div className="page-heading"><div><span className="eyebrow">الْمَسَارُ التَّعْلِيمِيُّ</span><h1>مَوَادُّ عِلْمِ الْمَعَانِي</h1><p>ادْرُسِ الْمَبَاحِثَ الْأَسَاسِيَّةَ وَتَدَرَّجْ مِنَ الْمَفَاهِيمِ إِلَى التَّحْلِيلِ وَالتَّطْبِيقِ.</p></div><div className="heading-stat"><BookOpen size={20}/><span><b>{digits(lessons.length)}</b><small>وَحْدَاتٌ تَعْلِيمِيَّةٌ</small></span></div></div>
    <div className="lesson-layout">
      <aside className="lesson-sidebar">
        <div className="sidebar-title"><span>فِهْرِسُ الْمَوَادِّ</span><small>{digits(completed.length)} / {digits(lessons.length)} مُكْتَمِلَةٌ</small></div>
        <div className="mini-progress"><span style={{width: `${completed.length / lessons.length * 100}%`}}/></div>
        {lessons.map((lesson) => <button key={lesson.id} className={`lesson-nav-item ${selected === lesson.id ? "selected" : ""}`} onClick={() => setSelected(lesson.id)}><span className="lesson-number">{digits(lesson.number)}</span><span className="lesson-nav-copy"><b>{lesson.title}</b><small>{lesson.duration}</small></span>{completed.includes(lesson.id) && <CheckCircle2 size={17} className="done-icon"/>}</button>)}
      </aside>
      <article className="lesson-content-card">
        <div className="lesson-content-top"><span className="eyebrow">الْوَحْدَةُ {digits(active.number)}</span><span className="duration"><Clock3 size={14}/> {active.duration}</span></div>
        <h2>{active.title}</h2><p className="lesson-intro">{active.description}</p>
        <div className="arabic-panel"><span className="arabic-label">الْمُصْطَلَحُ الرَّئِيسُ</span><p className="arabic" dir="rtl" lang="ar">{active.arabic}</p></div>
        <h3>التَّعْرِيفُ وَالْمَفْهُومُ</h3><p>{active.definition}</p>
        <div className="lesson-objectives"><h3><ListChecks size={17}/> أَهْدَافُ التَّعَلُّمِ</h3><ul className="content-list">{active.objectives.map((objective, index) => <li key={index}>{objective}</li>)}</ul></div>
        {active.sections.map((section, index) => <section className="lesson-section" key={section.title}><h3><span>{digits(index + 1)}</span>{section.title}</h3>{section.content.map((paragraph, pIndex) => <p key={pIndex}>{paragraph}</p>)}</section>)}
        <div className="lesson-examples-heading"><h3><Sparkles size={17}/> أَمْثِلَةٌ وَتَحْلِيلَاتٌ</h3><span>{digits(active.examples.length)} أَمْثِلَةٍ</span></div>
        <div className="lesson-example-grid">{active.examples.map((example, index) => <div className="example-panel" key={`${active.id}-${index}`}><div className="example-number">مِثَالٌ {digits(index + 1)}</div><p className="arabic" dir="rtl" lang="ar">{example.arabic}</p><small className="example-source">{example.source}</small><div className="example-analysis"><b>وَجْهُ التَّحْلِيلِ</b><p>{example.analysis}</p></div><div className="example-note"><b>الْأَثَرُ الْبَلَاغِيُّ</b><p>{example.beauty}</p></div></div>)}</div>
        <div className="lesson-actions"><button className={`button ${completed.includes(active.id) ? "button-complete" : "button-primary"}`} onClick={markDone}>{completed.includes(active.id) ? <><CheckCircle2 size={17}/> تَمَّ إِتْمَامُ الْوَحْدَةِ</> : <>تَعْلِيمُ الْوَحْدَةِ مُكْتَمِلَةً <CheckCircle2 size={17}/></>}</button><div className="lesson-step-controls"><button className="text-button" onClick={previousLesson}><ArrowRight size={15}/> السَّابِقَةُ</button><button className="text-button" onClick={nextLesson}>التَّالِيَةُ <ArrowLeft size={15}/></button></div></div>
      </article>
    </div>
    <div className="page-footnote">تَنْبِيهٌ عِلْمِيٌّ: هَذِهِ الْمَوَادُّ مَادَّةٌ تَعْلِيمِيَّةٌ تَمْهِيدِيَّةٌ. وَيُنْبَغِي مُرَاجَعَةُ التَّفْصِيلَاتِ وَالْأَمْثِلَةِ عَلَى ضَوْءِ كُتُبِ الْبَلَاغَةِ الْمُعْتَمَدَةِ وَسِيَاقِ النُّصُوصِ.</div>
  </div>;
}
