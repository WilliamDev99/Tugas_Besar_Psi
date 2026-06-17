const fs = require('fs');

const paths = [
  'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810\\media__1781695239154.jpg',
  'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810\\media__1781695239225.jpg',
  'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810\\media__1781695239230.jpg',
  'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810\\media__1781695239315.jpg',
  'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810\\media__1781695239336.png'
];

paths.forEach((p, idx) => {
  const exists = fs.existsSync(p);
  if (exists) {
    const stats = fs.statSync(p);
    console.log(`Image ${idx + 1}: ${p} exists, size = ${stats.size} bytes`);
  } else {
    console.log(`Image ${idx + 1}: ${p} DOES NOT EXIST`);
  }
});
