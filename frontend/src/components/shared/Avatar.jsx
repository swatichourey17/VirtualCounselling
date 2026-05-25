import React from 'react';
import { getInitials, avatarColor } from '../../utils/helpers';
export default function Avatar({ name = '?', size = 40, color, style = {} }) {
  const bg = color || avatarColor(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, fontSize: size * 0.36, flexShrink: 0,
      userSelect: 'none', letterSpacing: '0.5px', ...style,
    }}>
      {getInitials(name)}
    </div>
  );
}
