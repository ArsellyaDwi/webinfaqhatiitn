
import React, { useState, useEffect } from 'react';
import { DonasiButton } from './components/DonasiButton';
import { ProgressBar } from './components/ProgressBar';
import { QRISCard } from './components/QRISCard';
import { DonationForm } from './components/DonationForm';
import { DonationReceipt } from './components/DonationReceipt';
import { formatRupiah } from './utils/format';
import { maskName } from './utils/mask';
import { exportToPDF } from './utils/export';
import { saveToDB, getFromDB } from './utils/db';
import { 
  IconUser, 
  IconLogOut, 
  IconShield, 
  IconInstagram, 
  IconDownload, 
  IconTrash, 
  IconEdit, 
  IconMosque, 
  IconMoon, 
  IconCamera, 
  IconHandshake, 
  IconTrendingUp, 
  IconKeyboard, 
  IconPackage, 
  IconSparkles, 
  IconCheckCircle, 
  IconLock, 
  IconFileText, 
  IconRocket, 
  IconZap,
  IconPrinter,
  IconEye,
  IconSparkle
} from './components/Icons';
import { DonationOption, Coin, DonationDetail, ViewState, User, Activity } from './types';

const DONATION_OPTIONS: DonationOption[] = [
  { label: 'Rp5.000', value: 5000, id: '5k' },
  { label: 'Rp10.000', value: 10000, id: '10k' },
  { label: 'Rp20.000', value: 20000, id: '20k' },
  { label: 'Rp50.000', value: 50000, id: '50k' },
];

