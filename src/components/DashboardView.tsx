import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  RefreshCw,
  LogOut,
  Bell,
  Search,
  LayoutDashboard,
  Fingerprint,
  ScanFace,
  FileText,
  BookOpen,
  Calendar,
  GraduationCap,
  Star,
  Info,
  ExternalLink,
  ChevronRight,
  MessageCircle,
  CheckCircle2,
  Download,
  ArrowLeft,
  Send,
  MessageSquare,
  Hash,
  Edit2,
  Trash2,
  Check,
  X,
  Video
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RealTimeChart } from './RealTimeChart';
import { 
  fetchDashboardStats, 
  fetchFingerprintLogs, 
  fetchFaceIdLogs, 
  fetchLessonLogs, 
  fetchClassSchedule, 
  fetchTeacherSchedule, 
  fetchAllTeachers, 
  fetchAllPegawai,
  fetchTeacherDetails,
  fetchGraduationData, 
  fetchGraduationByNisn,
  fetchBeritaSekolah,
  fetchBeritaGuru,
  fetchBeritaSiswa,
  fetchBuletin,
  sendWhatsAppMessage,
  fetchChatGroups,
  fetchGroupMessages,
  createGroupMessage,
  updateGroupMessage,
  deleteGroupMessage,
  fetchWaNotifications,
  markAllWaNotificationsRead,
  simulateWaNotification,
  getBaseUrl,
  fetchPhonebookSiswa,
  fetchPhonebookCalonSiswa,
  fetchPhonebookPegawai
} from '../services/api';
import { User, DashboardMetric } from '../types';

interface DashboardViewProps {
  user: User;
  onLogout: () => void;
}

interface TeacherListItemProps {
  teacher: any;
  idx: number;
  handleOpenWA: (teacher: any) => void;
  detailsLoading: boolean;
  setViewingTeacher: (teacher: any) => void;
  setAcademicSubTab: (tab: string) => void;
}

const TeacherListItem: React.FC<TeacherListItemProps> = ({
  teacher,
  idx,
  handleOpenWA,
  detailsLoading,
  setViewingTeacher,
  setAcademicSubTab
}) => {
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadPhoto = async () => {
      // If the teacher already has a custom foto from the list item
      if (teacher.foto) {
        if (teacher.foto.startsWith('http://') || teacher.foto.startsWith('https://') || teacher.foto.startsWith('data:')) {
          setPhotoUrl(teacher.foto);
        } else {
          setPhotoUrl(`${getBaseUrl()}${teacher.foto.startsWith('/') ? '' : '/'}${teacher.foto}`);
        }
        return;
      }
      if (!teacher.nip) return;
      
      setLoading(true);
      try {
        const res = await fetchTeacherDetails(teacher.nip);
        if (active && res && (res.status === 'sukses' || res.success) && res.data) {
          const retrievedFoto = res.data.foto || res.data.photo || res.data.fotoguru;
          if (retrievedFoto) {
            if (retrievedFoto.startsWith('http://') || retrievedFoto.startsWith('https://') || retrievedFoto.startsWith('data:')) {
              setPhotoUrl(retrievedFoto);
            } else {
              setPhotoUrl(`${getBaseUrl()}${retrievedFoto.startsWith('/') ? '' : '/'}${retrievedFoto}`);
            }
          }
        }
      } catch (err) {
        console.error('Failed to pre-fetch teacher photo for', teacher.nip, err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPhoto();
    return () => {
      active = false;
    };
  }, [teacher.nip, teacher.foto]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.02 }}
      className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group active:bg-slate-50 transition-colors"
    >
      <div className="flex items-center gap-3">
         <div className="h-10 w-10 rounded-2xl bg-indigo-50 flex items-center justify-center overflow-hidden border border-indigo-100 group-hover:scale-110 transition-transform relative">
            {photoUrl ? (
              <img src={photoUrl} alt="" className="h-full w-full object-cover animate-in fade-in duration-300" referrerPolicy="no-referrer" />
            ) : loading ? (
              <RefreshCw className="h-4 w-4 text-indigo-400 animate-spin" />
            ) : (
              <Users className="h-5 w-5 text-indigo-300" />
            )}
         </div>
         <div>
            <h5 className="text-sm font-black text-slate-800 leading-tight">{teacher.nama}</h5>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold text-slate-400 font-mono tracking-tighter">NIP: {teacher.nip}</p>
              {teacher.level && (
                 <span className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded uppercase">LVL {teacher.level}</span>
              )}
            </div>
         </div>
      </div>
      <div className="flex items-center gap-2">
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => handleOpenWA(teacher)}
          disabled={detailsLoading}
          className="h-8 w-8 rounded-xl bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-colors disabled:opacity-50"
          title="Kirim WhatsApp"
        >
           {detailsLoading ? (
             <RefreshCw className="h-4 w-4 animate-spin text-green-400" />
           ) : (
             <MessageCircle className="h-4 w-4" />
           )}
        </motion.button>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            setViewingTeacher(teacher);
            setAcademicSubTab('my');
          }}
          className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-colors"
        >
           <Search className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.div>
  );
};

interface PegawaiListItemProps {
  pegawai: any;
  idx: number;
  handleOpenWA: (pegawai: any) => void;
  detailsLoading: boolean;
}

