import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Calendar, GitCompare } from 'lucide-react';

export default function TimeScrubber({
  currentDate,
  availableDates = [],
  currentDateIndex = 0,
  onDateSelect,
  onNext,
  onPrev,
  onOpenDiffModal,
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Playback timer
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        if (currentDateIndex < availableDates.length - 1) {
          onDateSelect(availableDates[currentDateIndex + 1]);
        } else {
          setIsPlaying(false);
        }
      }, 2000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, currentDateIndex, availableDates, onDateSelect]);

  // Format month ticks
  const formatMonthTick = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`;
  };

  return (
    <footer className="bottom-scrubber">
      {/* Play/Pause Button */}
      <button
        className="scrubber-play-btn"
        onClick={() => setIsPlaying(!isPlaying)}
        title={isPlaying ? 'Pause timeline' : 'Play timeline'}
      >
        {isPlaying ? <Pause size={18} fill="#ffffff" /> : <Play size={18} fill="#ffffff" />}
      </button>

      {/* Date Display */}
      <div className="scrubber-date-display">
        <span className="scrubber-date-label">TIMELINE SCRUBBER DATE</span>
        <div className="scrubber-date-value">
          <Calendar size={15} color="#0284c7" />
          <span>{currentDate}</span>
        </div>
      </div>

      {/* Timeline Continuous Track with Discrete Event Dots */}
      <div className="timeline-rail-container">
        <div className="timeline-rail-track">
          {availableDates.map((date, idx) => {
            const percent =
              availableDates.length > 1
                ? (idx / (availableDates.length - 1)) * 100
                : 50;
            const isActive = date === currentDate;

            return (
              <div
                key={date}
                className={`timeline-dot-item ${isActive ? 'active' : ''}`}
                style={{ left: `${percent}%` }}
                onClick={() => onDateSelect(date)}
                title={`Snapshot: ${date}`}
              />
            );
          })}
        </div>

        {/* Month Ticks underneath */}
        <div className="timeline-labels-row">
          <span>{formatMonthTick(availableDates[0])}</span>
          {availableDates.length > 4 && (
            <span>{formatMonthTick(availableDates[Math.floor(availableDates.length * 0.25)])}</span>
          )}
          {availableDates.length > 2 && (
            <span>{formatMonthTick(availableDates[Math.floor(availableDates.length * 0.5)])}</span>
          )}
          {availableDates.length > 4 && (
            <span>{formatMonthTick(availableDates[Math.floor(availableDates.length * 0.75)])}</span>
          )}
          <span>{formatMonthTick(availableDates[availableDates.length - 1])}</span>
        </div>
      </div>

      {/* Step Navigation Controls & Diff Compare Button */}
      <div className="timeline-nav-group">
        <button
          className="timeline-nav-btn"
          onClick={onPrev}
          disabled={currentDateIndex <= 0}
          title="Previous Snapshot"
        >
          <ChevronLeft size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> Prev
        </button>
        <button
          className="timeline-nav-btn"
          onClick={onNext}
          disabled={currentDateIndex >= availableDates.length - 1}
          title="Next Snapshot"
        >
          Next <ChevronRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
        </button>

        {onOpenDiffModal && (
          <button
            type="button"
            className="timeline-nav-btn"
            onClick={onOpenDiffModal}
            title="Compare Side-by-Side Snapshot Diffs"
            style={{
              backgroundColor: '#f0f9ff',
              borderColor: '#bae6fd',
              color: '#0284c7',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <GitCompare size={13} />
            <span>Compare Diffs</span>
          </button>
        )}
      </div>
    </footer>
  );
}
