# 🤖 MbokaTech v1 - WhatsApp Bot

> **A powerful WhatsApp bot created from Tabora, Tanzania 🇹🇿**

## 📱 Bot Information

- **Bot Name**: MbokaTech v1
- **Owner**: Sultan
- **Origin**: Tabora, Tanzania 🇹🇿
- **WhatsApp Channel**: [Join Our Channel](https://whatsapp.com/channel/0029VbDOWGGCsU9GS5DfkY0j)

---

## ⚡ Features

✅ **Always Online** - Toggle on/off to keep bot active 24/7
✅ **Auto Status React** - Automatically react to status updates (on/off)
✅ **Anti-Call** - Block incoming calls
✅ **Anti-Delete** - Recover deleted messages
✅ **Group Admin Commands** - Manage groups like a pro
✅ **Song Play** - Stream and play songs
✅ **AI Integration** - Smart responses powered by AI
✅ **Image Editing** - Edit and filter images
✅ **Customizable Settings** - Easy configuration

---

## 🚀 Quick Start (Katabump Deployment)

### Step 1: Download & Extract
1. Download the bot files
2. Extract the ZIP file in your Katabump directory
3. Set the path to `../`

### Step 2: Configuration
1. Open `settings.json` file
2. Add your WhatsApp number (example format: `255623553450`)
3. Configure other settings as needed

### Step 3: Start the Bot
1. Run the bot in Katabump panel
2. Katabump will generate connection codes
3. Scan the QR code on WhatsApp to connect
4. Done! Your bot is now live 🎉

---

## 📋 File Structure

```
Mbokatech-v1/
├── assets/                 # Bot images and media
│   ├── logo.png
│   ├── welcome.jpg
│   └── banner.png
├── src/
│   ├── index.js           # Main bot entry point
│   ├── commands/          # Command handlers
│   ├── features/          # Feature modules
│   ├── utils/             # Utility functions
│   └── ai/                # AI integration
├── settings.json          # Configuration file
├── package.json           # Node dependencies
├── .env.example           # Environment variables template
├── katabump.json          # Katabump configuration
└── DEPLOYMENT.md          # Detailed deployment guide
```

---

## ⚙️ Configuration (settings.json)

```json
{
  "ownerName": "Sultan",
  "ownerNumber": "255623553450",
  "botName": "MbokaTech v1",
  "origin": "Tabora, Tanzania 🇹🇿",
  "features": {
    "alwaysOnline": true,
    "autoStatusReact": true,
    "antiCall": true,
    "antiDelete": true,
    "groupAdminCommands": true,
    "songPlay": true,
    "aiEnabled": true,
    "imageEditing": true
  },
  "channelUrl": "https://whatsapp.com/channel/0029VbDOWGGCsU9GS5DfkY0j"
}
```

---

## 📝 Usage Examples

### Enable/Disable Features
```
.alwaysonline on
.alwaysonline off
.autoreact on
.autoreact off
```

### Admin Commands
```
.groupmute
.groupunmute
.groupkick @user
.groupadmin @user
```

### AI & Entertainment
```
.ask [question]
.play [song name]
.edit image [filters]
```

---

## 🔧 Environment Variables

Create a `.env` file from `.env.example`:

```env
OWNER_NUMBER=255623553450
BOT_NAME=MbokaTech v1
AI_API_KEY=your_api_key_here
MUSIC_API_KEY=your_music_api_key
LOGS_CHANNEL=your_channel_id
```

---

## 📱 WhatsApp Connection via Katabump

1. **Install Katabump** on your server
2. **Extract bot files** to the root directory
3. **Set path** to `../`
4. **Open Katabump Panel** → Settings
5. **Enter your number**: `255623553450`
6. **Start Bot** in Katabump
7. **Scan QR Code** that Katabump generates
8. **Select "WhatsApp Web"** and authenticate
9. **Your bot is now connected!** ✅

---

## 🎯 Welcome Message

When the bot connects to WhatsApp, it will send:

```
╔════════════════════════════════════════════╗
║   🤖 MbokaTech v1 - Welcome! 🤖           ║
║   Created from Tabora, Tanzania 🇹🇿        ║
║                                            ║
║   Owner: Sultan                            ║
║   Status: ✅ Online & Ready                 ║
║                                            ║
║   📱 Join Our Channel:                     ║
║   https://whatsapp.com/channel/            ║
║   0029VbDOWGGCsU9GS5DfkY0j                ║
║                                            ║
║   Type .help for all commands             ║
╚════════════════════════════════════════════╝
```

---

## 🛠️ Deployment Methods

### 1. **Katabump Panel** (Recommended)
- Easiest setup
- No coding required
- One-click start/stop
- See `DEPLOYMENT.md`

### 2. **Local Machine**
```bash
npm install
node src/index.js
```

### 3. **VPS/Server**
```bash
git clone https://github.com/miacanva/Mbokatech-v1
cd Mbokatech-v1
npm install
node src/index.js
```

---

## 📞 Support & Help

- 💬 **WhatsApp Channel**: [Join here](https://whatsapp.com/channel/0029VbDOWGGCsU9GS5DfkY0j)
- 🐛 **Report Issues**: Create an issue on GitHub
- 📧 **Contact Owner**: Sultan

---

## 📄 License

MbokaTech v1 © 2024 - All rights reserved

---

**Made with ❤️ from Tabora, Tanzania 🇹🇿**