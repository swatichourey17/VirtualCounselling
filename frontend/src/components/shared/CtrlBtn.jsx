import React, { useState } from 'react';
export default function CtrlBtn({ icon, label, active = true, isEnd = false, onClick, size = 50 }) {
  const [hov, setHov] = useState(false);
  const bg = isEnd
    ? (hov ? '#c1121f' : '#E63946')
    : active
      ? (hov ? 'rgba(123,47,190,0.25)' : 'rgba(255,255,255,0.13)')
      : (hov ? 'rgba(230,57,70,0.2)'   : 'rgba(255,255,255,0.07)');
  const border = isEnd ? 'none' : active
    ? '1.5px solid rgba(255,255,255,0.2)'
    : '1.5px solid rgba(230,57,70,0.5)';
  return (
    <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:5 }}>
      <button onClick={onClick}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{ width:size,height:size,borderRadius:'50%',border,background:bg,
          display:'flex',alignItems:'center',justifyContent:'center',
          transition:'all 0.18s',transform:hov?'scale(1.1)':'scale(1)',outline:'none' }}>
        <span style={{ fontSize: size*0.38 }}>{icon}</span>
      </button>
      <span style={{ fontSize:11,fontWeight:500,color:isEnd?'#ffb3b8':active?'#d4c8ff':'#ff8fa3' }}>{label}</span>
    </div>
  );
}
