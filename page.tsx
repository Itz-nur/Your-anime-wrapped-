'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';

type Anime = { id: number; title: { romaji: string; english: string | null; native: string | null }; coverImage: { large: string; extraLarge: string }; bannerImage: string | null; genres: string[]; episodes: number | null; seasonYear: number | null; averageScore: number | null };
type Entry = { anime: Anime; episodesWatched: number; rating: number; status: 'Watching' | 'Completed' | 'Dropped' };
const STORAGE_KEY = 'anime-wrapped-2026-v1';
const query = `query ($search: String) { Page(perPage: 12) { media(search: $search, type: ANIME, sort: SEARCH_MATCH) { id title { romaji english native } coverImage { large extraLarge } bannerImage genres episodes seasonYear averageScore } } }`;

export default function Home() {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Anime[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState('');
  const [rating, setRating] = useState('8');
  const [status, setStatus] = useState<Entry['status']>('Completed');
  const [activeTab, setActiveTab] = useState<'history' | 'wrapped'>('history');
  const [ready, setReady] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setEntries(JSON.parse(saved) as Entry[]); } catch { /* ignore invalid local data */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); }, [entries, ready]);

  async function searchAnime(value = search) {
    if (!value.trim()) { setResults([]); return; }
    setLoading(true); setError('');
    try {
      const response = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables: { search: value.trim() } }) });
      if (!response.ok) throw new Error(`AniList returned ${response.status}. Please try again.`);
      const data = await response.json();
      setResults(data.data.Page.media as Anime[]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not reach AniList. Check your connection.'); }
    finally { setLoading(false); }
  }

  function addAnime() {
    if (!selected) return;
    const count = Math.max(0, Math.min(Number(episodes) || 0, 10000));
    setEntries(prev => prev.some(item => item.anime.id === selected.id) ? prev.map(item => item.anime.id === selected.id ? { ...item, episodesWatched: count, rating: Number(rating), status } : item) : [...prev, { anime: selected, episodesWatched: count, rating: Number(rating), status }]);
    setSelected(null); setEpisodes(''); setSearch(''); setResults([]);
  }
  function removeAnime(id: number) { setEntries(prev => prev.filter(item => item.anime.id !== id)); }
  async function downloadCard() {
    if (!cardRef.current) return;
    try { const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true }); const link = document.createElement('a'); link.download = 'anime-wrapped-2026.png'; link.href = dataUrl; link.click(); }
    catch { setError('Could not export the card. Please try again.'); }
  }

  const stats = useMemo(() => {
    const totalEpisodes = entries.reduce((sum, item) => sum + item.episodesWatched, 0);
    const hours = Math.round(totalEpisodes * 24 / 60);
    const genreCounts = new Map<string, number>();
    entries.forEach(item => item.anime.genres.forEach(genre => genreCounts.set(genre, (genreCounts.get(genre) || 0) + item.episodesWatched)));
    const topGenres = [...genreCounts.entries()].sort((a,b) => b[1]-a[1]).slice(0,3);
    const topAnime = [...entries].sort((a,b) => b.episodesWatched-a.episodesWatched)[0];
    const rated = entries.filter(item => item.rating > 0);
    const average = rated.length ? (rated.reduce((sum,item) => sum + item.rating,0)/rated.length).toFixed(1) : '—';
    return { totalEpisodes, hours, topGenres, topAnime, average };
  }, [entries]);

  return <main className="app-bg min-h-screen px-4 py-7 sm:px-8">
    <div className="mx-auto max-w-6xl">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <a href="#top" className="text-xl font-black tracking-tight">✦ ANIME <span className="text-purple-300">WRAPPED</span></a>
        <span className="rounded-full border border-purple-300/30 bg-purple-300/10 px-4 py-2 text-sm text-purple-200">2026 EDITION</span>
      </header>
      <section id="top" className="mb-9 grid gap-8 md:grid-cols-[1.1fr_.9fr] md:items-center">
        <div><p className="mb-3 text-sm font-bold uppercase tracking-[.3em] text-orange-300">Your year in anime</p><h1 className="text-5xl font-black leading-[1.02] sm:text-7xl">YOUR 2026.<br/><span className="text-purple-300">YOUR STORY.</span></h1><p className="mt-5 max-w-xl text-lg text-white/65">Add the anime you watched, track your episodes, and turn your year into a shareable recap.</p><button onClick={() => document.getElementById('builder')?.scrollIntoView({behavior:'smooth'})} className="btn btn-primary mt-6">Build my Wrapped ↓</button></div>
        <div className="panel rounded-3xl p-4"><div className="grid grid-cols-2 gap-3">{['ONE PIECE','JUJUTSU KAISEN','DEMON SLAYER','NARUTO'].map((name,i)=><div key={name} className={`flex aspect-[4/5] items-end rounded-2xl p-3 text-sm font-black ${i%2===0?'bg-gradient-to-br from-orange-500 to-red-950':'bg-gradient-to-br from-violet-500 to-slate-950'}`}><span>{name}</span></div>)}</div><p className="mt-3 text-center text-xs text-white/45">Your anime journey, all in one place</p></div>
      </section>

      <section id="builder" className="panel rounded-3xl p-4 sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-purple-300">STEP 01</p><h2 className="text-2xl font-bold">Build your watch history</h2><p className="mt-1 text-sm text-white/55">Search for anime and add the episodes you watched in 2026.</p></div><div className="flex gap-2"><button className={`btn ${activeTab==='history'?'btn-primary':'btn-muted'}`} onClick={()=>setActiveTab('history')}>My history</button><button className={`btn ${activeTab==='wrapped'?'btn-primary':'btn-muted'}`} onClick={()=>setActiveTab('wrapped')}>My Wrapped</button></div></div>
        {activeTab==='history' ? <>
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={e=>{e.preventDefault();void searchAnime();}}><input className="field flex-1" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search anime e.g. One Piece, Naruto, Bleach..."/><button className="btn btn-primary" disabled={loading}>{loading?'Searching...':'Search anime'}</button></form>
          {error && <p className="mt-3 text-sm text-orange-300">{error}</p>}
          {results.length>0 && <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{results.map(anime=><button key={anime.id} onClick={()=>{setSelected(anime);setEpisodes(String(anime.episodes||12));}} className="anime-card flex gap-3 p-2 text-left hover:border-purple-300"><img src={anime.coverImage.large} alt="" className="h-28 w-20 rounded-lg object-cover"/><span className="min-w-0 py-1"><strong className="line-clamp-2 text-sm">{anime.title.english||anime.title.romaji}</strong><span className="mt-2 block text-xs text-white/50">{anime.seasonYear||'Year unknown'} · {anime.episodes||'?'} eps</span><span className="mt-2 block text-xs text-purple-200">{anime.genres.slice(0,2).join(' · ')}</span></span></button>)}</div>}
          {selected && <div className="mt-5 rounded-2xl border border-purple-300/40 bg-purple-300/10 p-4"><div className="flex gap-3"><img src={selected.coverImage.large} className="h-24 w-16 rounded-lg object-cover" alt=""/><div><h3 className="font-bold">{selected.title.english||selected.title.romaji}</h3><p className="text-sm text-white/55">{selected.episodes||'?'} episodes · {selected.genres.join(', ')}</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="text-sm">Episodes watched<input className="field mt-1" type="number" min="0" max="10000" value={episodes} onChange={e=>setEpisodes(e.target.value)}/></label><label className="text-sm">Your rating (1–10)<select className="field mt-1" value={rating} onChange={e=>setRating(e.target.value)}>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}/10</option>)}</select></label><label className="text-sm">Status<select className="field mt-1" value={status} onChange={e=>setStatus(e.target.value as Entry['status'])}><option>Completed</option><option>Watching</option><option>Dropped</option></select></label></div><div className="mt-4 flex gap-2"><button className="btn btn-primary" onClick={addAnime}>Add to my history</button><button className="btn btn-muted" onClick={()=>setSelected(null)}>Cancel</button></div></div>}
          <div className="mt-8"><div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold">Your anime list <span className="text-sm font-normal text-white/45">({entries.length})</span></h3><button className="text-xs text-purple-200 underline" onClick={()=>{if(confirm('Clear your entire watch history?'))setEntries([]);}}>Clear history</button></div>
            {entries.length===0 ? <div className="rounded-2xl border border-dashed border-white/20 p-8 text-center"><p className="text-3xl">🎬</p><p className="mt-2 font-semibold">Your list is waiting</p><p className="mt-1 text-sm text-white/50">Search for your first anime above.</p></div> : <div className="grid gap-3 sm:grid-cols-2">{entries.map(item=><div key={item.anime.id} className="anime-card flex items-center gap-3 p-3"><img src={item.anime.coverImage.large} alt="" className="h-20 w-14 rounded-lg object-cover"/><div className="min-w-0 flex-1"><p className="line-clamp-1 font-bold">{item.anime.title.english||item.anime.title.romaji}</p><p className="mt-1 text-xs text-white/50">{item.episodesWatched} episodes · {item.rating}/10 · {item.status}</p></div><button aria-label="Remove anime" onClick={()=>removeAnime(item.anime.id)} className="rounded-lg px-3 py-2 text-white/50 hover:bg-white/10 hover:text-white">✕</button></div>)}</div>}
          </div>
        </> : <div className="grid gap-6 md:grid-cols-2"><div className="grid grid-cols-2 gap-3"><div className="anime-card p-4"><p className="text-xs text-white/50">ANIME TITLES</p><p className="mt-2 text-4xl font-black">{entries.length}</p></div><div className="anime-card p-4"><p className="text-xs text-white/50">EPISODES WATCHED</p><p className="mt-2 text-4xl font-black">{stats.totalEpisodes}</p></div><div className="anime-card p-4"><p className="text-xs text-white/50">EST. WATCH HOURS</p><p className="mt-2 text-4xl font-black">{stats.hours}</p></div><div className="anime-card p-4"><p className="text-xs text-white/50">AVERAGE RATING</p><p className="mt-2 text-4xl font-black">{stats.average}</p></div><div className="anime-card col-span-2 p-4"><p className="text-xs text-white/50">TOP GENRES (BY EPISODES IN TITLES)</p><div className="mt-3 flex flex-wrap gap-2">{stats.topGenres.length?stats.topGenres.map(([genre])=><span key={genre} className="rounded-full bg-purple-400/20 px-3 py-1 text-sm text-purple-200">{genre}</span>):<span className="text-sm text-white/45">Add anime to discover your genres.</span>}</div></div></div>
          <div><div ref={cardRef} className="wrapped-card p-6"><div className="wrapped-content"><p className="text-xs font-bold tracking-[.25em]">ANIME WRAPPED · 2026</p><h3 className="mt-8 text-4xl font-black">YOUR YEAR<br/>IN ANIME.</h3><p className="mt-2 text-white/75">A year of stories, worlds and unforgettable characters.</p><div className="mt-8 grid grid-cols-2 gap-4"><div><p className="text-xs text-white/70">ANIME</p><p className="text-4xl font-black">{entries.length}</p></div><div><p className="text-xs text-white/70">EPISODES</p><p className="text-4xl font-black">{stats.totalEpisodes}</p></div></div>{stats.topAnime&&<div className="mt-8 flex items-center gap-3"><img src={stats.topAnime.anime.coverImage.large} alt="" className="h-20 w-14 rounded-lg object-cover"/><div><p className="text-xs text-white/70">YOUR TOP ANIME BY EPISODES</p><p className="text-xl font-black">{stats.topAnime.anime.title.english||stats.topAnime.anime.title.romaji}</p></div></div>}<p className="mt-10 text-xs font-bold tracking-widest">MADE WITH ANIME WRAPPED</p></div></div><button onClick={downloadCard} disabled={!entries.length} className="btn btn-primary mt-3 w-full disabled:opacity-40">↓ Download Wrapped card</button><p className="mt-2 text-center text-xs text-white/40">Estimated hours use 24 minutes per episode. This is an estimate.</p></div></div>}
      </section>
      <footer className="py-8 text-center text-xs text-white/35">ANIME WRAPPED 2026 · Fan-made project · Anime metadata provided by AniList</footer>
    </div>
  </main>;
}
