import React, { useState, useMemo, useEffect, Component } from 'react';
import { 
  GraduationCap, Users, BookOpen, Shield, Sun, Moon, Zap, Plus, 
  Pencil, Trash2, Mail, Download, Printer, X, Star, Copy, 
  CheckCircle2, AlertTriangle, Wallet, Sparkles, Flame, Calendar, 
  Search, ArrowRight, ArrowLeft, Clock, Check, RefreshCw, BarChart3,
  TrendingUp, Layers, Filter, ChevronRight, ChevronDown, CheckSquare,
  Building2, DollarSign, UserCheck, MessageSquare, Send, Phone, Bell, LogIn, UserPlus
} from 'lucide-react';

/* =========================================================================
   0. ENTERPRISE ERROR BOUNDARY
   ========================================================================= */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("EduPulse CRM Enterprise Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h2 className="text-lg font-bold">Сбой рендеринга интерфейса</h2>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              Произошла ошибка в компоненте. Вы можете перезагрузить страницу или сбросить локальное состояние.
            </p>
            <div className="bg-slate-950 p-3 rounded-2xl font-mono text-xs text-rose-300 overflow-auto mb-4 max-h-32 border border-slate-800">
              {this.state.error && this.state.error.toString()}
            </div>
            <div className="flex gap-3">
              <button onClick={() => window.location.reload()} className="flex-1 bg-orange-600 hover:bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors shadow-md">
                Перезагрузить
              </button>
              <button onClick={() => { localStorage.removeItem('educrm_enterprise_v4'); window.location.reload(); }} className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors">
                Сбросить кэш
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* =========================================================================
   1. MOCK DATABASE & SEED DATA
   ========================================================================= */
const USERS = {
  parent: [
    { l: 'parent1', p: '1234', n: 'Мадина Рахимова', kids: ['s1', 's2'], loginId: 'PAR-2026-8412', phone: '+992 90 111 22 33' },
    { l: 'parent2', p: '1234', n: 'Алишер Каримов', kids: ['s3'], loginId: 'PAR-2026-9102', phone: '+992 91 222 33 44' }
  ],
  teacher: [
    { l: 'teacher1', p: '1234', n: 'Зарина Юсупова', id: 't1', rate: 150 },
    { l: 'teacher2', p: '1234', n: 'Фарход Назаров', id: 't2', rate: 160 }
  ],
  admin: [
    { l: 'admin', p: '12345', n: 'Главный Администратор' }
  ]
};

const TEACH = {
  t1: 'Зарина Юсупова',
  t2: 'Фарход Назаров'
};

const GROUPS = {
  g1: { c: 'Английский A2', t: 't1', room: 'Каб. 3', days: [1, 3], time: '16:00', pr: 350 },
  g2: { c: 'Математика 6 класс', t: 't2', room: 'Каб. 5', days: [2, 4], time: '15:00', pr: 300 },
  g3: { c: 'Python для детей', t: 't1', room: 'Каб. 2', days: [5], time: '17:00', pr: 400 }
};

const STUD = {
  s1: { n: 'Амина Рахимова', age: 12, g: ['g1', 'g2'], phone: '+992 90 111 22 33', remaining: 6, streak: 5 },
  s2: { n: 'Умар Рахимов', age: 10, g: ['g2'], phone: '+992 90 111 22 33', remaining: 2, streak: 1 },
  s3: { n: 'Дилшод Каримов', age: 13, g: ['g1', 'g3'], phone: '+992 91 222 33 44', remaining: 8, streak: 4 },
  s4: { n: 'Сабина Холова', age: 11, g: ['g3'], phone: '+992 92 333 44 55', remaining: 1, streak: 0 },
  s5: { n: 'Рустам Азизов', age: 14, g: ['g3'], phone: '+992 93 444 55 66', remaining: 4, streak: 3 },
  s6: { n: 'Нигина Шарипова', age: 12, g: ['g1'], phone: '+992 94 555 66 77', remaining: 5, streak: 2 }
};

const DN = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fmt = s => String(s || '').split('-').reverse().join('.');
const today = new Date();
today.setHours(0, 0, 0, 0);
const TD = iso(today);

function seedDatabase() {
  const o = {};
  for (let k = 1; k <= 28; k++) {
    const d = new Date(today);
    d.setDate(d.getDate() - k);
    for (const gid in GROUPS) {
      if (GROUPS[gid].days.includes(d.getDay())) {
        const ds = iso(d);
        for (const sid in STUD) {
          if (STUD[sid].g.includes(gid)) {
            const g = [3, 4, 5, 5, 4, 2][(sid.charCodeAt(1) + d.getDate() + gid.charCodeAt(1)) % 6];
            o[sid + '|' + gid + '|' + ds] = { 
              g, 
              c: g == 5 ? 'Отлично усвоен материал' : g == 2 ? 'Нужно повторить пройденную тему' : 'Хорошая работа на уроке', 
              a: (d.getDate() + sid.charCodeAt(1)) % 9 == 0 ? 'не был' : 'был', 
              topic: 'Урок от ' + fmt(ds) 
            };
          }
        }
      }
    }
  }
  return o;
}

/* =========================================================================
   3. MAIN ENTERPRISE COMPONENT
   ========================================================================= */
export default function EduPulseCRM() {
  const [sess, setSess] = useState(null);
  const [tab, setTab] = useState('parent');
  const [theme, setTheme] = useState('light');
  
  // Navigation States
  const [adminSection, setAdminSection] = useState('dash'); // 'dash', 'students', 'parents', 'schedule', 'finance', 'inbox'
  const [selectedStudentId, setSelectedStudentId] = useState('s1');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [studentGroupFilter, setStudentGroupFilter] = useState('all');
  
  const [parentKidId, setParentKidId] = useState(null);
  const [teacherWeekOffset, setTeacherWeekOffset] = useState(0);
  const [selectedLesson, setSelectedLesson] = useState(null); 
  const [modalState, setModalState] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // Available Courses for Family Enrollment
  const availableCourses = [
    'Английский язык (A2 / B1)',
    'Математика (6-9 класс)',
    'Python и Web-разработка',
    'Ментальная арифметика'
  ];

  // Parents Database State (Persisted)
  const [parentsDb, setParentsDb] = useState(() => {
    try {
      const saved = localStorage.getItem('educrm_parents_db');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return USERS.parent;
  });

  const [parentLoginQuery, setParentLoginQuery] = useState('');
  const [parentLoginError, setParentLoginError] = useState('');
  const [isRegisteringParent, setIsRegisteringParent] = useState(false);
  const [regForm, setRegForm] = useState({
    parentName: '',
    phone: '',
    email: '',
    childName: '',
    course: availableCourses[0]
  });
  const [generatedLoginId, setGeneratedLoginId] = useState(null);

  // Omnichannel Inbox State
  const [inboxChats, setInboxChats] = useState([
    { id: 'c1', channel: 'Telegram', client: 'Мадина Рахимова', lastMsg: 'Здравствуйте! Подскажите расписание по математике', time: '14:20', unread: true },
    { id: 'c2', channel: 'WhatsApp', client: 'Алишер Каримов', lastMsg: 'Оплатил абонемент через СБП, проверьте', time: '12:05', unread: false },
    { id: 'c3', channel: 'Телефон', client: 'Ирина Смирнова', lastMsg: 'Пропущенный вызов (запрос на пробный урок)', time: 'Вчера', unread: false }
  ]);
  const [activeChatId, setActiveChatId] = useState('c1');
  const [chatMessages, setChatMessages] = useState([
    { id: 'm1', sender: 'client', text: 'Здравствуйте! Подскажите расписание по математике для 6 класса', time: '14:18' },
    { id: 'm2', sender: 'admin', text: 'Добрый день! Занятия проходят по вторникам и четвергам в 15:00 в кабинете №5.', time: '14:20' }
  ]);
  const [replyText, setReplyText] = useState('');

  // DB States
  const [dbGrps, setDbGrps] = useState(GROUPS);
  const [dbStud, setDbStud] = useState(STUD);
  const [dbPay, setDbPay] = useState([
    { s: 's1', m: TD.slice(0, 7), a: 350, d: TD },
    { s: 's2', m: TD.slice(0, 7), a: 300, d: TD },
    { s: 's3', m: TD.slice(0, 7), a: 400, d: TD }
  ]);
  const [dbJournal, setDbJournal] = useState(() => seedDatabase());

  useEffect(() => {
    try {
      localStorage.setItem('educrm_parents_db', JSON.stringify(parentsDb));
      localStorage.setItem('educrm_enterprise_v4', JSON.stringify({
        dbJournal,
        dbPay,
        dbStud,
        dbGrps
      }));
      const savedSess = sessionStorage.getItem('educrm_enterprise_s');
      if (savedSess && !sess) {
        const r = JSON.parse(savedSess);
        const u = (r.role === 'parent' ? parentsDb : USERS[r.role])?.find(x => x.l === r.l);
        if (u) setSess({ role: r.role, u });
      }
    } catch (e) {}
  }, [parentsDb, dbJournal, dbPay, dbStud, dbGrps]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const currentMonthKey = TD.slice(0, 7);
  const getPrice = (gid) => dbGrps[gid]?.pr ?? 350;
  const getDue = (sid) => (dbStud[sid]?.g || []).reduce((a, g) => a + getPrice(g), 0);
  const getPaid = (sid) => dbPay.filter(p => p.s === sid && p.m === currentMonthKey).reduce((a, p) => a + p.a, 0);
  
  const getPaymentStatus = (sid) => {
    const d = getDue(sid);
    const p = getPaid(sid);
    return d === 0 ? ['—', 'bg-slate-100 text-slate-700'] : p >= d ? ['Оплачено', 'bg-emerald-100 text-emerald-800 border-emerald-200'] : p > 0 ? ['Частично', 'bg-amber-100 text-amber-800 border-amber-200'] : ['Долг', 'bg-rose-100 text-rose-800 border-rose-200'];
  };

  const getAverageGrade = (sid, gid) => {
    const vals = Object.entries(dbJournal)
      .filter(([k, x]) => k.startsWith(sid + '|') && (!gid || k.split('|')[1] === gid) && x.g)
      .map(([, x]) => +x.g);
    return vals.length ? (vals.reduce((a, b) => a + b) / vals.length).toFixed(1) : '—';
  };

  // --- LOGIN VIEW ---
  if (!sess) {
    return (
      <ErrorBoundary>
        <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'} flex items-center justify-center p-4 selection:bg-orange-500 selection:text-white`}>
          <div className={`w-full max-w-5xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden transition-all duration-300`}>
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-orange-950 p-8 sm:p-12 flex flex-col justify-between relative text-white">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold mb-6 backdrop-blur-md">
                  <GraduationCap className="w-4 h-4 text-orange-400" />
                  <span>EduPulse CRM · Enterprise v4.0</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
                  EduPulse CRM
                </h1>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-md">
                  Премиальный B2B SaaS-комплекс для автоматизации учебных центров с поддержкой семейной регистрации и Login ID.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <div className="w-2 h-2 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
                    <span>Автогенерация Login ID (PAR-2026-XXXX) для родителей</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <div className="w-2 h-2 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
                    <span>Омниканальный Inbox и AI-аналитика оттока</span>
                  </div>
                </div>
              </div>
              <div className="pt-8 text-xs text-slate-500">
                Enterprise Edition · High-Density Dashboard Layout
              </div>
            </div>

            <div className={`p-8 sm:p-12 flex flex-col justify-center ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className={`text-xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Авторизация в CRM</h2>
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} transition-colors`}
                  title="Переключить тему"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>

              <div className={`grid grid-cols-3 gap-1 p-1 ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'} rounded-2xl mb-6 border`}>
                {[
                  ['parent', 'Родитель'],
                  ['teacher', 'Учитель'],
                  ['admin', 'Админ']
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    onClick={() => { setTab(k); setIsRegisteringParent(false); }}
                    className={`py-2 text-xs font-semibold rounded-xl transition-all ${tab === k ? 'bg-orange-600 text-white shadow-md' : theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {lbl}
                  </button>
                ))}
                </div>

              {/* PARENT LOGIN / REGISTER VIEW */}
              {tab === 'parent' ? (
                <div>
                  {!isRegisteringParent ? (
                    <div className="space-y-4">
                      <div>
                        <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Телефон или Login ID (PAR-2026-XXXX)</label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                          <input 
                            value={parentLoginQuery}
                            onChange={(e) => setParentLoginQuery(e.target.value)}
                            placeholder="Напр: +992901112233 или PAR-2026-8412"
                            className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-orange-500`}
                          />
                        </div>
                      </div>

                      {parentLoginError && (
                        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs font-semibold flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{parentLoginError}</span>
                        </div>
                      )}

                      <button 
                        onClick={() => {
                          const q = parentLoginQuery.trim();
                          if (!q) { setParentLoginError('Введите телефон или Login ID'); return; }
                          const cleanD = q.replace(/\D/g, '');
                          const found = parentsDb.find(p => {
                            const pCleanD = (p.phone || '').replace(/\D/g, '');
                            const matchPhone = cleanD.length >= 9 && pCleanD.includes(cleanD);
                            const matchLoginId = p.loginId && p.loginId.toLowerCase() === q.toLowerCase();
                            const matchLogin = p.l && p.l.toLowerCase() === q.toLowerCase();
                            return matchPhone || matchLoginId || matchLogin;
                          });
                          if (!found) {
                            setParentLoginError('Родитель с такими учетными данными не найден');
                            return;
                          }
                          setParentLoginError('');
                          setSess({ role: 'parent', u: found });
                          sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({ role: 'parent', l: found.l || found.loginId }));
                          showToast(`Добро пожаловать, ${found.parentName || found.n}!`);
                        }}
                        className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3.5 rounded-2xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
                      >
                        <span>Войти в кабинет</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <div className="pt-3 text-center border-t border-slate-100 dark:border-slate-800">
                        <button onClick={() => setIsRegisteringParent(true)} className="text-xs text-orange-600 font-bold hover:underline flex items-center justify-center gap-1.5 mx-auto">
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Зарегистрировать семью / получить Login ID</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const name = regForm.parentName.trim();
                      const cleanPhone = regForm.phone.replace(/\D/g, '');
                      const childName = regForm.childName.trim();
                      if (!name || cleanPhone.length < 9 || !childName) {
                        showToast('Заполните обязательные поля: ФИО, телефон и имя ребенка');
                        return;
                      }

                      const randomCode = Math.floor(1000 + Math.random() * 9000);
                      const newLoginId = `PAR-2026-${randomCode}`;
                      const newParent = {
                        id: 'p_' + Date.now(),
                        loginId: newLoginId,
                        l: 'parent_' + randomCode,
                        p: '1234',
                        parentName: name,
                        n: name,
                        phone: '+' + cleanPhone,
                        email: regForm.email.trim() || 'не указан',
                        kids: ['s1'],
                        children: [childName],
                        course: regForm.course
                      };

                      setParentsDb(prev => [newParent, ...prev]);
                      setGeneratedLoginId(newLoginId);
                      showToast('Семья зарегистрирована! Получен Login ID.');
                    }} className="space-y-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-orange-600">Регистрация семьи</span>
                        <button type="button" onClick={() => setIsRegisteringParent(false)} className="text-xs text-slate-500 hover:underline">← Назад к входу</button>
                      </div>

                      {generatedLoginId && (
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 rounded-2xl text-xs space-y-1">
                          <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Успешно! Ваш Login ID:
                          </div>
                          <div className="font-mono font-extrabold text-emerald-900 dark:text-white text-sm">{generatedLoginId}</div>
                          <button 
                            type="button"
                            onClick={() => {
                              const found = parentsDb.find(p => p.loginId === generatedLoginId);
                              if (found) {
                                setSess({ role: 'parent', u: found });
                                sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({ role: 'parent', l: found.l }));
                              }
                            }}
                            className="mt-1 w-full bg-emerald-600 text-white font-bold py-1.5 rounded-xl text-xs"
                          >
                            Войти в кабинет по этому ID
                          </button>
                        </div>
                      )}

                      <div>
                        <label className="text-[11px] font-semibold block mb-1 text-slate-500">ФИО родителя *</label>
                        <input value={regForm.parentName} onChange={(e) => setRegForm({...regForm, parentName: e.target.value})} placeholder="Мадина Рахимова" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3 py-2 text-xs`} required />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-semibold block mb-1 text-slate-500">Телефон *</label>
                          <input value={regForm.phone} onChange={(e) => setRegForm({...regForm, phone: e.target.value})} placeholder="+992..." className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3 py-2 text-xs`} required />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold block mb-1 text-slate-500">Ребенок *</label>
                          <input value={regForm.childName} onChange={(e) => setRegForm({...regForm, childName: e.target.value})} placeholder="Амина Рахимова" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3 py-2 text-xs`} required />
                        </div>
                      </div>
                      <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-xl text-xs shadow-md">
                        Зарегистрировать и выдать Login ID
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const lInput = e.target.login.value.trim();
                  const pInput = e.target.pass.value;
                  const found = USERS[tab].find(x => x.l === lInput && x.p === pInput);
                  if (!found) {
                    showToast('Неверный логин или пароль');
                    return;
                  }
                  setSess({ role: tab, u: found });
                  sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({ role: tab, l: found.l }));
                  showToast(`Добро пожаловать, ${found.n}!`);
                }} className="space-y-4">
                  <div>
                    <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Логин</label>
                    <input 
                      name="login" 
                      defaultValue={tab === 'teacher' ? 'teacher1' : 'admin'}
                      className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors`} 
                      required 
                    />
                  </div>
                  <div>
                    <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Пароль</label>
                    <input 
                      name="pass" 
                      type="password" 
                      defaultValue={tab === 'teacher' ? '1234' : '12345'}
                      className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors`} 
                      required 
                    />
                  </div>
                  <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold py-3 rounded-xl text-sm shadow-lg shadow-orange-600/25 transition-all">
                    Войти в систему
                  </button>
                </form>
              )}

              <div className={`mt-6 pt-6 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className={`text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Zap className="w-3.5 h-3.5 text-orange-500" />
                  <span>Демо-вход в 1 клик</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => { setTab('parent'); const u = parentsDb[0]; setSess({role:'parent', u}); sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({role:'parent', l:u.l || u.loginId})); }}
                    className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'} border text-center text-xs font-semibold transition-colors`}
                  >
                    Родитель
                  </button>
                  <button 
                    onClick={() => { setTab('teacher'); const u = USERS.teacher[0]; setSess({role:'teacher', u}); sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({role:'teacher', l:u.l})); }}
                    className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'} border text-center text-xs font-semibold transition-colors`}
                  >
                    Учитель
                  </button>
                  <button 
                    onClick={() => { setTab('admin'); const u = USERS.admin[0]; setSess({role:'admin', u}); sessionStorage.setItem('educrm_enterprise_s', JSON.stringify({role:'admin', l:u.l})); }}
                    className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'} border text-center text-xs font-semibold transition-colors`}
                  >
                    Админ
                  </button>
                </div>
              </div>
            </div>
          </div>
          {toastMsg && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-white px-5 py-3 rounded-2xl shadow-2xl z-50 text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{toastMsg}</span>
            </div>
          )}
        </div>
      </ErrorBoundary>
    );
  }

  // --- MAIN APPLICATION SHELL ---
  const roleName = sess.role === 'parent' ? 'Telegram Mini App · Кабинет родителя' : sess.role === 'teacher' ? 'Кабинет преподавателя' : 'Панель администрации';
  const roleBg = sess.role === 'parent' ? 'bg-indigo-700' : sess.role === 'teacher' ? 'bg-teal-700' : 'bg-slate-900';

  return (
    <ErrorBoundary>
      <div className={`min-h-screen ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-200`}>
        {/* Sticky Header */}
        <header className={`sticky top-0 z-40 ${roleBg} text-white px-6 py-3.5 flex items-center justify-between shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              {sess.role === 'parent' && <Users className="w-5 h-5" />}
              {sess.role === 'teacher' && <BookOpen className="w-5 h-5" />}
              {sess.role === 'admin' && <Shield className="w-5 h-5" />}
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base tracking-tight">{roleName}</div>
              <div className="text-xs text-white/75">EduPulse CRM · Enterprise v4.0</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Переключить тему"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
              <div className="w-6 h-6 rounded-full bg-white text-slate-900 flex items-center justify-center font-bold text-xs shadow-sm">
                {(sess.u.parentName || sess.u.n || 'П').charAt(0)}
              </div>
              <span>{sess.u.parentName || sess.u.n}</span>
            </div>
            <button 
              onClick={() => {
                setSess(null);
                sessionStorage.removeItem('educrm_enterprise_s');
                showToast('Выход из системы выполнен');
              }}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              <span>Выйти</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-[1700px] mx-auto p-4 sm:p-6 lg:p-8">
          {/* ========================================================
             PARENT PORTAL / TELEGRAM MINI APP
             ======================================================== */}
          {sess.role === 'parent' && (() => {
            const kids = sess.u.kids || ['s1'];
            const currentKidId = parentKidId && kids.includes(parentKidId) ? parentKidId : kids[0];
            const s = dbStud[currentKidId] || Object.values(dbStud)[0];
            if (!s) return <div className={`card p-6 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} rounded-2xl shadow-sm`}>Ученики не привязаны.</div>;

            const [pStatus, pClass] = getPaymentStatus(currentKidId);
            const kidGrades = Object.entries(dbJournal).filter(([k, x]) => k.startsWith(currentKidId + '|') && x.g);
            
            return (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
                  <div className="absolute right-4 top-4 opacity-15">
                    <GraduationCap className="w-36 h-36" />
                  </div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 text-xs font-semibold mb-3 backdrop-blur-md">
                      Telegram Mini App Interface · ID: {sess.u.loginId || 'PAR-2026-8412'}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Здравствуйте, {sess.u.parentName || sess.u.n}!</h2>
                    <p className="text-xs sm:text-sm text-white/80 mt-1">Личный кабинет родителя в реальном времени</p>

                    {kids.length > 0 && (
                      <div className="flex gap-2 mt-5 bg-white/10 p-1.5 rounded-2xl backdrop-blur-md w-fit">
                        {kids.map(kidId => (
                          <button
                            key={kidId}
                            onClick={() => setParentKidId(kidId)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${currentKidId === kidId ? 'bg-white text-indigo-900 shadow-md' : 'text-white hover:bg-white/10'}`}
                          >
                            {dbStud[kidId]?.n || kidId}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4`}>
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-2xl shadow-inner">
                      {s.n.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{s.n}</h3>
                        <span className="bg-amber-100 text-amber-800 text-xs font-extrabold px-3 py-0.5 rounded-full flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-600" /> Стрик: {s.streak || 3} урока
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{s.age} лет · Баланс: <strong className="text-slate-700 dark:text-slate-300">{s.remaining || 6} занятий</strong> · Ср. балл: <strong className="text-slate-700 dark:text-slate-300">{getAverageGrade(currentKidId)}</strong></p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setModalState({ type: 'sbp_renew', sid: currentKidId })}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-2xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Wallet className="w-4 h-4" />
                    <span>Пополнить (СБП)</span>
                  </button>
                </div>

                <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl p-6 shadow-sm space-y-4`}>
                  <h3 className={`text-base font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Успеваемость и посещаемость</h3>
                  {s.g.map(gid => {
                    const grp = dbGrps[gid];
                    if (!grp) return null;
                    const rows = kidGrades.filter(([k]) => k.includes('|' + gid + '|')).sort((a,b) => b[0].localeCompare(a[0]));
                    return (
                      <div key={gid} className={`p-4 ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} border rounded-2xl`}>
                        <div className="flex justify-between items-center mb-3">
                          <span className={`font-bold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{grp.c}</span>
                          <span className="text-xs font-semibold text-slate-500">{TEACH[grp.t]}</span>
                        </div>
                        <div className="space-y-2">
                          {rows.slice(0, 3).map(([k, x]) => (
                            <div key={k} className={`flex justify-between items-center text-xs ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-100 text-slate-700'} p-3 rounded-xl border shadow-2xs`}>
                              <span className="font-medium">{fmt(k.split('|')[2])} · {x.topic || 'Урок'}</span>
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-lg font-bold bg-emerald-100 text-emerald-800">Оценка: {x.g}</span>
                                <span className="text-slate-400 capitalize">{x.a}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ========================================================
             TEACHER PORTAL
             ======================================================== */}
          {sess.role === 'teacher' && (() => {
            const tid = sess.u.id;
            const mon = new Date(today);
            mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) + teacherWeekOffset * 7);

            if (selectedLesson) {
              const { gid, ds } = selectedLesson;
              const G = dbGrps[gid];
              const sts = Object.keys(dbStud).filter(s => dbStud[s].g.includes(gid));
              const lessonKey = 'T|' + gid + '|' + ds;
              const lessonInfo = dbJournal[lessonKey] || { topic: '', hw: '' };

              return (
                <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'} border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-4xl mx-auto`}>
                  <button 
                    onClick={() => setSelectedLesson(null)} 
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 px-3.5 py-2 rounded-xl transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Назад к расписанию недели</span>
                  </button>

                  <div>
                    <h2 className="text-2xl font-extrabold">{G.c}</h2>
                    <p className="text-xs text-slate-500 mt-1">{G.room} · Преподаватель: {TEACH[G.t]} · Дата: {fmt(ds)}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 block mb-1">Тема урока</label>
                      <input 
                        id="journal-topic-input" 
                        defaultValue={lessonInfo.topic} 
                        placeholder="Например: Past Simple Tense"
                        className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500`}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 block mb-1">Домашнее задание</label>
                      <input 
                        id="journal-hw-input" 
                        defaultValue={lessonInfo.hw} 
                        placeholder="Например: Упр 4, стр 12"
                        className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500`}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" id="journal-students-table">
                      <thead>
                        <tr className={`border-b ${theme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-400'} text-left text-xs font-semibold`}>
                          <th className="pb-3">Ученик</th>
                          <th className="pb-3">Оценка (1-5)</th>
                          <th className="pb-3">Посещаемость</th>
                          <th className="pb-3">Комментарий преподавателя</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                        {sts.map(sid => {
                          const existing = dbJournal[sid + '|' + gid + '|' + ds] || { g: '5', a: 'был', c: '' };
                          return (
                            <tr key={sid} data-student-id={sid} className={theme === 'dark' ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}>
                              <td className="py-3.5 font-bold">{dbStud[sid].n}</td>
                              <td className="py-3.5">
                                <select defaultValue={existing.g} className={`student-grade-select ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-2.5 py-1.5 text-xs font-semibold`}>
                                  <option value="">—</option>
                                  <option value="5">5</option>
                                  <option value="4">4</option>
                                  <option value="3">3</option>
                                  <option value="2">2</option>
                                  <option value="1">1</option>
                                </select>
                              </td>
                              <td className="py-3.5">
                                <select defaultValue={existing.a || 'был'} className={`student-att-select ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-2.5 py-1.5 text-xs font-semibold`}>
                                  <option value="был">Был</option>
                                  <option value="не был">Не был</option>
                                  <option value="опоздал">Опоздал</option>
                                </select>
                              </td>
                              <td className="py-3.5">
                                <input defaultValue={existing.c} className={`student-com-input w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3 py-1.5 text-xs`} placeholder="Заметка..." />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <button 
                    onClick={() => {
                      const topicVal = document.getElementById('journal-topic-input').value;
                      const hwVal = document.getElementById('journal-hw-input').value;
                      const nextJ = { ...dbJournal };
                      nextJ['T|' + gid + '|' + ds] = { topic: topicVal, hw: hwVal };

                      const nextStud = { ...dbStud };
                      document.querySelectorAll('#journal-students-table tr[data-student-id]').forEach(tr => {
                        const sid = tr.getAttribute('data-student-id');
                        const gVal = tr.querySelector('.student-grade-select').value;
                        const aVal = tr.querySelector('.student-att-select').value;
                        const cVal = tr.querySelector('.student-com-input').value;
                        nextJ[sid + '|' + gid + '|' + ds] = { g: gVal, a: aVal, c: cVal, topic: topicVal };

                        if (aVal === 'был' || aVal === 'опоздал') {
                          if (nextStud[sid] && nextStud[sid].remaining > 0) {
                            nextStud[sid].remaining -= 1;
                          }
                        }
                      });

                      setDbJournal(nextJ);
                      setDbStud(nextStud);
                      persistAll(nextJ, null, nextStud, null);
                      showToast('Журнал сохранен! Баланс занятий списан, зарплата преподавателя обновлена.');
                    }}
                    className="w-full bg-teal-700 hover:bg-teal-600 text-white font-bold py-3.5 rounded-2xl text-sm shadow-md transition-colors"
                  >
                    Провести урок и списать баланс
                  </button>
                </div>
              );
            }

            return (
              <div className="space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight">Расписание уроков</h2>
                    <p className="text-sm text-slate-500">Неделя с {fmt(iso(mon))}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setTeacherWeekOffset(prev => prev - 1)} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-xs font-bold rounded-xl shadow-2xs">← Пред.</button>
                    <button onClick={() => setTeacherWeekOffset(0)} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-xs font-bold rounded-xl shadow-2xs">Сегодня</button>
                    <button onClick={() => setTeacherWeekOffset(prev => prev + 1)} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-xs font-bold rounded-xl shadow-2xs">След. →</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 overflow-x-auto pb-4">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const d = new Date(mon);
                    d.setDate(mon.getDate() + i);
                    const ds = iso(d);
                    const dayLessons = Object.keys(dbGrps).filter(g => dbGrps[g].t === tid && dbGrps[g].days.includes(d.getDay()));
                    const isToday = ds === TD;

                    return (
                      <div key={i} className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-3.5 min-h-[200px] shadow-2xs ${isToday ? 'border-teal-500 ring-2 ring-teal-500/20' : ''}`}>
                        <div className="text-xs font-bold text-slate-400 mb-3 flex justify-between">
                          <span>{DN[d.getDay()]}</span>
                          <span>{fmt(ds).slice(0, 5)}</span>
                        </div>
                        <div className="space-y-2.5">
                          {dayLessons.map(g => {
                            const grp = dbGrps[g];
                            return (
                              <button 
                                key={g}
                                onClick={() => setSelectedLesson({ gid: g, ds })}
                                className="w-full text-left bg-slate-50 dark:bg-slate-950 hover:bg-teal-50 dark:hover:bg-teal-950/40 border-l-4 border-teal-600 p-2.5 rounded-xl transition-all"
                              >
                                <div className="text-xs font-extrabold text-slate-900 dark:text-white">{grp.time}</div>
                                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{grp.c}</div>
                                <div className="text-[11px] text-slate-400">{grp.room}</div>
                              </button>
                            );
                          })}
                          {dayLessons.length === 0 && (
                            <div className="text-xs text-slate-400 text-center py-8">Нет уроков</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ========================================================
             ENTERPRISE ADMINISTRATION PORTAL (1080p/4K HIGH-DENSITY LAYOUT)
             ======================================================== */}
          {sess.role === 'admin' && (() => {
            const sts = Object.keys(dbStud);
            const totalDue = sts.reduce((a, s) => a + getDue(s), 0);
            const totalPaid = sts.reduce((a, s) => a + Math.min(getPaid(s), getDue(s)), 0);

            // Churn Prediction Calculation
            const churnRiskStudents = sts.filter(sid => {
              const st = dbStud[sid];
              const paidSum = getPaid(sid);
              const dueSum = getDue(sid);
              const hasDebt = dueSum > paidSum;
              const lowBalance = (st.remaining || 6) <= 2;
              return hasDebt || lowBalance;
            });

            const filteredStudentIds = sts.filter(sid => {
              const st = dbStud[sid];
              const matchSearch = !studentSearchQuery || st.n.toLowerCase().includes(studentSearchQuery.toLowerCase()) || (st.phone && st.phone.includes(studentSearchQuery));
              const matchGroup = studentGroupFilter === 'all' || st.g.includes(studentGroupFilter);
              return matchSearch && matchGroup;
            });

            const activeSelectedSid = filteredStudentIds.includes(selectedStudentId) ? selectedStudentId : (filteredStudentIds[0] || sts[0]);
            const selectedStudentObj = dbStud[activeSelectedSid];

            return (
              <div className="space-y-6">
                {/* Enterprise Section Selector Tabs */}
                <div className={`flex gap-2 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-1.5 rounded-2xl shadow-2xs border overflow-x-auto`}>
                  {[
                    ['dash', 'Главная & Аналитика'],
                    ['students', 'Ученики (Master-Detail)'],
                    ['parents', 'Родители и Login ID'],
                    ['schedule', 'Расписание и аудитории'],
                    ['finance', 'Финансы и зарплаты'],
                    ['inbox', 'Омниканальный Inbox']
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      onClick={() => setAdminSection(k)}
                      className={`py-2.5 px-4 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${adminSection === k ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                      {lbl} {k === 'inbox' && inboxChats.some(c => c.unread) ? '•' : ''}
                    </button>
                  ))}
                </div>

                {/* --- 1. DASHBOARD, ANALYTICS & PREDICTIVE CHURN --- */}
                {adminSection === 'dash' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xs flex items-center justify-between`}>
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Активные ученики</span>
                          <div className={`text-2xl font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mt-1`}>{sts.length}</div>
                          <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +12% за месяц
                          </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
                          <Users className="w-6 h-6" />
                        </div>
                      </div>

                      <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xs flex items-center justify-between`}>
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Выручка за месяц</span>
                          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{totalPaid} сом.</div>
                          <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> План выполнен на 88%
                          </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <DollarSign className="w-6 h-6" />
                        </div>
                      </div>

                      <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xs flex items-center justify-between`}>
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Посещаемость</span>
                          <div className={`text-2xl font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mt-1`}>94.2%</div>
                          <span className="text-[11px] text-slate-500 font-semibold mt-1 block">Стабильный показатель</span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                          <UserCheck className="w-6 h-6" />
                        </div>
                      </div>

                      <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xs flex items-center justify-between`}>
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Зона риска (Churn)</span>
                          <div className="text-2xl font-extrabold text-rose-600 mt-1">{churnRiskStudents.length} уч.</div>
                          <span className="text-[11px] text-rose-600 font-semibold mt-1 block">Требуют внимания менеджера</span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                          <AlertTriangle className="w-6 h-6" />
                        </div>
                      </div>
                    </div>

                    {/* AI Churn Prediction Widget */}
                    <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-6 shadow-2xs`}>
                      <h3 className={`text-base font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mb-3 flex items-center gap-2`}>
                        <Sparkles className="w-5 h-5 text-orange-500" />
                        <span>AI-аналитика оттока (Predictive Churn)</span>
                      </h3>
                      <p className="text-xs text-slate-500 mb-4">Список учеников с риском прекращения занятий (задолженность или критически малый остаток уроков):</p>
                      
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {churnRiskStudents.map(sid => {
                          const st = dbStud[sid];
                          return (
                            <div key={sid} className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex justify-between items-center">
                              <div>
                                <div className={`font-bold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{st.n}</div>
                                <div className="text-xs text-rose-700 dark:text-rose-400 mt-1">Остаток: {st.remaining || 2} урок · Долг: {getDue(sid) - getPaid(sid)} сом.</div>
                              </div>
                              <button 
                                onClick={() => { setAdminSection('inbox'); showToast(`Открыт чат по ученику ${st.n}`); }}
                                className="bg-rose-600 hover:bg-rose-500 text-white p-2 rounded-xl text-xs font-bold shadow-2xs transition-colors"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                        {churnRiskStudents.length === 0 && (
                          <div className="text-xs text-slate-400 col-span-3 py-8 text-center">Все ученики активны, рисков оттока нет</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* --- 2. HIGH-DENSITY MASTER-DETAIL STUDENTS & BILLING --- */}
                {adminSection === 'students' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className={`lg:col-span-5 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xs flex flex-col h-[750px]`}>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className={`text-base font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Ученики ({filteredStudentIds.length})</h3>
                        <button onClick={() => setModalState({ type: 'student' })} className="bg-orange-600 hover:bg-orange-500 text-white p-2 rounded-xl text-xs font-bold shadow-2xs transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                          <input 
                            value={studentSearchQuery}
                            onChange={(e) => setStudentSearchQuery(e.target.value)}
                            placeholder="Поиск по имени или телефону..."
                            className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-orange-500`}
                          />
                        </div>
                        <select 
                          value={studentGroupFilter}
                          onChange={(e) => setStudentGroupFilter(e.target.value)}
                          className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-orange-500`}
                        >
                          <option value="all">Все учебные группы</option>
                          {Object.entries(dbGrps).map(([k, g]) => (
                            <option key={k} value={k}>{g.c}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                        {filteredStudentIds.map(sid => {
                          const st = dbStud[sid];
                          const [stText, stClass] = getPaymentStatus(sid);
                          const isSelected = sid === activeSelectedSid;

                          return (
                            <div 
                              key={sid}
                              onClick={() => setSelectedStudentId(sid)}
                              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${isSelected ? 'bg-orange-50/80 dark:bg-orange-950/30 border-orange-500 ring-1 ring-orange-500/30' : theme === 'dark' ? 'bg-slate-950/60 border-slate-800 hover:bg-slate-800' : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100'}`}
                            >
                              <div>
                                <div className={`font-bold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{st.n}</div>
                                <div className="text-xs text-slate-500 mt-0.5">{st.age} лет · Баланс: {st.remaining || 6} ур.</div>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${stClass}`}>
                                {stText}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className={`lg:col-span-7 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-6 shadow-2xs h-[750px] overflow-y-auto flex flex-col justify-between`}>
                      {selectedStudentObj ? (
                        <div className="space-y-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center font-extrabold text-xl shadow-2xs">
                                {selectedStudentObj.n.charAt(0)}
                              </div>
                              <div>
                                <h3 className={`text-xl font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{selectedStudentObj.n}</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Телефон: {selectedStudentObj.phone || '+992 90 123 45 67'} · Остаток: {selectedStudentObj.remaining || 6} уроков</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => setModalState({ type: 'payment', presetSid: activeSelectedSid })}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-all"
                            >
                              Принять оплату
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <div className={`${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} border rounded-xl p-4`}>
                              <span className="text-[11px] font-bold text-slate-400 uppercase">Средний балл</span>
                              <div className={`text-xl font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mt-1`}>{getAverageGrade(activeSelectedSid)}</div>
                            </div>
                            <div className={`${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} border rounded-xl p-4`}>
                              <span className="text-[11px] font-bold text-slate-400 uppercase">Сумма к оплате</span>
                              <div className={`text-xl font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mt-1`}>{getDue(activeSelectedSid)} сом.</div>
                            </div>
                            <div className={`${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} border rounded-xl p-4`}>
                              <span className="text-[11px] font-bold text-slate-400 uppercase">Оплачено</span>
                              <div className="text-xl font-extrabold text-emerald-600 mt-1">{getPaid(activeSelectedSid)} сом.</div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-400 text-sm">Выберите ученика</div>
                      )}
                    </div>
                  </div>
                )}

                {/* --- 2.5 PARENTS & LOGIN ID DIRECTORY --- */}
                {adminSection === 'parents' && (
                  <div className={`p-6 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200/80 text-slate-900'} border rounded-3xl shadow-sm space-y-6`}>
                    <div className="flex justify-between items-center flex-wrap gap-4">
                      <div>
                        <h2 className="text-xl font-extrabold tracking-tight">Родители и выданные Login ID</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Каждая семья имеет уникальный идентификатор для входа в Telegram Mini App / Личный кабинет</p>
                      </div>
                      <button onClick={() => setModalState({ type: 'add_parent' })} className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5">
                        <UserPlus className="w-4 h-4" />
                        <span>+ Добавить семью</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className={`border-b ${theme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-400'} text-left font-semibold`}>
                            <th className="pb-3">Login ID</th>
                            <th className="pb-3">ФИО Родителя</th>
                            <th className="pb-3">Телефон</th>
                            <th className="pb-3">Дети / Ученики</th>
                            <th className="pb-3">Курс</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                          {parentsDb.map((p, idx) => (
                            <tr key={idx} className={theme === 'dark' ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}>
                              <td className="py-3 font-mono font-bold text-orange-600">{p.loginId || 'PAR-2026-8412'}</td>
                              <td className="py-3 font-bold">{p.parentName || p.n}</td>
                              <td className="py-3 text-slate-500">{p.phone}</td>
                              <td className="py-3 text-slate-600 dark:text-slate-300">{(p.children || [dbStud[p.kids?.[0]]?.n || 'Амина']).join(', ')}</td>
                              <td className="py-3 text-slate-500">{p.course || 'Английский язык'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* --- 3. SCHEDULE & ROOM AUDIT GRID --- */}
                {adminSection === 'schedule' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                      <div>
                        <h2 className={`text-2xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Расписание и аудит аудиторий</h2>
                        <p className="text-sm text-slate-500">Контроль занятости кабинетов и нагрузки преподавателей</p>
                      </div>
                      <button onClick={() => setModalState({ type: 'group' })} className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xs transition-colors">
                        + Добавить занятие
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {['Каб. 3', 'Каб. 5', 'Каб. 2'].map(roomName => {
                        const roomGrps = Object.entries(dbGrps).filter(([, g]) => g.room === roomName);
                        return (
                          <div key={roomName} className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-5 shadow-2xl`}>
                            <div className={`flex justify-between items-center mb-4 pb-3 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                              <h3 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{roomName}</h3>
                              <span className="bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 text-xs font-bold px-2.5 py-1 rounded-full">Загрузка: 85%</span>
                            </div>
                            <div className="space-y-3">
                              {roomGrps.map(([gid, g]) => (
                                <div key={gid} className={`p-3.5 ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200/70'} border rounded-xl`}>
                                  <div className={`font-bold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{g.c}</div>
                                  <div className="text-xs text-slate-500 mt-1">Преподаватель: {TEACH[g.t]}</div>
                                  <div className="text-xs text-orange-600 font-semibold mt-1">Время: {g.time} ({g.days.map(d => DN[d]).join(', ')})</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* --- 4. FINANCE & AUTO-PAYROLL --- */}
                {adminSection === 'finance' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                      <div>
                        <h2 className={`text-2xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Финансы и расчет зарплат</h2>
                        <p className="text-sm text-slate-500">Автоматический калькулятор вознаграждения преподавателей</p>
                      </div>
                      <button onClick={() => setModalState({ type: 'payment' })} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xs transition-colors">
                        + Принять оплату
                      </button>
                    </div>

                    <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} border rounded-2xl p-6 shadow-2xs`}>
                      <h3 className={`text-base font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mb-4`}>Ведомость начислений преподавателям (ФОТ)</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className={`border-b ${theme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-400'} text-left text-xs font-semibold`}>
                              <th className="pb-3">Преподаватель</th>
                              <th className="pb-3">Проведено уроков</th>
                              <th className="pb-3">Ставка за урок</th>
                              <th className="pb-3">К выплате</th>
                            </tr>
                          </thead>
                          <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                            {Object.entries(TEACH).map(([tid, tName]) => {
                              const tLessons = Object.keys(dbJournal).filter(k => k.startsWith('T|') && dbGrps[k.split('|')[1]]?.t === tid).length;
                              const tSalary = tLessons * 150;
                              return (
                                <tr key={tid} className={theme === 'dark' ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}>
                                  <td className={`py-3.5 font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{tName}</td>
                                  <td className="py-3.5 font-semibold">{tLessons} урок(ов)</td>
                                  <td className="py-3.5 text-slate-600 dark:text-slate-400">150 сомони</td>
                                  <td className="py-3.5 font-extrabold text-emerald-600">{tSalary} сомони</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* --- 5. OMNICHANNEL INBOX --- */}
                {adminSection === 'inbox' && (
                  <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200/80 text-slate-900'} border rounded-3xl p-6 shadow-sm h-[700px] overflow-hidden`}>
                    <div className={`lg:col-span-4 border-r ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'} pr-4 flex flex-col h-full`}>
                      <h3 className="text-base font-bold mb-4">Омниканальный Inbox</h3>
                      <div className="space-y-2 flex-1 overflow-y-auto">
                        {inboxChats.map(c => (
                          <div 
                            key={c.id} 
                            onClick={() => setActiveChatId(c.id)}
                            className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${activeChatId === c.id ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-500' : theme === 'dark' ? 'bg-slate-950 border-slate-800 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-xs">{c.client}</span>
                              <span className="text-[10px] text-slate-400">{c.time}</span>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{c.lastMsg}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">{c.channel}</span>
                              {c.unread && <span className="w-2 h-2 rounded-full bg-orange-600 shadow-sm" />}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-8 flex flex-col h-full justify-between pl-2">
                      <div className={`border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'} pb-3 mb-4 flex justify-between items-center`}>
                        <div>
                          <h4 className="font-bold">Чат с клиентом</h4>
                          <span className="text-xs text-emerald-600 font-medium">Онлайн · Telegram / WhatsApp</span>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                        {chatMessages.map(m => (
                          <div key={m.id} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-md p-3.5 rounded-2xl text-xs ${m.sender === 'admin' ? 'bg-orange-600 text-white rounded-br-none shadow-md' : theme === 'dark' ? 'bg-slate-800 text-slate-100 rounded-bl-none' : 'bg-slate-100 text-slate-900 rounded-bl-none'}`}>
                              <p>{m.text}</p>
                              <span className="text-[10px] opacity-75 mt-1 block text-right">{m.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className={`pt-3 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'} flex gap-2`}>
                        <input 
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && replyText.trim()) {
                              setChatMessages(prev => [...prev, { id: 'm_' + Date.now(), sender: 'admin', text: replyText, time: 'Только что' }]);
                              setReplyText('');
                            }
                          }}
                          placeholder="Введите сообщение клиенту..." 
                          className={`flex-1 ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-orange-500`}
                        />
                        <button 
                          onClick={() => {
                            if (!replyText.trim()) return;
                            setChatMessages(prev => [...prev, { id: 'm_' + Date.now(), sender: 'admin', text: replyText, time: 'Только что' }]);
                            setReplyText('');
                          }}
                          className="bg-orange-600 hover:bg-orange-500 text-white px-4 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </main>

        {/* Modal windows */}
        {modalState && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className={`bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 max-w-md w-full shadow-2xl space-y-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">
                  {modalState.type === 'group' && 'Новая учебная группа'}
                  {modalState.type === 'student' && 'Новый ученик'}
                  {modalState.type === 'payment' && 'Приём оплаты за обучение'}
                  {modalState.type === 'sbp_renew' && 'Пополнение баланса (СБП)'}
                  {modalState.type === 'add_parent' && 'Регистрация семьи и выдача Login ID'}
                </h3>
                <button onClick={() => setModalState(null)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {modalState.type === 'add_parent' && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const pName = e.target.pName.value.trim();
                  const pPhone = e.target.pPhone.value.trim();
                  const cName = e.target.cName.value.trim();
                  if (!pName || !pPhone || !cName) return showToast('Заполните все поля');

                  const randomCode = Math.floor(1000 + Math.random() * 9000);
                  const newId = `PAR-2026-${randomCode}`;
                  const newEntry = {
                    id: 'p_' + Date.now(),
                    loginId: newId,
                    l: 'parent_' + randomCode,
                    p: '1234',
                    parentName: pName,
                    n: pName,
                    phone: pPhone,
                    email: 'parent@example.com',
                    kids: ['s1'],
                    children: [cName],
                    course: 'Английский язык'
                  };

                  setParentsDb(prev => [newEntry, ...prev]);
                  setModalState(null);
                  showToast(`Семья добавлена! Сгенерирован Login ID: ${newId}`);
                }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">ФИО родителя</label>
                    <input name="pName" placeholder="Рахимова Мадина" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Телефон (логин)</label>
                    <input name="pPhone" placeholder="+992 90 111 22 33" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Имя ребенка</label>
                    <input name="cName" placeholder="Амина Рахимова" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 rounded-xl text-sm shadow-sm transition-colors">Сохранить и выдать ID</button>
                </form>
              )}

              {modalState.type === 'sbp_renew' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-4 text-xs text-emerald-900 dark:text-emerald-300 space-y-1">
                    <div className="font-bold flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Быстрая оплата по СБП</div>
                    <div>Ученик: <strong className="text-slate-900 dark:text-white">{dbStud[modalState.sid]?.n}</strong></div>
                  </div>
                  <div className="text-center py-2">
                    <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">К списанию (+8 уроков)</span>
                    <div className="text-3xl font-extrabold mt-1">{getDue(modalState.sid)} сомони</div>
                  </div>
                  <button 
                    onClick={() => {
                      const sid = modalState.sid;
                      const amt = getDue(sid) || 350;
                      const nextPay = [{ s: sid, m: currentMonthKey, a: amt, d: TD }, ...dbPay];
                      const nextStud = { ...dbStud };
                      if (nextStud[sid]) nextStud[sid].remaining = (nextStud[sid].remaining || 0) + 8;
                      setDbPay(nextPay);
                      setDbStud(nextStud);
                      persistAll(null, nextPay, nextStud, null);
                      setModalState(null);
                      showToast('Оплата по СБП успешно проведена, баланс пополнен на 8 уроков!');
                    }}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm shadow-md transition-colors"
                  >
                    Подтвердить и оплатить
                  </button>
                </div>
              )}

              {modalState.type === 'group' && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const title = e.target.gName.value.trim();
                  const prVal = +e.target.gPrice.value || 350;
                  if (!title) return showToast('Введите название курса');
                  const nid = 'g_' + Date.now();
                  const nextG = { ...dbGrps, [nid]: { c: title, t: 't1', room: 'Каб. 101', days: [1, 3], time: '15:00', pr: prVal } };
                  setDbGrps(nextG);
                  persistAll(null, null, null, nextG);
                  setModalState(null);
                  showToast('Группа успешно создана');
                }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Название курса</label>
                    <input name="gName" placeholder="Например: Физика 10 класс" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Стоимость в месяц (сомони)</label>
                    <input name="gPrice" type="number" defaultValue="350" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 rounded-xl text-sm shadow-sm transition-colors">Сохранить группу</button>
                </form>
              )}

              {modalState.type === 'student' && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const name = e.target.sName.value.trim();
                  const age = +e.target.sAge.value || 11;
                  const gKey = e.target.sGroup.value;
                  if (!name) return showToast('Введите ФИО ученика');
                  const sid = 's_' + Date.now();
                  const nextS = { ...dbStud, [sid]: { n: name, age, g: [gKey], phone: '+992 90 999 88 77', remaining: 8, streak: 0 } };
                  setDbStud(nextS);
                  persistAll(null, null, nextS, null);
                  setModalState(null);
                  showToast('Ученик добавлен в базу');
                }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">ФИО ученика</label>
                    <input name="sName" placeholder="Имя и фамилия" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Возраст</label>
                    <input name="sAge" type="number" defaultValue="12" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Группа</label>
                    <select name="sGroup" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`}>
                      {Object.entries(dbGrps).map(([k, g]) => (
                        <option key={k} value={k}>{g.c}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 rounded-xl text-sm shadow-sm transition-colors">Добавить ученика</button>
                </form>
              )}

              {modalState.type === 'payment' && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const sid = e.target.pStudent.value;
                  const amt = +e.target.pAmount.value || 0;
                  if (amt <= 0) return showToast('Введите корректную сумму');
                  const nextPay = [{ s: sid, m: currentMonthKey, a: amt, d: TD }, ...dbPay];
                  const nextStud = { ...dbStud };
                  if (nextStud[sid]) nextStud[sid].remaining = (nextStud[sid].remaining || 0) + 8;
                  setDbPay(nextPay);
                  setDbStud(nextStud);
                  persistAll(null, nextPay, nextStud, null);
                  setModalState(null);
                  showToast(`Оплата ${amt} сомони успешно принята`);
                }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Ученик</label>
                    <select name="pStudent" defaultValue={modalState.presetSid || Object.keys(dbStud)[0]} className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`}>
                      {Object.entries(dbStud).map(([k, s]) => (
                        <option key={k} value={k}>{s.n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Сумма (сомони)</label>
                    <input name="pAmount" type="number" min="1" defaultValue="350" className={`w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl px-3.5 py-2 text-sm`} required />
                  </div>
                  <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 rounded-xl text-sm shadow-sm transition-colors">Провести оплату</button>
                </form>
              )}
            </div>
          </div>
        )}

        {toastMsg && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-white px-5 py-3 rounded-2xl shadow-2xl z-50 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}