import React, { useState } from 'react';

const DEVICES = [
  { id: 'desktop', label: '🖥️ PC View', width: '100%', height: '100%', framed: false },
  { id: 'iphone', label: '📱 iPhone (390×844)', width: '390px', height: '844px', framed: true },
  { id: 'iphone-pro-max', label: '📱 iPhone Max (430×932)', width: '430px', height: '932px', framed: true }
];

export default function ResponsivePreview() {
  const [device, setDevice] = useState('desktop');
  const active = DEVICES.find(d => d.id === device) || DEVICES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden', background: '#1e1b2e' }}>
      {/* Local-only Preview Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '8px 12px',
          background: '#161324',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0,
          flexWrap: 'wrap',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}
      >
        <span style={{ color: '#f9a8d4', fontSize: '12px', fontWeight: 700, marginRight: '6px' }}>
          Preview:
        </span>
        {DEVICES.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDevice(d.id)}
            style={{
              padding: '5px 12px',
              borderRadius: '999px',
              border: device === d.id ? '1.5px solid #f472b6' : '1px solid rgba(255,255,255,0.2)',
              background: device === d.id ? '#db2777' : 'rgba(255,255,255,0.06)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Preview Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: active.framed ? 'center' : 'stretch',
          justifyContent: 'center',
          padding: active.framed ? '16px' : '0',
          overflow: 'auto'
        }}
      >
        {active.framed ? (
          <div
            style={{
              position: 'relative',
              width: `calc(${active.width} + 16px)`,
              height: `min(calc(${active.height} + 16px), 100%)`,
              maxHeight: `calc(${active.height} + 16px)`,
              background: '#0f0e17',
              borderRadius: '44px',
              padding: '8px',
              boxShadow: '0 24px 70px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.16)',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              flexShrink: 0
            }}
          >
            {/* Dynamic Island */}
            <div
              style={{
                position: 'absolute',
                top: '14px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '110px',
                height: '26px',
                borderRadius: '999px',
                background: '#09090b',
                zIndex: 2,
                pointerEvents: 'none'
              }}
            />
            <iframe
              title="Solyminx Orders iPhone Preview"
              src="/?preview=embed"
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: '36px',
                background: '#fff5f7'
              }}
            />
          </div>
        ) : (
          <iframe
            title="Solyminx Orders Desktop Preview"
            src="/?preview=embed"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              background: '#fff5f7'
            }}
          />
        )}
      </div>
    </div>
  );
}
