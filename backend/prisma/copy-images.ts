import fs from 'fs';
import path from 'path';

const sourceDir = 'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810';
const destDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// Mapping from source file names to target file names based on SKU/Product
const fileMappings = [
  {
    source: 'media__1781695239154.jpg', // Chitato
    target: 'chitato.jpg'
  },
  {
    source: 'media__1781695239225.jpg', // Aqua
    target: 'aqua.jpg'
  },
  {
    source: 'media__1781695239230.jpg', // Sunlight
    target: 'sunlight.jpg'
  },
  {
    source: 'media__1781695239315.jpg', // Rinso Matic
    target: 'rinso.jpg'
  },
  {
    source: 'media__1781695239336.png', // Indomie
    target: 'indomie.png'
  }
];

console.log('Starting file copy...');

fileMappings.forEach(mapping => {
  const sourcePath = path.join(sourceDir, mapping.source);
  const destPath = path.join(destDir, mapping.target);

  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, destPath);
    console.log(`Successfully copied ${mapping.source} -> ${mapping.target}`);
  } else {
    console.error(`Error: Source file not found: ${sourcePath}`);
  }
});

console.log('Copy process completed.');
