// Builds build/icon.png (512×512, square) from assets/logo/logoB.svg: run with `npm run icon`.
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

setTimeout(() => { console.error('timed out'); app.exit(1); }, 30000);
app.whenReady().then(async () => {
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, '..', 'assets', 'logo', 'logoB.svg')).toString('base64');
  const w = new BrowserWindow({ show: false });
  await w.loadURL('data:text/html,<html><body></body></html>');
  const data = await w.webContents.executeJavaScript(`new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 512;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(16, 16, 480, 480, 108); x.fill();
      const dw = 420, dh = dw * img.height / img.width;
      x.drawImage(img, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
      ok(c.toDataURL('image/png'));
    };
    img.src = ${JSON.stringify(logo)};
  })`);
  fs.mkdirSync(path.join(__dirname, '..', 'build'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'build', 'icon.png'), Buffer.from(data.split(',')[1], 'base64'));
  console.log('build/icon.png written');
  app.exit(0);
});
