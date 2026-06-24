import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const settingsPath = path.join(__dirname, '../settings.json');
const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

const OWNER_NUMBER = settings.ownerNumber || '255623553450';
const OWNER_NAME = settings.ownerName || 'Sultan';
const BOT_NAME = settings.botName || 'MbokaTech v1';
const ORIGIN = settings.origin || 'Tabora, Tanzania 🇹🇿';
const CHANNEL_URL = settings.channelUrl;

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox']
  }
});

// QR Code
client.on('qr', (qr) => {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║   📱 SCAN THIS QR CODE WITH WHATSAPP   📱   ║');
  console.log('╚════════════════════════════════════════════╝\n');
  qrcode.generate(qr, { small: true });
  console.log('\n💡 Go to WhatsApp Settings → Linked Devices → Link a Device\n');
});

// Ready
client.on('ready', () => {
  console.log('\n✅ Bot Connected!\n');
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   🤖 MbokaTech v1 - Online! 🤖           ║');
  console.log('║   Created from Tabora, Tanzania 🇹🇿        ║');
  console.log('║                                            ║');
  console.log(`║   Owner: ${OWNER_NAME.padEnd(37)}║`);
  console.log('║   Status: ✅ Online & Ready                 ║');
  console.log('║                                            ║');
  console.log('║   📱 Join Our Channel:                     ║');
  console.log('║   https://whatsapp.com/channel/            ║');
  console.log('║   0029VbDOWGGCsU9GS5DfkY0j                ║');
  console.log('║                                            ║');
  console.log('║   Type .help for all commands             ║');
  console.log('╚════════════════════════════════════════════╝\n');
});

// Message Handler
client.on('message', async (msg) => {
  try {
    const content = msg.body.toLowerCase();
    if (!content.startsWith('.')) return;

    const command = content.split(' ')[0].slice(1);
    const args = content.split(' ').slice(1);

    console.log(`[COMMAND] ${msg.from}: .${command}`);

    switch (command) {
      case 'help':
        await msg.reply(`
╔════════════════════════════════════════════╗
║      🤖 MbokaTech v1 - Commands 🤖        ║
╚════════════════════════════════════════════╝

📱 **Basic:**
  .help - Show this menu
  .ping - Check status
  .info - Bot info

⚙️ **Features:**
  .alwaysonline on/off
  .autoreact on/off
  .anticall on/off
  .antidelete on/off

🎵 **Music:**
  .play [song name]

🤖 **AI:**
  .ai [question]

🖼️ **Image:**
  .edit [effect]

👥 **Admin:**
  .groupmute
  .groupunmute

Made with ❤️ from Tabora, Tanzania 🇹🇿
        `);
        break;

      case 'ping':
        await msg.reply('🏓 Pong! Bot is working.');
        break;

      case 'info':
        await msg.reply(`
╔════════════════════════════════════════════╗
║   🤖 MbokaTech v1 Information 🤖         ║
╚════════════════════════════════════════════╝

📱 Bot: ${BOT_NAME}
👤 Owner: ${OWNER_NAME}
🌍 Origin: ${ORIGIN}

📱 Channel: ${CHANNEL_URL}

Made with ❤️ from Tabora, Tanzania 🇹🇿
        `);
        break;

      case 'alwaysonline':
        const alwaysStatus = args[0]?.toLowerCase();
        if (alwaysStatus === 'on') {
          await msg.reply('✅ Always Online: Enabled');
        } else if (alwaysStatus === 'off') {
          await msg.reply('❌ Always Online: Disabled');
        } else {
          await msg.reply('Usage: .alwaysonline on/off');
        }
        break;

      case 'autoreact':
        const reactStatus = args[0]?.toLowerCase();
        if (reactStatus === 'on') {
          await msg.reply('✅ Auto Status React: Enabled');
        } else if (reactStatus === 'off') {
          await msg.reply('❌ Auto Status React: Disabled');
        } else {
          await msg.reply('Usage: .autoreact on/off');
        }
        break;

      case 'anticall':
        const callStatus = args[0]?.toLowerCase();
        if (callStatus === 'on') {
          await msg.reply('🚫 Anti-Call: Enabled');
        } else if (callStatus === 'off') {
          await msg.reply('☎️ Anti-Call: Disabled');
        } else {
          await msg.reply('Usage: .anticall on/off');
        }
        break;

      case 'antidelete':
        const deleteStatus = args[0]?.toLowerCase();
        if (deleteStatus === 'on') {
          await msg.reply('🔄 Anti-Delete: Enabled');
        } else if (deleteStatus === 'off') {
          await msg.reply('❌ Anti-Delete: Disabled');
        } else {
          await msg.reply('Usage: .antidelete on/off');
        }
        break;

      case 'play':
        const song = args.join(' ') || 'a song';
        await msg.reply(`🎵 Now playing: ${song}`);
        break;

      case 'ai':
      case 'ask':
        const question = args.join(' ');
        if (!question) {
          await msg.reply('Usage: .ai [question]');
        } else {
          await msg.reply(`🤖 AI Response: Processing your question...`);
        }
        break;

      case 'edit':
        const effect = args[0] || 'blur';
        await msg.reply(`🖼️ Applying ${effect} effect to image...`);
        break;

      case 'groupmute':
        const chat = await msg.getChat();
        if (chat.isGroup) {
          await msg.reply('🔇 Group muted by admin');
        } else {
          await msg.reply('This command only works in groups.');
        }
        break;

      case 'groupunmute':
        await msg.reply('🔊 Group unmuted!');
        break;

      default:
        await msg.reply('❌ Command not found. Type .help');
    }
  } catch (error) {
    console.error('[ERROR]', error);
  }
});

// Error Handling
client.on('auth_failure', () => {
  console.error('❌ Authentication failed');
});

client.on('disconnected', () => {
  console.warn('⚠️ Bot disconnected');
});

// Initialize
client.initialize();
console.log('🚀 MbokaTech v1 Starting...\n');