const { packager } = require('@electron/packager');
const path = require('path');
const fs = require('fs');

async function run() {
  console.log('Packaging MIRAN...');
  const appPaths = await packager({
    dir: __dirname,
    name: 'MIRAN',
    platform: 'win32',
    arch: 'x64',
    icon: path.join(__dirname, 'nayar.ico'),
    out: path.join(__dirname, 'dist-desktop'),
    overwrite: true,
    prune: true,
    ignore: [/dist-desktop/, /node_modules\/@electron\/packager/]
  });
  console.log('Wrote MIRAN to:', appPaths[0]);
}

run().catch(console.error);
