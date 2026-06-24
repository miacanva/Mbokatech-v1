import { Boom } from '@hapi/boom';
import pino from 'pino';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { makeWASocket, useMultiFileAuthState } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const settingsPath = path.join(__dirname, '../settings.json');
const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

const OWNER_NUMBER = settings.ownerNumber || '255623553450';
const OWNER_NAME = settings.ownerName || 'Sultan';
const BOT_NAME = settings.botName || 'MbokaTech v1';
const ORIGIN = settings.origin || 'Tabora, Tanzania 🇹🇿';
const YOUTUBE = settings.youtubeChannel;
const CHANNEL_URL = settings.channelUrl;
const PREFIX = settings.prefix || '.';

const features = settings.features;
const autoMessages = settings.autoMessages;
const autoTyping = settings.autoTyping;
const autoRecording = settings.autoRecording;

const firstMessageTracker = new Map();

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    browser: ['MbokaTech', 'Chrome', '2.0.0'],
    syncFullHistory: false
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    
    if (qr) {
      console.log('\n╔════════════════════════════════════════════╗');
      console.log('║   📱 SCAN THIS QR CODE WITH WHATSAPP   📱   ║');
      console.log('╚════════════════════════════════════════════╝\n');
      qrcode.generate(qr, { small: true });
      console.log('\n💡 Go to WhatsApp Settings → Linked Devices\n');
    }

    if (connection === 'open') {
      console.log('\n✅ MbokaTech v1 Connected!\n');
      console.log('╔════════════════════════════════════════════╗');
      console.log('║   🤖 MbokaTech v1 - Online! 🤖           ║');
      console.log('║   Created from Tabora, Tanzania 🇹🇿        ║');
      console.log('║                                            ║');
      console.log(`║   Owner: ${OWNER_NAME.padEnd(37)}║`);
      console.log('║   Status: ✅ Online & Ready                 ║');
      console.log('║   Features: 13 Active                       ║');
      console.log('║                                            ║');
      console.log('║   Type .help for all commands             ║');
      console.log('╚════════════════════════════════════════════╝\n');
    }

    if (connection === 'close') {
      const shouldReconnect = lastDisconnect.error?.output?.statusCode !== 401;
      if (shouldReconnect) setTimeout(startBot, 3000);
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const content = msg.message.conversation || '';
    const isCommand = content.startsWith(PREFIX);

    if (features.autoFirstMessage && !isGroup && !isCommand) {
      const now = Date.now();
      const lastMsg = firstMessageTracker.get(from);
      const windowMs = (autoMessages.firstMessageDelay || 5) * 60 * 1000;

      if (!lastMsg || (now - lastMsg) > windowMs) {
        firstMessageTracker.set(from, now);
        
        if (autoTyping.enabled) {
          sock.sendPresenceUpdate('typing', from);
          setTimeout(() => sock.sendPresenceUpdate('available', from), autoTyping.duration);
        }

        await sock.sendMessage(from, { text: autoMessages.firstMessageText });
      }
    }

    if (isCommand) {
      const cmd = content.slice(PREFIX.length).split(' ')[0].toLowerCase();
      const args = content.slice(PREFIX.length).split(' ').slice(1);

      if (autoTyping.enabled) {
        sock.sendPresenceUpdate('typing', from);
        setTimeout(() => sock.sendPresenceUpdate('available', from), autoTyping.duration);
      }

      try {
        switch (cmd) {
          case 'help':
            await sock.sendMessage(from, {
              text: 'MbokaTech v1 Commands:\n\n.ping - Check status\n.info - Bot info\n.alwaysonline on/off\n.autoreact on/off\n.autofirstmsg on/off\n.autotype on/off\n.autorecord on/off\n.setfirstmsg [msg]\n.getfirstmsg\n.resetfirstmsg\n\nYouTube: @mbokatech'
            });
            break;
          case 'ping':
            await sock.sendMessage(from, { text: '🏓 Pong! Bot working.' });
            break;
          case 'info':
            await sock.sendMessage(from, {
              text: `Bot: ${BOT_NAME}\nOwner: ${OWNER_NAME}\nOrigin: ${ORIGIN}\nFeatures: 13 Active\n\nYouTube: ${YOUTUBE}`
            });
            break;
          case 'alwaysonline':
            const status = args[0]?.toLowerCase();
            if (status === 'on') {
              settings.features.alwaysOnline = true;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '✅ Always Online: Enabled' });
            } else if (status === 'off') {
              settings.features.alwaysOnline = false;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '❌ Always Online: Disabled' });
            }
            break;
          case 'autoreact':
            const reactStatus = args[0]?.toLowerCase();
            if (reactStatus === 'on') {
              settings.features.autoStatusReact = true;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '✅ Auto Status React: Enabled' });
            } else if (reactStatus === 'off') {
              settings.features.autoStatusReact = false;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '❌ Auto Status React: Disabled' });
            }
            break;
          case 'autofirstmsg':
            const msgStatus = args[0]?.toLowerCase();
            if (msgStatus === 'on') {
              settings.features.autoFirstMessage = true;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '✅ Auto First Message: Enabled (5 min)' });
            } else if (msgStatus === 'off') {
              settings.features.autoFirstMessage = false;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '❌ Auto First Message: Disabled' });
            }
            break;
          case 'autotype':
            const typeStatus = args[0]?.toLowerCase();
            if (typeStatus === 'on') {
              settings.autoTyping.enabled = true;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '✅ Auto Typing: Enabled (12s)' });
            } else if (typeStatus === 'off') {
              settings.autoTyping.enabled = false;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '❌ Auto Typing: Disabled' });
            }
            break;
          case 'autorecord':
            const recordStatus = args[0]?.toLowerCase();
            if (recordStatus === 'on') {
              settings.autoRecording.enabled = true;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '✅ Auto Recording: Enabled (12s)' });
            } else if (recordStatus === 'off') {
              settings.autoRecording.enabled = false;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: '❌ Auto Recording: Disabled' });
            }
            break;
          case 'setfirstmsg':
            const customMsg = args.join(' ');
            if (customMsg) {
              settings.autoMessages.firstMessageText = customMsg;
              fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
              await sock.sendMessage(from, { text: `✅ Updated!\n${customMsg}` });
            }
            break;
          case 'getfirstmsg':
            await sock.sendMessage(from, { text: settings.autoMessages.firstMessageText });
            break;
          case 'resetfirstmsg':
            settings.autoMessages.firstMessageText = 'Karibu ꧁✞ 💀Ᏽ𐋅Ꝋ𐌔𐌕 ✞ ꧂ !\nBoss wangu yupo offline sahini amechil zake hiko kitaa\nAtakujibu akirudi online so Stay tuned! 🙏';
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            await sock.sendMessage(from, { text: '✅ Reset to default' });
            break;
          default:
            await sock.sendMessage(from, { text: '❌ Command not found. Use .help' });
        }
      } catch (error) {
        console.error(error);
      }
    }
  });
}

startBot().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});