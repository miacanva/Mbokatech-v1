require('dotenv').config();
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

// Temp folder fix
const customTemp = path.join(process.cwd(), 'temp');
if (!fs.existsSync(customTemp)) fs.mkdirSync(customTemp, { recursive: true });
process.env.TMPDIR = customTemp;
process.env.TEMP = customTemp;
process.env.TMP = customTemp;

// Auto-cleaner every 3 hours
setInterval(() => {
    fs.readdir(customTemp, (err, files) => {
        if (err) return;
        for (const file of files) {
            const filePath = path.join(customTemp, file);
            fs.stat(filePath, (err, stats) => {
                if (!err && Date.now() - stats.mtimeMs > 3 * 60 * 60 * 1000) {
                    fs.unlink(filePath, () => { });
                }
            });
        }
    });
    console.log('🧹 Temp folder auto-cleaned');
}, 3 * 60 * 60 * 1000);

const settings = require('./settings');
const { handleMessages } = require('./main_handler');

const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');

const pino = require('pino');
const qrcode = require('qrcode-terminal');

let sock;

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    
    sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: true,
        browser: ['MbokaTech', 'Chrome', '2.0.0'],
        syncFullHistory: false
    });

    // Connection update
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
            console.log('║   Owner: Sultan                            ║');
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

    // Credentials update
    sock.ev.on('creds.update', saveCreds);

    // Message handler
    sock.ev.on('messages.upsert', async (m) => {
        try {
            await handleMessages(sock, m);
        } catch (error) {
            console.error('Message handling error:', error);
        }
    });

    return sock;
}

startBot().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});

module.exports = { startBot };