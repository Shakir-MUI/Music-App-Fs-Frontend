// src/pages/Home.jsx
import React, { useEffect, useState, useRef } from 'react';
import api from '../api';
import SongCard from '../components/SongCard';
import Player from '../components/Player';

export default function Home() {
  const [songs, setSongs] = useState([]);
  const [query, setQuery] = useState('');
  const [current, setCurrent] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const searchTimeout = useRef(null);

  const fetchFavorites = async () => {
    try {
      const res = await api.get('/songs/external/favorites/');
      setFavorites(res.data.map(f => f.external_id));
    } catch {
      setFavorites([]);
    }
  };

  useEffect(() => { fetchFavorites(); }, []);

  const searchSongs = async (q) => {
    if (!q.trim()) {
      setSongs([]);
      return;
    }

    const res = await api.get(`/songs/search/?q=${encodeURIComponent(q)}`);
    setSongs(res.data || []);
  };

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => searchSongs(query), 400);

    return () => clearTimeout(searchTimeout.current);
  }, [query]);

  const onPlay = (song) => {
    setCurrent(song);
  };

  const playNext = () => {
    if (!current || songs.length === 0) return;
    const idx = songs.findIndex(s => s.id === current.id);
    const nextIdx = (idx + 1) % songs.length;
    setCurrent(songs[nextIdx]);
  };

  const playPrev = () => {
    if (!current || songs.length === 0) return;
    const idx = songs.findIndex(s => s.id === current.id);
    const prevIdx = (idx - 1 + songs.length) % songs.length;
    setCurrent(songs[prevIdx]);
  };

  const onToggleFav = async (song) => {
    try {
      await api.post('/songs/external/toggle/', {
        external_id: song.id,
        title: song.title,
        artist: song.artist,
        preview_url: song.preview,
        cover_image: song.cover
      });

      fetchFavorites();
    } catch (error) {
      console.error(error);
    }
  };

  const isFav = (song) => favorites.includes(String(song.id));

  return (
    <div>
      <div className="d-flex mb-3 align-items-center gap-3">
        <input 
          className="form-control" 
          placeholder="Search songs or artist" 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
        />
      </div>

      <div className="row gy-3">
        <div className="col-12 col-lg-8">
          {songs.length === 0 ? (
            <div className="text-muted">Search for a song to begin…</div>
          ) : (
            <div className="list-group">
              {songs.map(song => (
                <div key={song.id} className="mb-2">
                  <SongCard 
                    song={song}
                    onPlay={onPlay}
                    onToggleFav={onToggleFav}
                    isFav={isFav(song)}
                    isExternal={true}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-12 col-lg-4">
          <div className="card p-3 sticky-top" style={{ top: "90px" }}>
            <h5 className="mb-3">Now Playing</h5>
            {current ? (
              <Player 
                current={current}
                onClose={() => setCurrent(null)}
                onNext={playNext}
                onPrev={playPrev}
              />
            ) : (
              <div className="text-muted">No song selected</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
