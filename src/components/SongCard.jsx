import React from 'react'

export default function SongCard({ song, onPlay, onToggleFav, isFav, isExternal }) {
  const hasAudio = !!song.preview;
  const title = song.title;
  const artist = song.artist;
  const cover = song.cover;

  return (
    <div className="card song-card shadow-sm">
      <div className="card-body d-flex align-items-center">

        <img 
          src={cover} 
          alt={title}
          style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }}
        />

        <div className="flex-grow-1 ms-3">
          <h6 className="card-title mb-0">{title}</h6>
          <p className="card-text small mb-0 text-muted">{artist}</p>
        </div>

        <div className="d-flex gap-2">

          <button 
            className="btn btn-sm btn-outline-primary"
            disabled={!hasAudio}
            onClick={() => onPlay(song)}
          >
            {hasAudio ? "Play" : "No Preview"}
          </button>

          <button
            className={`btn btn-sm ${isFav ? "btn-danger" : "btn-outline-danger"}`}
            onClick={() => onToggleFav(song)}
          >
            {isFav ? "Liked" : "Like"}
          </button>
        </div>

      </div>
    </div>
  )
}
