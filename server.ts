import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// In-memory persistent database for chat groups
const chatGroupStore: Record<string, any[]> = {
  "188": [
    { id: "msg_1", sender: "AMIRUN NISA", role: "Wali Kelas", text: "Assalamu'alaikum wr. wb. Bapak/Ibu sekalian, tugas tematik kelas 1A halaman 24-25 mohon dibantu pengerjaannya di rumah ya.", time: "10:15", date: "2026-05-21" },
    { id: "msg_2", sender: "Bunda Rian", role: "Orang Tua", text: "Wa'alaikumsalam bu. Baik bu, akan segera kami dampingi Rian.", time: "10:22", date: "2026-05-21" },
    { id: "msg_3", sender: "Ayah Fadel", role: "Orang Tua", text: "Terima kasih infonya Bu Nisa.", time: "10:30", date: "2026-05-21" }
  ],
  "189": [
    { id: "msg_4", sender: "IKA RAKHMAWATI", role: "Wali Kelas", text: "Assalamu'alaikum wr. wb. Selamat datang di ruang diskusi kelas 1B. Di sini kita bisa berbagi informasi pembelajaran.", time: "08:00", date: "2026-05-21" }
  ],
  "198": [
    { id: "msg_5", sender: "ERNAWATI", role: "Wali Kelas", text: "Assalamu'alaikum w.b., jangan lupa besok membawa krayon untuk praktek menggambar ya anak-anak.", time: "14:00", date: "2026-05-21" },
    { id: "msg_6", sender: "Bunda Salsa", role: "Orang Tua", text: "Wa'alaikumsalam bu Erna, krayonnya bebas merk apa saja kan ya?", time: "14:15", date: "2026-05-21" },
    { id: "msg_7", sender: "ERNAWATI", role: "Wali Kelas", text: "Betul Bun, apa saja boleh.", time: "14:17", date: "2026-05-21" }
  ],
  "200": [
    { id: "msg_8", sender: "ERWIN OKI FAUZI", role: "Wali Kelas", text: "Assalamu'alaikum rekan-rekan kelas AMES, pengumpulan tugas sosiometri paling lambat sore ini pukul 17:00 ya.", time: "09:00", date: "2026-05-21" },
    { id: "msg_9", sender: "Rudi", role: "Siswa", text: "Baik pak, kelompok kami sedang merapikan laporannya.", time: "09:12", date: "2026-05-21" }
  ]
};


async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // GET: Read messages for a specific chat group
  app.get('/api/jbsvcr/chat/:chatgroup', (req, res) => {
    const { chatgroup } = req.params;
    const messages = chatGroupStore[chatgroup] || [];
    res.json({
      status: 'sukses',
      data: messages
    });
  });

  // POST: Create a message in a specific chat group
  app.post('/api/jbsvcr/chat/:chatgroup', (req, res) => {
    const { chatgroup } = req.params;
    const { sender, role, text } = req.body;

    if (!sender || !text) {
      return res.status(400).json({ status: 'error', message: 'Sender and text are required fields' });
    }

    const timeStr = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      sender,
      role: role || 'Umum',
      text,
      time: timeStr,
      date: new Date().toISOString().split('T')[0]
    };

    if (!chatGroupStore[chatgroup]) {
      chatGroupStore[chatgroup] = [];
    }
    chatGroupStore[chatgroup].push(newMessage);

    res.status(201).json({
      status: 'sukses',
      data: newMessage
    });
  });

  // PUT: Update a specific message inside a chat group
  app.put('/api/jbsvcr/chat/:chatgroup/:id', (req, res) => {
    const { chatgroup, id } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ status: 'error', message: 'Text is required for updates' });
    }

    const groupMessages = chatGroupStore[chatgroup];
    if (!groupMessages) {
      return res.status(404).json({ status: 'error', message: 'Chat group not found' });
    }

    const messageIndex = groupMessages.findIndex(m => m.id === id);
    if (messageIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Message not found' });
    }

    // Update the message text
    groupMessages[messageIndex].text = text;
    // Add an edited flag or note
    groupMessages[messageIndex].edited = true;

    res.json({
      status: 'sukses',
      data: groupMessages[messageIndex]
    });
  });

  // DELETE: Delete a specific message inside a chat group
  app.delete('/api/jbsvcr/chat/:chatgroup/:id', (req, res) => {
    const { chatgroup, id } = req.params;

    const groupMessages = chatGroupStore[chatgroup];
    if (!groupMessages) {
      return res.status(404).json({ status: 'error', message: 'Chat group not found' });
    }

    const initialLength = groupMessages.length;
    chatGroupStore[chatgroup] = groupMessages.filter(m => m.id !== id);

    if (chatGroupStore[chatgroup].length === initialLength) {
      return res.status(404).json({ status: 'error', message: 'Message not found' });
    }

    res.json({
      status: 'sukses',
      message: 'Pesan berhasil dihapus'
    });
  });

  // API Route for WhatsApp
  app.post('/api/whatsapp/send', async (req, res) => {
    const { number, text } = req.body;
    const apiKey = process.env.EVO_API_KEY || 'nganjuk123';
    const apiUrl = process.env.EVO_API_URL || 'https://evo.hidis.id/message/sendText/hidis';

    if (!number || !text) {
      return res.status(400).json({ status: 'error', message: 'Number and text are required' });
    }

    try {
      console.log('--- WhatsApp Debug Start ---');
      console.log('Target Number:', number);
      console.log('API URL:', apiUrl);
      
      const response = await axios.post(apiUrl, {
        number,
        text
      }, {
        headers: {
          'Content-Type': 'application/json',
          'apikey': apiKey
        }
      });
      
      console.log('Evolution API Response Status:', response.status);
      console.log('Evolution API Response Data:', JSON.stringify(response.data, null, 2));
      
      res.json({
        success: true,
        ...response.data
      });
    } catch (error: any) {
      const errorResponse = error.response?.data;
      const errorStatus = error.response?.status;
      
      console.error('WhatsApp Error Status:', errorStatus);
      console.error('WhatsApp Error Body:', JSON.stringify(errorResponse || error.message, null, 2));
      
      res.status(errorStatus || 500).json({
        status: 'error',
        message: 'Failed to send WhatsApp message',
        details: errorResponse,
        statusCode: errorStatus
      });
    } finally {
      console.log('--- WhatsApp Debug End ---');
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
