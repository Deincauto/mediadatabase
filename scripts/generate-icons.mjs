import { ImageResponse } from 'next/og.js';
import { writeFileSync } from 'node:fs';

const BG = '#4f46e5';
const FG = 'white';

function playIcon({ size, scale = 0.5, maskableSafe = false }) {
  const glyphSize = size * (maskableSafe ? scale * 0.7 : scale);
  return {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BG,
      },
      children: {
        type: 'svg',
        props: {
          width: glyphSize,
          height: glyphSize,
          viewBox: '0 0 24 24',
          fill: FG,
          children: { type: 'path', props: { d: 'M8 5v14l11-7z' } },
        },
      },
    },
  };
}

async function render(tree, size, outPath) {
  const res = new ImageResponse(tree, { width: size, height: size });
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(outPath, buf);
  console.log('wrote', outPath, buf.length, 'bytes');
}

await render(playIcon({ size: 192 }), 192, 'public/icons/icon-192.png');
await render(playIcon({ size: 512 }), 512, 'public/icons/icon-512.png');
await render(playIcon({ size: 512, maskableSafe: true }), 512, 'public/icons/icon-maskable-512.png');
await render(playIcon({ size: 192 }), 192, 'src/app/icon.png');
await render(playIcon({ size: 180 }), 180, 'src/app/apple-icon.png');
