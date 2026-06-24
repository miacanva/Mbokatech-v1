const fs = require('fs');
const path = require('path');
const settingsPath = path.join(__dirname, 'settings.json');
let settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

const PREFIX = settings.prefix || '.';
const firstMessageTracker = new Map();

const loadSettings = () => {
    settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
};

const saveSettings = () => {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
};

async function handleMessages(sock, m) {
    const msg = m.messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const content = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const isCommand = content.startsWith(PREFIX);
    const sender = msg.key.participant || msg.key.remoteJid;

    console.log(`[${new Date().toLocaleTimeString()}] ${from}: ${content.slice(0, 50)}`);

    // ⭐ Auto First Message (5 min window)
    if (settings.features.autoFirstMessage && !isGroup && !isCommand) {
        const now = Date.now();
        const lastMsg = firstMessageTracker.get(from);
        const windowMs = (settings.autoMessages.firstMessageDelay || 5) * 60 * 1000;

        if (!lastMsg || (now - lastMsg) > windowMs) {
            firstMessageTracker.set(from, now);
            
            if (settings.autoTyping.enabled) {
                sock.sendPresenceUpdate('typing', from);
                setTimeout(() => sock.sendPresenceUpdate('available', from), settings.autoTyping.duration);
            }

            await sock.sendMessage(from, { text: settings.autoMessages.firstMessageText });
            console.log(`[AUTO MESSAGE] Sent to ${from}`);
        }
    }

    // Command handler
    if (isCommand) {
        const cmd = content.slice(PREFIX.length).split(' ')[0].toLowerCase();
        const args = content.slice(PREFIX.length).split(' ').slice(1);

        console.log(`[COMMAND] ${cmd} from ${from}`);

        try {
            // Auto typing
            if (settings.autoTyping.enabled) {
                sock.sendPresenceUpdate('typing', from);
                setTimeout(() => sock.sendPresenceUpdate('available', from), settings.autoTyping.duration);
            }

            switch (cmd) {
                case 'help':
                case 'menu':
                    await sock.sendMessage(from, {
                        text: `╔════════════════════════════════════════╗
║   🤖 MbokaTech v1 Commands 🤖        ║
╚════════════════════════════════════════╝

📱 **BASIC:**
  .help - Show this menu
  .ping - Check status  
  .info - Bot info

⚙️ **FEATURES:**
  .alwaysonline on/off
  .autoreact on/off
  .autofirstmsg on/off
  .autotype on/off
  .autorecord on/off
  .anticall on/off
  .antidelete on/off

💬 **CUSTOM MESSAGES:**
  .setfirstmsg [message]
  .getfirstmsg
  .resetfirstmsg

👥 **GROUP ADMIN:**
  .groupmute
  .groupunmute
  .kick @user
  .promote @user
  .demote @user

🎬 YouTube: @mbokatech
📱 Channel: https://whatsapp.com/channel/0029VbDOWGGCsU9GS5DfkY0j

Made with ❤️ from Tabora, Tanzania 🇹🇿`
                    });
                    break;

                case 'ping':
                    await sock.sendMessage(from, { text: '🏓 Pong! Bot is working.' });
                    break;

                case 'info':
                    loadSettings();
                    await sock.sendMessage(from, {
                        text: `╔════════════════════════════════════════╗
║   🤖 MbokaTech v1 Information 🤖    ║
╚════════════════════════════════════════╝

📱 Bot: ${settings.botName}
👤 Owner: ${settings.ownerName}
🌍 Origin: ${settings.origin}

✨ Active Features: 13

📱 Channel: ${settings.channelUrl}
🎬 YouTube: ${settings.youtubeChannel}

Made with ❤️ from Tabora, Tanzania 🇹🇿`
                    });
                    break;

                // ⭐ Feature toggles
                case 'alwaysonline':
                case 'autoreact':
                case 'autofirstmsg':
                case 'autotype':
                case 'autorecord':
                case 'anticall':
                case 'antidelete':
                    loadSettings();
                    const featureMap = {
                        'alwaysonline': 'alwaysOnline',
                        'autoreact': 'autoStatusReact',
                        'autofirstmsg': 'autoFirstMessage',
                        'autotype': 'autoTyping',
                        'autorecord': 'autoRecording',
                        'anticall': 'antiCall',
                        'antidelete': 'antiDelete'
                    };

                    const featureKey = featureMap[cmd];
                    const status = args[0]?.toLowerCase();
                    const featureName = cmd.replace(/([A-Z])/g, ' $1').toUpperCase();

                    if (cmd === 'autotype' || cmd === 'autorecord') {
                        if (status === 'on') {
                            settings.autoTyping.enabled = true;
                            saveSettings();
                            await sock.sendMessage(from, { text: `✅ ${featureName}: Enabled (12s)` });
                        } else if (status === 'off') {
                            settings.autoTyping.enabled = false;
                            saveSettings();
                            await sock.sendMessage(from, { text: `❌ ${featureName}: Disabled` });
                        }
                    } else {
                        if (status === 'on') {
                            settings.features[featureKey] = true;
                            saveSettings();
                            await sock.sendMessage(from, { text: `✅ ${featureName.slice(0, -1)}: Enabled` });
                        } else if (status === 'off') {
                            settings.features[featureKey] = false;
                            saveSettings();
                            await sock.sendMessage(from, { text: `❌ ${featureName.slice(0, -1)}: Disabled` });
                        }
                    }
                    break;

                // ⭐ Custom messages
                case 'setfirstmsg':
                    loadSettings();
                    const customMsg = args.join(' ');
                    if (customMsg) {
                        settings.autoMessages.firstMessageText = customMsg;
                        saveSettings();
                        await sock.sendMessage(from, { text: `✅ First Message Updated!\n\n${customMsg}` });
                    } else {
                        await sock.sendMessage(from, { text: 'Usage: .setfirstmsg [your message]' });
                    }
                    break;

                case 'getfirstmsg':
                    loadSettings();
                    await sock.sendMessage(from, { text: `📝 Current First Message:\n\n${settings.autoMessages.firstMessageText}` });
                    break;

                case 'resetfirstmsg':
                    loadSettings();
                    settings.autoMessages.firstMessageText = 'Karibu ꧁✞ 💀Ᏽ𐋅Ꝋ𐌔𐌕 ✞ ꧂ !\nBoss wangu yupo offline sahini amechil zake hiko kitaa\nAtakujibu akirudi online so Stay tuned! 🙏';
                    saveSettings();
                    await sock.sendMessage(from, { text: '✅ First Message Reset to Default' });
                    break;

                case 'groupmute':
                    if (isGroup) {
                        await sock.sendMessage(from, { text: '🔇 Group muted by admin' });
                    } else {
                        await sock.sendMessage(from, { text: 'This command only works in groups.' });
                    }
                    break;

                case 'groupunmute':
                    if (isGroup) {
                        await sock.sendMessage(from, { text: '🔊 Group unmuted!' });
                    } else {
                        await sock.sendMessage(from, { text: 'This command only works in groups.' });
                    }
                    break;

                case 'kick':
                    if (!isGroup) {
                        await sock.sendMessage(from, { text: 'This command only works in groups.' });
                    } else {
                        await sock.sendMessage(from, { text: 'Please mention user to kick' });
                    }
                    break;

                case 'promote':
                    if (!isGroup) {
                        await sock.sendMessage(from, { text: 'This command only works in groups.' });
                    } else {
                        await sock.sendMessage(from, { text: 'Please mention user to promote' });
                    }
                    break;

                case 'demote':
                    if (!isGroup) {
                        await sock.sendMessage(from, { text: 'This command only works in groups.' });
                    } else {
                        await sock.sendMessage(from, { text: 'Please mention user to demote' });
                    }
                    break;

                default:
                    await sock.sendMessage(from, { text: '❌ Command not found. Type .help' });
            }
        } catch (error) {
            console.error('[ERROR]', error);
            await sock.sendMessage(from, { text: '❌ An error occurred.' });
        }
    }
}

module.exports = { handleMessages };