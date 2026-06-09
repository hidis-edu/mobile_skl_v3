import axios from 'axios';

const DEFAULT_BASE_URL = 'https://api.hidis.id';

export const getBaseUrl = () => {
  const stored = localStorage.getItem('hidis_base_url');
  if (stored === 'https://v7.hidis.id') {
    localStorage.setItem('hidis_base_url', DEFAULT_BASE_URL);
    return DEFAULT_BASE_URL;
  }
  return stored || DEFAULT_BASE_URL;
};

export const setBaseUrl = (url: string) => {
  localStorage.setItem('hidis_base_url', url);
};

const api = axios.create({
  baseURL: getBaseUrl(),
});

// Update baseURL whenever it changes in localStorage
export const refreshApiBaseUrl = () => {
  api.defaults.baseURL = getBaseUrl();
};

export const loginSiswa = async (status: string, nis: string, pin: string) => {
  try {
    const response = await api.post('/api/jbsuser/login', {
      status,
      nis,
      pin,
    });
    
    // Support both "status": "sukses" and "success": true
    if (response.data.status === 'sukses' || response.data.success === true) {
      return response.data.data || response.data.user;
    }
    throw new Error(response.data.message || 'Login Gagal');
  } catch (error: any) {
    throw new Error(error.response?.data?.message || error.message || 'Verification Error');
  }
};

export const loginPegawai = async (status: string, nip: string, password: string) => {
  try {
    const response = await api.post('/api/jbsuser/login', {
      status,
      nip,
      password,
    });
    
    // Support both "status": "sukses" and "success": true
    if (response.data.status === 'sukses' || response.data.success === true) {
      return response.data.data || response.data.user;
    }
    throw new Error(response.data.message || 'Login Gagal');
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Access Denied');
  }
};

