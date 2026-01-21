import React, { useEffect, useRef, useState } from 'react';
import api from '../api';

export default function Player({ current, onClose, onNext, onPrev }) {
  const audioRef = useRef(null);
  const [lyrics, setLyrics] = useState("Loading lyrics...");
  const [autoplay, setAutoplay] = useState(false);

  const cleanTitle = (title) => {
    if (!title) return "";
    return title.replace(/\(.*?\)/g, "").replace(/-.*/g, "").trim();
  };

  useEffect(() => {
    if (!current) return;

    // Fetch lyrics
    const fetchLyrics = async () => {
      try {
        const res = await api.get(
          `/songs/lyrics/?artist=${encodeURIComponent(current.artist)}&title=${encodeURIComponent(cleanTitle(current.title))}`
        );
        setLyrics(res.data.lyrics || "No lyrics found.");
      } catch {
        setLyrics("No lyrics found.");
      }
    };
    fetchLyrics();

    setTimeout(() => {
      audioRef.current?.load();
      audioRef.current?.play().catch(() => {});
    }, 100);
  }, [current]);

  const handleEnded = () => {
    if (autoplay && onNext) onNext();
  };

  if (!current) return null;

  return (
    <div className="player-card p-3 shadow rounded">

      <div className="d-flex justify-content-between align-items-start">
        <div>
          <h6>{current.title}</h6>
          <small className="text-muted">{current.artist}</small>
        </div>

        <button className="btn btn-sm btn-danger" onClick={onClose}>Close</button>
      </div>

      <div className="mt-3 d-flex gap-2 align-items-center">
        <button className="btn btn-sm btn-outline-secondary" disabled={!onPrev} onClick={onPrev}>Prev</button>

        <audio 
          ref={audioRef} 
          controls 
          onEnded={handleEnded}
          style={{ flex: 1 }}
        >
          <source src={current.preview} />
        </audio>

        <button className="btn btn-sm btn-outline-secondary" disabled={!onNext} onClick={onNext}>Next</button>
      </div>

      <button 
        className="btn btn-sm btn-outline-info mt-2"
        onClick={() => setAutoplay(!autoplay)}
      >
        {autoplay ? "Autoplay: On" : "Autoplay: Off"}
      </button>

      <div className="lyrics mt-3" style={{ maxHeight: 240, overflow: "auto" }}>
        <h6>Lyrics</h6>
        <pre className="small">{lyrics}</pre>
      </div>

    </div>
  )
}
