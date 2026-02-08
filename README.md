# 🦞 Clawdi Dashboard

A clean, modern dashboard for monitoring your OpenClaw subagents, gateway status, and system activity.

![Dashboard Preview](https://via.placeholder.com/800x400/0d1117/58a6ff?text=Clawdi+Dashboard)

## Features

- 📊 **Real-time Gateway Status** - Monitor your OpenClaw gateway health
- 📡 **Connected Nodes** - See all connected nodes at a glance
- 🤖 **Subagent Overview** - Track all subagents with their status and activity
- 📋 **Recent Activity** - View completed and failed tasks
- 🎨 **Dark Theme** - Easy on the eyes with GitHub-inspired styling
- 📱 **Responsive** - Works on desktop, tablet, and mobile
- 🔄 **Auto-refresh** - Data refreshes every 30 seconds

## Quick Start

1. Clone this repository:
   ```bash
   git clone https://github.com/carlo/clawdi-dashboard.git
   cd clawdi-dashboard
   ```

2. Open `index.html` in your browser, or serve with a local server:
   ```bash
   python3 -m http.server 8080
   # Then visit http://localhost:8080
   ```

## Data Format

The dashboard reads from `data/status.json`. Update this file with your system's current state:

```json
{
  "gateway": {
    "status": "online",
    "version": "1.0.0",
    "uptime": 86400,
    "activeSessions": 3
  },
  "nodes": [...],
  "subagents": [...],
  "recentActivity": [...]
}
```

See `data/status.json` for a complete example.

## Updating the Dashboard

### Manual Updates

Simply edit `data/status.json` and refresh the browser.

### Automated Updates (Recommended)

Set up a cron job or use your OpenClaw skills to automatically generate the status file:

```bash
# Example: Update status every minute
* * * * * /path/to/your/update-script.sh > /path/to/clawdi-dashboard/data/status.json
```

### API Integration

You can modify `app.js` to fetch from an API endpoint instead of a static JSON file:

```javascript
const CONFIG = {
    DATA_URL: 'https://your-api.com/clawdi/status',
    // ...
};
```

## GitHub Pages Deployment

This repository is configured to deploy to GitHub Pages automatically:

1. Go to **Settings** → **Pages** in your repository
2. Select "Deploy from a branch"
3. Choose the `main` branch and `/ (root)` folder
4. Click Save

Your dashboard will be available at `https://carlo.github.io/clawdi-dashboard`

## Customization

### Colors

Edit CSS variables in `styles.css`:

```css
:root {
    --bg-primary: #0d1117;    /* Main background */
    --accent-primary: #58a6ff; /* Primary accent */
    --status-running: #3fb950; /* Success color */
    --status-error: #f85149;   /* Error color */
}
```

### Refresh Interval

Change the auto-refresh interval in `app.js`:

```javascript
const CONFIG = {
    REFRESH_INTERVAL: 30000, // 30 seconds
    // ...
};
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT License - feel free to modify and distribute!

## Contributing

Contributions welcome! Please open an issue or pull request.

---

Built with ❤️ for the OpenClaw ecosystem
