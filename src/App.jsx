import { useState, useEffect, useRef } from 'react';
import './index.css';

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [duration, setDuration] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [trackInfo, setTrackInfo] = useState({
    name: 'Sample 90s Track',
    artist: 'Replace with your MP3 in public folder',
    coverArt: '/bg.jpg'
  });
  
  const ytPlayerRef = useRef(null);
  const timeUpdateIntervalRef = useRef(null);

  // Time clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize YouTube IFrame API
  useEffect(() => {
    // Load YouTube API script if not already loaded
    if (!document.getElementById('youtube-api-script')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-api-script';
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    window.onYouTubeIframeAPIReady = () => {
      ytPlayerRef.current = new window.YT.Player('youtube-player-container', {
        height: '0',
        width: '0',
        playerVars: {
          listType: 'playlist',
          list: 'PL0umg_TNpoZTTdZVIi5tfX69pRmoMFGna',
          autoplay: 0,
          controls: 0,
          disablekb: 1,
        },
        events: {
          onReady: (event) => {
            setTrackInfo(prev => ({ ...prev, name: 'Ready to play...', artist: '90s Bollywood' }));
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              
              // Poll for time updates
              timeUpdateIntervalRef.current = setInterval(() => {
                if (ytPlayerRef.current && ytPlayerRef.current.getCurrentTime) {
                  const current = ytPlayerRef.current.getCurrentTime();
                  const total = ytPlayerRef.current.getDuration();
                  setCurrentPosition(current * 1000);
                  setDuration(total * 1000);
                  setProgress((current / total) * 100);
                  
                  // Update track info if available
                  const videoData = ytPlayerRef.current.getVideoData();
                  if (videoData && videoData.title) {
                    setTrackInfo(prev => ({ ...prev, name: videoData.title, artist: 'YouTube Playlist' }));
                  }
                }
              }, 1000);
            } else {
              setIsPlaying(false);
              if (timeUpdateIntervalRef.current) {
                clearInterval(timeUpdateIntervalRef.current);
              }
            }
          }
        }
      });
    };

    return () => {
      if (timeUpdateIntervalRef.current) clearInterval(timeUpdateIntervalRef.current);
      delete window.onYouTubeIframeAPIReady;
    };
  }, []);

  const togglePlay = () => {
    if (ytPlayerRef.current && ytPlayerRef.current.getPlayerState) {
      const state = ytPlayerRef.current.getPlayerState();
      if (state === window.YT.PlayerState.PLAYING) {
        ytPlayerRef.current.pauseVideo();
      } else {
        ytPlayerRef.current.playVideo();
      }
    }
  };

  const nextTrack = () => {
    if (ytPlayerRef.current && ytPlayerRef.current.nextVideo) {
      ytPlayerRef.current.nextVideo();
    }
  };

  const prevTrack = () => {
    if (ytPlayerRef.current && ytPlayerRef.current.previousVideo) {
      ytPlayerRef.current.previousVideo();
    }
  };

  const seek = (newProgress) => {
    if (ytPlayerRef.current && ytPlayerRef.current.seekTo) {
      const newTime = (newProgress / 100) * (duration / 1000);
      ytPlayerRef.current.seekTo(newTime, true);
      setCurrentPosition(newTime * 1000);
    }
  };

  const formatTime = (ms) => {
    if (isNaN(ms) || ms === 0) return "0:00";
    const seconds = Math.floor(ms / 1000);
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <div className="hero-bg"></div>
      
      <header className="header-top">
        <div className="header-left">
          <div className="time-display">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase()}
          </div>
          <a href="https://x.com/iamshubham721" target="_blank" rel="noopener noreferrer" className="credit-link">
            Created by @iamshubham721
          </a>
        </div>

        <div className="header-center">
          <div className="live-indicator" aria-live="polite">
            <span className="pulse-dot"></span>
            <span style={{ tabularNums: true }}>30</span>
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>online</span>
          </div>
        </div>

        <div className="header-links">
          <a href="https://open.spotify.com/playlist/3iYHVXAyUepzzNPKaGn3p1" target="_blank" rel="noopener noreferrer" className="pill-button" aria-label="Open on Spotify">
            <svg viewBox="0 0 24 24">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
            </svg>
            <span>Spotify</span>
            <svg className="arrow" viewBox="0 0 24 24">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </a>
          <a href="https://music.youtube.com/playlist?list=PLTJ1PnzCWyFw" target="_blank" rel="noopener noreferrer" className="pill-button" aria-label="Open on YouTube Music">
            <svg viewBox="0 0 24 24">
              <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z"/>
            </svg>
            <span>YT Music</span>
            <svg className="arrow" viewBox="0 0 24 24">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </a>
        </div>
      </header>

      <main className="main-content">
        <div className="player-wrapper">
          <div className="player-card">
            <div className={`album-art-wrapper`}>
              <div className={`album-art ${isPlaying ? 'spinning' : 'paused'}`}>
                <img src={trackInfo.coverArt} alt="Album Art" />
              </div>
              <div className="vinyl-center"></div>
            </div>

            <div className="track-info">
              <p className="track-title">{trackInfo.name}</p>
              <p className="track-artist">{trackInfo.artist}</p>
              
              <div className="progress-container">
                <div className="progress-bar" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const newProgress = (clickX / rect.width) * 100;
                  setProgress(newProgress);
                  seek(newProgress);
                }}>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className="progress-thumb" style={{ left: `${progress}%` }}></div>
                </div>
                <div className="time-labels">
                  <span>{formatTime(currentPosition)}</span>
                  <span style={{ margin: '0 4px' }}>/</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>

            <div className="player-controls">
              <button className="control-btn" aria-label="Previous track" onClick={prevTrack}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
                </svg>
              </button>
              <button 
                className="control-btn play-btn" 
                aria-label="Play/Pause"
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <svg className="pause-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                ) : (
                  <svg className="play-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                )}
              </button>
              <button className="control-btn" aria-label="Next track" onClick={nextTrack}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16 6h2v12h-2zm-2 6L5.5 6v12z"/>
                </svg>
              </button>
            </div>
            
            {/* Hidden YouTube Element */}
            <div id="youtube-player-container" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}></div>
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
