// src/pages/Favorites.jsx
import React, { useEffect, useState } from 'react'
import api from '../api'
import SongCard from '../components/SongCard'
import Player from '../components/Player'

export default function Favorites() {
  const [dbSongs, setDbSongs] = useState([])
  const [extSongs, setExtSongs] = useState([])
  const [current, setCurrent] = useState(null)
  const [queue, setQueue] = useState([])

  // Fetch DB + iTunes external favorites
  const fetchFavs = async () => {
    try {
      const [dbRes, extRes] = await Promise.all([
        api.get('/songs/favorites/'),
        api.get('/songs/external/favorites/')
      ])

      setDbSongs(dbRes.data || [])
      setExtSongs(extRes.data || [])
    } catch {
      setDbSongs([])
      setExtSongs([])
    }
  }

  useEffect(() => { fetchFavs() }, [])

  // External favorites -> convert to iTunes-style
  const externalFormatted = extSongs.map(s => ({
    id: s.external_id,
    title: s.title,
    artist: s.artist,
    preview: s.preview_url,
    cover: s.cover_image
  }))

  // Start player + queue
  const startPlayer = (song) => {
    const all = [...dbSongs.map(db => ({
      id: db.id,
      title: db.title,
      artist: db.artist,
      preview: db.audio_file,        // db songs use stored audio file
      cover: db.cover_image || ""
    })), ...externalFormatted]

    setQueue(all)
    setCurrent(song)
  }

  // Next / Prev
  const playNext = () => {
    if (!queue.length || !current) return
    const idx = queue.findIndex(s => s.id === current.id)
    const nextIdx = (idx + 1) % queue.length
    setCurrent(queue[nextIdx])
  }

  const playPrev = () => {
    if (!queue.length || !current) return
    const idx = queue.findIndex(s => s.id === current.id)
    const prevIdx = (idx - 1 + queue.length) % queue.length
    setCurrent(queue[prevIdx])
  }

  // Toggle favorites
  const onToggleFav = async (song) => {
    try {
      // DB Song
      if (!song.preview) {
        await api.post('/songs/toggle/', { song_id: song.id })
      } 
      // External iTunes Song
      else {
        await api.post('/songs/external/toggle/', {
          external_id: song.id,
          title: song.title,
          artist: song.artist,
          preview_url: song.preview,
          cover_image: song.cover
        })
      }

      fetchFavs()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div>
      <h4 className="mb-3">Your Liked Songs</h4>

      {/* DB Favorites */}
      <div className="mb-4">
        <h6>From App (DB)</h6>
        {dbSongs.length === 0 ? (
          <div className="text-muted">No DB favorites yet.</div>
        ) : (
          dbSongs.map(s => (
            <div key={`db-${s.id}`} className="mb-2">
              <SongCard 
                song={{
                  id: s.id,
                  title: s.title,
                  artist: s.artist,
                  preview: s.audio_file,
                  cover: s.cover_image || ""
                }}
                onPlay={() => startPlayer({
                  id: s.id,
                  title: s.title,
                  artist: s.artist,
                  preview: s.audio_file,
                  cover: s.cover_image || ""
                })}
                onToggleFav={() => onToggleFav({
                  id: s.id,
                  preview: null   // DB marker
                })}
                isFav={true}
                isExternal={false}
              />
            </div>
          ))
        )}
      </div>

      {/* External Favorites */}
      <div>
        <h6>iTunes Favorites</h6>
        {externalFormatted.length === 0 ? (
          <div className="text-muted">No external favorites yet.</div>
        ) : (
          externalFormatted.map(s => (
            <div key={`ext-${s.id}`} className="mb-2">
              <SongCard
                song={s}
                onPlay={() => startPlayer(s)}
                onToggleFav={() => onToggleFav(s)}
                isFav={true}
                isExternal={true}
              />
            </div>
          ))
        )}
      </div>

      {/* Now Playing */}
      {current && (
        <div className="mt-3">
          <Player 
            current={current}
            onClose={() => setCurrent(null)}
            onNext={playNext}
            onPrev={playPrev}
          />
        </div>
      )}
    </div>
  )
}
