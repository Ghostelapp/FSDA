import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PublicHeader } from './PublicHeader';
import {
  Mail,
  ShieldCheck,
  FileText,
  Users,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  Terminal,
  Trash2,
  ExternalLink,
  HelpCircle,
  Clock,
} from 'lucide-react';

interface PublicInfoPageViewProps {
  page: 'about' | 'contact' | 'terms' | 'privacy';
  onOpenAuthModal: () => void;
}

type SupportCategory =
  | 'technical'
  | 'curriculum'
  | 'account_pro'
  | 'gdpr_privacy'
  | 'partnership';

type SupportPriority = 'standard' | 'high' | 'urgent';

interface SavedSupportTicket {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  category: SupportCategory;
  priority: SupportPriority;
  moduleContext: string;
  subject: string;
  message: string;
  diagnostics?: string;
}

const SUPPORT_TICKETS_STORAGE_KEY = 'fsda_support_tickets_v1';

export const PublicInfoPageView: React.FC<PublicInfoPageViewProps> = ({
  page,
  onOpenAuthModal,
}) => {
  const { setActiveTab, allModules, allLessons, language, isAuthenticated, currentUser } = useApp();
  const isEn = language === 'en';

  const [contactName, setContactName] = useState(() =>
    isAuthenticated && currentUser?.name ? currentUser.name : ''
  );
  const [contactEmail, setContactEmail] = useState(() =>
    isAuthenticated && currentUser?.email ? currentUser.email : ''
  );
  const [contactCategory, setContactCategory] = useState<SupportCategory>('technical');
  const [contactPriority, setContactPriority] = useState<SupportPriority>('standard');
  const [contactModuleContext, setContactModuleContext] = useState<string>('platform_general');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [showDiagnosticsPreview, setShowDiagnosticsPreview] = useState(false);
  const [contactError, setContactError] = useState('');
  const [activeTicket, setActiveTicket] = useState<SavedSupportTicket | null>(null);
  const [ticketHistory, setTicketHistory] = useState<SavedSupportTicket[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SUPPORT_TICKETS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
    } catch {
      return [];
    }
  });

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedTicketPayload, setCopiedTicketPayload] = useState(false);
  const [faqQuery, setFaqQuery] = useState('');
  const [faqFilter, setFaqFilter] = useState<'all' | SupportCategory>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      if (!contactName && currentUser.name) setContactName(currentUser.name);
      if (!contactEmail && currentUser.email) setContactEmail(currentUser.email);
    }
  }, [isAuthenticated, currentUser, contactName, contactEmail]);

  const saveTicketsToStorage = (nextTickets: SavedSupportTicket[]) => {
    setTicketHistory(nextTickets);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SUPPORT_TICKETS_STORAGE_KEY, JSON.stringify(nextTickets.slice(0, 20)));
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const categoryDefinitions: Record<
    SupportCategory,
    {
      label: string;
      sla: string;
      code: string;
      description: string;
      defaultSubjectPlaceholder: string;
    }
  > = isEn
    ? {
        technical: {
          label: 'Technical Support & Bug Report',
          sla: 'Response < 24h',
          code: 'TECH-OPS',
          description:
            'Code editor sandbox issues, simulator errors (SQL, Bash, REST API, Event Loop), cloud sync, or iOS/Android mobile app.',
          defaultSubjectPlaceholder: 'e.g., Code editor test runner timeout in Lesson 4.2',
        },
        curriculum: {
          label: 'Curriculum, Lessons & Code Review',
          sla: 'Response 24–48h',
          code: 'EDU-DESK',
          description:
            'Questions about the 96 Full Stack lessons, Developer Career Simulator 1.0 client missions, Roblox Junior (43 missions), or 13 guides.',
          defaultSubjectPlaceholder: 'e.g., Question regarding Mission 002 discount logic in Developer Career',
        },
        account_pro: {
          label: 'Account, PRO Access & Certificates',
          sla: 'Response < 24h',
          code: 'ACC-BILL',
          description:
            'Student account sign-in, Full Stack PRO access tiers, diploma verification IDs, or GitHub portfolio synchronization.',
          defaultSubjectPlaceholder: 'e.g., Verification of Certificate ID or PRO tier access',
        },
        gdpr_privacy: {
          label: 'Privacy, GDPR & Data Erasure',
          sla: 'Priority < 12h',
          code: 'GDPR-DPO',
          description:
            'Personal data export (JSON), permanent account deletion requests (GDPR Art. 17 / Apple Guideline 5.1.1(v)), and privacy inquiries.',
          defaultSubjectPlaceholder: 'e.g., Request for personal data export or permanent account deletion',
        },
        partnership: {
          label: 'Schools, B2B & Media Inquiries',
          sla: 'Response 24–48h',
          code: 'B2B-ORG',
          description:
            'Educational licensing for schools, coding bootcamps, corporate training partnerships, and editorial collaborations.',
          defaultSubjectPlaceholder: 'e.g., School partnership inquiry for FSDA Junior & Full Stack tracks',
        },
      }
    : {
        technical: {
          label: 'Wsparcie Techniczne i Błędy',
          sla: 'Czas reakcji < 24h',
          code: 'TECH-OPS',
          description:
            'Problemy z edytorem kodu 80%, symulatorami (SQL, Bash/Git, REST API, Event Loop), synchronizacją w chmurze lub aplikacją iOS/Android.',
          defaultSubjectPlaceholder: 'np. Problem z weryfikacją testów jednostkowych w lekcji 4.2',
        },
        curriculum: {
          label: 'Metodyka, Lekcje i Code Review',
          sla: 'Czas reakcji 24–48h',
          code: 'EDU-DESK',
          description:
            'Pytania merytoryczne do 96 lekcji, zleceń Developer Career Simulator 1.0, Strefy Junior Roblox (43 misje) oraz 13 poradników.',
          defaultSubjectPlaceholder: 'np. Pytanie o walidację koszyka w Mission 002 (Developer Career 1.0)',
        },
        account_pro: {
          label: 'Konto, Pakiet PRO i Certyfikaty',
          sla: 'Czas reakcji < 24h',
          code: 'ACC-BILL',
          description:
            'Logowanie, uprawnienia konta Full Stack PRO, weryfikacja identyfikatora dyplomu PDF lub synchronizacja repozytoriów GitHub.',
          defaultSubjectPlaceholder: 'np. Weryfikacja identyfikatora certyfikatu ukończenia kursu',
        },
        gdpr_privacy: {
          label: 'Ochrona Danych, RODO i Usunięcie Konta',
          sla: 'Priorytet < 12h',
          code: 'GDPR-DPO',
          description:
            'Eksport kopii danych osobowych (JSON), żądanie trwałego usunięcia konta (RODO art. 17 / Apple 5.1.1(v)) oraz kwestie prywatności.',
          defaultSubjectPlaceholder: 'np. Dyspozycja trwałego usunięcia konta lub eksportu danych RODO',
        },
        partnership: {
          label: 'Szkoły, Współpraca B2B i Redakcja',
          sla: 'Czas reakcji 24–48h',
          code: 'B2B-ORG',
          description:
            'Wdrożenia dla szkół i klas patronackich, partnerstwa edukacyjne, szkolenia zespołów IT oraz kontakt dla mediów.',
          defaultSubjectPlaceholder: 'np. Współpraca edukacyjna — wykorzystanie platformy w szkole',
        },
      };

  const priorityDefinitions: Record<
    SupportPriority,
    { label: string; slaNote: string }
  > = isEn
    ? {
        standard: { label: 'Standard', slaNote: '24–48h SLA' },
        high: { label: 'High (Blocking study)', slaNote: '< 24h SLA' },
        urgent: { label: 'Critical (Account / GDPR)', slaNote: '< 12h SLA' },
      }
    : {
        standard: { label: 'Standardowy', slaNote: 'SLA 24–48h' },
        high: { label: 'Wysoki (Blokada nauki)', slaNote: 'SLA < 24h' },
        urgent: { label: 'Krytyczny (Konto / RODO)', slaNote: 'SLA < 12h' },
      };

  const moduleContextOptions = isEn
    ? [
        { value: 'platform_general', label: 'General Platform / Web & Mobile App' },
        { value: 'developer_career', label: 'Developer Career Simulator 1.0 (Missions 001–003)' },
        { value: 'curriculum_15', label: `Full Stack Curriculum (15 Modules · ${allLessons.length} Lessons)` },
        { value: 'roblox_junior', label: 'FSDA Junior & Roblox Studio (7 Modules · 43 Missions)' },
        { value: 'simulators_7', label: 'Engineering Simulators (SQL, Bash/Git, REST API, Event Loop)' },
        { value: 'projects_cert', label: '12 GitHub Portfolio Projects & Completion Certificate' },
        { value: 'account_gdpr', label: 'User Account, Cloud Backup & GDPR Privacy' },
      ]
    : [
        { value: 'platform_general', label: 'Ogólne działanie platformy / Aplikacja Web & Mobile' },
        { value: 'developer_career', label: 'Developer Career Simulator 1.0 (Zlecenia 001–003)' },
        { value: 'curriculum_15', label: `Główny Kurs Full Stack (15 Modułów · ${allLessons.length} Lekcji)` },
        { value: 'roblox_junior', label: 'Strefa Junior & Roblox Studio (7 Modułów · 43 Misje)' },
        { value: 'simulators_7', label: 'Symulatory Inżynierskie (SQL, Bash/Git, REST API, Event Loop)' },
        { value: 'projects_cert', label: '12 Projektów Portfolio GitHub i Certyfikat Ukończenia' },
        { value: 'account_gdpr', label: 'Konto użytkownika, Kopia zapasowa i RODO' },
      ];

  const diagnosticSnapshot = useMemo(() => {
    const completedCount = Array.isArray(currentUser?.completedLessons)
      ? currentUser.completedLessons.length
      : 0;
    const ua =
      typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'Web Environment';
    const viewport =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'N/A';

    return [
      `Platform: Full Stack Developer Academy v3.2.5 (build 18)`,
      `Language: ${language.toUpperCase()}`,
      `Auth State: ${isAuthenticated ? `Authenticated (${currentUser.role}${currentUser.isPro ? ' / PRO' : ' / Free'})` : 'Guest (Unauthenticated)'}`,
      `Progress: ${completedCount}/${allLessons.length} lessons completed · ${currentUser?.xp ?? 0} XP`,
      `Viewport: ${viewport}`,
      `Client UA: ${ua}`,
    ].join('\n');
  }, [currentUser, isAuthenticated, language, allLessons.length]);

  const formatTicketFullText = (ticket: SavedSupportTicket) => {
    const catMeta = categoryDefinitions[ticket.category];
    const prioMeta = priorityDefinitions[ticket.priority];
    const ctxMeta =
      moduleContextOptions.find((o) => o.value === ticket.moduleContext)?.label ||
      ticket.moduleContext;

    const lines = [
      `================================================================`,
      `FULL STACK DEVELOPER ACADEMY — SUPPORT TICKET ${ticket.id}`,
      `================================================================`,
      `${isEn ? 'Ticket ID' : 'ID Zgłoszenia'}:      ${ticket.id}`,
      `${isEn ? 'Created At' : 'Data utworzenia'}:   ${ticket.createdAt}`,
      `${isEn ? 'Department' : 'Dział wsparcia'}:    ${catMeta.label} (${catMeta.code})`,
      `${isEn ? 'Priority' : 'Priorytet'}:         ${prioMeta.label} (${prioMeta.slaNote})`,
      `${isEn ? 'Module Context' : 'Obszar platformy'}:  ${ctxMeta}`,
      `${isEn ? 'Sender Name' : 'Imię i nazwisko'}:   ${ticket.name}`,
      `${isEn ? 'Reply-To Email' : 'E-mail zwrotny'}:    ${ticket.email}`,
      `----------------------------------------------------------------`,
      `${isEn ? 'SUBJECT' : 'TEMAT'}: ${ticket.subject}`,
      `----------------------------------------------------------------`,
      ticket.message,
    ];

    if (ticket.diagnostics) {
      lines.push(
        `----------------------------------------------------------------`,
        `${isEn ? 'TECHNICAL DIAGNOSTICS' : 'DIAGNOSTYKA ŚRODOWISKA'}:`,
        ticket.diagnostics
      );
    }
    lines.push(`================================================================`);
    return lines.join('\n');
  };

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: 'landing' | 'knowledge_base' | 'guides' | 'about' | 'contact' | 'terms' | 'privacy'
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setActiveTab(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('zordonzordon1@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopyTicketPayload = async (ticket: SavedSupportTicket) => {
    try {
      await navigator.clipboard.writeText(formatTicketFullText(ticket));
      setCopiedTicketPayload(true);
      setTimeout(() => setCopiedTicketPayload(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadTicketTxt = (ticket: SavedSupportTicket) => {
    const content = formatTicketFullText(ticket);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ticket.id.toLowerCase()}-potwierdzenie.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteTicketFromHistory = (ticketId: string) => {
    const updated = ticketHistory.filter((t) => t.id !== ticketId);
    saveTicketsToStorage(updated);
    if (activeTicket?.id === ticketId) {
      setActiveTicket(null);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    const cleanName = contactName.trim();
    const cleanEmail = contactEmail.trim();
    const cleanSubject =
      contactSubject.trim() || categoryDefinitions[contactCategory].label;
    const cleanMessage = contactMessage.trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    if (cleanName.length < 2) {
      setContactError(
        isEn ? 'Enter your name (minimum 2 characters).' : 'Podaj swoje imię lub nazwisko (minimum 2 znaki).'
      );
      return;
    }
    if (!emailOk) {
      setContactError(
        isEn ? 'Enter a valid reply-to email address.' : 'Podaj poprawny adres e-mail do odpowiedzi.'
      );
      return;
    }
    if (cleanMessage.length < 10) {
      setContactError(
        isEn
          ? 'Describe your issue or question (minimum 10 characters).'
          : 'Opisz szczegółowo swoje zgłoszenie lub pytanie (minimum 10 znaków).'
      );
      return;
    }

    const now = new Date();
    const ticketNumber = String(1000 + ((now.getTime() % 8999) + ticketHistory.length * 17) % 8999).padStart(4, '0');
    const ticketId = `FSDA-${now.getFullYear()}-${ticketNumber}`;
    const timestamp = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    const newTicket: SavedSupportTicket = {
      id: ticketId,
      createdAt: timestamp,
      name: cleanName,
      email: cleanEmail,
      category: contactCategory,
      priority: contactPriority,
      moduleContext: contactModuleContext,
      subject: cleanSubject,
      message: cleanMessage,
      diagnostics: includeDiagnostics ? diagnosticSnapshot : undefined,
    };

    setActiveTicket(newTicket);
    saveTicketsToStorage([newTicket, ...ticketHistory.filter((t) => t.id !== newTicket.id)]);
  };

  const faqItems: Array<{
    id: string;
    category: SupportCategory;
    question: string;
    answer: string;
    actionLabel?: string;
    onAction?: () => void;
  }> = isEn
    ? [
        {
          id: 'faq-1',
          category: 'gdpr_privacy',
          question: 'How can I export my study data or permanently delete my account (GDPR)?',
          answer:
            'You can export your complete profile and progress to a JSON file or permanently delete your account immediately in the app under CV Builder & Backup → Danger Zone → Delete My Account, or by submitting a Priority GDPR request above.',
          actionLabel: 'Open CV Builder & Backup',
          onAction: () => setActiveTab('career'),
        },
        {
          id: 'faq-2',
          category: 'curriculum',
          question: 'How does Developer Career Simulator 1.0 work and how do I get promoted?',
          answer:
            'Developer Career Simulator 1.0 places you in a virtual software house. Mission 001 (Fix the Bug) is available for free. Passing all automated unit tests in the isolated sandbox adds the project to your portfolio and unlocks promotions from Intern Developer to Junior Developer and Junior Developer II.',
          actionLabel: 'Launch Developer Career 1.0',
          onAction: () => setActiveTab('developer_career'),
        },
        {
          id: 'faq-3',
          category: 'technical',
          question: 'My code in the 80% scaffold editor does not pass unit tests. How can I debug or reset it?',
          answer:
            'Check the automated test assertions panel below the editor for the exact expected vs. received values. You can use the 3-step progressive mentor hints or click the Reset button in the editor toolbar to restore the original 80% starter code.',
          actionLabel: 'Browse Open Knowledge Base',
          onAction: () => setActiveTab('knowledge_base'),
        },
        {
          id: 'faq-4',
          category: 'curriculum',
          question: 'How do I export a 3D world (.rbxlx) from FSDA Junior into Roblox Studio?',
          answer:
            'In the FSDA Junior & Roblox Studio zone (43 missions, including Module 7: Survive 99 Days in the Forest), complete the Luau coding mission and click "Download .rbxlx World" to open the generated 3D parts and scripts directly in Roblox Studio on Windows or macOS.',
          actionLabel: 'Open FSDA Junior · Roblox',
          onAction: () => setActiveTab('roblox_junior'),
        },
        {
          id: 'faq-5',
          category: 'account_pro',
          question: 'How is the Completion Certificate generated and verified?',
          answer:
            'Once you complete the curriculum modules and portfolio projects, open the Certificate view to generate your personalized diploma with a unique verification identifier ready for PDF printing and LinkedIn sharing.',
          actionLabel: 'Go to Certificate View',
          onAction: () => setActiveTab('certificate'),
        },
        {
          id: 'faq-6',
          category: 'technical',
          question: 'Can I read lessons and engineering guides without creating an account?',
          answer:
            'Yes. All 96 lessons in /baza-wiedzy and all 13 engineering guides in /poradniki are 100% open and accessible without logging in or providing a credit card.',
          actionLabel: 'Read 13 Engineering Guides',
          onAction: () => setActiveTab('guides'),
        },
      ]
    : [
        {
          id: 'faq-1',
          category: 'gdpr_privacy',
          question: 'Jak wyeksportować kopię postępów lub trwale usunąć konto (RODO / Apple 5.1.1(v))?',
          answer:
            'Pełny eksport profilu do pliku JSON oraz natychmiastowe, samoobsługowe usunięcie konta wraz z danymi w chmurze znajdziesz w zakładce Kreator CV & Backup → Strefa Niebezpieczna → Usuń moje konto. Możesz też wysłać zgłoszenie priorytetowe do Inspektora RODO w formularzu powyżej.',
          actionLabel: 'Otwórz Kreator CV & Backup',
          onAction: () => setActiveTab('career'),
        },
        {
          id: 'faq-2',
          category: 'curriculum',
          question: 'Jak działa Developer Career Simulator 1.0 i jak zdobyć awans na Junior Developera?',
          answer:
            'W trybie Developer Career Simulator 1.0 wykonujesz realistyczne zlecenia dla wirtualnych klientów. Pierwsze zlecenie (Mission 001 — Fix the Bug) jest bezpłatne. Po zaliczeniu wszystkich automatycznych testów jednostkowych Twoje rozwiązanie trafia do portfolio i odblokowuje kolejne rangi (Intern → Junior → Junior II).',
          actionLabel: 'Otwórz Developer Career 1.0',
          onAction: () => setActiveTab('developer_career'),
        },
        {
          id: 'faq-3',
          category: 'technical',
          question: 'Mój kod w edytorze 80% nie przechodzi testów jednostkowych — jak go zdiagnozować?',
          answer:
            'Sprawdź sekcję wyników testów pod edytorem, która pokazuje dokładną wartość oczekiwaną oraz zwróconą przez Twoją funkcję. Skorzystaj ze stopniowanych podpowiedzi (1–3) lub przywróć początkowy szkielet 80% przyciskiem Reset w pasku narzędzi edytora.',
          actionLabel: 'Przejdź do Bazy Wiedzy (96 lekcji)',
          onAction: () => setActiveTab('knowledge_base'),
        },
        {
          id: 'faq-4',
          category: 'curriculum',
          question: 'Jak wyeksportować gotowy świat 3D (.rbxlx) z kursu dla dzieci do Roblox Studio?',
          answer:
            'W Strefie Junior & Roblox Studio (7 modułów, 43 misje, w tym nowy moduł survivalowy „Przetrwać 99 Dni w Lesie”) po ukończeniu skryptu Luau kliknij przycisk pobierania pliku .rbxlx. Pobrany plik otworzysz bezpośrednio w darmowym programie Roblox Studio na PC lub Mac.',
          actionLabel: 'Otwórz Strefę Junior · Roblox',
          onAction: () => setActiveTab('roblox_junior'),
        },
        {
          id: 'faq-5',
          category: 'account_pro',
          question: 'Jak wygenerować imienny Certyfikat Ukończenia Kursu z identyfikatorem?',
          answer:
            'Po zaliczeniu wymaganych modułów i projektów przejdź do sekcji Certyfikat w panelu bocznym. System automatycznie wygeneruje imienny dyplom z unikalnym numerem weryfikacyjnym, gotowy do druku PDF lub dodania do profilu LinkedIn.',
          actionLabel: 'Otwórz widok Certyfikatu',
          onAction: () => setActiveTab('certificate'),
        },
        {
          id: 'faq-6',
          category: 'technical',
          question: 'Czy mogę korzystać z lekcji i poradników eksperckich bez zakładania konta?',
          answer:
            'Tak. Wszystkie 96 lekcji w Otwartej Bazie Wiedzy (/baza-wiedzy) oraz 13 Poradników Eksperckich (/poradniki) jest dostępnych publicznie za 0 zł bez konieczności logowania.',
          actionLabel: 'Czytaj 13 Poradników Eksperckich',
          onAction: () => setActiveTab('guides'),
        },
      ];

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return faqItems.filter((item) => {
      if (faqFilter !== 'all' && item.category !== faqFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [faqItems, faqQuery, faqFilter]);

  return (
    <div className="min-h-screen bg-[#06080E] text-[#F8FAFC] selection:bg-indigo-600 selection:text-white">
      <PublicHeader onOpenAuthModal={onOpenAuthModal} activeTab={page} />

      <div
        className={`mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-10 ${
          page === 'contact' ? 'max-w-6xl' : 'max-w-4xl'
        }`}
      >
        {page === 'about' && (
          <article className="space-y-8">
            <header className="space-y-3 border-b border-white/[0.08] pb-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
                <Users className="h-4 w-4" />
                <span>{isEn ? 'About Academy & Editorial Methodology' : 'O Akademii i Metodyce Redakcyjnej'}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
                {isEn
                  ? 'Full Stack Developer Academy — bilingual hands-on engineering education'
                  : 'Full Stack Developer Academy — edukacja programistyczna w języku polskim'}
              </h1>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                {isEn
                  ? 'Full Stack Developer Academy was created as an open educational platform pairing an accessible computer-science knowledge base with an interactive coding workspace directly in your browser.'
                  : 'Full Stack Developer Academy powstała jako otwarta polska platforma łącząca przystępną bazę wiedzy programistycznej z interaktywnym warsztatem kodu w przeglądarce.'}
              </p>
            </header>

            <section className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                {isEn ? 'Our teaching methodology' : 'Nasza metodyka nauczania'}
              </h2>
              <p>{isEn ? 'The Full Stack Developer Academy editorial team prepares these materials. Predict the result, run the example and change one value. Compare your results with the expected output in each Polish guide.' : 'Materiały opracowuje redakcja Full Stack Developer Academy. W lekcji najpierw przeczytaj przykład i przewidź wynik. Potem uruchom kod, zmień jedną wartość i porównaj oba rezultaty. W poradnikach znajdziesz zadania z opisem środowiska oraz wynikiem do samodzielnego sprawdzenia.'}</p>
              <p>{isEn ? 'To report an issue, include the lesson URL, runtime version and expected and actual output. Remove secrets first.' : 'Jeśli przykład działa inaczej, podaj w zgłoszeniu adres lekcji, wersję przeglądarki lub środowiska oraz wynik oczekiwany i otrzymany. Usuń z kodu hasła i klucze.'} <a href="/kontakt" className="underline text-indigo-300">{isEn ? 'Report an issue' : 'Zgłoś błąd'}</a></p>
              <p>
                {isEn ? (
                  <>
                    Instead of opening with intimidating academic jargon, each of the{' '}
                    <strong className="text-white">{allLessons.length} lessons</strong> across{' '}
                    <strong className="text-white">{allModules.length} modules</strong> unfolds in three steps:
                    an everyday life analogy clarifying the idea, clear syntax explanations with annotated code and a glossary,
                    and a hands-on exercise backed by an 80% pre-built scaffold.
                  </>
                ) : (
                  <>
                    Zamiast zaczynać od skomplikowanych definicji akademickich, każda z{' '}
                    <strong className="text-white">{allLessons.length} lekcji</strong> w{' '}
                    <strong className="text-white">{allModules.length} modułach</strong> prowadzona jest
                    w trzech krokach: najpierw codzienna analogia wyjaśniająca koncepcję, następnie
                    czytelne omówienie składni z przykładami kodu oraz słowniczek, a na końcu zadanie
                    praktyczne oparte o gotowy w 80% szkielet projektu.
                  </>
                )}
              </p>
              <p>
                {isEn ? (
                  <>
                    All theoretical guides and code walkthroughs are publicly readable in the{' '}
                    <a
                      href="/baza-wiedzy"
                      onClick={(e) => handleLink(e, 'knowledge_base')}
                      className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                    >
                      Open Knowledge Base
                    </a>{' '}
                    without creating an account. Registration simply unlocks saving your personal progress, code solutions, spaced-repetition flashcards, and completion certificates.
                  </>
                ) : (
                  <>
                    Wszystkie materiały teoretyczne i przykłady kodu są dostępne publicznie w{' '}
                    <a
                      href="/baza-wiedzy"
                      onClick={(e) => handleLink(e, 'knowledge_base')}
                      className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                    >
                      Otwartej Bazie Wiedzy
                    </a>{' '}
                    bez konieczności zakładania konta. Rejestracja służy wyłącznie do zapisywania
                    własnych postępów, rozwiązań zadań, fiszek powtórkowych oraz certyfikatów ukończenia.
                  </>
                )}
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                {isEn ? 'Curriculum coverage' : 'Zakres merytoryczny programu'}
              </h2>
              <p>
                {isEn
                  ? 'The curriculum spans the complete modern web engineering lifecycle: HTML5 and WCAG accessibility, CSS Grid, Flexbox & Tailwind CSS, JavaScript ES2025, TypeScript, React 19, Node.js & Express backends, relational SQL & PostgreSQL databases, AppSec (OWASP, JWT), automated testing, and Docker + CI/CD deployment.'
                  : 'Program obejmuje kompletną ścieżkę współczesnego tworzenia aplikacji webowych: HTML5 i dostępność WCAG, CSS Grid, Flexbox i Tailwind CSS, JavaScript ES2025, TypeScript, React 19, backend w Node.js i Express, relacyjne bazy danych SQL i PostgreSQL, bezpieczeństwo aplikacji (OWASP, JWT), testy automatyczne oraz Docker i CI/CD.'}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="/poradniki"
                  onClick={(e) => handleLink(e, 'guides')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
                >
                  <span>{isEn ? 'Read Engineering Guides' : 'Czytaj Poradniki Eksperckie'}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/baza-wiedzy"
                  onClick={(e) => handleLink(e, 'knowledge_base')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#CBD5E1] border border-white/15 hover:border-white/30 rounded-xl transition-colors"
                >
                  <span>{isEn ? `Browse all ${allLessons.length} lessons` : `Przeglądaj wszystkie ${allLessons.length} lekcji`}</span>
                </a>
                <a
                  href="/kontakt"
                  onClick={(e) => handleLink(e, 'contact')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#CBD5E1] border border-white/15 hover:border-white/30 rounded-xl transition-colors"
                >
                  {isEn ? 'Contact us' : 'Skontaktuj się z nami'}
                </a>
              </div>
            </section>
          </article>
        )}

        {page === 'contact' && (
          <article className="space-y-12">
            {/* Hero Header */}
            <header className="space-y-4 border-b border-white/[0.08] pb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="font-semibold text-indigo-400">
                  {isEn ? 'Support & Help Center' : 'Centrum Wsparcia i Kontaktu'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">SLA &lt; 24h</span>
                <span aria-hidden="true">·</span>
                <span>{isEn ? 'Mon–Fri 09:00–18:00 CET' : 'Pon–Pt 09:00–18:00 CET'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">fsda.tech/kontakt</span>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <h1
                    className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F8FAFC] tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {isEn
                      ? 'Technical Support, Curriculum Desk & GDPR Operations'
                      : 'Wsparcie Techniczne, Redakcja Kursu i Obsługa Zgłoszeń'}
                  </h1>
                  <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                    {isEn
                      ? 'Select a dedicated department below, generate a structured support ticket with optional environment diagnostics, or use our self-service troubleshooting base.'
                      : 'Wybierz właściwy dział tematyczny, wygeneruj ustrukturyzowane zgłoszenie z numerem referencyjnym i diagnostyką środowiska lub skorzystaj z bazy szybkiej samopomocy.'}
                  </p>
                </div>

                {/* Direct Email Dispatch Card */}
                <div className="rounded-xl border border-white/10 bg-[#0B101B] px-5 py-4 shrink-0 space-y-2">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#94A3B8]">
                    <span>{isEn ? 'Direct Support Dispatch' : 'Bezpośrednia skrzynka wsparcia'}</span>
                    <span className="font-mono tabular-nums text-emerald-400">
                      {isEn ? 'Active · 24/7 Intake' : 'Aktywna · Przyjmowanie 24/7'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href="mailto:zordonzordon1@gmail.com"
                      className="font-mono text-sm sm:text-base font-bold text-[#F8FAFC] hover:text-indigo-400 transition-colors"
                    >
                      zordonzordon1@gmail.com
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#CBD5E1] hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">{isEn ? 'Copied' : 'Skopiowano'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isEn ? 'Copy' : 'Kopiuj'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* Department Routing Strip */}
            <section aria-label={isEn ? 'Support Departments' : 'Działy wsparcia'} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '01. Choose a Support Department' : '01. Wybierz dział wsparcia'}
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  {isEn
                    ? 'Selecting a department automatically configures your ticket routing and SLA priority.'
                    : 'Wybór działu automatycznie dopasowuje priorytet SLA oraz kontekst formularza zgłoszeniowego.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {(Object.keys(categoryDefinitions) as SupportCategory[]).map((catKey) => {
                  const dept = categoryDefinitions[catKey];
                  const isSelected = contactCategory === catKey;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => {
                        setContactCategory(catKey);
                        if (catKey === 'gdpr_privacy') {
                          setContactPriority('urgent');
                          setContactModuleContext('account_gdpr');
                        } else if (catKey === 'account_pro') {
                          setContactModuleContext('projects_cert');
                        } else if (catKey === 'curriculum') {
                          setContactModuleContext('curriculum_15');
                        }
                        if (activeTicket) setActiveTicket(null);
                      }}
                      className={`text-left rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-950/35 border-indigo-500/70 text-[#F8FAFC]'
                          : 'bg-[#0B101B] border-white/10 hover:border-white/25 text-[#CBD5E1]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#94A3B8]">
                          <span className={isSelected ? 'text-indigo-300 font-bold' : ''}>{dept.code}</span>
                          <span>·</span>
                          <span className={catKey === 'gdpr_privacy' ? 'text-amber-300' : 'text-emerald-400'}>
                            {dept.sla}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#F8FAFC] leading-snug">
                          {dept.label}
                        </h3>
                        <p className="text-xs text-[#94A3B8] leading-relaxed">
                          {dept.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold">
                        <span className={isSelected ? 'text-indigo-300' : 'text-[#94A3B8]'}>
                          {isSelected
                            ? isEn
                              ? 'Selected department'
                              : 'Wybrany dział'
                            : isEn
                            ? 'Select department'
                            : 'Wybierz dział'}
                        </span>
                        <ArrowRight className={`h-3.5 w-3.5 ${isSelected ? 'text-indigo-400' : 'text-[#64748B]'}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Main 2-Column Workspace: Left = Ticket Builder, Right = SLA / Direct Channels / Local Ticket Log */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (7 cols): Structured Support Ticket Form */}
              <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.08] pb-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                      {isEn ? '02. Submit a Support Ticket' : '02. Formularz Zgłoszenia Technicznego'}
                    </h2>
                    <p className="text-xs text-[#94A3B8] mt-1">
                      <span>{categoryDefinitions[contactCategory].label}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono tabular-nums">{categoryDefinitions[contactCategory].code}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono tabular-nums">{categoryDefinitions[contactCategory].sla}</span>
                    </p>
                  </div>
                  {isAuthenticated && (
                    <span className="text-xs font-mono text-emerald-400 shrink-0">
                      {isEn ? 'Signed-in student profile linked' : 'Powiązano z kontem kursanta'}
                    </span>
                  )}
                </div>

                {activeTicket ? (
                  <div className="space-y-6">
                    <div className="space-y-2 border-b border-white/[0.08] pb-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
                          <CheckCircle2 className="h-5 w-5 shrink-0" />
                          <span>
                            {isEn
                              ? 'Support ticket prepared and logged'
                              : 'Zgłoszenie zostało wygenerowane i zapisane'}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-indigo-300 tabular-nums">
                          {activeTicket.id}
                        </span>
                      </div>
                      <p className="text-sm text-[#CBD5E1] leading-relaxed">
                        {isEn ? (
                          <>
                            Your ticket <strong className="font-mono text-white">{activeTicket.id}</strong> is ready.
                            Dispatch it directly via your email client to{' '}
                            <strong className="text-white">zordonzordon1@gmail.com</strong> or copy the formatted
                            payload below if you use browser webmail.
                          </>
                        ) : (
                          <>
                            Twoje zgłoszenie o numerze referencyjnym{' '}
                            <strong className="font-mono text-white">{activeTicket.id}</strong> jest gotowe. Wyślij je
                            jednym kliknięciem na adres{' '}
                            <strong className="text-white">zordonzordon1@gmail.com</strong> lub skopiuj pełną treść
                            zgłoszenia do schowka (np. dla poczty Gmail w przeglądarce).
                          </>
                        )}
                      </p>
                    </div>

                    {/* Ticket Summary Metadata */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border-b border-white/[0.08] pb-5">
                      <div>
                        <span className="block text-[#94A3B8]">{isEn ? 'Reference ID' : 'Numer zgłoszenia'}</span>
                        <strong className="font-mono text-sm text-white tabular-nums">{activeTicket.id}</strong>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">{isEn ? 'Department & Priority' : 'Dział i priorytet'}</span>
                        <strong className="text-white">
                          {categoryDefinitions[activeTicket.category].code} · {priorityDefinitions[activeTicket.priority].label}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">{isEn ? 'Reply-To Address' : 'Adres zwrotny'}</span>
                        <strong className="font-mono text-white break-all">{activeTicket.email}</strong>
                      </div>
                    </div>

                    {/* Formatted Payload Preview */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                        <span className="font-semibold">
                          {isEn ? 'Formatted ticket payload' : 'Pełna treść wygenerowanego zgłoszenia'}
                        </span>
                        <span className="font-mono tabular-nums">{activeTicket.createdAt}</span>
                      </div>
                      <pre className="rounded-xl border border-white/10 bg-[#060911] p-4 text-xs font-mono text-[#CBD5E1] overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                        {formatTicketFullText(activeTicket)}
                      </pre>
                    </div>

                    {/* Primary Dispatch Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={`mailto:zordonzordon1@gmail.com?subject=${encodeURIComponent(
                          `[${activeTicket.id}] [${categoryDefinitions[activeTicket.category].code}] ${activeTicket.subject}`
                        )}&body=${encodeURIComponent(formatTicketFullText(activeTicket))}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors whitespace-nowrap shrink-0"
                      >
                        <Mail className="h-4 w-4" />
                        <span>{isEn ? 'Open Email Client & Send' : 'Otwórz program pocztowy i wyślij'}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyTicketPayload(activeTicket)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedTicketPayload ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-400" />
                            <span className="text-emerald-300">
                              {isEn ? 'Copied to clipboard' : 'Skopiowano do schowka'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>{isEn ? 'Copy full ticket' : 'Kopiuj treść zgłoszenia'}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadTicketTxt(activeTicket)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#CBD5E1] hover:text-white border border-white/15 hover:border-white/30 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        <span>{isEn ? 'Download .TXT receipt' : 'Pobierz potwierdzenie (.TXT)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTicket(null)}
                        className="px-3 py-2 text-xs font-semibold text-[#94A3B8] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isEn ? 'Edit or create new ticket' : 'Edytuj lub utwórz nowe zgłoszenie'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                    {/* Name & Email Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-name" className="block text-xs font-semibold text-[#CBD5E1]">
                          {isEn ? 'Full name or nickname' : 'Imię i nazwisko lub nick'}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={isEn ? 'e.g., Alex Morgan' : 'np. Jan Kowalski'}
                          className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="contact-email" className="block text-xs font-semibold text-[#CBD5E1]">
                          {isEn ? 'Reply-to email address' : 'Adres e-mail do odpowiedzi'}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder={isEn ? 'e.g., alex@example.com' : 'np. jan@domena.pl'}
                          className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Priority Selector (Segmented Control) */}
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-[#CBD5E1]">
                        {isEn ? 'Urgency & SLA Priority' : 'Priorytet zgłoszenia (SLA)'}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 rounded-xl bg-[#060911] border border-white/10">
                        {(Object.keys(priorityDefinitions) as SupportPriority[]).map((prioKey) => {
                          const p = priorityDefinitions[prioKey];
                          const isAct = contactPriority === prioKey;
                          return (
                            <button
                              key={prioKey}
                              type="button"
                              onClick={() => setContactPriority(prioKey)}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                                isAct
                                  ? 'bg-indigo-600 text-white'
                                  : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                              }`}
                            >
                              <span className="truncate">{p.label}</span>
                              <span
                                className={`font-mono text-[11px] tabular-nums shrink-0 ${
                                  isAct ? 'text-indigo-100' : 'text-[#64748B]'
                                }`}
                              >
                                {p.slaNote}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Module / Feature Context & Subject */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-context" className="block text-xs font-semibold text-[#CBD5E1]">
                          {isEn ? 'Platform area / module' : 'Dotyczy modułu / obszaru platformy'}
                        </label>
                        <select
                          id="contact-context"
                          value={contactModuleContext}
                          onChange={(e) => setContactModuleContext(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                        >
                          {moduleContextOptions.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-[#0B101B] text-[#F8FAFC]">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#CBD5E1]">
                          {isEn ? 'Subject' : 'Temat zgłoszenia'}
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          value={contactSubject}
                          onChange={(e) => setContactSubject(e.target.value)}
                          placeholder={categoryDefinitions[contactCategory].defaultSubjectPlaceholder}
                          className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Detailed Message Textarea */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor="contact-message" className="font-semibold text-[#CBD5E1]">
                          {isEn
                            ? 'Detailed description (steps to reproduce, lesson ID, or inquiry)'
                            : 'Szczegółowy opis (kroki odtworzenia problemu, numer lekcji lub treść pytania)'}
                        </label>
                        <span className="font-mono text-[#94A3B8] tabular-nums">
                          {contactMessage.trim().length} / 2000
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        rows={5}
                        maxLength={2000}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={
                          isEn
                            ? 'Describe what happened, what you expected, or what assistance you need...'
                            : 'Opisz dokładnie swoje pytanie, oczekiwane zachowanie kodu lub dyspozycję dotyczącą konta...'
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-indigo-500 focus:outline-none leading-relaxed"
                      />
                    </div>

                    {/* Technical Diagnostics Toggle */}
                    <div className="rounded-xl border border-white/10 bg-[#060911] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex items-center gap-2.5 text-xs font-medium text-[#CBD5E1] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={includeDiagnostics}
                            onChange={(e) => setIncludeDiagnostics(e.target.checked)}
                            className="h-4 w-4 rounded border-white/20 bg-[#0B101B] text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>
                            {isEn
                              ? 'Attach technical environment diagnostics (recommended for bug reports)'
                              : 'Dołącz automatyczną diagnostykę środowiska (zalecane przy zgłoszeniach technicznych)'}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowDiagnosticsPreview((prev) => !prev)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Terminal className="h-3.5 w-3.5" />
                          <span>{showDiagnosticsPreview ? (isEn ? 'Hide' : 'Ukryj') : (isEn ? 'Preview' : 'Podgląd')}</span>
                        </button>
                      </div>
                      {showDiagnosticsPreview && (
                        <pre className="pt-2 border-t border-white/[0.08] text-[11px] font-mono text-[#94A3B8] whitespace-pre-wrap leading-relaxed">
                          {diagnosticSnapshot}
                        </pre>
                      )}
                    </div>

                    {contactError && (
                      <p role="alert" className="text-xs font-semibold text-rose-400">
                        {contactError}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-[#94A3B8]">
                        {isEn
                          ? 'Generates an official reference number and prepares your message for dispatch.'
                          : 'Generuje numer referencyjny zgłoszenia i przygotowuje wiadomość do wysyłki.'}
                      </p>
                      <button
                        type="submit"
                        className="py-3 px-6 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isEn ? 'Generate Support Ticket →' : 'Wygeneruj Zgłoszenie Supportowe →'}
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* Right Column (5 cols): SLA Standards & Escalation Info + Local Ticket History */}
              <div className="lg:col-span-5 space-y-6">
                {/* Support Operations & SLA Card */}
                <section className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                    <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                      {isEn ? 'Service Level & Escalation' : 'Standardy Obsługi (SLA) i Dane'}
                    </h2>
                    <Clock className="h-4 w-4 text-indigo-400 shrink-0" />
                  </div>

                  <div className="divide-y divide-white/[0.08] text-xs">
                    <div className="py-3 first:pt-0 flex items-center justify-between gap-4">
                      <div>
                        <strong className="block text-[#F8FAFC]">
                          {isEn ? 'Critical & GDPR Requests' : 'Zgłoszenia RODO i Dostęp do Konta'}
                        </strong>
                        <span className="text-[#94A3B8]">
                          {isEn ? 'Account deletion, data export, auth lockouts' : 'Usunięcie konta, eksport danych, blokada logowania'}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">&lt; 12h</span>
                    </div>

                    <div className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <strong className="block text-[#F8FAFC]">
                          {isEn ? 'Technical & PRO Support' : 'Wsparcie Techniczne i Pakiet PRO'}
                        </strong>
                        <span className="text-[#94A3B8]">
                          {isEn ? 'IDE sandbox, 7 simulators, mobile iOS/Android' : 'Edytor kodu, 7 symulatorów, aplikacja iOS/Android'}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">&lt; 24h</span>
                    </div>

                    <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
                      <div>
                        <strong className="block text-[#F8FAFC]">
                          {isEn ? 'Curriculum & Code Review' : 'Konsultacje Merytoryczne i Kurs'}
                        </strong>
                        <span className="text-[#94A3B8]">
                          {isEn ? '96 lessons, Developer Career 1.0, Roblox Junior' : '96 lekcji, Developer Career 1.0, Strefa Junior'}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-indigo-300 tabular-nums shrink-0">24–48h</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] space-y-2 text-xs text-[#94A3B8]">
                    <div className="flex items-center justify-between">
                      <span>{isEn ? 'Operator & Editorial Desk:' : 'Administrator i Redakcja:'}</span>
                      <strong className="text-[#F8FAFC]">Full Stack Developer Academy</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{isEn ? 'Official Support Email:' : 'Oficjalny e-mail wsparcia:'}</span>
                      <a
                        href="mailto:zordonzordon1@gmail.com"
                        className="font-mono text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                      >
                        zordonzordon1@gmail.com
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{isEn ? 'App Store / Google Play ID:' : 'Identyfikator mobilny:'}</span>
                      <span className="font-mono text-[#CBD5E1]">com.fullstackacademy.app</span>
                    </div>
                  </div>
                </section>

                {/* Persistent Local Ticket History */}
                <section className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                        {isEn ? 'Your Recent Tickets' : 'Historia Twoich Zgłoszeń'}
                      </h2>
                      <p className="text-xs text-[#94A3B8]">
                        {isEn
                          ? 'Saved locally in your browser for quick reference.'
                          : 'Zapisane lokalnie w przeglądarce do szybkiego podglądu.'}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                      {ticketHistory.length} {isEn ? 'logged' : 'zgłoszeń'}
                    </span>
                  </div>

                  {ticketHistory.length === 0 ? (
                    <div className="py-6 text-center space-y-2">
                      <p className="text-xs text-[#94A3B8]">
                        {isEn
                          ? 'You have no saved support tickets in this browser yet.'
                          : 'Brak zapisanych zgłoszeń w tej przeglądarce.'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {isEn
                          ? 'Complete the form on the left to generate a trackable reference ID.'
                          : 'Wypełnij formularz po lewej stronie, aby wygenerować zgłoszenie z numerem ID.'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.08] max-h-80 overflow-y-auto pr-1">
                      {ticketHistory.map((item) => (
                        <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => setActiveTicket(item)}
                              className="font-mono font-bold text-indigo-400 hover:text-indigo-300 tabular-nums cursor-pointer"
                            >
                              {item.id}
                            </button>
                            <div className="flex items-center gap-2 text-[11px] text-[#94A3B8] font-mono tabular-nums">
                              <span>{categoryDefinitions[item.category]?.code || 'SUP'}</span>
                              <span>·</span>
                              <span>{item.createdAt.slice(0, 10)}</span>
                            </div>
                          </div>
                          <p className="text-xs font-semibold text-[#F8FAFC] truncate">{item.subject}</p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setActiveTicket(item)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#CBD5E1] hover:text-white cursor-pointer"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>{isEn ? 'Open & Send' : 'Podgląd i wysyłka'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTicketFromHistory(item.id)}
                              aria-label={isEn ? `Delete ticket ${item.id}` : `Usuń zgłoszenie ${item.id}`}
                              className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-rose-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{isEn ? 'Remove' : 'Usuń'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>

            {/* Section 03: Interactive Self-Service Troubleshooting & FAQ */}
            <section className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
                    <HelpCircle className="h-4 w-4" />
                    <span>{isEn ? 'Instant Self-Service' : 'Baza Szybkiej Samopomocy'}</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                    {isEn
                      ? '03. Frequently Asked Questions & Quick Diagnostics'
                      : '03. Najczęstsze pytania i natychmiastowe rozwiązania'}
                  </h2>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={faqQuery}
                    onChange={(e) => setFaqQuery(e.target.value)}
                    placeholder={isEn ? 'Search answers (e.g. GDPR, Roblox)...' : 'Szukaj odpowiedzi (np. RODO, Roblox)...'}
                    className="w-full rounded-xl border border-white/15 bg-[#060911] pl-9 pr-3.5 py-2 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Functional Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#060911] border border-white/10 w-fit">
                {(
                  [
                    { id: 'all', label: isEn ? 'All topics' : 'Wszystkie tematy' },
                    { id: 'technical', label: isEn ? 'Technical & IDE' : 'Techniczne & IDE' },
                    { id: 'curriculum', label: isEn ? 'Career 1.0 & Roblox' : 'Career 1.0 & Roblox' },
                    { id: 'account_pro', label: isEn ? 'Account & Diploma' : 'Konto & Certyfikat' },
                    { id: 'gdpr_privacy', label: isEn ? 'GDPR & Privacy' : 'RODO & Prywatność' },
                  ] as const
                ).map((tab) => {
                  const isAct = faqFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFaqFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isAct
                          ? 'bg-indigo-600 text-white'
                          : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* FAQ Accordion List */}
              {filteredFaqs.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#94A3B8]">
                  {isEn
                    ? 'No matching topics found. Submit a custom ticket using the form above.'
                    : 'Nie znaleziono pasujących tematów. Wyślij indywidualne zgłoszenie za pomocą formularza powyżej.'}
                </div>
              ) : (
                <div className="divide-y divide-white/[0.08]">
                  {filteredFaqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    const catMeta = categoryDefinitions[faq.category];
                    return (
                      <div key={faq.id} className="py-4 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                        >
                          <div className="space-y-1">
                            <div className="text-[11px] font-mono text-[#94A3B8]">
                              <span>{catMeta.code}</span>
                              <span className="mx-1.5">·</span>
                              <span>{catMeta.label}</span>
                            </div>
                            <h3 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC] group-hover:text-indigo-300 transition-colors">
                              {faq.question}
                            </h3>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-indigo-400 shrink-0" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#64748B] group-hover:text-white shrink-0" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="mt-3 space-y-3 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                            <p>{faq.answer}</p>
                            {faq.actionLabel && faq.onAction && (
                              <div>
                                <button
                                  type="button"
                                  onClick={faq.onAction}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline underline-offset-4 cursor-pointer"
                                >
                                  <span>{faq.actionLabel}</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </article>
        )}

        {page === 'terms' && (
          <article className="space-y-8">
            <header className="space-y-3 border-b border-white/[0.08] pb-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
                <FileText className="h-4 w-4" />
                <span>{isEn ? 'Legal Documentation' : 'Dokumentacja Prawna'}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
                {isEn
                  ? 'Terms of Service — Full Stack Developer Academy'
                  : 'Regulamin serwisu Full Stack Developer Academy'}
              </h1>
              <p className="text-xs text-[#94A3B8]">
                {isEn ? 'Last updated: November 14, 2026' : 'Ostatnia aktualizacja: 14 listopada 2026 r.'}
              </p>
            </header>

            <div className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-6 text-sm text-[#CBD5E1] leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '1. General provisions' : '1. Postanowienia ogólne'}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      The website available at <strong className="text-white">fsda.tech</strong> and
                      its companion educational application provide web engineering lessons and an interactive
                      browser practice environment. The service is owned and operated by Full Stack Developer
                      Academy (contact:{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      ).
                    </>
                  ) : (
                    <>
                      Serwis internetowy dostępny pod adresem{' '}
                      <strong className="text-white">fsda.tech</strong> oraz powiązana aplikacja
                      edukacyjna udostępniają materiały szkoleniowe z zakresu programowania webowego oraz
                      interaktywne środowisko ćwiczeniowe. Właścicielem i administratorem serwisu jest
                      Full Stack Developer Academy (kontakt:{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      ).
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '2. Free access and student accounts' : '2. Dostęp bezpłatny i konta użytkowników'}
                </h2>
                <p>
                  {isEn
                    ? 'The Open Knowledge Base and Engineering Guides are free and require no login. Creating a free student account enables cloud progress sync, the live code editor, 7 simulators (including Developer Career Simulator 1.0), 12 hands-on projects, GitHub sync, and verified completion certificates — free access is supported by Google AdSense.'
                    : 'Otwarta Baza Wiedzy oraz Poradniki Eksperckie są dostępne bez logowania i bezpłatnie. Założenie bezpłatnego konta kursanta umożliwia zapis postępów w chmurze, korzystanie z edytora kodu, 7 symulatorów (w tym Developer Career Simulator 1.0), 12 projektów praktycznych, integracji GitHub oraz uzyskanie certyfikatu ukończenia.'}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '3. Intellectual property' : '3. Prawa autorskie'}
                </h2>
                <p>
                  {isEn
                    ? 'Lesson guides, project specifications, graphics, and platform architecture are protected by copyright law. Learners may reuse code snippets from lessons for self-study and personal portfolio projects. Bulk scraping and commercial resale of the curriculum without prior written consent are prohibited.'
                    : 'Treści lekcji, opisy projektów, grafiki oraz układ platformy podlegają ochronie prawnej. Użytkownicy mogą wykorzystywać fragmenty kodu z lekcji do własnej nauki i własnych projektów portfolio. Zabronione jest masowe kopiowanie i dalsze komercyjne odsprzedawanie całego kursu bez zgody administratora.'}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '4. Account deletion and support' : '4. Usunięcie konta i reklamacje'}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      You may discontinue using the service at any time and request permanent deletion of your
                      account and study history by writing to{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      Użytkownik ma prawo w każdej chwili zrezygnować z korzystania z serwisu i zażądać
                      trwałego usunięcia swojego konta wraz z postępami, wysyłając wiadomość na adres{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  )}
                </p>
              </section>
            </div>
          </article>
        )}

        {page === 'privacy' && (
          <article className="space-y-8">
            <header className="space-y-3 border-b border-white/[0.08] pb-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {isEn
                    ? 'Personal Data Protection · GDPR & Google AdSense'
                    : 'Ochrona Danych Osobowych · RODO & Google AdSense'}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
                {isEn ? 'Privacy & Cookie Policy' : 'Polityka Prywatności i Plików Cookie'}
              </h1>
              <p className="text-xs text-[#94A3B8]">
                {isEn ? 'Last updated: November 14, 2026' : 'Ostatnia aktualizacja: 14 listopada 2026 r.'}
              </p>
            </header>

            <div className="rounded-2xl border border-white/10 bg-[#0B101B] p-6 sm:p-8 space-y-6 text-sm text-[#CBD5E1] leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '1. Data controller' : '1. Administrator danych'}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      The data controller for Full Stack Developer Academy (fsda.tech) is the
                      platform creator, reachable via email at{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      Administratorem serwisu Full Stack Developer Academy (fsda.tech) jest
                      twórca platformy, dostępny pod adresem e-mail:{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  )}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '2. Data processed and purpose' : '2. Jakie dane przetwarzamy i po co'}
                </h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    {isEn ? (
                      <>
                        <strong>Browsing without an account:</strong> The Open Knowledge Base requires no registration. Browser local storage (<code>localStorage</code>) only stores your UI preferences (theme, language) and cookie consent choice.
                      </>
                    ) : (
                      <>
                        <strong>Przeglądanie bez konta:</strong> Otwarta Baza Wiedzy dostępna jest bez
                        rejestracji. W pamięci lokalnej przeglądarki (<code>localStorage</code>) mogą
                        być zapisywane jedynie Twoje ustawienia interfejsu oraz wybór dotyczący zgody na
                        pliki cookie.
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>Student account (Firebase Authentication & Firestore):</strong> Upon voluntary sign-in (email or Google OAuth), we store your display name, email, completed lessons, XP points, and saved solutions to enable cross-device sync and personalized certificates.
                      </>
                    ) : (
                      <>
                        <strong>Konto kursanta (Firebase Authentication i Firestore):</strong> Po
                        dobrowolnym zalogowaniu (e-mail lub logowanie Google OAuth) zapisujemy imię,
                        adres e-mail, postępy ukończonych lekcji, punkty XP oraz napisane rozwiązania,
                        aby umożliwić synchronizację nauki między urządzeniami i wygenerowanie imiennego
                        certyfikatu.
                      </>
                    )}
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn
                    ? '3. Google AdSense advertising & third-party cookies'
                    : '3. Reklamy Google AdSense i pliki cookie dostawców zewnętrznych'}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      To sustain free access to learning materials, the platform may display advertisements via{' '}
                      <strong>Google AdSense</strong> (provider: Google Ireland Limited).
                    </>
                  ) : (
                    <>
                      Aby utrzymywać bezpłatny dostęp do materiałów edukacyjnych, serwis może korzystać z
                      usługi reklamowej <strong>Google AdSense</strong> (dostawca: Google Ireland Limited).
                    </>
                  )}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    {isEn
                      ? 'Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites.'
                      : 'Dostawcy zewnętrzni, w tym Google, używają plików cookie do wyświetlania reklam w oparciu o wcześniejsze odwiedziny użytkownika w tym lub w innych serwisach internetowych.'}
                  </li>
                  <li>
                    {isEn
                      ? 'Google’s use of advertising cookies enables it and its partners to serve personalized or non-personalized ads to learners.'
                      : 'Użycie przez Google plików cookie reklamowych umożliwia firmie Google i jej partnerom wyświetlanie użytkownikom spersonalizowanych lub niespersonalizowanych reklam.'}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        Users may opt out of personalized advertising anytime in{' '}
                        <a
                          href="https://www.google.com/settings/ads"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 underline"
                        >
                          Google Ads Settings
                        </a>{' '}
                        or via{' '}
                        <a
                          href="https://www.aboutads.info/choices/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 underline"
                        >
                          aboutads.info
                        </a>
                        , or update browser cookie permissions.
                      </>
                    ) : (
                      <>
                        Użytkownicy mogą w każdej chwili wyłączyć personalizację reklam w{' '}
                        <a
                          href="https://www.google.com/settings/ads"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 underline"
                        >
                          Ustawieniach reklam Google
                        </a>{' '}
                        lub na stronie{' '}
                        <a
                          href="https://www.aboutads.info/choices/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 underline"
                        >
                          aboutads.info
                        </a>
                        , a także zmienić zgodę w swojej przeglądarce internetowej.
                      </>
                    )}
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  {isEn ? '4. Your rights under GDPR' : '4. Twoje prawa zgodnie z RODO'}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      You have the right to access, rectify, export, or request complete erasure of your personal data. Contact us anytime at{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      Masz prawo do dostępu do swoich danych, ich sprostowania, przeniesienia oraz
                      żądania ich całkowitego usunięcia. W celu realizacji dowolnego z tych praw napisz na{' '}
                      <a href="mailto:zordonzordon1@gmail.com" className="text-indigo-400 underline">
                        zordonzordon1@gmail.com
                      </a>
                      .
                    </>
                  )}
                </p>
              </section>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
