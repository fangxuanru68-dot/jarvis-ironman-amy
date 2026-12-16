type Props = { playing: boolean; year: string; chapterNumber: number };

export default function VintageProjector({ playing, year, chapterNumber }: Props) {
  return <div className="memory-machine">
    <svg className={`memory-projector ${playing ? 'is-playing' : ''}`} viewBox="0 0 220 250" role="img" aria-label={playing ? 'Projector playing' : 'Projector paused'}>
      <path className="projector-brass-detail" d="M28 224H192M49 187L35 224M171 187L185 224M52 112H176V190H52ZM176 131L204 119V171L176 159" />
      {[67, 153].map((x, reel) => <g className="memory-reel" key={x} style={{ transformOrigin: `${x}px 62px`, animationDirection: reel ? 'reverse' : 'normal' }}>
        <circle cx={x} cy="62" r="46" /><circle cx={x} cy="62" r="36" /><circle cx={x} cy="62" r="7" />
        {[0, 60, 120, 180, 240, 300].map(angle => <circle key={angle} cx={x} cy="35" r="10" transform={`rotate(${angle} ${x} 62)`} />)}
      </g>)}
      <path className="projector-film-path" d="M67 108V124H153V108M67 124H48M153 124H181" />
      {[0, 1, 2, 3, 4, 5].map(slot => <path key={slot} d={`M${72 + slot * 14} 119v10`} />)}
      <circle cx="111" cy="153" r="24" /><circle cx="111" cy="153" r="12" />
      <path className="projector-brass-detail" d="M65 137H39M58 128L39 116M158 137H181M166 128L185 116M78 177H146" />
      <text x="111" y="211" textAnchor="middle">STARK / {String(chapterNumber).padStart(2, '0')}</text>
    </svg>
    <span className="stony-label">{playing ? 'REEL RUNNING' : 'TRANSPORT / PAUSED'}</span>
    <strong>{year}</strong><span className="memory-beam" />
  </div>;
}
