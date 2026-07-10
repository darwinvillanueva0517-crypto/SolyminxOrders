const fs = require('fs');
let c = fs.readFileSync('src/App.js', 'utf8');

// Fix currency symbol (Latin-1 double encoded)
c = c.split('\u00e2\u0082\u00b1').join('\u20b1');  // ₱

// Fix times symbol
c = c.split('\u00c3\u00b7').join('\u00d7');  // no, that's ÷
// Actually the garbled × is: Ã× => 0xC3 0x97 which IS × in UTF-8 read as Latin1
// Let's just be precise:
c = c.split('Ã\u00d7').join('\u00d7');

// Fix emojis - these are UTF-8 bytes read as Windows-1252
// 📦 = F0 9F 93 A6, garbled as ðŸ"¦
c = c.split('ðŸ"¦').join('📦');
c = c.split('ðŸ\u2019°').join('💰');
c = c.split('ðŸ"ˆ').join('📈');
c = c.split('ðŸ\u2019¥').join('👥');
c = c.split('ðŸ†').join('🏆');
c = c.split('ðŸ"…').join('📅');
c = c.split('âœ¨').join('✨');
c = c.split('ðŸ"Š').join('📊');
c = c.split('ðŸ"œ').join('📜');
c = c.split('ðŸ"').join('🔍');
c = c.split('ðŸ\u2019¬').join('💬');
c = c.split('ðŸŽµ').join('🎵');
c = c.split('ðŸ"¸').join('📸');
c = c.split('ðŸš¶').join('🚶');
c = c.split('ðŸ"±').join('📱');

// Fix currency ₱ = E2 82 B1
c = c.split('\u00e2\u0082\u00b1').join('₱');
// Actually let's just look for the raw garbled pattern
// â‚± is: 0xE2 0x80 0x9A 0xC2 0xB1 when double encoded... 
// The display shows â‚± which is U+00E2, U+0082, U+00B1
c = c.split('\u00e2\u20ac\u00b1').join('₱');

fs.writeFileSync('src/App.js', c, 'utf8');
console.log('Done! File size: ' + c.length);
