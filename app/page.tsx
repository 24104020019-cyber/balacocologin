import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Sparkles, GraduationCap, Quote, Layers3, Target } from "lucide-react";
import { CoconutMark } from "@/components/brand";

const features = [
  { icon: BookOpen, title: "Materi terstruktur", text: "Pelajari sembilan pokok bahasan Ilmu Ma'ani secara bertahap." , href: "/materi", label: "Jelajahi materi"},
  { icon: Brain, title: "Analisis balaghah", text: "Amati teks Arab, identifikasi kaidah, dan pahami keindahan maknanya.", href: "/analisis", label: "Lihat analisis"},
  { icon: Layers3, title: "Flashcard interaktif", text: "Ulangi istilah penting dengan kartu belajar yang dapat dibalik.", href: "/flashcard", label: "Buka flashcard"},
  { icon: Target, title: "Latihan mandiri", text: "Uji kemampuan mengidentifikasi unsur Ma'ani melalui teks pilihan.", href: "/ruang-belajar", label: "Mulai latihan"}
];

export default function HomePage() {
  return <>
    <section className="hero-section">
      <div className="hero-bg-shape shape-one"/><div className="hero-bg-shape shape-two"/>
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> PLATFORM PEMBELAJARAN BALAGHAH</div>
          <h1>Menjelajahi keindahan <em>makna</em> bahasa Arab.</h1>
          <p className="hero-description">Belajar Ilmu Ma'ani dengan cara yang lebih terarah, interaktif, dan menyenangkan. Pahami bukan hanya apa yang dikatakan, tetapi juga bagaimana makna dibangun.</p>
          <div className="hero-actions"><Link href="/materi" className="button button-primary">Mulai belajar <ArrowRight size={17}/></Link><Link href="/analisis" className="button button-ghost">Lihat contoh analisis</Link></div>
          <div className="hero-trust"><span><span className="mini-check">✓</span> Materi bertahap</span><span><span className="mini-check">✓</span> Latihan interaktif</span><span><span className="mini-check">✓</span> Progres belajar</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
          <div className="hero-card hero-card-main"><div className="hero-logo-wrap"><CoconutMark size={112}/></div><span className="hero-arabic" dir="rtl" lang="ar">عِلْمُ الْمَعَانِي</span><strong>BALACOCO</strong><small>Grow your knowledge, discover meaning.</small></div>
          <div className="floating-note note-top"><Sparkles size={16}/> Belajar dengan makna</div>
          <div className="floating-note note-bottom"><span className="note-number">09</span><span><b>Pokok bahasan</b><small>Ilmu Ma'ani</small></span></div>
          <div className="leaf-decoration leaf-a">✦</div><div className="leaf-decoration leaf-b">✧</div>
        </div>
      </div>
    </section>

    <section className="container quote-strip">
      <div className="quote-icon"><Quote size={22}/></div>
      <div><p className="arabic quote-arabic" dir="rtl" lang="ar">لِكُلِّ مَقَامٍ مَقَالٌ</p><p className="quote-translation">“Setiap situasi memiliki ungkapan yang sesuai.”</p></div>
      <span className="quote-caption">PRINSIP DALAM ILMU MA'ANI</span>
    </section>

    <section className="section container">
      <div className="section-heading"><div><span className="eyebrow">MENGAPA BALACOCO?</span><h2>Belajar bahasa, memahami <em>rasa</em> dan makna.</h2></div><p>Bukan sekadar menghafal istilah. BALACOCO mengajakmu memahami alasan di balik susunan kalimat Arab dan efek makna yang dihasilkannya.</p></div>
      <div className="feature-grid">{features.map((item) => <article className="feature-card" key={item.title}><div className="feature-icon"><item.icon size={22}/></div><h3>{item.title}</h3><p>{item.text}</p><Link href={item.href}>{item.label} <ArrowRight size={15}/></Link></article>)}</div>
    </section>

    <section className="learning-band"><div className="container learning-band-inner"><div><span className="eyebrow eyebrow-light">MULAI DARI DASAR</span><h2>Bangun pemahamanmu, <em>selangkah demi selangkah.</em></h2><p>Ikuti alur belajar dari konsep dasar, contoh, hingga latihan analisis mandiri.</p></div><Link href="/materi" className="button button-light">Lihat semua materi <ArrowRight size={17}/></Link></div></section>

    <section className="container section objectives-section">
      <div className="section-heading"><div><span className="eyebrow">TUJUAN PEMBELAJARAN</span><h2>Setelah belajar, kamu mampu...</h2></div><span className="section-side-note"><GraduationCap size={18}/> Learning outcomes</span></div>
      <div className="objective-grid"><div className="objective-item"><span>01</span><p>Menjelaskan konsep dan ruang lingkup Ilmu Ma'ani.</p></div><div className="objective-item"><span>02</span><p>Mengidentifikasi unsur Ilmu Ma'ani dalam teks Arab.</p></div><div className="objective-item"><span>03</span><p>Menganalisis hubungan struktur kalimat dan konteks.</p></div><div className="objective-item"><span>04</span><p>Menafsirkan tujuan dan keindahan makna suatu ungkapan.</p></div></div>
    </section>

    <section className="container bottom-cta"><div className="bottom-cta-mark"><CoconutMark size={70}/></div><div><span className="eyebrow">SIAP MEMULAI?</span><h2>Temukan makna di balik setiap susunan kata.</h2><p>Mulai perjalanan belajarmu bersama BALACOCO.</p></div><Link href="/materi" className="button button-primary">Mulai sekarang <ArrowRight size={17}/></Link></section>
  </>;
}