const PegawaiListItem: React.FC<PegawaiListItemProps> = ({
  pegawai,
  idx,
  handleOpenWA,
  detailsLoading,
}) => {
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadPhoto = async () => {
      if (pegawai.foto) {
        if (pegawai.foto.startsWith('http://') || pegawai.foto.startsWith('https://') || pegawai.foto.startsWith('data:')) {
          setPhotoUrl(pegawai.foto);
        } else {
          setPhotoUrl(`${getBaseUrl()}${pegawai.foto.startsWith('/') ? '' : '/'}${pegawai.foto}`);
        }
        return;
      }
      if (!pegawai.nip) return;
      
      setLoading(true);
      try {
        const res = await fetchTeacherDetails(pegawai.nip);
        if (active && res && (res.status === 'sukses' || res.success) && res.data) {
          const retrievedFoto = res.data.foto || res.data.photo || res.data.fotoguru;
          if (retrievedFoto) {
            if (retrievedFoto.startsWith('http://') || retrievedFoto.startsWith('https://') || retrievedFoto.startsWith('data:')) {
              setPhotoUrl(retrievedFoto);
            } else {
              setPhotoUrl(`${getBaseUrl()}${retrievedFoto.startsWith('/') ? '' : '/'}${retrievedFoto}`);
            }
          }
        }
      } catch (err) {
        console.error('Failed to pre-fetch employee photo for', pegawai.nip, err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPhoto();
    return () => {
      active = false;
    };
  }, [pegawai.nip, pegawai.foto]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.02 }}
      className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group active:bg-slate-50 transition-colors"
    >
      <div className="flex items-center gap-3">
         <div className="h-10 w-10 rounded-2xl bg-indigo-50 flex items-center justify-center overflow-hidden border border-indigo-100 group-hover:scale-110 transition-transform relative">
            {photoUrl ? (
              <img src={photoUrl} alt="" className="h-full w-full object-cover animate-in fade-in duration-300" referrerPolicy="no-referrer" />
            ) : loading ? (
              <RefreshCw className="h-4 w-4 text-indigo-400 animate-spin" />
            ) : (
              <Users className="h-5 w-5 text-indigo-300" />
            )}
         </div>
         <div>
            <h5 className="text-sm font-black text-slate-800 leading-tight">{pegawai.nama}</h5>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold text-slate-400 font-mono tracking-tighter">NIP: {pegawai.nip}</p>
              {pegawai.bagian && (
                 <span className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded uppercase">{pegawai.bagian}</span>
              )}
            </div>
         </div>
      </div>
      <div className="flex items-center gap-2">
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => handleOpenWA(pegawai)}
          disabled={detailsLoading}
          className="h-8 w-8 rounded-xl bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-colors disabled:opacity-50"
          title="Kirim WhatsApp"
        >
           {detailsLoading ? (
             <RefreshCw className="h-4 w-4 animate-spin text-green-400" />
           ) : (
             <MessageCircle className="h-4 w-4" />
           )}
        </motion.button>
      </div>
    </motion.div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onLogout }) => {
  const [stats, setStats] = useState<DashboardMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  
  const [fingerprintLogs, setFingerprintLogs] = useState<any[]>([]);
  const [faceIdLogs, setFaceIdLogs] = useState<any[]>([]);
  const [lessonLogs, setLessonLogs] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any>(null);
  const [graduationData, setGraduationData] = useState<any>(null);
  const [searchNisn, setSearchNisn] = useState('');
  const [selectedScheduleDay, setSelectedScheduleDay] = useState<string>('');
  const [reportsLoading, setReportsLoading] = useState(false);
  const [academicLoading, setAcademicLoading] = useState(false);
  const [graduationLoading, setGraduationLoading] = useState(false);
  const [userPhonebook, setUserPhonebook] = useState<any>(null);
  const [phonebookLoading, setPhonebookLoading] = useState(false);
  
  // WhatsApp notification States
  const [waNotifications, setWaNotifications] = useState<any[]>([]);
  const [showWaDropdown, setShowWaDropdown] = useState(false);
  const [waSimulateText, setWaSimulateText] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  
  const [infoSubTab, setInfoSubTab] = useState<'school' | 'teacher' | 'student' | 'bulletin'>('school');
  const [homeSubTab, setHomeSubTab] = useState<'ringkasan' | 'diskusi'>('ringkasan');
  const [chatGroups, setChatGroups] = useState<any[]>([]);
  const [chatGroupsLoading, setChatGroupsLoading] = useState(false);
  const [selectedChatGroup, setSelectedChatGroup] = useState<any | null>(null);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingMessageText, setEditingMessageText] = useState('');
  const [chatMessages, setChatMessages] = useState<Record<number, any[]>>({
    188: [
      { sender: "AMIRUN NISA", role: "Wali Kelas", text: "Assalamu'alaikum wr. wb. Bapak/Ibu sekalian, tugas tematik kelas 1A halaman 24-25 mohon dibantu pengerjaannya di rumah ya.", time: "10:15" },
      { sender: "Bunda Rian", role: "Orang Tua", text: "Wa'alaikumsalam bu. Baik bu, akan segera kami dampingi Rian.", time: "10:22" },
      { sender: "Ayah Fadel", role: "Orang Tua", text: "Terima kasih infonya Bu Nisa.", time: "10:30" }
    ],
    189: [
      { sender: "IKA RAKHMAWATI", role: "Wali Kelas", text: "Assalamu'alaikum wr. wb. Selamat datang di ruang diskusi kelas 1B. Di sini kita bisa berbagi informasi pembelajaran.", time: "08:00" }
    ],
    198: [
      { sender: "ERNAWATI", role: "Wali Kelas", text: "Assalamu'alaikum w.b., jangan lupa besok membawa krayon untuk praktek menggambar ya anak-anak.", time: "14:00" },
      { sender: "Bunda Salsa", role: "Orang Tua", text: "Wa'alaikumsalam bu Erna, krayonnya bebas merk apa saja kan ya?", time: "14:15" },
      { sender: "ERNAWATI", role: "Wali Kelas", text: "Betul Bun, apa saja boleh.", time: "14:17" }
    ],
    200: [
      { sender: "ERWIN OKI FAUZI", role: "Wali Kelas", text: "Assalamu'alaikum rekan-rekan kelas AMES, pengumpulan tugas sosiometri paling lambat sore ini pukul 17:00 ya.", time: "09:00" },
      { sender: "Rudi", role: "Siswa", text: "Baik pak, kelompok kami sedang merapikan laporannya.", time: "09:12" }
    ]
  });
  const [chatGroupSearch, setChatGroupSearch] = useState('');
  const [beritaData, setBeritaData] = useState<any[]>([]);
  const [beritaLoading, setBeritaLoading] = useState(false);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [whatsappTeacher, setWhatsappTeacher] = useState<any>(null);
  const [whatsappMessage, setWhatsappMessage] = useState("Assalamu'alaikum...");
  const [sendingWa, setSendingWa] = useState(false);
  
  const [detailsLoading, setDetailsLoading] = useState(false);
  
  const normalizePhone = (phone: string) => {
    if (!phone) return "";
    let clean = phone.replace(/\D/g, "");
    
    // Indonesia specific normalization
    if (clean.startsWith("0")) {
      clean = "62" + clean.substring(1);
    } else if (clean.startsWith("8")) {
      clean = "62" + clean;
    } else if (clean.length > 0 && !clean.startsWith("62")) {
      // If it's something else and doesn't have country code, could be risky 
      // but usually 8xx is the start for Indo numbers
    }
    
    return clean;
  };

  const getMergedDocInfo = (data: any) => {
    if (!data) return null;
    
    const keys = Object.keys(data);
    const idKey = keys.find(k => k.toLowerCase().includes('merged doc id'));
    const urlKey = keys.find(k => k.toLowerCase().includes('merged doc url'));
    const statusKey = keys.find(k => k.toLowerCase().includes('document merge status'));
    const linkKey = keys.find(k => k.toLowerCase().includes('link to merged doc'));
    
    let id = idKey ? data[idKey] : null;
    const url = urlKey ? data[urlKey] : null;
    const status = statusKey ? data[statusKey] : null;
    const link = linkKey ? data[linkKey] : null;
    
    // Extract ID from URL if ID key is missing or blank
    if (!id && url) {
      const match = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/) || url.match(/id=([a-zA-Z0-9-_]+)/);
      if (match) {
        id = match[1];
      }
    }
    
    return { id, url, status, link };
  };

  const renderGraduationDocumentSection = (outerData: any) => {
    if (!outerData) return null;
    const data = outerData.data || outerData;
    const docInfo = getMergedDocInfo(data);
    const nis = data["NIS"] || data["Induk"] || user.nis || "";
    
    const fallbackPdfUrl = `${getBaseUrl()}/api/download/preview/${nis}.pdf`;
    
    // Determine the URLs
    let previewUrl = fallbackPdfUrl;
    let downloadUrl = fallbackPdfUrl;
    let fallbackUsed = true;
    
    if (docInfo && docInfo.id) {
      previewUrl = docInfo.url || `https://drive.google.com/file/d/${docInfo.id}/view?usp=drivesdk`;
      downloadUrl = `https://drive.google.com/uc?export=download&id=${docInfo.id}`;
      fallbackUsed = false;
    }

    // Parse status timeline
    const statusSteps = docInfo?.status 
      ? docInfo.status.split(';').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
      : [];

    return (
      <div className="space-y-6">
        {/* Timeline of Document Merge Status if exists */}
        {statusSteps.length > 0 && (
          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 space-y-3 font-sans relative overflow-hidden">
            <div className="absolute top-0 right-0 h-16 w-16 bg-indigo-50/50 rounded-full blur-xl pointer-events-none" />
            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-1">
              <RefreshCw className="h-3 w-3 text-indigo-500 animate-spin" style={{ animationDuration: '6s' }} />
              Status Sinkronisasi Dokumen & PDF
            </h5>
            <div className="relative pl-4 border-l border-slate-200/80 space-y-3">
              {statusSteps.map((step: string, index: number) => {
                const isTimestamp = step.toLowerCase().startsWith('timestamp:');
                const isUser = step.toLowerCase().startsWith('manually run by') || step.toLowerCase().includes('@');
                const isSuccess = step.toLowerCase().includes('success') || step.toLowerCase().includes('created') || step.toLowerCase().includes('merged');
                
                return (
                  <div key={index} className="relative group">
                    {/* Bullet marker */}
                    <div className={`absolute -left-[21px] top-1 h-[9px] w-[9px] rounded-full border-2 border-white ring-2 ${isSuccess ? 'bg-green-500 ring-green-100' : isTimestamp ? 'bg-indigo-500 ring-indigo-100' : 'bg-slate-400 ring-slate-100'}`} />
                    
                    <p className={`text-[10px] ${isSuccess ? 'font-bold text-slate-700' : isTimestamp ? 'font-medium font-mono text-indigo-600' : 'font-medium text-slate-500'}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Live Premium Document Previewer */}
        {!fallbackUsed && docInfo?.id && (
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-500" />
                <h5 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Pratinjau Dokumen Google Drive</h5>
              </div>
              <span className="text-[8px] font-black tracking-widest bg-green-50 text-green-600 px-2 py-0.5 rounded uppercase font-mono">LIVE VIA GDRIVE</span>
            </div>
            
            {/* Embedded IFrame with nice responsive frame behavior */}
            <div className="relative aspect-[3/4] sm:aspect-[4/3] w-full bg-slate-100 rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
              <iframe 
                src={`https://drive.google.com/file/d/${docInfo.id}/preview`} 
                className="absolute inset-0 w-full h-full border-none rounded-2xl" 
                allow="autoplay"
                title="Gdrive PDF Preview"
              />
            </div>
          </div>
        )}

        {/* Button Grid with motion */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
          {/* Main Action: View / Open Preview */}
          <motion.a 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all font-sans"
          >
            <FileText className="h-4 w-4" />
            Pratinjau Dokumen
          </motion.a>

          {/* Secondary Action: Download PDF */}
          <motion.a 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 px-6 py-3.5 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-200 hover:bg-slate-900 transition-all font-sans"
          >
            <Download className="h-4 w-4 text-green-400" />
            Unduh PDF (Drive)
          </motion.a>

          {/* Extra Action: Export Gdoc as PDF direct if Doc ID found */}
          {!fallbackUsed && docInfo?.id && (
            <motion.a 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              href={`https://docs.google.com/document/d/${docInfo.id}/export?format=pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:col-span-2 flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-100 bg-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-sm transition-all font-sans"
            >
              <ExternalLink className="h-3.5 w-3.5 text-indigo-500" />
              Gdrive Doc Ekspor PDF Langsung
            </motion.a>
          )}

          {/* School Server Back-up download */}
          {!fallbackUsed && (
            <motion.a 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              href={fallbackPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center gap-2 px-5 py-3 border border-dashed border-slate-200 text-slate-400 bg-slate-50 hover:bg-white hover:text-slate-600 hover:border-slate-300 rounded-2xl text-[9px] font-medium uppercase tracking-widest transition-all font-mono ${docInfo?.id ? 'sm:col-span-2' : ''}`}
            >
              Server Sekolah Backup PDF: {nis}.pdf
            </motion.a>
          )}
        </div>
      </div>
    );
  };
  
  const getInitialWaMessage = (targetNama: string) => {
    const senderRole = user.role === 'pegawai' ? 'Pegawai/Guru' : 'Siswa';
    const senderIdLabel = user.role === 'pegawai' ? `NIP ${user.nip || user.id}` : `NIS ${user.nis || user.id}`;
    return `Assalamu'alaikum Bapak/Ibu ${targetNama}, saya ${user.name} (${senderRole} - ${senderIdLabel}). Ada hal yang ingin saya tanyakan...`;
  };

  const handleOpenWA = async (teacher: any) => {
    // If we already have the number, just open it
    if (teacher.handphone || teacher.hp || teacher.telepon) {
      setWhatsappTeacher(teacher);
      setWhatsappMessage(getInitialWaMessage(teacher.nama));
      return;
    }

    // Otherwise fetch details
    setDetailsLoading(true);
    try {
      const res = await fetchTeacherDetails(teacher.nip);
      if (res.status === 'sukses' && res.data) {
        setWhatsappTeacher(res.data);
        setWhatsappMessage(getInitialWaMessage(res.data.nama || teacher.nama));
      } else {
        // Still open but might show error later
        setWhatsappTeacher(teacher);
        setWhatsappMessage(getInitialWaMessage(teacher.nama));
      }
    } catch (err) {
      console.error(err);
      setWhatsappTeacher(teacher);
      setWhatsappMessage(getInitialWaMessage(teacher.nama));
    } finally {
      setDetailsLoading(false);
    }
  };
  
  const handleSendWhatsApp = async () => {
    if (!whatsappTeacher || !whatsappMessage.trim()) return;
    
    setSendingWa(true);
    try {
      const rawNumber = whatsappTeacher.handphone || whatsappTeacher.hp || whatsappTeacher.telepon || whatsappTeacher.telpon || ""; 
      if (!rawNumber) {
        console.error('No phone number found for teacher:', whatsappTeacher);
        // We can't send without a number
        setWhatsappTeacher(null);
        return;
      }
      const number = normalizePhone(rawNumber);
      
      const result = await sendWhatsAppMessage(number, whatsappMessage);
      
      if (result.success || result.key || result.status === 'sukses' || result.status === 'success' || result.messageId) {
        setWhatsappTeacher(null);
        setWhatsappMessage("Assalamu'alaikum...");
      } else {
        console.error('WhatsApp Result Error:', result);
      }
    } catch (err) {
      console.error('WhatsApp Error:', err);
    } finally {
      setSendingWa(false);
    }
  };

  const handleSearchGraduation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchNisn.trim()) return;
    
    setGraduationLoading(true);
    setGraduationData(null);
    try {
      // If 10 digits, assume NISN, otherwise assume NIS
      let data;
      if (searchNisn.trim().length === 10 && /^\d+$/.test(searchNisn.trim())) {
        data = await fetchGraduationByNisn(searchNisn.trim());
      } else {
        data = await fetchGraduationData(searchNisn.trim());
      }
      setGraduationData(data);
    } catch (err) {
      console.error('Failed to fetch graduation data', err);
    } finally {
      setGraduationLoading(false);
    }
  };

  const handleResetGraduation = async () => {
    setSearchNisn('');
    const graduationId = user.role === 'siswa' ? (user.nis || user.id) : (user.nis || user.nip);
    if (graduationId) {
      setGraduationLoading(true);
      try {
        const data = await fetchGraduationData(graduationId);
        setGraduationData(data);
      } catch (err) {
        console.error('Failed to fetch graduation data', err);
      } finally {
        setGraduationLoading(false);
      }
    }
  };

  const [academicSubTab, setAcademicSubTab] = useState<'my' | 'all' | 'all-pegawai' | 'graduation'>('my');
  const [allTeachers, setAllTeachers] = useState<any[]>([]);
  const [allTeachersLoading, setAllTeachersLoading] = useState(false);
  const [allPegawai, setAllPegawai] = useState<any[]>([]);
  const [allPegawaiLoading, setAllPegawaiLoading] = useState(false);
  const [pegawaiSearchQuery, setPegawaiSearchQuery] = useState<string>('');
  const [searchedPegawai, setSearchedPegawai] = useState<any | null>(null);
  const [searchedPegawaiLoading, setSearchedPegawaiLoading] = useState<boolean>(false);
  const [isNipSearchToggle, setIsNipSearchToggle] = useState<boolean>(false);
  const [viewingTeacher, setViewingTeacher] = useState<any>(null);

  const stripHtml = (html: string) => {
    if (!html) return "";
    // Replaces HTML entries and tags
    return html
      .replace(/<[^>]*>?/gm, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
  };

  const formatDate = (dateStr: string) => {
    try {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
    } catch (e) {
      return dateStr;
    }
  };

  const groupSchedule = (data: any[]) => {
    const dayMap: Record<number, string> = {
      1: 'Senin', 2: 'Selasa', 3: 'Rabu', 4: 'Kamis', 5: 'Jumat', 6: 'Sabtu', 7: 'Minggu'
    };
    const grouped: any = {};
    data.forEach((item: any) => {
      const dayName = dayMap[item.hari] || `Hari ${item.hari}`;
      if (!grouped[dayName]) grouped[dayName] = [];
      grouped[dayName].push(item);
    });
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a: any, b: any) => a.jamke - b.jamke);
    });
    return grouped;
  };

  // Fetch real data on mount
  useEffect(() => {
    const getStats = async () => {
      setLoading(true);
      try {
        const statsData = await fetchDashboardStats();
        setStats(statsData);
        
        // If teacher, fetch schedule for dashboard context
        if (user.role === 'pegawai' && user.nip) {
          const scheduleData = await fetchTeacherSchedule(user.nip);
          if (scheduleData && scheduleData.success) {
            setSchedule(scheduleData.data);
            
            // For teacher, override some stats with schedule info if available
            if (scheduleData.total_mengajar) {
              setStats(prev => [
                { label: 'Total Mengajar', value: String(scheduleData.total_mengajar), change: 0 },
                ...prev.filter(s => s.label !== 'Total Mengajar').slice(0, 3)
              ]);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching initial dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    getStats();
  }, [user.role, user.nip]);

  useEffect(() => {
    const getPhonebookData = async () => {
      if (!user) return;
      setPhonebookLoading(true);
      try {
        let res;
        if (user.role === 'siswa') {
          const sId = user.nis || String(user.id);
          res = await fetchPhonebookSiswa(sId);
        } else if (user.role === 'pegawai') {
          const tId = user.nip || String(user.id);
          res = await fetchPhonebookPegawai(tId);
        }
        
        if (res && (res.success || res.status === 'sukses') && res.data) {
          setUserPhonebook(res.data);
        }
      } catch (err) {
        console.error('Failed to pre-fetch user phonebook info:', err);
      } finally {
        setPhonebookLoading(false);
      }
    };
    getPhonebookData();
  }, [user]);

  const loadWaNotifications = useCallback(async () => {
    try {
      const res = await fetchWaNotifications();
      if (res && res.status === 'sukses') {
        setWaNotifications(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load WA notifications', err);
    }
  }, []);

  // WhatsApp notifications initial load and short polling
  useEffect(() => {
    loadWaNotifications();
    const interval = setInterval(() => {
      loadWaNotifications();
    }, 6000); // refresh every 6 seconds for live updates
    return () => clearInterval(interval);
  }, [loadWaNotifications]);

  const [reportSubTab, setReportSubTab] = useState<'finger' | 'face' | 'pelajaran'>('finger');

  // Fetch reports when tab changes
  useEffect(() => {
    const studentId = user.nis || user.id;
    if (activeTab === 'reports' && studentId) {
      const getReports = async () => {
        setReportsLoading(true);
        try {
          const fetchPromises: Promise<any>[] = [
            fetchFingerprintLogs(studentId),
            fetchFaceIdLogs(studentId)
          ];
          
          if (user.role !== 'pegawai') {
            fetchPromises.push(fetchLessonLogs(studentId));
          }

          const results = await Promise.all(fetchPromises);
          
          setFingerprintLogs(results[0].data || []);
          setFaceIdLogs(results[1].data || []);
          
          if (user.role !== 'pegawai') {
            setLessonLogs(results[2].data || []);
          }
        } catch (err) {
          console.error('Failed to fetch reports', err);
        } finally {
          setReportsLoading(false);
        }
      };
      getReports();
    }
    
    if (activeTab === 'academic') {
      const getSchedule = async () => {
        setAcademicLoading(true);
        try {
          let data;
          const targetTeacherNip = viewingTeacher?.nip || user.nip;
          
          if (user.role === 'pegawai' && targetTeacherNip) {
            data = await fetchTeacherSchedule(targetTeacherNip);
            if (data && data.success && Array.isArray(data.data)) {
               data.data = groupSchedule(data.data);
            }
          } else if (user.role === 'siswa' && (user.idkelas || user.id)) {
            const idToUse = user.idkelas || user.id;
            data = await fetchClassSchedule(Number(idToUse));
          }

          if (data && data.success) {
            setSchedule(data.data);
            const days = Object.keys(data.data);
            if (days.length > 0) {
              setSelectedScheduleDay(days[0]);
            }
          }
        } catch (err) {
          console.error('Failed to fetch schedule', err);
        } finally {
          setAcademicLoading(false);
        }
      };
      getSchedule();

      if (user.role === 'pegawai') {
        const getAllTeachersList = async () => {
          setAllTeachersLoading(true);
          try {
            const data = await fetchAllTeachers();
            if (data && data.success) {
              const rawTeachers = data.data || [];
              // Get unique teachers by NIP to avoid duplicate keys and redundant entries
              const unique = Array.from(new Map(rawTeachers.map((t: any) => [t.nip, t])).values());
              setAllTeachers(unique);
            }
          } catch (err) {
            console.error('Failed to fetch all teachers', err);
          } finally {
            setAllTeachersLoading(false);
          }
        };

        const getAllPegawaiList = async () => {
          setAllPegawaiLoading(true);
          try {
            const res = await fetchAllPegawai();
            if (res) {
              const list = res.data || (Array.isArray(res) ? res : []);
              const unique = Array.from(new Map(list.map((p: any) => [p.nip, p])).values());
              setAllPegawai(unique);
            }
          } catch (err) {
            console.error('Failed to fetch all employees/pegawai', err);
          } finally {
            setAllPegawaiLoading(false);
          }
        };

        getAllTeachersList();
        getAllPegawaiList();
      }
    }
    
    const graduationId = user.role === 'siswa' ? (user.nis || user.id) : (user.nis || user.nip);
    if (activeTab === 'graduation' && graduationId) {
      const getGraduation = async () => {
        setGraduationLoading(true);
        try {
          const data = await fetchGraduationData(graduationId);
          setGraduationData(data);
        } catch (err) {
          console.error('Failed to fetch graduation data', err);
        } finally {
          setGraduationLoading(false);
        }
      };
      getGraduation();
    }

    if (activeTab === 'info') {
      const getBerita = async () => {
        setBeritaLoading(true);
        try {
          let data;
          if (infoSubTab === 'school') data = await fetchBeritaSekolah();
          else if (infoSubTab === 'teacher') data = await fetchBeritaGuru();
          else if (infoSubTab === 'student') data = await fetchBeritaSiswa();
          else data = await fetchBuletin();
          
          if (data && (data.status === 'sukses' || data.success)) {
            setBeritaData(data.data || []);
          }
        } catch (err) {
          console.error('Failed to fetch news', err);
        } finally {
          setBeritaLoading(false);
        }
      };
      getBerita();
    }
  }, [activeTab, user.nis, user.nip, user.id, user.idkelas, viewingTeacher, infoSubTab]);

  useEffect(() => {
    if (activeTab === 'home' && homeSubTab === 'diskusi') {
      const getChatGroupsList = async () => {
        setChatGroupsLoading(true);
        try {
          const res = await fetchChatGroups();
          if (res && res.status === 'sukses') {
            setChatGroups(res.data || []);
          }
        } catch (err) {
          console.error('Failed to fetch chat groups', err);
        } finally {
          setChatGroupsLoading(false);
        }
      };
      getChatGroupsList();
    }
  }, [activeTab, homeSubTab]);

  const refreshActiveGroupMessages = useCallback(async () => {
    if (!selectedChatGroup) return;
    setMessagesLoading(true);
    try {
      // Use nama_grup_chat parameter for real DB matching (e.g. "1A", "AMES")
      const res = await fetchGroupMessages(selectedChatGroup.nama_grup_chat);
      if (res && res.status === 'sukses') {
        const mappedMessages = (res.data || []).map((msg: any) => {
          let role = 'Siswa/Ortu';
          if (msg.nama_pengirim === selectedChatGroup.wali_kelas) {
            role = 'Wali Kelas';
          } else if (msg.id_pengirim === user.nip) {
            role = 'Guru';
          }
          return {
            id: msg.replid,
            sender: msg.nama_pengirim || 'Unknown',
            role,
            text: msg.pesan || '',
            time: msg.waktu_kirim_asli ? (msg.waktu_kirim_asli.split(' ')[1]?.substring(0, 5) || msg.waktu_kirim_asli) : '',
            id_pengirim: msg.id_pengirim,
            edited: msg.edited || false
          };
        });
        setChatMessages(prev => ({
          ...prev,
          [selectedChatGroup.idkelas]: mappedMessages
        }));
      }
    } catch (err) {
      console.error('Failed to fetch group messages', err);
    } finally {
      setMessagesLoading(false);
    }
  }, [selectedChatGroup, user.nip]);

  useEffect(() => {
    if (selectedChatGroup) {
      refreshActiveGroupMessages();
    }
  }, [selectedChatGroup, refreshActiveGroupMessages]);

  // Generate some dynamic chart data
  const [chartData, setChartData] = useState(() => 
    Array.from({ length: 7 }, (_, i) => ({
      time: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i],
      attendance: 80 + Math.floor(Math.random() * 20),
      engagement: 60 + Math.floor(Math.random() * 40),
    }))
  );

  // Derive teacher specific chart data if schedule is available
  useEffect(() => {
    if (user.role === 'pegawai' && schedule) {
      const dayMap: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 };
      const counts = [0, 0, 0, 0, 0, 0, 0];
      
      const flatData = Array.isArray(schedule) 
        ? schedule 
        : Object.values(schedule).flat();

      flatData.forEach((item: any) => {
        const idx = dayMap[item.hari];
        if (idx !== undefined) counts[idx]++;
      });

      const newChartData = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day, i) => ({
        time: day,
        sessions: counts[i],
        engagement: 70 + Math.floor(Math.random() * 30), // some filler
      }));
      setChartData(newChartData);
    }
  }, [user.role, schedule]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-5 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-200">H</div>
          <div>
            <h1 className="text-sm font-black text-slate-800 leading-tight uppercase tracking-tighter">Hidis v7</h1>
            <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{user.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button 
              onClick={() => {
                setShowWaDropdown(!showWaDropdown);
              }}
              className={`relative p-2 rounded-full active:scale-90 transition-all ${
                showWaDropdown 
                  ? 'bg-emerald-50 text-emerald-600 ring-2 ring-emerald-500/20' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              }`}
              title="Notif WA (Evolution API)"
              id="wa-notif-bell-button"
            >
              <MessageCircle className="h-5 w-5 fill-current" />
              {waNotifications.filter(n => n.unread).length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-emerald-500 rounded-full text-[9px] font-black text-white flex items-center justify-center ring-2 ring-white animate-pulse">
                  {waNotifications.filter(n => n.unread).length}
                </span>
              )}
            </button>

            {/* WA Notification Dropdown */}
            <AnimatePresence>
              {showWaDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl shadow-slate-300 border border-slate-100 z-50 overflow-hidden"
                  id="wa-notif-dropdown"
                >
                  {/* Header */}
                  <div className="p-4 bg-slate-950 text-white flex items-center justify-between">
                    <div>
                      <h4 className="text-[11px] font-black tracking-wider uppercase text-indigo-400 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                        SMS/WA Inbox
                      </h4>
                      <p className="text-xs font-black tracking-tight mt-0.5">Pesan Masuk HidIs</p>
                    </div>
                    <div className="text-[8px] font-black uppercase tracking-wider bg-white/10 px-2.5 py-1.5 rounded-xl text-slate-300">
                      LIVE
                    </div>
                  </div>

                  {/* Notification List Area */}
                  <div className="max-h-[280px] overflow-y-auto divide-y divide-slate-100 bg-white">
                    {waNotifications.length === 0 ? (
                      <div className="p-8 text-center flex flex-col items-center justify-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center">
                          <MessageCircle className="h-5 w-5" />
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-normal">Belum ada pesan masuk</p>
                      </div>
                    ) : (
                      waNotifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          className="p-3.5 transition-colors flex flex-col gap-1 hover:bg-slate-50 text-left bg-white"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-800 tracking-tight leading-tight uppercase font-sans">
                              {notif.senderName}
                            </span>
                            <span className="text-[8px] font-bold font-mono text-slate-400">
                              {notif.time}
                            </span>
                          </div>
                          <p className="text-[10px] leading-relaxed text-slate-600 font-sans break-words whitespace-pre-wrap">
                            {notif.text}
                          </p>
                          <div className="text-[8px] font-mono font-medium text-slate-400">
                            Pengirim: <span className="font-semibold text-indigo-600">+{notif.senderNumber || '628xxxx'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Sync Status Footer */}
                  <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                    <p className="text-[8px] font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center justify-center gap-1">
                      <span className="h-1 w-1 bg-emerald-500 rounded-full animate-ping"></span>
                      Sinkronisasi Aktif dengan api.hidis.id
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="h-9 w-9 rounded-full border border-slate-200 bg-indigo-50 flex items-center justify-center overflow-hidden shadow-sm">
            {user.foto ? (
              <img src={user.foto} alt="Profile" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="h-full w-full bg-gradient-to-tr from-indigo-500 to-purple-400" />
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-5 pt-6 pb-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-600 rounded-[32px] p-6 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group"
        >
          {/* Background Decorative Element */}
          <div className="absolute -top-12 -right-12 h-64 w-64 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
          
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-xs font-black text-indigo-100 uppercase tracking-widest mb-1 opacity-80">Selamat Datang,</p>
              <h2 className="text-2xl font-black tracking-tight mb-2 leading-tight">{user.name}</h2>
              {userPhonebook && userPhonebook.nama && (
                <p className="text-[9px] font-extrabold text-indigo-200 tracking-widest uppercase mb-4 flex items-center gap-1.5 bg-indigo-900/30 w-fit px-2.5 py-1 rounded-lg border border-indigo-500/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-300"></span>
                  Phonebook: {userPhonebook.nama} ({userPhonebook.milik_siapa || 'Terdaftar'})
                </p>
              )}
              
              <div className="flex flex-wrap items-center gap-3">
                 <div className="bg-white/10 rounded-2xl px-4 py-2 backdrop-blur-md border border-white/10 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-50">Online</p>
                 </div>
                 <div className="bg-white/10 rounded-2xl px-4 py-2 backdrop-blur-md border border-white/10 flex flex-col gap-0.5">
                    <p className="text-[8px] font-black uppercase tracking-widest text-indigo-200">
                      {user.role === 'pegawai' ? 'NIP' : 'NIS / NISN'}
                    </p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-50">
                      {user.role === 'pegawai' ? user.nip : `${user.nis || user.id}${user.nisn ? ` / ${user.nisn}` : ''}`}
                    </p>
                 </div>
                 {userPhonebook && userPhonebook.nohp && (
                   <div className="bg-white/10 rounded-2xl px-4 py-2 backdrop-blur-md border border-white/10 flex flex-col gap-0.5">
                      <p className="text-[8px] font-black uppercase tracking-widest text-indigo-200">No. HP</p>
                      <p className="text-[10px] font-mono font-black uppercase tracking-widest text-indigo-50">{userPhonebook.nohp}</p>
                   </div>
                 )}
              </div>
            </div>

            {/* Large Student Photo */}
            <div className="relative shrink-0 pr-1">
               <div className="h-24 w-24 rounded-[28px] border-4 border-white/30 bg-white/10 overflow-hidden shadow-2xl rotate-3 group-hover:rotate-0 transition-all duration-500">
                  {user.foto ? (
                    <img 
                      src={user.foto} 
                      alt="Student" 
                      className="h-full w-full object-cover scale-110 hover:scale-125 transition-transform duration-700" 
                      referrerPolicy="no-referrer" 
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                       <Users className="h-10 w-10 text-white/40" />
                    </div>
                  )}
               </div>
               
               {/* Floating Icon Attribute */}
               <motion.div 
                 initial={{ scale: 0 }}
                 animate={{ scale: 1 }}
                 transition={{ delay: 0.5, type: 'spring' }}
                 className="absolute -bottom-2 -left-2 bg-yellow-400 text-indigo-900 h-8 w-8 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white transform -rotate-12"
               >
                  <Star className="h-4 w-4 fill-current" />
               </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Main Content */}
      <main className="px-5 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'home' ? (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Home Subtabs Selector */}
              <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                <button
                  type="button"
                  onClick={() => setHomeSubTab('ringkasan')}
                  className={`flex-1 py-3 rounded-xl text-[10px] uppercase font-black tracking-wider transition-all duration-300 ${homeSubTab === 'ringkasan' ? 'bg-white text-indigo-600 shadow-lg shadow-indigo-100/30' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Ringkasan & Stats
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHomeSubTab('diskusi');
                    setSelectedChatGroup(null);
                  }}
                  className={`flex-1 py-3 rounded-xl text-[10px] uppercase font-black tracking-wider transition-all duration-300 ${homeSubTab === 'diskusi' ? 'bg-white text-indigo-600 shadow-lg shadow-indigo-100/30' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Ruang Diskusi
                </button>
              </div>

              {homeSubTab === 'ringkasan' ? (
                <div className="space-y-6">
                  {/* Quick Stats Horizontal Scroll or Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Ringkasan Hari Ini</h3>
                      <button className="text-[10px] font-bold text-indigo-600 uppercase">Detail</button>
                    </div>
                    
                    {loading ? (
                       <div className="flex items-center justify-center p-8">
                          <RefreshCw className="h-6 w-6 text-indigo-200 animate-spin" />
                       </div>
                    ) : stats.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3">
                        {stats.map((stat, idx) => (
                          <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"
                          >
                             <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{stat.label}</p>
                             <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-black text-slate-800">{stat.value}</span>
                                {stat.change !== 0 && stat.change && (
                                  <span className={`text-[9px] font-bold ${stat.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {stat.change > 0 ? '↑' : '↓'}{Math.abs(stat.change)}
                                  </span>
                                )}
                             </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Data tidak tersedia</p>
                      </div>
                    )}
                  </div>

                  {/* Real-Time Visualization */}
                  <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                    <RealTimeChart 
                      type="area" 
                      title={user.role === 'pegawai' ? "Beban Mengajar (Sesi/Hari)" : "Tren Kehadiran Mingguan"} 
                      data={chartData} 
                      dataKey={user.role === 'pegawai' ? "sessions" : "attendance"} 
                      color="#4f46e5"
                    />
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                    <RealTimeChart 
                      type="bar" 
                      title={user.role === 'pegawai' ? "Interaksi Kelas" : "Login Terakhir Siswa"} 
                      data={chartData} 
                      dataKey="engagement" 
                      color="#6366f1"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {selectedChatGroup === null ? (
                    /* Chat Group List View */
                    <div className="space-y-4">
                      {/* Search, Info & Ruang Rapat Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Search & Info */}
                        <div className="bg-gradient-to-br from-indigo-950 to-indigo-950 p-6 rounded-3xl text-white shadow-xl flex flex-col justify-between gap-4">
                          <div>
                            <p className="text-[8px] font-black uppercase tracking-widest text-indigo-300">Home - Ruang Diskusi</p>
                            <h4 className="text-base font-black tracking-tight mt-1 animate-fade-in">Daftar Grup Diskusi Kelas</h4>
                            <p className="text-[10px] text-indigo-200/70 mt-1">
                              Pilih nama kelas untuk bergabung ke forum diskusi aktif bersama Wali Kelas dan wali murid lain.
                            </p>
                          </div>
                          
                          {/* Search Input */}
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                              <Search className="h-4 w-4 text-indigo-400" />
                            </div>
                            <input
                              type="text"
                              value={chatGroupSearch}
                              onChange={(e) => setChatGroupSearch(e.target.value)}
                              className="block w-full pl-10 pr-3 py-3 border-0 rounded-2xl text-[10px] uppercase font-black tracking-widest focus:ring-2 focus:ring-white/20 outline-none transition-all placeholder:text-indigo-400/40 bg-white/5 text-white"
                              placeholder="Cari kelas, wali kelas, atau tahun..."
                            />
                          </div>
                        </div>

                        {/* Ruang Rapat (Google Meet) */}
                        <div className="bg-gradient-to-br from-emerald-950 to-emerald-955 p-6 rounded-3xl text-white shadow-xl flex flex-col justify-between gap-4 border border-emerald-500/10">
                          <div>
                            <p className="text-[8px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              Ruang Rapat Virtual
                            </p>
                            <h4 className="text-base font-black tracking-tight mt-1 flex items-center gap-2">
                              <Video className="h-5 w-5 text-emerald-300" />
                              Google Meet Sekolah
                            </h4>
                            <p className="text-[10px] text-emerald-100/70 mt-1 leading-relaxed">
                              Temu tatap muka instan dengan tim pengajar, wali kelas, atau pengelola sekolah lewat tautan nickname Google Meet resmi:
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2 mt-2">
                            <a
                              href="https://meet.google.com/lookup/hidis-umum"
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-[9px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/20"
                            >
                              <Video className="h-3.5 w-3.5 animate-bounce" />
                              Gabung Rapat
                            </a>
                            <div className="px-3.5 py-3 bg-emerald-950/45 border border-emerald-500/10 text-emerald-100 text-[8px] font-mono rounded-2xl flex items-center justify-center gap-1">
                              ID/Nick: <span className="font-extrabold text-teal-300">hidis-umum</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {chatGroupsLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                          <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Memuat info grup chat...</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {(() => {
                            const filtered = (chatGroups && chatGroups.length > 0 ? chatGroups : [
                              { idkelas: 188, nama_grup_chat: "1A", wali_kelas: "AMIRUN NISA", hp_wali: "087878562830", tahunajaran: "2025/2026", pesan_terakhir: "Tugas Matematika Bab 2 sudah diunggah...", waktu_pesan_terakhir: "2026-05-21T10:30:00.000Z", total_pesan: 14 },
                              { idkelas: 189, nama_grup_chat: "1B", wali_kelas: "IKA RAKHMAWATI", hp_wali: "085817586840", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 198, nama_grup_chat: "2A", wali_kelas: "ERNAWATI", hp_wali: "085771619271", tahunajaran: "2025/2026", pesan_terakhir: "Mohon info untuk modul pembelajaran besok", waktu_pesan_terakhir: "2026-05-20T14:15:00.000Z", total_pesan: 8 },
                              { idkelas: 199, nama_grup_chat: "2B", wali_kelas: "MARDIAH", hp_wali: "089685314275", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 196, nama_grup_chat: "3A", wali_kelas: "SYARIFAH NURJANAH", hp_wali: "085716432910", tahunajaran: "2025/2026", pesan_terakhir: "Link Zoom kajian pagi besok...", waktu_pesan_terakhir: "2026-05-21T08:05:00.000Z", total_pesan: 25 },
                              { idkelas: 197, nama_grup_chat: "3B", wali_kelas: "ARIYAH", hp_wali: "089650530215", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 194, nama_grup_chat: "4A", wali_kelas: "SABA", hp_wali: "08567672837", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 195, nama_grup_chat: "4B", wali_kelas: "HERI KISWANTO", hp_wali: "081513864491", tahunajaran: "2025/2026", pesan_terakhir: "Besok seragam Pramuka lengkap ya", waktu_pesan_terakhir: "2026-05-21T11:45:00.000Z", total_pesan: 19 },
                              { idkelas: 192, nama_grup_chat: "5A", wali_kelas: "SITI JUARIYAH", hp_wali: "085287932381", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 193, nama_grup_chat: "5B", wali_kelas: "DESI ARYANI", hp_wali: "085899404504", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 190, nama_grup_chat: "6A", wali_kelas: "ERWIN OKI FAUZI", hp_wali: "085959719450", tahunajaran: "2025/2026", pesan_terakhir: "Selamat atas kelulusannya!", waktu_pesan_terakhir: "2026-05-21T12:00:00.000Z", total_pesan: 42 },
                              { idkelas: 191, nama_grup_chat: "6B", wali_kelas: "FANNY FAJRIAH", hp_wali: "089627901411", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 },
                              { idkelas: 200, nama_grup_chat: "AMES", wali_kelas: "ERWIN OKI FAUZI", hp_wali: "085959719450", tahunajaran: "2025/2026", pesan_terakhir: null, waktu_pesan_terakhir: null, total_pesan: 0 }
                            ]).filter(g => {
                              const q = chatGroupSearch.toLowerCase();
                              return g.nama_grup_chat.toLowerCase().includes(q) || g.wali_kelas.toLowerCase().includes(q);
                            });

                            if (filtered.length === 0) {
                              return (
                                <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center">
                                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Grup diskusi tidak ditemukan</p>
                                </div>
                              );
                            }

                            return filtered.map((group, index) => {
                              // Use actual modified last message from local state if available
                              const customList = chatMessages[group.idkelas] || [];
                              const displayLastMsg = customList.length > 0 
                                ? customList[customList.length - 1].text 
                                : group.pesan_terakhir || "Belum ada diskusi di kelas ini.";
                              
                              const displayTotalPesan = customList.length > 0
                                ? Math.max(group.total_pesan, customList.length)
                                : group.total_pesan;

                              return (
                                <motion.div
                                  key={group.idkelas}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.03 }}
                                  className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col gap-3 group/item"
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                      <div className="h-11 w-11 rounded-2xl bg-indigo-50 border border-indigo-100/50 text-indigo-600 flex items-center justify-center font-black text-xs font-sans shadow-inner">
                                        {group.nama_grup_chat}
                                      </div>
                                      <div>
                                        <h5 className="text-[12px] font-black text-slate-800 uppercase tracking-widest font-sans">
                                          Grup Kelas {group.nama_grup_chat}
                                        </h5>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 flex items-center gap-1">
                                          <span className="inline-block h-1 w-1 bg-indigo-400 rounded-full"></span>
                                          {group.wali_kelas}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 font-mono text-[9px] text-slate-400">
                                      {displayTotalPesan > 0 && (
                                        <span className="bg-indigo-50 text-indigo-600 font-black px-2 py-0.5 rounded-full text-[8px]">
                                          {displayTotalPesan} PESAN
                                        </span>
                                      )}
                                      <span className="bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-[8px] uppercase font-black font-sans tracking-tight">
                                        TA {group.tahunajaran}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="bg-slate-50/50 border border-slate-50 p-3 rounded-2xl text-[10px] text-slate-500 font-medium font-sans">
                                    <span className="font-extrabold text-slate-700 block text-[8px] uppercase tracking-wider mb-0.5">Diskusi Terakhir:</span>
                                    <p className="italic line-clamp-1">{displayLastMsg}</p>
                                  </div>

                                  <div className="flex items-center gap-2 mt-1">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedChatGroup(group)}
                                      className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-[9px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-100/50"
                                    >
                                      <MessageSquare className="h-3.5 w-3.5" />
                                      Masuk Forum
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleOpenWA({
                                        nama: group.wali_kelas,
                                        handphone: group.hp_wali,
                                        nip: group.idkelas
                                      })}
                                      className="py-3 px-4 border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 text-[9px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-1 active:scale-95"
                                      title="WhatsApp Wali Kelas"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5 text-green-500" />
                                      Wali WA
                                    </button>
                                  </div>
                                </motion.div>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Active Chat View */
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden flex flex-col min-h-[480px]"
                    >
                      {/* Chat Header */}
                      <div className="px-5 py-4 bg-indigo-900 text-white flex items-center justify-between border-b border-indigo-950/20">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedChatGroup(null)}
                            className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                          <div>
                            <div className="flex items-center gap-1.5 font-sans">
                              <h4 className="text-xs font-black tracking-widest uppercase text-white font-sans">
                                Grup {selectedChatGroup.nama_grup_chat}
                              </h4>
                              <span className="bg-white/10 text-white text-[8px] font-mono px-1.5 py-0.2 rounded uppercase">
                                TA {selectedChatGroup.tahunajaran}
                              </span>
                            </div>
                            <p className="text-[9px] text-indigo-200 mt-0.5">
                              Wali: {selectedChatGroup.wali_kelas}
                            </p>
                          </div>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => handleOpenWA({
                            nama: selectedChatGroup.wali_kelas,
                            handphone: selectedChatGroup.hp_wali,
                            nip: selectedChatGroup.idkelas
                          })}
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-[8px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center gap-1"
                        >
                          <MessageCircle className="h-3 w-3" />
                          HUBUNGI WALI
                        </button>
                      </div>

                      {/* Messages Area */}
                      <div className="flex-1 p-5 overflow-y-auto max-h-[320px] bg-slate-50 space-y-4">
                        {messagesLoading ? (
                          <div className="flex flex-col items-center justify-center h-48 text-center gap-2">
                            <RefreshCw className="h-6 w-6 text-indigo-500 animate-spin" />
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Sinkronisasi pesan...</p>
                          </div>
                        ) : (() => {
                          const list = chatMessages[selectedChatGroup.idkelas] || [];
                          if (list.length === 0) {
                            return (
                              <div className="flex flex-col items-center justify-center h-48 text-center gap-2">
                                <MessageSquare className="h-6 w-6 text-slate-300" />
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Belum ada percakapan</p>
                                <p className="text-[9px] text-slate-400/80 max-w-[200px]">Mulai ruang diskusi dengan mengetik pesan pertama di bawah.</p>
                              </div>
                            );
                          }

                          return list.map((msg, i) => {
                            const userSenderId = user.role === 'pegawai' ? user.nip : user.nis;
                            const isMe = msg.sender === user.name || (msg.id_pengirim && String(msg.id_pengirim) === String(userSenderId));
                            const isEditing = editingMessageId === msg.id;

                            return (
                              <div
                                key={msg.id || i}
                                className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'} group/msg relative`}
                              >
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1 font-sans">
                                  {msg.sender} 
                                  <span className="inline-block py-0.1 px-1 bg-slate-200/50 rounded text-[7px] font-extrabold text-slate-500">
                                    {msg.role}
                                  </span>
                                  {msg.edited && (
                                    <span className="text-[7px] text-indigo-400 font-extrabold lowercase ml-1">
                                      (edited)
                                    </span>
                                  )}
                                </span>
                                
                                <div className={`p-3 rounded-2xl text-[10px] leading-relaxed shadow-sm font-sans relative ${
                                  isMe 
                                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                                    : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                                }`}>
                                  {isEditing ? (
                                    <div className="flex flex-col gap-2 min-w-[200px]">
                                      <textarea
                                        value={editingMessageText}
                                        onChange={(e) => setEditingMessageText(e.target.value)}
                                        className="w-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 focus:ring-1 focus:ring-indigo-550 rounded-xl p-2 outline-none text-[10px] resize-none font-sans"
                                        rows={2}
                                      />
                                      <div className="flex justify-end gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => setEditingMessageId(null)}
                                          className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all text-[8px] font-black uppercase flex items-center gap-1"
                                          title="Batal"
                                        >
                                          <X className="h-3 w-3" />
                                          Batal
                                        </button>
                                        <button
                                          type="button"
                                          onClick={async () => {
                                            if (!editingMessageText.trim()) return;
                                            try {
                                              const senderId = user.role === 'pegawai' ? user.nip : user.nis;
                                              const res = await updateGroupMessage(
                                                selectedChatGroup.nama_grup_chat,
                                                msg.id,
                                                {
                                                  id_pengirim: senderId || String(user.id),
                                                  pesan_baru: editingMessageText.trim()
                                                }
                                              );
                                              if (res && res.status === 'sukses') {
                                                setEditingMessageId(null);
                                                refreshActiveGroupMessages();
                                              }
                                            } catch (err) {
                                              console.error('Failed to update message', err);
                                            }
                                          }}
                                          className="p-1 px-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white transition-all text-[8px] font-black uppercase flex items-center gap-1"
                                          title="Simpan"
                                        >
                                          <Check className="h-3 w-3" />
                                          Simpan
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <p className="whitespace-pre-wrap">{msg.text}</p>
                                      <div className={`text-[7px] flex items-center justify-between gap-4 font-mono mt-1 ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                                        <span>{msg.time}</span>
                                        
                                        {/* Action options for edit and delete */}
                                        <div className="opacity-0 group-hover/msg:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 ml-auto">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingMessageId(msg.id);
                                              setEditingMessageText(msg.text);
                                            }}
                                            className="p-0.5 rounded hover:bg-black/5 text-[8px] text-slate-500 hover:text-slate-800 flex items-center gap-0.5 font-bold transition-all"
                                            title="Ubah Pesan"
                                          >
                                            <Edit2 className={`h-2.5 w-2.5 ${isMe ? 'text-indigo-200 hover:text-white' : 'text-slate-400 hover:text-slate-600'}`} />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              try {
                                                const senderId = user.role === 'pegawai' ? user.nip : user.nis;
                                                const res = await deleteGroupMessage(
                                                  selectedChatGroup.nama_grup_chat,
                                                  msg.id,
                                                  senderId || String(user.id)
                                                );
                                                if (res && res.status === 'sukses') {
                                                  refreshActiveGroupMessages();
                                                }
                                              } catch (err) {
                                                console.error('Failed to delete message', err);
                                              }
                                            }}
                                            className="p-0.5 rounded hover:bg-black/5 text-[8px] text-slate-500 hover:text-red-500 flex items-center gap-0.5 font-bold transition-all"
                                            title="Hapus Pesan"
                                          >
                                            <Trash2 className="h-2.5 w-2.5 text-red-400 hover:text-red-500" />
                                          </button>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>

                      {/* Input Message Area */}
                      <div className="p-4 border-t border-slate-100 bg-white">
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!newChatMessage.trim()) return;
                            
                            const textVal = newChatMessage.trim();
                            setNewChatMessage('');

                            try {
                              const senderId = user.role === 'pegawai' ? user.nip : user.nis;
                              const res = await createGroupMessage(selectedChatGroup.nama_grup_chat, {
                                id_pengirim: senderId || String(user.id),
                                pesan: textVal
                              });
                              if (res && res.status === 'sukses') {
                                refreshActiveGroupMessages();
                              }
                            } catch (err) {
                              console.error('Failed to save message on server', err);
                            }
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={newChatMessage}
                            onChange={(e) => setNewChatMessage(e.target.value)}
                            placeholder="Ketik balasan diskusi..."
                            className="flex-1 px-4 py-3 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 rounded-2xl outline-none text-[10px] uppercase font-black tracking-wide placeholder:text-slate-300 transition-all font-sans"
                          />
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white h-11 w-11 rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-indigo-100"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'reports' ? (
            <motion.div
              key="reports-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Laporan Absensi</h3>
                </div>
                <div className="bg-slate-100 p-1 rounded-xl flex gap-1">
                  <button 
                    onClick={() => setReportSubTab('finger')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase ${reportSubTab === 'finger' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Finger
                  </button>
                  <button 
                    onClick={() => setReportSubTab('face')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase ${reportSubTab === 'face' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Face ID
                  </button>
                  {user.role !== 'pegawai' && (
                    <button 
                      onClick={() => setReportSubTab('pelajaran')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase ${reportSubTab === 'pelajaran' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      Pelajaran
                    </button>
                  )}
                </div>
              </div>

              {reportsLoading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                  <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Mengambil Data...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reportSubTab === 'finger' ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Fingerprint className="h-4 w-4 text-slate-400" />
                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.1em]">Log Fingerprint</h4>
                      </div>
                      {fingerprintLogs.length > 0 ? (
                        <div className="space-y-3">
                          {fingerprintLogs.slice(0, 10).map((log, i) => (
                            <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                              <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-2">
                                <div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Presensi</p>
                                  <p className="text-xs font-bold text-slate-800 leading-none">{new Date(log.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                                </div>
                                <div className="bg-indigo-50 px-2 py-0.5 rounded-md">
                                  <span className="text-[9px] font-black text-indigo-600 uppercase italic">FINGER</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2">
                                  <div className="h-2 w-2 rounded-full bg-green-500" />
                                  <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">Datang</p>
                                    <p className="text-sm font-black text-slate-700 tracking-tighter">{log.jam_datang || '--:--'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 border-l border-slate-50 pl-4">
                                  <div className="h-2 w-2 rounded-full bg-red-400" />
                                  <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">Pulang</p>
                                    <p className="text-sm font-black text-slate-700 tracking-tighter">{log.jam_pulang || '--:--'}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tidak ada record fingerprint</p>
                        </div>
                      )}
                    </div>
                  ) : reportSubTab === 'face' ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <ScanFace className="h-4 w-4 text-slate-400" />
                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.1em]">Log Face ID</h4>
                      </div>
                      {faceIdLogs.length > 0 ? (
                        <div className="space-y-3">
                          {faceIdLogs.slice(0, 10).map((log, i) => (
                            <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                               <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-2">
                                <div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Presensi</p>
                                  <p className="text-xs font-bold text-slate-800 leading-none">{new Date(log.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                                </div>
                                <div className="bg-purple-50 px-2 py-0.5 rounded-md">
                                  <span className="text-[9px] font-black text-purple-600 uppercase italic">FACE</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                 <div className="h-10 w-10 rounded-full border-2 border-indigo-100 p-0.5">
                                   <div className="h-full w-full bg-slate-100 rounded-full flex items-center justify-center">
                                      <ScanFace className="h-5 w-5 text-indigo-400" />
                                   </div>
                                 </div>
                                 <div className="flex-1 grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">Datang</p>
                                      <p className="text-sm font-black text-slate-700 tracking-tighter">{log.jam_datang || '--:--'}</p>
                                    </div>
                                    <div className="border-l border-slate-50 pl-4">
                                      <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">Pulang</p>
                                      <p className="text-sm font-black text-slate-700 tracking-tighter">{log.jam_pulang || '--:--'}</p>
                                    </div>
                                 </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tidak ada record Face ID</p>
                        </div>
                      )}
                    </div>
                  ) : reportSubTab === 'pelajaran' && user.role !== 'pegawai' ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-slate-400" />
                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.1em]">Absensi Pelajaran</h4>
                      </div>
                      {lessonLogs.length > 0 ? (
                        <div className="space-y-3">
                          {lessonLogs.slice(0, 15).map((log, i) => (
                            <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                               <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-2">
                                <div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{log.tanggal.split('T')[0]}</p>
                                  <p className="text-xs font-black text-indigo-600">{log.mapel}</p>
                                </div>
                                <div className={`px-2 py-0.5 rounded-md ${log.status_absen === 'Hadir' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                  <span className="text-[9px] font-black uppercase italic">{log.status_absen}</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <div className="h-6 w-6 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                       {log.nama_kelas}
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase">{log.jam}</p>
                                 </div>
                                 {log.catatan && (
                                   <p className="text-[9px] italic text-slate-400 max-w-[150px] truncate">{log.catatan}</p>
                                 )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tidak ada record pelajaran</p>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'academic' ? (
            <motion.div
              key="academic-tab"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6 pb-4"
            >
               <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Akademik</h3>
                </div>
                
                {user.role === 'pegawai' && (
                  <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 overflow-x-auto max-w-full no-scrollbar">
                    <button 
                      onClick={() => setAcademicSubTab('my')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase whitespace-nowrap ${academicSubTab === 'my' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      Jadwal Saya
                    </button>
                    <button 
                      onClick={() => setAcademicSubTab('all')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase whitespace-nowrap ${academicSubTab === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      Semua Guru
                    </button>
                    <button 
                      onClick={() => setAcademicSubTab('all-pegawai')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase whitespace-nowrap ${academicSubTab === 'all-pegawai' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      Semua Pegawai
                    </button>
                    <button 
                      onClick={() => setAcademicSubTab('graduation')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all uppercase whitespace-nowrap ${academicSubTab === 'graduation' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                    >
                      Info Kelulusan
                    </button>
                  </div>
                )}
              </div>

              {academicSubTab === 'my' || user.role === 'siswa' ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {viewingTeacher ? `Jadwal: ${viewingTeacher.nama}` : 'Jadwal Mengajar / Belajar'}
                      </h4>
                      {viewingTeacher && (
                        <button 
                          onClick={() => setViewingTeacher(null)}
                          className="text-[9px] font-bold text-indigo-600 uppercase flex items-center gap-1 mt-1"
                        >
                          <RefreshCw className="h-2 w-2" />
                          Kembali ke Jadwal Saya
                        </button>
                      )}
                    </div>
                    {schedule && (
                      <div className="relative">
                        <select 
                          value={selectedScheduleDay}
                          onChange={(e) => setSelectedScheduleDay(e.target.value)}
                          className="appearance-none bg-white border border-slate-100 rounded-xl px-4 py-2 pr-10 text-[10px] font-black text-indigo-600 uppercase tracking-widest shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 active:scale-95 transition-all"
                        >
                          {Object.keys(schedule).map((day) => (
                            <option key={day} value={day}>{day}</option>
                          ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                           <Search className="h-3 w-3 text-slate-400 rotate-90" />
                        </div>
                      </div>
                    )}
                  </div>

                  {academicLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 gap-4">
                      <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Menyusun Jadwal...</p>
                    </div>
                  ) : schedule && selectedScheduleDay ? (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between sticky top-16 bg-slate-50 py-2 z-10 border-b border-slate-100 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{selectedScheduleDay}</h4>
                          </div>
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase">
                            {(() => {
                               const dayData = schedule[selectedScheduleDay];
                               if (!dayData) return 0;
                               return Array.isArray(dayData) ? dayData.length : Object.keys(dayData).length;
                            })()} Sesi
                          </span>
                        </div>
                        <div className="space-y-3 pl-3 border-l-2 border-indigo-100">
                            {(() => {
                              const dayData = schedule[selectedScheduleDay];
                              const sessions = Array.isArray(dayData) ? dayData : (dayData ? Object.values(dayData) : []);
                              return sessions.map((session: any, idx: number) => (
                                <motion.div 
                                   key={idx}
                                   initial={{ opacity: 0, x: -10 }}
                                   animate={{ opacity: 1, x: 0 }}
                                   transition={{ delay: idx * 0.05 }}
                                   className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden active:bg-slate-50 transition-colors"
                                >
                                   <div className="flex justify-between items-start mb-2">
                                     <div className="flex items-center gap-2">
                                       <span className="text-[9px] font-black text-white bg-indigo-600 px-1.5 py-0.5 rounded-md">#{session.jamke}</span>
                                       <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-tighter">
                                         {session.jam_mulai?.substring(0, 5)} - {session.jam_selesai?.substring(0, 5)}
                                       </p>
                                     </div>
                                     <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{session.kode_pelajaran}</span>
                                   </div>
                                   <h5 className="text-sm font-black text-slate-800 leading-tight mb-1">{session.mata_pelajaran}</h5>
                                   <div className="flex items-center gap-1.5">
                                      <Users className="h-3 w-3 text-slate-400" />
                                      <p className="text-[10px] font-medium text-slate-500 italic">{session.nama_guru || session.nama_kelas}</p>
                                   </div>
                                </motion.div>
                              ));
                            })()}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center">
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Jadwal belum tersedia</p>
                    </div>
                  )}
                </>
              ) : academicSubTab === 'all' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daftar Semua Guru</h4>
                    <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg italic">{allTeachers.length} Guru</span>
                  </div>

                  {allTeachersLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 gap-4">
                      <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Memuat Guru...</p>
                    </div>
                  ) : allTeachers.length > 0 ? (
                    <div className="space-y-3 font-sans">
                      {allTeachers.map((teacher: any, idx: number) => (
                        <TeacherListItem 
                          key={`${teacher.nip || 'teacher'}-${idx}`}
                          teacher={teacher}
                          idx={idx}
                          handleOpenWA={handleOpenWA}
                          detailsLoading={detailsLoading}
                          setViewingTeacher={setViewingTeacher}
                          setAcademicSubTab={setAcademicSubTab}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center">
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Daftar guru tidak ditemukan</p>
                    </div>
                  )}
                </div>
              ) : academicSubTab === 'all-pegawai' ? (
                <div className="space-y-4">
                  {/* Tab header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Daftar Semua Pegawai</h4>
                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Modul Chat WA & Pencarian NIP</p>
                    </div>
                    <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg italic">{allPegawai.length} Pegawai</span>
                  </div>

                  {/* Search Controller with Toggle Switch */}
                  <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Mode Pencarian</span>
                      <button 
                        onClick={() => {
                          setIsNipSearchToggle(!isNipSearchToggle);
                          setPegawaiSearchQuery('');
                          setSearchedPegawai(null);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 active:scale-95 transition-all"
                      >
                        <div className={`h-3 w-6 rounded-full p-0.5 transition-colors duration-300 ${isNipSearchToggle ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                          <div className={`h-2 w-2 rounded-full bg-white shadow-sm transition-transform duration-300 ${isNipSearchToggle ? 'translate-x-3' : 'translate-x-0'}`} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                          {isNipSearchToggle ? 'Cari di Server (By NIP)' : 'Filter Daftar Lokal'}
                        </span>
                      </button>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-400" />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={pegawaiSearchQuery}
                          onChange={(e) => setPegawaiSearchQuery(e.target.value)}
                          className="block w-full pl-10 pr-3 py-3 border border-slate-100 rounded-2xl text-[10px] uppercase font-black tracking-widest focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 bg-slate-50"
                          placeholder={isNipSearchToggle ? "MASUKKAN NIP PEGAWAI (Contoh: 2001072003)..." : "FILTER NAMA ATAU NIP PEGAWAI..."}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter' && isNipSearchToggle) {
                              e.preventDefault();
                              if (!pegawaiSearchQuery.trim()) return;
                              setSearchedPegawaiLoading(true);
                              setSearchedPegawai(null);
                              try {
                                const response = await fetchTeacherDetails(pegawaiSearchQuery.trim());
                                if (response && (response.status === 'sukses' || response.success) && response.data) {
                                  setSearchedPegawai(response.data);
                                } else {
                                  setSearchedPegawai({ _error: 'Pegawai dengan NIP tersebut tidak ditemukan.' });
                                }
                              } catch (err) {
                                console.error(err);
                                setSearchedPegawai({ _error: 'Gagal menghubungi server.' });
                              } finally {
                                setSearchedPegawaiLoading(false);
                              }
                            }
                          }}
                        />
                        {isNipSearchToggle && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!pegawaiSearchQuery.trim()) return;
                              setSearchedPegawaiLoading(true);
                              setSearchedPegawai(null);
                              try {
                                const response = await fetchTeacherDetails(pegawaiSearchQuery.trim());
                                if (response && (response.status === 'sukses' || response.success) && response.data) {
                                  setSearchedPegawai(response.data);
                                } else {
                                  setSearchedPegawai({ _error: 'Pegawai dengan NIP tersebut tidak ditemukan.' });
                                }
                              } catch (err) {
                                console.error(err);
                                setSearchedPegawai({ _error: 'Gagal menghubungi server.' });
                              } finally {
                                setSearchedPegawaiLoading(false);
                              }
                            }}
                            className="px-5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all shadow-indigo-200"
                          >
                            Cari
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Rendering the results depending on the Toggle view */}
                  {isNipSearchToggle ? (
                    <div className="space-y-4">
                      {searchedPegawaiLoading ? (
                        <div className="flex flex-col items-center justify-center p-16 gap-3">
                          <RefreshCw className="h-7 w-7 text-indigo-400 animate-spin" />
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mencari di Server...</p>
                        </div>
                      ) : searchedPegawai ? (
                        searchedPegawai._error ? (
                          <div className="bg-red-50 p-6 rounded-3xl border border-red-100 text-center animate-in fade-in slide-in-from-bottom-2">
                            <Info className="h-5 w-5 text-red-500 mx-auto mb-2" />
                            <p className="text-[10px] font-bold text-red-800 uppercase tracking-wider">{searchedPegawai._error}</p>
                          </div>
                        ) : (
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-[32px] border border-slate-100 shadow-xl overflow-hidden p-6 space-y-5 animate-in fade-in"
                          >
                            <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                              <div className="h-16 w-16 rounded-[24px] bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden shrink-0">
                                {searchedPegawai.foto ? (
                                  <img 
                                    src={searchedPegawai.foto.startsWith('data:') || searchedPegawai.foto.startsWith('http') ? searchedPegawai.foto : `${getBaseUrl()}${searchedPegawai.foto.startsWith('/') ? '' : '/'}${searchedPegawai.foto}`} 
                                    alt="" 
                                    className="h-full w-full object-cover" 
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <Users className="h-8 w-8 text-indigo-300" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className="text-[8px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded inline-block uppercase mb-1.5 font-sans">
                                  {searchedPegawai.bagian || 'Pegawai'}
                                </span>
                                <h4 className="text-base font-black text-slate-800 leading-tight truncate">
                                  {searchedPegawai.gelarawal ? `${searchedPegawai.gelarawal} ` : ''}
                                  {searchedPegawai.nama}
                                  {searchedPegawai.gelarakhir ? `, ${searchedPegawai.gelarakhir}` : ''}
                                </h4>
                                <p className="text-[10px] font-bold text-slate-400 font-mono tracking-tighter mt-1">NIP: {searchedPegawai.nip}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-left">
                              <div className="space-y-1">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Panggilan</p>
                                <p className="text-xs font-bold text-slate-700">{searchedPegawai.panggilan || '-'}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Gender</p>
                                <p className="text-xs font-bold text-slate-700">{searchedPegawai.kelamin === 'L' ? 'Laki-laki' : searchedPegawai.kelamin === 'P' ? 'Perempuan' : '-'}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Agama</p>
                                <p className="text-xs font-bold text-slate-700">{searchedPegawai.agama || '-'}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Suku</p>
                                <p className="text-xs font-bold text-slate-700">{searchedPegawai.suku || '-'}</p>
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-3 border-t border-slate-50 text-left">
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Alamat Lengkap</p>
                              <p className="text-xs font-bold text-slate-600 leading-relaxed font-sans">{searchedPegawai.alamat || '-'}</p>
                            </div>

                            <div className="pt-2 flex gap-3">
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleOpenWA(searchedPegawai)}
                                className="flex-1 py-3.5 bg-green-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-green-100 flex items-center justify-center gap-2"
                              >
                                <MessageCircle className="h-4 w-4 text-white" />
                                Chat WA (HP: {searchedPegawai.handphone || searchedPegawai.hp || searchedPegawai.telpon || 'N/A'})
                              </motion.button>
                            </div>
                          </motion.div>
                        )
                      ) : (
                        <div className="bg-slate-50 p-10 rounded-[24px] text-center border border-dashed border-slate-200">
                          <Users className="h-8 w-8 text-indigo-300 mx-auto mb-2" />
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Masukkan NIP dan klik 'Cari' atau tekan Enter untuk melihat data dari server</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Dynamic client listing */
                    allPegawaiLoading ? (
                      <div className="flex flex-col items-center justify-center p-20 gap-4">
                        <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Memuat Pegawai...</p>
                      </div>
                    ) : (() => {
                      const filtered = allPegawai.filter(p => {
                        const q = pegawaiSearchQuery.toLowerCase();
                        return (p.nama || '').toLowerCase().includes(q) || (p.nip || '').toLowerCase().includes(q);
                      });

                      if (filtered.length > 0) {
                        return (
                          <div className="space-y-3 font-sans">
                            {filtered.map((pegawai: any, idx: number) => (
                              <PegawaiListItem 
                                key={`${pegawai.nip || 'pegawai'}-${idx}`}
                                pegawai={pegawai}
                                idx={idx}
                                handleOpenWA={handleOpenWA}
                                detailsLoading={detailsLoading}
                              />
                            ))}
                          </div>
                        );
                      }

                      return (
                        <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center">
                           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Daftar pegawai tidak ditemukan</p>
                        </div>
                      );
                    })()
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-indigo-600" />
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-sans">Pencarian Kelulusan Siswa</h4>
                  </div>

                  {/* NIS/NISN Search Bar */}
                  <div className="space-y-2 font-sans">
                    <form onSubmit={handleSearchGraduation} className="flex gap-2">
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Search className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="text"
                          value={searchNisn}
                          onChange={(e) => setSearchNisn(e.target.value)}
                          className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-2xl text-[10px] uppercase font-black tracking-widest focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 bg-white"
                          placeholder="CARI BERDASARKAN NIS, NISN, ATAU NAMA..."
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={graduationLoading}
                        className="px-6 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
                      >
                        CARI
                      </button>
                    </form>
                    {searchNisn && (
                      <button 
                        onClick={handleResetGraduation}
                        className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1 flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Reset Pencarian
                      </button>
                    )}
                  </div>

                  {graduationLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 gap-4">
                      <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-sans">Memeriksa Data...</p>
                    </div>
                  ) : (graduationData && (graduationData.success || graduationData.status === 'sukses')) ? (
                    <div className="space-y-6 pb-20 font-sans">
                      <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-indigo-100/20 text-center space-y-4 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                        
                        <div className="h-20 w-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-inner">
                            <GraduationCap className="h-10 w-10 text-indigo-600" />
                        </div>
                        
                        <h4 className="text-lg font-black text-slate-800 tracking-tight">{graduationData.data["nama lengkap"] || graduationData.data["Nama Lengkap"]}</h4>
                        <div className="inline-flex items-center gap-2 bg-slate-100 px-4 py-1.5 rounded-full">
                            <div className={`h-2 w-2 rounded-full ${graduationData.data["Kelulusan"] === "Lulus" ? 'bg-green-500' : 'bg-slate-400'}`} />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                              {graduationData.data["Kelulusan"] || "PROSES"}
                            </span>
                        </div>
                        
                        <div className="pt-4 grid grid-cols-2 gap-3">
                            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-left">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Induk / NIS</p>
                              <p className="text-sm font-black text-slate-700">{graduationData.data["NIS"] || graduationData.data["Induk"]}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-left">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">NISN</p>
                              <p className="text-sm font-black text-slate-700">{graduationData.data["NISN"]}</p>
                            </div>
                        </div>
                      </div>

                      {/* Nilai Akhir Sekolah Section */}
                      <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                           <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Nilai Akhir Sekolah</h4>
                           <div className="bg-indigo-50 px-2 py-1 rounded-lg">
                              <span className="text-[10px] font-black text-indigo-600">Rata: {typeof graduationData.data["Rata-rata"] === 'number' ? graduationData.data["Rata-rata"].toFixed(2) : (graduationData.data["Rata-rata"] || graduationData.data["Rata-rata NAS"] || '-')}</span>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                           {[
                             { label: 'Agama (PAI)', key: 'PAI', alt: 'Agm' },
                             { label: 'PP', key: 'PP' },
                             { label: 'B. Indonesia', key: 'Bahasa Ind', alt: 'B.Ind' },
                             { label: 'Matematika', key: 'MTK', alt: 'Mat' },
                             { label: 'IPAS', key: 'IPAS' },
                             { label: 'Seni Rupa', key: 'seni rupa', alt: 'Seni' },
                             { label: 'PJOK', key: 'PJOK' },
                             { label: 'PLBJ', key: 'PLBJ' },
                             { label: 'B. Inggris', key: 'Bahasa Ing', alt: 'B.Ing' },
                             { label: 'KKA', key: 'KKA' }
                           ].map((item) => (
                             <div key={item.key} className="flex justify-between items-center group">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{item.label}</span>
                                <div className="h-[1px] flex-1 mx-2 bg-slate-50 group-hover:bg-indigo-50 transition-colors" />
                                <span className="text-xs font-black text-slate-700">
                                  {graduationData.data[item.key] || (item.alt ? graduationData.data[item.alt] : '-') || '-'}
                                </span>
                             </div>
                           ))}
                        </div>

                        {graduationData.data["Jumlah NAS"] && (
                          <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-600 uppercase">Total Nilai</span>
                            <span className="text-lg font-black text-indigo-600">{graduationData.data["Jumlah NAS"]}</span>
                          </div>
                        )}
                      </div>

                      {renderGraduationDocumentSection(graduationData)}

                      <p className="text-[9px] text-center text-slate-400 font-medium px-10">
                        * Data ini bersifat sementara. Untuk keaslian data silakan hubungi bagian administrasi sekolah.
                      </p>
                    </div>
                  ) : (
                     <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center font-sans">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest underline decoration-indigo-200 decoration-2 underline-offset-4">
                          {graduationData?.message || "Cari data kelulusan siswa dengan memasukkan NIS, NISN, atau Nama Lengkap pada kolom pencarian di atas."}
                        </p>
                     </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'graduation' ? (
            <motion.div
              key="graduation-tab"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
               <div className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-indigo-600" />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Informasi Kelulusan</h3>
              </div>

              {/* NIS/NISN Search Bar */}
              {user.role !== 'siswa' && (
                <div className="space-y-2 font-sans">
                  <form onSubmit={handleSearchGraduation} className="flex gap-2">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={searchNisn}
                        onChange={(e) => setSearchNisn(e.target.value)}
                        className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-2xl text-[10px] uppercase font-black tracking-widest focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 bg-white"
                        placeholder="CARI BERDASARKAN NIS, NISN, ATAU NAMA..."
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={graduationLoading}
                      className="px-6 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
                    >
                      CARI
                    </button>
                  </form>
                  {searchNisn && (
                    <button 
                      onClick={handleResetGraduation}
                      className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1 flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Reset Pencarian
                    </button>
                  )}
                </div>
              )}

              {graduationLoading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                  <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Memeriksa Data...</p>
                </div>
              ) : (graduationData && (graduationData.success || graduationData.status === 'sukses')) ? (
                <div className="space-y-6 pb-20">
                  <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-indigo-100/20 text-center space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                    
                    <div className="h-20 w-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-inner">
                        <GraduationCap className="h-10 w-10 text-indigo-600" />
                    </div>
                    
                    <h4 className="text-lg font-black text-slate-800 tracking-tight">{graduationData.data["nama lengkap"] || graduationData.data["Nama Lengkap"]}</h4>
                    <div className="inline-flex items-center gap-2 bg-slate-100 px-4 py-1.5 rounded-full">
                        <div className={`h-2 w-2 rounded-full ${graduationData.data["Kelulusan"] === "Lulus" ? 'bg-green-500' : 'bg-slate-400'}`} />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                          {graduationData.data["Kelulusan"] || "PROSES"}
                        </span>
                    </div>
                    
                    <div className="pt-4 grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-left">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Induk / NIS</p>
                          <p className="text-sm font-black text-slate-700">{graduationData.data["NIS"] || graduationData.data["Induk"]}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-left">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">NISN</p>
                          <p className="text-sm font-black text-slate-700">{graduationData.data["NISN"]}</p>
                        </div>
                    </div>
                  </div>

                  {/* Nilai Akhir Sekolah Section */}
                  <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                       <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Nilai Akhir Sekolah</h4>
                       <div className="bg-indigo-50 px-2 py-1 rounded-lg">
                          <span className="text-[10px] font-black text-indigo-600">Rata: {typeof graduationData.data["Rata-rata"] === 'number' ? graduationData.data["Rata-rata"].toFixed(2) : (graduationData.data["Rata-rata"] || graduationData.data["Rata-rata NAS"] || '-')}</span>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                       {[
                         { label: 'Agama (PAI)', key: 'PAI', alt: 'Agm' },
                         { label: 'PP', key: 'PP' },
                         { label: 'B. Indonesia', key: 'Bahasa Ind', alt: 'B.Ind' },
                         { label: 'Matematika', key: 'MTK', alt: 'Mat' },
                         { label: 'IPAS', key: 'IPAS' },
                         { label: 'Seni Rupa', key: 'seni rupa', alt: 'Seni' },
                         { label: 'PJOK', key: 'PJOK' },
                         { label: 'PLBJ', key: 'PLBJ' },
                         { label: 'B. Inggris', key: 'Bahasa Ing', alt: 'B.Ing' },
                         { label: 'KKA', key: 'KKA' }
                       ].map((item) => (
                         <div key={item.key} className="flex justify-between items-center group">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{item.label}</span>
                            <div className="h-[1px] flex-1 mx-2 bg-slate-50 group-hover:bg-indigo-50 transition-colors" />
                            <span className="text-xs font-black text-slate-700">
                              {graduationData.data[item.key] || (item.alt ? graduationData.data[item.alt] : '-') || '-'}
                            </span>
                         </div>
                       ))}
                    </div>

                    {graduationData.data["Jumlah NAS"] && (
                      <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-600 uppercase">Total Nilai</span>
                        <span className="text-lg font-black text-indigo-600">{graduationData.data["Jumlah NAS"]}</span>
                      </div>
                    )}
                  </div>

                  {renderGraduationDocumentSection(graduationData)}

                  <p className="text-[9px] text-center text-slate-400 font-medium px-10">
                    * Data ini bersifat sementara. Untuk keaslian data silakan hubungi bagian administrasi sekolah.
                  </p>
                </div>
              ) : (
                 <div className="bg-white p-10 rounded-3xl border border-dashed border-slate-200 text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest underline decoration-indigo-200 decoration-2 underline-offset-4">
                      {graduationData?.message || "Data belum tersedia / tidak ditemukan"}
                    </p>
                 </div>
              )}
            </motion.div>
          ) : activeTab === 'info' ? (
            <motion.div
              key="info-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Informasi Terkini</h3>
                </div>
                
                <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 overflow-x-auto no-scrollbar">
                  <button 
                    onClick={() => setInfoSubTab('school')}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black transition-all uppercase whitespace-nowrap ${infoSubTab === 'school' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Sekolah
                  </button>
                  <button 
                    onClick={() => setInfoSubTab('teacher')}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black transition-all uppercase whitespace-nowrap ${infoSubTab === 'teacher' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Guru
                  </button>
                  <button 
                    onClick={() => setInfoSubTab('student')}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black transition-all uppercase whitespace-nowrap ${infoSubTab === 'student' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Siswa
                  </button>
                  <button 
                    onClick={() => setInfoSubTab('bulletin')}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black transition-all uppercase whitespace-nowrap ${infoSubTab === 'bulletin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                  >
                    Buletin
                  </button>
                </div>
              </div>

              {beritaLoading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                  <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Memuat Berita...</p>
                </div>
              ) : beritaData.length > 0 ? (
                <div className="space-y-4 pb-20">
                  {beritaData.map((news, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => setSelectedNews(news)}
                      className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden group active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {news.gambar && (
                        <div className="h-40 w-full overflow-hidden">
                          <img 
                            src={news.gambar} 
                            alt="" 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[8px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">{news.kategori || (infoSubTab === 'school' ? 'Sekolah' : infoSubTab === 'teacher' ? 'Guru' : infoSubTab === 'student' ? 'Siswa' : 'Buletin')}</span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">{formatDate(news.tanggal || news.tanggalbuletin)}</span>
                        </div>
                        <h4 className="text-sm font-black text-slate-800 leading-tight mb-2">{news.judul}</h4>
                        <p className="text-[10px] text-slate-500 leading-relaxed mb-4 line-clamp-3 font-medium">
                          {stripHtml(news.abstrak || news.keterangan || news.isi)}
                        </p>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                               <div className="h-6 w-6 rounded-lg bg-slate-100 flex items-center justify-center">
                                  <Users className="h-3 w-3 text-slate-400" />
                               </div>
                               <span className="text-[9px] font-bold text-slate-400 uppercase">{news.penulis || news.nama_guru || news.nama_pengirim || news.idpengirim || 'Admin'}</span>
                            </div>
                            {news.rata_rating && (
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                                <span className="text-[10px] font-black text-slate-600">{Number(news.rata_rating).toFixed(1)}</span>
                              </div>
                            )}
                            {news.link && (
                              <a 
                                href={news.link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="h-8 w-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100 active:scale-90 transition-all"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="bg-white p-12 rounded-[40px] border border-dashed border-slate-200 text-center">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Belum ada informasi tersedia</p>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
              <Users className="h-8 w-8 text-slate-200" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Hanya tersedia untuk Master</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Elegant Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40">
        <div className="bg-slate-900/95 backdrop-blur-xl border-t border-white/5 px-2 pt-2 pb-8 flex items-center justify-between">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1 ${activeTab === 'home' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter">Home</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('academic')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1 ${activeTab === 'academic' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            <Calendar className="h-5 w-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter">Akademik</span>
          </button>

          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1 ${activeTab === 'reports' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter">Laporan</span>
          </button>

          <button 
            onClick={() => setActiveTab(user.role === 'pegawai' ? 'info' : 'graduation')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1 ${activeTab === (user.role === 'pegawai' ? 'info' : 'graduation') ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            {user.role === 'pegawai' ? (
              <>
                <Info className="h-5 w-5" />
                <span className="text-[9px] font-bold uppercase tracking-tighter">Info</span>
              </>
            ) : (
              <>
                <GraduationCap className="h-5 w-5" />
                <span className="text-[9px] font-bold uppercase tracking-tighter">Lulus</span>
              </>
            )}
          </button>

          <button 
            onClick={onLogout}
            className="flex flex-col items-center gap-1 p-2 rounded-xl text-red-400 active:bg-red-500/10 flex-1"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter">Out</span>
          </button>
        </div>
      </nav>

      {/* News Detail Popup */}
      <AnimatePresence>
        {selectedNews && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5"
          >
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNews(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            />
            
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={() => setSelectedNews(null)}
                  className="h-10 w-10 rounded-full bg-black/10 backdrop-blur-md flex items-center justify-center text-white sm:text-slate-800 sm:bg-slate-100 active:scale-90 transition-all"
                >
                  <RefreshCw className="h-5 w-5 rotate-45" />
                </button>
              </div>

              <div className="overflow-y-auto no-scrollbar pb-10">
                {selectedNews.gambar && (
                  <div className="h-64 w-full relative">
                    <img 
                      src={selectedNews.gambar} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                )}

                <div className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                      {selectedNews.kategori || (infoSubTab === 'school' ? 'Sekolah' : infoSubTab === 'teacher' ? 'Guru' : infoSubTab === 'student' ? 'Siswa' : 'Buletin')}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {formatDate(selectedNews.tanggal || selectedNews.tanggalbuletin)}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-slate-800 leading-tight mb-6">{selectedNews.judul}</h3>
                  
                  <div className="flex items-center gap-3 mb-8 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <Users className="h-5 w-5 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Penulis</p>
                      <p className="text-sm font-black text-slate-800">{selectedNews.penulis || selectedNews.nama_guru || selectedNews.nama_pengirim || selectedNews.idpengirim || 'Admin Sekolah'}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Render content - stripping HTML for safety but keeping it readable */}
                    <p className="text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">
                      {stripHtml(selectedNews.isi || selectedNews.keterangan || selectedNews.abstrak)}
                    </p>

                    {selectedNews.link && (
                      <a 
                        href={selectedNews.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-3 w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 active:scale-[0.98] transition-all mt-8"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Baca Selengkapnya
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp Modal */}
      <AnimatePresence>
        {whatsappTeacher && (
           <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-5"
          >
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWhatsappTeacher(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-sm rounded-[40px] shadow-2xl overflow-hidden p-8"
            >
              <div className="flex flex-col items-center text-center mb-6">
                <div className="h-16 w-16 rounded-[24px] bg-green-50 flex items-center justify-center mb-4 border border-green-100">
                  <MessageCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-black text-slate-800 leading-tight">Kirim WhatsApp</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Ke: {whatsappTeacher.nama}</p>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Pesan Anda</p>
                  <textarea 
                    value={whatsappMessage}
                    onChange={(e) => setWhatsappMessage(e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-slate-700 p-0 resize-none h-32 no-scrollbar"
                    placeholder="Tulis pesan..."
                  />
                </div>

                {!(whatsappTeacher.handphone || whatsappTeacher.hp || whatsappTeacher.telepon || whatsappTeacher.telpon) && (
                  <div className="p-3 bg-red-50 rounded-xl border border-red-100 flex items-center gap-2">
                    <Info className="h-3 w-3 text-red-500" />
                    <p className="text-[9px] font-bold text-red-600 uppercase">Nomor HP tidak ditemukan!</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button 
                    onClick={() => setWhatsappTeacher(null)}
                    className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleSendWhatsApp}
                    disabled={sendingWa || !(whatsappTeacher.handphone || whatsappTeacher.hp || whatsappTeacher.telepon || whatsappTeacher.telpon)}
                    className="flex-[2] py-3.5 bg-green-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-green-100 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {sendingWa ? (
                      <RefreshCw className="h-3 w-3 animate-spin" />
                    ) : (
                      <MessageCircle className="h-3 w-3" />
                    )}
                    {sendingWa ? 'Mengirim...' : 'Kirim Sekarang'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
