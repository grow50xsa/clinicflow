const fs = require('fs');
const path = require('path');

// Using sharp if available, otherwise jimp
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('sharp not found, trying jimp...');
}

// Check if sharp is available by trying to process
if (sharp) {
  processWithSharp();
} else {
  processWithNode();
}

async function processWithSharp() {
  const imagePath = path.join(__dirname, 'IMG ver colors', 'Social-Media-Logo-collection-CIRCLE-2023.png');
  const outputDir = path.join(__dirname, 'src', 'assets', 'social-logos');
  
  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Load and get image metadata
  const image = sharp(imagePath);
  const metadata = await image.metadata();
  
  console.log(`Image dimensions: ${metadata.width}x${metadata.height}`);
  
  const width = metadata.width;
  const height = metadata.height;
  
  // Layout: 3 cols x 2 rows
  const colWidth = Math.floor(width / 3);
  const rowHeight = Math.floor(height / 2);
  
  console.log(`Column width: ${colWidth}, Row height: ${rowHeight}`);
  
  // Define logos positions (left, top, width, height)
  const logos = [
    { name: 'facebook', left: 0, top: 0, width: colWidth, height: rowHeight },
    { name: 'x', left: colWidth, top: 0, width: colWidth, height: rowHeight },
    { name: 'instagram', left: colWidth * 2, top: 0, width: colWidth, height: rowHeight },
    { name: 'snapchat', left: 0, top: rowHeight, width: colWidth, height: rowHeight },
    { name: 'tiktok', left: colWidth, top: rowHeight, width: colWidth, height: rowHeight },
    { name: 'whatsapp', left: colWidth * 2, top: rowHeight, width: colWidth, height: rowHeight },
  ];
  
  for (const logo of logos) {
    try {
      await sharp(imagePath)
        .extract({
          left: logo.left,
          top: logo.top,
          width: logo.width,
          height: logo.height,
        })
        .toFile(path.join(outputDir, `${logo.name}.png`));
      console.log(`✓ Saved ${logo.name}.png`);
    } catch (error) {
      console.error(`✗ Error saving ${logo.name}:`, error.message);
    }
  }
  
  console.log('Logo extraction complete!');
}

function processWithNode() {
  console.log('sharp not available - please install it with: npm install sharp');
  process.exit(1);
}