const TARGET_DONASI = 5000000;

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('home');
  const [coins, setCoins] = useState<Coin[]>([]);
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [donationData, setDonationData] = useState<DonationDetail | null>(null);
  const [tempProof, setTempProof] = useState<string | null>(null);
  const [tempActivityImage, setTempActivityImage] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  
  const [profileForm, setProfileForm] = useState({ name: '', major: '', batch: '', phone: '' });
  const [adminLoginForm, setAdminLoginForm] = useState({ name: '', password: '' });

  // Data Awal
  const [activities, setActivities] = useState<Activity[]>([
    {
      id: 'ACT01',
      title: 'Pembagian Takjil Perdana',
      imageUrl: 'https://www.itn.ac.id/wp-content/uploads/2020/11/Megah-dan-indah-Monumental-Gate-Kampus-2-ITN-Malang.jpeg',
      date: '10 Maret 2026',
      description: 'Alhamdulillah, hari ini tim HATI HMIF ITN Malang telah melaksanakan pembagian takjil perdana sebanyak 50 paket kepada mahasiswa di depan gerbang Kampus 2.'
    }
  ]);

  const [transactions, setTransactions] = useState<DonationDetail[]>([]);

  // Database Lifecycle
  useEffect(() => {
    const loadData = async () => {
      const storedActivities = await getFromDB<Activity[]>('hati_activities_v3');
      const storedTransactions = await getFromDB<DonationDetail[]>('hati_transactions_v3');
      const storedUser = await getFromDB<User>('hati_current_user_v3');
      
      if (storedActivities) setActivities(storedActivities);
      if (storedTransactions) setTransactions(storedTransactions);
      if (storedUser) {
        setUser(storedUser);
        setProfileForm({ name: storedUser.name, major: storedUser.major, batch: storedUser.batch, phone: storedUser.phone || '' });
      }
    };
    loadData();
  }, []);

  useEffect(() => { saveToDB('hati_activities_v3', activities); }, [activities]);
  useEffect(() => { saveToDB('hati_transactions_v3', transactions); }, [transactions]);
  useEffect(() => { saveToDB('hati_current_user_v3', user); }, [user]);

  const currentDonasi = transactions.reduce((sum, t) => sum + t.amount, 0);
  const isAdmin = user?.role === 'admin';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const triggerCoins = (e: React.MouseEvent) => {
    const x = e.clientX;
    const y = e.clientY;
    const newCoins: Coin[] = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 80,
      y: y + (Math.random() - 0.5) * 80,
    }));
    setCoins((prev) => [...prev, ...newCoins]);
    setTimeout(() => {
      setCoins((prev) => prev.filter(c => !newCoins.find(nc => nc.id === c.id)));
    }, 1500);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      ...profileForm,
      role: 'user',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(profileForm.name)}&background=10b981&color=fff`
    };
    setUser(newUser);
    setView('home');
    showToast("Profil berhasil diperbarui! 👋");
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLoginForm.name === 'Muhammad Fathul Aziz' && adminLoginForm.password === 'HMIF2425') {
      setUser({
        name: adminLoginForm.name,
        major: 'Admin HMIF',
        batch: '2024',
        phone: 'Hidden',
        role: 'admin',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(adminLoginForm.name)}&background=0f172a&color=fff`
      });
      setView('home');
      showToast("Selamat datang kembali, Admin Aziz! 🚀");
    } else {
      alert('Nama Admin atau Password salah!');
    }
  };

  const logout = () => {
    setUser(null);
    setView('home');
    showToast("Berhasil keluar.");
  };

  const handleEditActivity = (act: Activity) => {
    setEditingActivity(act);
    setTempActivityImage(act.imageUrl);
    setView('gallery_upload');
  };

  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as HTMLFormElement;
    const formData = new FormData(target);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;

    if (editingActivity) {
      setActivities(prev => prev.map(a => a.id === editingActivity.id ? {
        ...a, title, description, imageUrl: tempActivityImage || a.imageUrl 
      } : a));
      showToast("Laporan diperbarui! ✅");
    } else {
      if (!tempActivityImage) return alert("Pilih foto terlebih dahulu!");
      const newAct: Activity = {
        id: 'ACT' + Date.now(),
        title, imageUrl: tempActivityImage, description,
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      };
      setActivities(prev => [newAct, ...prev]);
      showToast("Berhasil diterbitkan! 📸");
    }
    setTempActivityImage(null);
    setEditingActivity(null);
    setView('home');
  };

  const finalizeDonation = () => {
    if (donationData) {
      const finalData = { ...donationData, proofImage: tempProof || undefined };
      setTransactions((prev) => [finalData, ...prev]);
      setTempProof(null);
      setView('receipt');
      showToast("Infaq telah tercatat! 🙏");
    }
  };

  const openNewsPage = (act: Activity) => {
    setSelectedActivity(act);
    setView('activity_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Transaksi Pribadi User
  const myTransactions = transactions.filter(t => 
    user && t.name === user.name && t.major === user.major && t.batch === user.batch
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-emerald-100 overflow-x-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl animate-in slide-in-from-top-10 duration-500 border border-emerald-500/50">
          {toast}
        </div>
      )}

      {/* PRATINJAU PREMIUM (POSTER) MODAL - DESAIN ASLI DIKEMBALIKAN */}
      {showShareModal && selectedActivity && (
        <div className="fixed inset-0 z-[300] bg-slate-950/98 backdrop-blur-xl flex items-start justify-center p-4 overflow-y-auto no-print" onClick={() => setShowShareModal(false)}>
          <div className="relative max-w-[440px] w-full flex flex-col gap-6 animate-in zoom-in-95 duration-500 my-auto pb-10" onClick={e => e.stopPropagation()}>
            
            <div className="w-full aspect-[9/16] bg-white rounded-[2.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.5)] overflow-hidden relative flex flex-col border-[12px] border-white">
              <div className="h-[62%] relative overflow-hidden m-2 rounded-[1.8rem] shadow-inner bg-slate-100">
                <img src={selectedActivity.imageUrl} className="w-full h-full object-cover" alt="Poster Hero" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                
                <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                  <div className="px-5 py-2.5 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl border border-white/20">HATI UPDATES</div>
                  <div className="w-14 h-14 bg-white/20 rounded-2xl border border-white/20 flex items-center justify-center text-white"><IconSparkles size={24} /></div>
                </div>

                <div className="absolute bottom-6 left-8 right-8">
                   <div className="flex items-center gap-3 mb-2">
                     <div className="h-0.5 w-12 bg-emerald-400 rounded-full"></div>
                     <p className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.3em]">{selectedActivity.date}</p>
                   </div>
                   <h2 className="text-4xl font-[1000] text-white uppercase tracking-tighter leading-[0.85] drop-shadow-2xl">{selectedActivity.title}</h2>
                </div>
              </div>

              <div className="flex-1 px-10 py-8 flex flex-col justify-between bg-white relative">
                <div className="absolute top-0 right-10 -translate-y-1/2 w-16 h-16 bg-emerald-600 rounded-3xl rotate-12 flex items-center justify-center text-white shadow-xl">
                  <IconMosque size={28}/>
                </div>
                <div className="space-y-4">
                   <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 relative overflow-hidden">
                      <div className="absolute top-2 right-4 text-emerald-200/50"><IconMoon size={40} /></div>
                      <p className="text-slate-700 text-[13px] font-bold leading-relaxed italic relative z-10">"{selectedActivity.description}"</p>
                   </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-900 rounded-[1.2rem] flex items-center justify-center text-white font-[1000] text-3xl shadow-2xl">H</div>
                    <div>
                      <p className="text-sm font-black text-slate-900 uppercase leading-none tracking-tight">HATI HMIF</p>
                      <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.1em] mt-1 italic">ITN Malang '25</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">VERIFIED POST</p>
                    <div className="flex items-center gap-1 text-emerald-600 mt-1">
                      <IconCheckCircle size={12} /> <span className="text-[10px] font-black uppercase">OFFICIAL</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button onClick={() => setShowShareModal(false)} className="w-full py-5 bg-white/10 text-white font-[1000] rounded-2xl hover:bg-white/20 transition-all text-xs uppercase tracking-[0.2em] border border-white/20">KEMBALI KE BERANDA</button>
            <p className="text-center text-white/40 text-[9px] font-bold uppercase tracking-widest">Screenshot layar untuk menyimpan Poster Premium</p>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-[60] bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm no-print">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('home')}>
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg animate-hati-logo">H</div>
          <div className="animate-nav-text">
            <p className="text-xs font-black text-emerald-600 uppercase tracking-tight group-hover:text-slate-900 transition-all">HATI ITN Malang</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">HMIF Teknik Informatika</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div onClick={() => setView('profile')} className={`flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-2xl border cursor-pointer hover:border-emerald-500 transition-all ${isAdmin ? 'bg-slate-900 text-white border-slate-700' : 'bg-emerald-50 text-emerald-900 border-emerald-100'}`}>
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{isAdmin ? 'ADMIN' : user.batch}</p>
                <p className="text-sm font-bold leading-none">{user.name}</p>
              </div>
              <img src={user.avatar} className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-500/20" alt="avatar" />
              <button type="button" onClick={(e) => { e.stopPropagation(); logout(); }} className="p-1.5 hover:text-red-400 transition-colors"><IconLogOut /></button>
            </div>
          ) : (
            <button type="button" onClick={() => setView('login_portal')} className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-black hover:bg-emerald-600 transition-all shadow-xl">MASUK</button>
          )}
        </div>
      </nav>

      {/* PORTAL VIEW */}
      {view === 'login_portal' && (
        <div className="min-h-screen flex items-center justify-center p-6 animate-in zoom-in-95 duration-500">
           <div className="w-full max-w-xl bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100">
             <button onClick={() => setView('home')} className="mb-10 px-6 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest hover:text-emerald-600 transition-all flex items-center gap-2"><span>←</span> Kembali</button>
             <div className="text-center mb-12 space-y-4">
                <div className="w-20 h-20 bg-emerald-600 rounded-[2.5rem] flex items-center justify-center text-white mx-auto shadow-2xl animate-hati-logo"><IconMosque size={40} /></div>
                <h2 className="text-4xl font-[1000] text-slate-900 uppercase tracking-tighter">PILIH PORTAL</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pilih jenis akses Anda</p>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <button onClick={() => setView('profile_setup')} className="group p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-500 text-center space-y-4">
                  <div className="w-16 h-16 bg-white rounded-3xl mx-auto flex items-center justify-center text-emerald-600 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all"><IconUser size={32} /></div>
                  <div><p className="font-black text-slate-900 uppercase tracking-tight">MASUK DONATUR</p><p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Daftar & Berinfaq</p></div>
                </button>
                <button onClick={() => setView('admin_login')} className="group p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800 hover:border-emerald-500 hover:bg-slate-800 transition-all duration-500 text-center space-y-4">
                  <div className="w-16 h-16 bg-white/10 rounded-3xl mx-auto flex items-center justify-center text-emerald-400 shadow-sm group-hover:bg-emerald-500 group-hover:text-white transition-all"><IconShield size={32} /></div>
                  <div><p className="font-black text-white uppercase tracking-tight">LOGIN ADMIN</p><p className="text-[10px] font-bold text-slate-500 uppercase mt-1">Panitia Khusus</p></div>
                </button>
             </div>
           </div>
        </div>
      )}

      {/* DONOR SETUP VIEW - DENGAN LABEL */}
      {view === 'profile_setup' && (
        <div className="min-h-screen flex items-center justify-center p-6 animate-in zoom-in-95">
          <div className="w-full max-w-lg bg-white p-10 sm:p-12 rounded-[3.5rem] shadow-2xl border border-slate-100">
              <button onClick={() => setView('login_portal')} className="mb-8 px-5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase hover:text-emerald-600 flex items-center gap-2"><span>←</span> Kembali</button>
              <div className="text-center mb-10">
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">DAFTAR DONATUR</h2>
                  <p className="text-[10px] text-slate-400 font-black uppercase mt-2 tracking-widest">Lengkapi data profil Anda</p>
              </div>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] ml-1">NAMA LENGKAP</label>
                    <input required className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold" placeholder="Masukkan nama lengkap Anda..." value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] ml-1">JURUSAN</label>
                        <input required className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold" placeholder="Contoh: Informatika" value={profileForm.major} onChange={e => setProfileForm({...profileForm, major: e.target.value})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] ml-1">ANGKATAN</label>
                        <input required className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold" placeholder="Contoh: 2024" value={profileForm.batch} onChange={e => setProfileForm({...profileForm, batch: e.target.value})} />
                      </div>
                  </div>
                  <button type="submit" className="w-full py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase shadow-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">SIMPAN & LANJUT <IconSparkles /></button>
              </form>
          </div>
        </div>
      )}

      {/* ADMIN LOGIN VIEW - DENGAN LABEL */}
      {view === 'admin_login' && (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 w-full">
          <div className="w-full max-w-md bg-slate-900 p-10 sm:p-12 rounded-[3.5rem] shadow-2xl border-4 border-emerald-500/20 text-white animate-in zoom-in-95">
              <button onClick={() => setView('login_portal')} className="mb-8 px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase hover:text-emerald-400 flex items-center gap-2"><span>←</span> Kembali</button>
              <div className="text-center mb-10 space-y-2">
                  <h2 className="text-3xl font-black uppercase tracking-tight">ADMIN LOGIN</h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Khusus Panitia HMIF</p>
              </div>
              <form onSubmit={handleAdminLogin} className="space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] ml-1">NAMA ADMIN</label>
                    <input required className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-emerald-500 outline-none font-bold" placeholder="Masukkan nama admin..." value={adminLoginForm.name} onChange={e => setAdminLoginForm({...adminLoginForm, name: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] ml-1">KATA SANDI</label>
                    <input required type="password" className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-emerald-500 outline-none font-bold" placeholder="••••••••" value={adminLoginForm.password} onChange={e => setAdminLoginForm({...adminLoginForm, password: e.target.value})} />
                  </div>
                  <button type="submit" className="w-full py-5 rounded-2xl bg-emerald-600 text-white font-black text-sm uppercase shadow-2xl hover:bg-emerald-500 transition-all flex items-center justify-center gap-2">MASUK CONSOLE <IconLock size={16} /></button>
              </form>
          </div>
        </div>
      )}

      {/* PROFILE VIEW (EDIT & TRANSAKSI) */}
      {view === 'profile' && user && (
        <div className="pt-24 pb-20 px-6 max-w-5xl mx-auto animate-in slide-in-from-bottom-12 duration-700">
           <button onClick={() => setView('home')} className="mb-8 px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:text-emerald-600 flex items-center gap-2 shadow-sm"><span>←</span> Kembali</button>
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-8 rounded-[3rem] shadow-2xl border border-slate-100 text-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-24 bg-emerald-600" />
                   <div className="relative z-10">
                     <img src={user.avatar} className="w-24 h-24 rounded-[2rem] mx-auto border-4 border-white shadow-xl mb-4" alt="avatar" />
                     <h2 className="text-2xl font-black text-slate-900 uppercase leading-none">{user.name}</h2>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{user.major} • {user.batch}</p>
                   </div>
                </div>
                <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">EDIT PROFIL <IconEdit size={14}/></h3>
                  <form onSubmit={handleProfileSubmit} className="space-y-5">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-emerald-600 uppercase tracking-widest ml-1">NAMA LENGKAP</label>
                      <input className="w-full px-5 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold text-sm" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-emerald-600 uppercase tracking-widest ml-1">JURUSAN</label>
                      <input className="w-full px-5 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold text-sm" value={profileForm.major} onChange={e => setProfileForm({...profileForm, major: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-emerald-600 uppercase tracking-widest ml-1">ANGKATAN</label>
                      <input className="w-full px-5 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold text-sm" value={profileForm.batch} onChange={e => setProfileForm({...profileForm, batch: e.target.value})} />
                    </div>
                    <button type="submit" className="w-full py-4 bg-emerald-600 text-white font-black text-[10px] uppercase rounded-xl hover:bg-emerald-700 transition-all shadow-lg">SIMPAN PERUBAHAN</button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100 space-y-6">
                <div className="flex justify-between items-center border-b pb-4">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Riwayat Infaq Saya</h3>
                  <div className="px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest">{myTransactions.length} Kali Beramal</div>
                </div>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {myTransactions.length > 0 ? myTransactions.map(t => (
                    <div key={t.id} className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center hover:border-emerald-200 transition-all">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.date}</p>
                        <p className="font-black text-slate-800 uppercase text-xs">TRX ID: {t.id}</p>
                      </div>
                      <p className="text-xl font-black text-emerald-600">{formatRupiah(t.amount)}</p>
                    </div>
                  )) : (
                    <div className="py-24 text-center space-y-4">
                       <div className="w-16 h-16 bg-slate-50 rounded-full mx-auto flex items-center justify-center text-slate-300"><IconHandshake size={32}/></div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Belum ada riwayat infaq yang tercatat.</p>
                       <button onClick={() => setView('home')} className="px-6 py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all">MULAI BERINFAQ SEKARANG</button>
                    </div>
                  )}
                </div>
              </div>
           </div>
        </div>
      )}

      {/* DASHBOARD HOME VIEW */}
      {view === 'home' && (
        <div className="pt-24 pb-20 animate-in fade-in duration-700">
          <section className="max-w-6xl mx-auto px-6 mb-12 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-black tracking-widest uppercase animate-pulse">
              <IconMosque /> Ramadhan 1447H
            </div>
            <h1 className="text-5xl sm:text-8xl font-[1000] text-slate-900 tracking-tighter leading-tight uppercase">INFAQ <span className="text-emerald-600 italic">TAKJIL</span></h1>
            <p className="text-sm sm:text-lg font-bold text-slate-500 uppercase tracking-[0.3em]">𝘉𝘦𝘳𝘣𝘢𝘨𝘪 𝘒𝘦𝘣𝘢𝘩𝘢𝘨𝘪𝘢𝘢𝘯</p>
          </section>

          <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white p-8 sm:p-10 rounded-[3rem] border border-slate-200 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                <h2 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-3">Status Penyaluran Infaq <IconTrendingUp /></h2>
                <ProgressBar current={currentDonasi} target={TARGET_DONASI} />
                
                <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Infaq</p>
                        <p className="text-sm font-black text-slate-800">{formatRupiah(TARGET_DONASI)}</p>
                    </div>
                    <div className="p-5 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Terkumpul</p>
                        <p className="text-sm font-black text-emerald-700">{formatRupiah(currentDonasi)}</p>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Donatur</p>
                        <p className="text-sm font-black text-slate-800">{transactions.length} Orang</p>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kekurangan</p>
                        <p className="text-sm font-black text-slate-800">{formatRupiah(Math.max(0, TARGET_DONASI - currentDonasi))}</p>
                    </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b pb-4">
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">Riwayat Donasi Terbaru <IconHandshake /></h3>
                    <button onClick={() => setView('history')} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:text-slate-900 transition-colors flex items-center gap-1">Lihat Semua <span>→</span></button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                    {transactions.length > 0 ? transactions.slice(0, 8).map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-4 rounded-[1.5rem] bg-white border border-slate-100 hover:border-emerald-200 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-black text-xs">{t.batch.slice(-2)}</div>
                          <div>
                            <p className="font-black text-slate-800">{isAdmin ? t.name : maskName(t.name)}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.major} • {t.batch}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-base font-black text-emerald-600">{formatRupiah(t.amount)}</p>
                          {isAdmin && (
                            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                              <button onClick={(e) => { e.stopPropagation(); setSelectedProof(t.proofImage || null); }} className="p-2 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-all" title="Lihat Bukti"><IconEye size={16} /></button>
                              <button onClick={(e) => { e.stopPropagation(); setTransactions(prev => prev.filter(x => x.id !== t.id)); }} className="p-2 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all" title="Hapus Donatur"><IconTrash size={16} /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    )) : (
                      <div className="py-10 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Belum ada donasi hari ini.</div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-8 sm:p-10 rounded-[3rem] border border-slate-200 shadow-xl space-y-6">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">Dokumentasi Kegiatan <IconCamera /></h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activities.map((act) => (
                    <div key={act.id} onClick={() => openNewsPage(act)} className="group relative overflow-hidden rounded-[2.5rem] aspect-video bg-slate-50 border border-slate-100 cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-500">
                      <img src={act.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={act.title} />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent p-6 flex flex-col justify-end text-white">
                        <p className="text-[10px] font-black text-emerald-400 uppercase mb-1 tracking-widest opacity-80">{act.date}</p>
                        <h4 className="font-black text-lg uppercase tracking-tight leading-none group-hover:text-emerald-300 transition-colors">{act.title}</h4>
                      </div>
                      {isAdmin && (
                        <div className="absolute top-4 right-4 flex gap-2 z-20">
                          <button onClick={(e) => { e.stopPropagation(); handleEditActivity(act); }} className="p-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 shadow-xl border border-emerald-400 transition-all active:scale-90"><IconEdit /></button>
                          <button onClick={(e) => { e.stopPropagation(); setActivities(prev => prev.filter(x => x.id !== act.id)); }} className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-xl border border-red-400 transition-all active:scale-90"><IconTrash /></button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-24 no-print">
              {!isAdmin ? (
                <div className="bg-white p-8 rounded-[3rem] shadow-2xl border border-emerald-50 space-y-8">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Pilih Infaq</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Klik nominal untuk memulai</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {DONATION_OPTIONS.map((opt) => (
                      <DonasiButton key={opt.id} option={opt} onClick={(e, val) => { setSelectedAmount(val); setView('form'); triggerCoins(e); }} />
                    ))}
                  </div>
                  <button onClick={() => { setSelectedAmount(0); setView('form'); }} className="w-full py-4 bg-slate-50 text-slate-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-50 hover:text-emerald-700 transition-all border border-slate-100 flex items-center justify-center gap-2">Ketik Nominal Sendiri <IconKeyboard /></button>
                </div>
              ) : (
                <div className="bg-slate-900 p-8 rounded-[3rem] text-white space-y-6 shadow-2xl border-4 border-emerald-500/20">
                  <div className="flex items-center gap-3 text-emerald-400">
                    <IconShield /><h4 className="font-black uppercase tracking-[0.2em] text-[10px]">ADMIN CONSOLE</h4>
                  </div>
                  <button onClick={() => { setEditingActivity(null); setView('gallery_upload'); }} className="w-full py-4 bg-emerald-500 text-white font-black rounded-2xl hover:bg-emerald-600 text-[10px] uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2">POST LAPORAN <IconCamera size={16} /></button>
                  <button onClick={() => exportToPDF(transactions)} className="w-full py-4 bg-white/5 text-white font-black rounded-2xl hover:bg-white/10 text-[10px] uppercase tracking-widest border border-white/10 transition-all flex items-center justify-center gap-2">EXPORT PDF <IconFileText size={16} /></button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* SISA VIEW (FORM, DLL) TETAP ADA */}
      {view === 'form' && (
        <div className="py-12 w-full flex flex-col items-center animate-in zoom-in-95 no-print">
           <DonationForm initialAmount={selectedAmount} initialData={donationData} currentUser={user} onCancel={() => setView('home')} onSubmit={details => { setDonationData({ ...details, date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), id: 'HATI-' + Math.random().toString(36).substr(2, 6).toUpperCase() }); setView('payment'); }} />
        </div>
      )}

      {view === 'payment' && donationData && (
        <div className="py-12 w-full max-w-4xl space-y-8 animate-in zoom-in-95 no-print px-6 mx-auto">
          <div className="text-center space-y-2"><h2 className="text-4xl font-[1000] tracking-tighter uppercase text-slate-900 flex items-center justify-center gap-3">KONFIRMASI INFAQ <IconZap size={32} /></h2><p className="text-emerald-600 text-sm font-black uppercase tracking-widest">Total Bayar: {formatRupiah(donationData.amount + Math.ceil(donationData.amount * 0.007))}</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            <QRISCard />
            <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-emerald-50 text-center space-y-8 flex flex-col justify-between">
              <div className="space-y-4 text-left"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Unggah Bukti Transfer</label><input type="file" required onChange={e => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setTempProof(reader.result as string); reader.readAsDataURL(file); } }} className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:bg-emerald-50 file:text-emerald-700 cursor-pointer" /></div>
              <button onClick={finalizeDonation} disabled={!tempProof} className="w-full py-5 rounded-2xl bg-emerald-600 text-white font-black text-sm uppercase tracking-widest shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2">KONFIRMASI PEMBAYARAN <IconCheckCircle /></button>
            </div>
          </div>
        </div>
      )}

      {view === 'receipt' && donationData && (
        <div className="py-16 w-full flex flex-col items-center animate-in zoom-in-95 duration-700">
           <DonationReceipt details={donationData} onClose={() => { setDonationData(null); setView('home'); }} />
        </div>
      )}

      {/* GALLERY UPLOAD / EDIT ACTIVITY */}
      {view === 'gallery_upload' && (
        <div className="min-h-screen pt-24 pb-20 px-6 max-w-2xl mx-auto animate-in zoom-in-95">
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100">
            <button onClick={() => { setEditingActivity(null); setView('home'); }} className="mb-8 px-5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase hover:text-emerald-600 flex items-center gap-2"><span>←</span> Kembali</button>
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-8">{editingActivity ? 'EDIT LAPORAN' : 'POST LAPORAN BARU'}</h2>
            <form onSubmit={handleActivitySubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">JUDUL KEGIATAN</label>
                <input required name="title" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold" placeholder="Contoh: Berbagi 100 Takjil..." defaultValue={editingActivity?.title} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">DESKRIPSI LENGKAP</label>
                <textarea required name="description" rows={5} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-emerald-500 outline-none font-bold resize-none" placeholder="Ceritakan detail kegiatan..." defaultValue={editingActivity?.description}></textarea>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">UNGGAH FOTO KEGIATAN</label>
                <input type="file" onChange={e => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setTempActivityImage(reader.result as string); reader.readAsDataURL(file); } }} className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:bg-emerald-50 file:text-emerald-700" />
                {tempActivityImage && <img src={tempActivityImage} className="mt-4 w-full h-48 object-cover rounded-2xl border" alt="preview" />}
              </div>
              <button type="submit" className="w-full py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase shadow-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">PUBLIKASIKAN SEKARANG <IconCamera size={18} /></button>
            </form>
          </div>
        </div>
      )}

      {/* ACTIVITY DETAIL */}
      {view === 'activity_detail' && selectedActivity && (
        <div className="pt-24 pb-20 px-6 max-w-4xl mx-auto animate-in slide-in-from-bottom-12 duration-700">
          <button onClick={() => setView('home')} className="mb-8 px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:text-emerald-600 flex items-center gap-2 shadow-sm"><span>←</span> Kembali</button>
          <div className="bg-white rounded-[3.5rem] shadow-2xl overflow-hidden border border-slate-100">
            <div className="aspect-video w-full overflow-hidden"><img src={selectedActivity.imageUrl} className="w-full h-full object-cover" alt={selectedActivity.title} /></div>
            <div className="p-10 sm:p-16 space-y-6">
              <div className="flex items-center gap-2 text-emerald-600 text-xs font-black uppercase tracking-[0.2em]"><IconCamera size={16} /> {selectedActivity.date}</div>
              <h1 className="text-4xl sm:text-6xl font-black text-slate-900 uppercase tracking-tighter leading-tight">{selectedActivity.title}</h1>
              <div className="h-2 w-20 bg-emerald-500 rounded-full" />
              <p className="text-lg text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">{selectedActivity.description}</p>
              <div className="pt-12 border-t flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400"><IconMosque size={24} /></div>
                  <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Diterbitkan oleh</p><p className="text-sm font-bold text-slate-900">Panitia HATI HMIF ITN</p></div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setShowShareModal(true)} className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-900 transition-all shadow-xl"><IconSparkle size={16} /> PRATINJAU PREMIUM</button>
                  <button onClick={() => window.print()} className="px-8 py-4 bg-slate-100 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-all border border-slate-200"><IconPrinter size={16} /> CETAK</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROOF MODAL */}
      {selectedProof && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setSelectedProof(null)}>
          <div className="max-w-xl w-full bg-white p-4 rounded-[2rem] shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 px-2">
              <h3 className="font-black text-xs uppercase tracking-widest text-slate-400">Bukti Transfer</h3>
              <button onClick={() => setSelectedProof(null)} className="text-slate-400 hover:text-red-500 font-black">CLOSE</button>
            </div>
            <img src={selectedProof} className="w-full h-auto rounded-xl border" alt="Bukti Transfer" />
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 py-12 px-8 bg-white border-t border-slate-100 text-center space-y-4 no-print">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">© 2026 HMIF ITN Malang • Arsellya Dwi Anggara • Program HATI</p>
        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse flex items-center justify-center gap-2">Created with Barakah <IconMoon size={12} /></p>
      </footer>
    </div>
  );
};

export default App;
