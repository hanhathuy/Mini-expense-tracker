const { app, BrowserWindow } = require("electron");
const path = require("node:path");

if (process.platform === "win32") {
  app.setAppUserModelId("com.miniexpensetracker.app");
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1100,
    height: 760,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "icons", "icon.ico"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  window.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