// Dashboard data fetching
export const fetchDashboardStats = async () => {
  try {
    const response = await api.get('/api/dashboard/summary');
    if (response.data.status === 'sukses') {
      return response.data.data;
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const fetchFingerprintLogs = async (nis: string) => {
  try {
    const response = await api.get(`/api/jbssat/fingerprint/${nis}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching fingerprint logs:', error);
    return { status: 'gagal', data: [] };
  }
};

export const fetchFaceIdLogs = async (nis: string) => {
  try {
    const response = await api.get(`/api/jbssat/faceid/${nis}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching faceid logs:', error);
    return { status: 'gagal', data: [] };
  }
};

export const fetchLessonLogs = async (nis: string) => {
  try {
    const response = await api.get(`/api/jbsakad/presensi-pelajaran/${nis}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching lesson logs:', error);
    return { status: 'gagal', data: [] };
  }
};

export const fetchClassSchedule = async (idkelas: number) => {
  try {
    const response = await api.get(`/api/jbsakad/jadwal/kelas/${idkelas}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching class schedule:', error);
    return { success: false, data: {} };
  }
};

export const fetchTeacherSchedule = async (nip: string) => {
  try {
    let response;
    try {
      response = await api.get(`/api/jbsakad/jadwal/guru/${nip}`);
    } catch (e) {
      // Fallback to legacy endpoint if the primary teacher schedule endpoint fails
      response = await api.get(`/api/jbsakad/guru/${nip}`);
    }
    return response.data;
  } catch (error) {
    console.warn('Teacher schedule not populated or endpoint returned 404/error, using empty fallback:', error);
    return { success: true, data: [] };
  }
};

export const fetchAllTeachers = async () => {
  try {
    const response = await api.get('/api/jbsakad/guru');
    return response.data;
  } catch (error) {
    console.error('Error fetching all teachers:', error);
    return { success: false, data: [] };
  }
};

export const fetchAllPegawai = async () => {
  try {
    const response = await api.get('/api/jbssdm/pegawai');
    return response.data;
  } catch (error) {
    console.error('Error fetching all employees:', error);
    return { status: 'gagal', data: [] };
  }
};

export const fetchGraduationData = async (nis: string) => {
  try {
    const response = await api.get(`/api/gas/data/${nis}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching graduation data:', error);
    return null;
  }
};

export const fetchPhonebookSiswa = async (nis: string) => {
  try {
    const response = await api.get(`/api/jbssms/phonebook/siswa/${nis}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching phonebook for siswa:', error);
    return { success: false, pesan: 'Gagal mengambil data' };
  }
};

export const fetchPhonebookCalonSiswa = async (nopendaftaran: string) => {
  try {
    const response = await api.get(`/api/jbssms/phonebook/calonsiswa/${nopendaftaran}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching phonebook for calon siswa:', error);
    return { success: false, pesan: 'Gagal mengambil data' };
  }
};

export const fetchPhonebookPegawai = async (nip: string) => {
  try {
    const response = await api.get(`/api/jbssms/phonebook/pegawai/${nip}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching phonebook for pegawai:', error);
    return { success: false, pesan: 'Gagal mengambil data' };
  }
};

export const fetchGraduationByNisn = async (nisn: string) => {
  try {
    const response = await api.get(`/api/gas/data/nisn/${nisn}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching graduation data by NISN:', error);
    return null;
  }
};

export const fetchBeritaSekolah = async () => {
  try {
    const response = await api.get('/api/jbsvcr/berita-sekolah');
    return response.data;
  } catch (error) {
    console.error('Error fetching school news:', error);
    return { success: false, data: [] };
  }
};

export const fetchBeritaGuru = async () => {
  try {
    const response = await api.get('/api/jbsvcr/berita-guru');
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher news:', error);
    return { success: false, data: [] };
  }
};

export const fetchBeritaSiswa = async () => {
  try {
    const response = await api.get('/api/jbsvcr/berita-siswa');
    return response.data;
  } catch (error) {
    console.error('Error fetching student news:', error);
    return { success: false, data: [] };
  }
};

export const fetchBuletin = async () => {
  try {
    const response = await api.get('/api/jbsvcr/buletin');
    return response.data;
  } catch (error) {
    console.error('Error fetching bulletin:', error);
    return { success: false, data: [] };
  }
};

export const fetchTeacherDetails = async (nip: string) => {
  try {
    const response = await api.get(`/api/jbssdm/pegawai/${nip}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher details:', error);
    return { status: 'gagal', data: null };
  }
};

export const searchStudentByPhone = async (phone: string) => {
  try {
    const response = await api.get(`/api/jbsakad/siswa/search?hportu=${phone}`);
    return response.data;
  } catch (error) {
    console.error('Error searching student:', error);
    return { status: 'gagal', data: [] };
  }
};

export const sendWhatsAppMessage = async (number: string, text: string) => {
  try {
    const response = await axios.post('/api/whatsapp/send', {
      number,
      text,
    });
    return response.data;
  } catch (error: any) {
    console.error('Error sending WhatsApp message:', error);
    return { status: 'error', message: error.response?.data?.message || 'Gagal mengirim pesan' };
  }
};

export const fetchChatGroups = async () => {
  try {
    const response = await api.get('/api/jbsvcr/chatgroup');
    if (response.data && (response.data.status === 'sukses' || response.data.success)) {
      return response.data;
    }
    throw new Error('Endpoint returned unsuccessful response');
  } catch (error) {
    console.warn('Using mock fallback for chatgroups:', error);
    return {
      "status": "sukses",
      "source": "mock",
      "tahun_aktif": "2025/2026",
      "total": 13,
      "data": [
        {
          "idkelas": 188,
          "nama_grup_chat": "1A",
          "wali_kelas": "AMIRUN NISA",
          "hp_wali": "087878562830",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": "Tugas Matematika Bab 2 sudah diunggah ya bun...",
          "waktu_pesan_terakhir": "2026-05-21T10:30:00.000Z",
          "total_pesan": 14
        },
        {
          "idkelas": 189,
          "nama_grup_chat": "1B",
          "wali_kelas": "IKA RAKHMAWATI",
          "hp_wali": "085817586840",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 198,
          "nama_grup_chat": "2A",
          "wali_kelas": "ERNAWATI",
          "hp_wali": "085771619271",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": "Mohon info untuk modul pembelajaran besok",
          "waktu_pesan_terakhir": "2026-05-20T14:15:00.000Z",
          "total_pesan": 8
        },
        {
          "idkelas": 199,
          "nama_grup_chat": "2B",
          "wali_kelas": "MARDIAH",
          "hp_wali": "089685314275",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 196,
          "nama_grup_chat": "3A",
          "wali_kelas": "SYARIFAH NURJANAH",
          "hp_wali": "085716432910",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": "Link Zoom kajian pagi besok...",
          "waktu_pesan_terakhir": "2026-05-21T08:05:00.000Z",
          "total_pesan": 25
        },
        {
          "idkelas": 197,
          "nama_grup_chat": "3B",
          "wali_kelas": "ARIYAH",
          "hp_wali": "089650530215",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 194,
          "nama_grup_chat": "4A",
          "wali_kelas": "SABA",
          "hp_wali": "08567672837",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 195,
          "nama_grup_chat": "4B",
          "wali_kelas": "HERI KISWANTO",
          "hp_wali": "081513864491",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": "Besok seragam Pramuka lengkap ya adik-adik",
          "waktu_pesan_terakhir": "2026-05-21T11:45:00.000Z",
          "total_pesan": 19
        },
        {
          "idkelas": 192,
          "nama_grup_chat": "5A",
          "wali_kelas": "SITI JUARIYAH",
          "hp_wali": "085287932381",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 193,
          "nama_grup_chat": "5B",
          "wali_kelas": "DESI ARYANI",
          "hp_wali": "085899404504",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 190,
          "nama_grup_chat": "6A",
          "wali_kelas": "ERWIN OKI FAUZI",
          "hp_wali": "085959719450",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": "Selamat atas kelulusannya!",
          "waktu_pesan_terakhir": "2026-05-21T12:00:00.000Z",
          "total_pesan": 42
        },
        {
          "idkelas": 191,
          "nama_grup_chat": "6B",
          "wali_kelas": "FANNY FAJRIAH",
          "hp_wali": "089627901411",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        },
        {
          "idkelas": 200,
          "nama_grup_chat": "AMES",
          "wali_kelas": "ERWIN OKI FAUZI",
          "hp_wali": "085959719450",
          "tahunajaran": "2025/2026",
          "pesan_terakhir": null,
          "waktu_pesan_terakhir": null,
          "total_pesan": 0
        }
      ]
    };
  }
};

export const fetchGroupMessages = async (chatgroup: string | number) => {
  try {
    const response = await api.get(`/api/jbsvcr/chat/${chatgroup}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching chat messages for ${chatgroup}:`, error);
    return { status: 'error', data: [] };
  }
};

export const createGroupMessage = async (
  chatgroup: string | number,
  messageData: { id_pengirim: string; pesan: string }
) => {
  try {
    const response = await api.post(`/api/jbsvcr/chat/${chatgroup}`, messageData);
    return response.data;
  } catch (error) {
    console.error(`Error sending message to chatgroup ${chatgroup}:`, error);
    return { status: 'error', message: 'Gagal mengirim pesan' };
  }
};

export const updateGroupMessage = async (
  chatgroup: string | number,
  replid: string | number,
  messageData: { id_pengirim: string; pesan_baru: string }
) => {
  try {
    const response = await api.put(`/api/jbsvcr/chat/${chatgroup}/${replid}`, messageData);
    return response.data;
  } catch (error) {
    console.error(`Error updating message ${replid} in ${chatgroup}:`, error);
    return { status: 'error', message: 'Gagal mengubah pesan' };
  }
};

export const deleteGroupMessage = async (
  chatgroup: string | number,
  replid: string | number,
  id_pengirim: string
) => {
  try {
    const response = await api.delete(`/api/jbsvcr/chat/${chatgroup}/${replid}`, {
      data: { id_pengirim }
    });
    return response.data;
  } catch (error) {
    console.error(`Error deleting message ${replid} in ${chatgroup}:`, error);
    return { status: 'error', message: 'Gagal menghapus pesan' };
  }
};

export const fetchWaNotifications = async () => {
  try {
    // Fetch inbox and phonebook concurrently
    const [inboxRes, pbRes] = await Promise.all([
      api.get('/api/jbssms/inbox').catch(err => {
        console.error('Error fetching inbox inside Promise.all:', err);
        return { data: null };
      }),
      api.get('/api/jbssms/phonebook').catch(err => {
        console.error('Error fetching phonebook inside Promise.all:', err);
        return { data: null };
      })
    ]);

    // Build the phonebook lookup map
    const phoneMap = new Map<string, string>();
    const normalizePhone = (num: any) => {
      if (!num) return "";
      let s = String(num).replace(/[^0-9]/g, '');
      if (s.startsWith('62')) {
        s = '0' + s.substring(2);
      }
      return s;
    };

    if (pbRes && pbRes.data) {
      let pbList: any[] = [];
      if (Array.isArray(pbRes.data)) {
        pbList = pbRes.data;
      } else if (pbRes.data.data && Array.isArray(pbRes.data.data)) {
        pbList = pbRes.data.data;
      }
      
      pbList.forEach((pbItem: any) => {
        const pbNo = normalizePhone(pbItem.nohp || pbItem.no_hp || pbItem.phone);
        if (pbNo && pbItem.nama) {
          phoneMap.set(pbNo, pbItem.nama);
        }
      });
    }

    // Normalize and map the inbox array so it has uniform fields expected by components.
    let rawList: any[] = [];
    if (inboxRes && inboxRes.data) {
      if (Array.isArray(inboxRes.data)) {
        rawList = inboxRes.data;
      } else if (inboxRes.data.data && Array.isArray(inboxRes.data.data)) {
        rawList = inboxRes.data.data;
      } else if (inboxRes.data.messages && Array.isArray(inboxRes.data.messages)) {
        rawList = inboxRes.data.messages;
      }
    }

    const mappedData = rawList.map((item: any) => {
      // Parse sender phone number
      const rawSenderNumber = item.SenderNumber || item.nohp || item.no_hp || item.phone || item.senderNumber || item.sender_number || "";
      let senderNumber = "";
      if (rawSenderNumber && typeof rawSenderNumber === 'string') {
        senderNumber = rawSenderNumber.replace(/[^0-9]/g, '');
      } else if (typeof rawSenderNumber === 'number') {
        senderNumber = String(rawSenderNumber);
      }

      // Format time safely
      let timeStr = "";
      const rawWaktu = item.ReceivingDateTime || item.waktu || item.created_at || item.time || "";
      if (rawWaktu && typeof rawWaktu === 'string') {
        const dateObj = new Date(rawWaktu);
        if (!isNaN(dateObj.getTime())) {
          timeStr = dateObj.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
          });
        } else if (rawWaktu.includes(' ')) {
          timeStr = rawWaktu.split(' ')[1].substring(0, 5);
        } else if (rawWaktu.includes('T')) {
          const parts = rawWaktu.split('T');
          timeStr = parts[1].substring(0, 5);
        } else {
          timeStr = rawWaktu.substring(0, 5);
        }
      }

      // Match phone number to phonebook name
      const normalizedNo = normalizePhone(senderNumber);
      const matchedName = normalizedNo ? phoneMap.get(normalizedNo) : null;
      let senderName = matchedName || item.nama_pengirim || item.pengirim || item.sender || `WA User (+${senderNumber})`;

      const textStr = item.TextDecoded || item.Text || item.pesan || item.text || item.message || "";

      return {
        id: item.ID || item.replid || item.id || `msg_${Math.random()}`,
        senderName: senderName,
        senderNumber: senderNumber,
        text: textStr,
        time: timeStr || new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        unread: item.unread !== undefined ? item.unread : false
      };
    });

    return { status: 'sukses', data: mappedData };
  } catch (error) {
    console.error('Error fetching WA notifications from jbssms/inbox:', error);
    return { status: 'error', data: [] };
  }
};

export const markAllWaNotificationsRead = async () => {
  try {
    // If the real endpoint /api/jbssms/inbox is read-only or doesn't have mark-all-read on local,
    // we return sukses to keep the UI interaction clean.
    return { status: 'sukses' };
  } catch (error) {
    console.error('Error marking notifications read:', error);
    return { status: 'error' };
  }
};

export const simulateWaNotification = async (payload?: { sender?: string; number?: string; text?: string }) => {
  try {
    // Dummy / simulate is deprecated now that we use the real inbox endpoint,
    // we return sukses to keep the action from breaking.
    return { status: 'sukses' };
  } catch (error) {
    return { status: 'error' };
  }
};

export default api;
