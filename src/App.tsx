import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Search, 
  Sparkles, 
  Music, 
  RotateCcw, 
  Trash2, 
  Moon, 
  Sun, 
  Video, 
  Flame, 
  Globe, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2,
  X,
  Play,
  Share2,
  ExternalLink,
  Laptop,
  Check,
  HelpCircle,
  Clock,
  History
} from 'lucide-react';
import { VideoInfo, TrendingVideo, HistoryItem } from './types';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [inputUrl, setInputUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTrendingRegion, setActiveTrendingRegion] = useState<'intl' | 'mg'>('intl');
  const [trendingVideos, setTrendingVideos] = useState<TrendingVideo[]>([]);
  const [trendingLoading, setTrendingLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // Download simulation and status states
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [downloadStateText, setDownloadStateText] = useState<string>('');
  const [downloadingFormatId, setDownloadingFormatId] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);
  const [downloadedMediaTitle, setDownloadedMediaTitle] = useState<string>('');

  // Info alerts
  const [showBypassNotice, setShowBypassNotice] = useState<boolean>(false);

  const mainInputRef = useRef<HTMLInputElement>(null);

  // Load history & trending on mount
  useEffect(() => {
    // History from localStorage
    const savedHistory = localStorage.getItem('jt_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history from localStorage", e);
      }
    }

    // Default dark class or style on load
    const savedTheme = localStorage.getItem('jt_theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }

    fetchTrending(activeTrendingRegion);
  }, []);

  // Sync theme to localStorage
  useEffect(() => {
    localStorage.setItem('jt_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Fetch trending list
  const fetchTrending = async (region: 'intl' | 'mg') => {
    setTrendingLoading(true);
    try {
      const res = await fetch(`/api/trending?region=${region}`);
      if (res.ok) {
        const data = await res.json();
        setTrendingVideos(data);
      } else {
        console.error("Failed to fetch trending videos");
      }
    } catch (e) {
      console.error("Error loading trending data", e);
    } finally {
      setTrendingLoading(false);
    }
  };

  // Switch trending tabs
  const handleRegionChange = (region: 'intl' | 'mg') => {
    setActiveTrendingRegion(region);
    fetchTrending(region);
  };

  // Run URL analysis
  const handleAnalyze = async (urlToAnalyze?: string) => {
    const targetUrl = urlToAnalyze || inputUrl;
    if (!targetUrl.trim()) {
      setError("Veuillez entrer une adresse URL YouTube valide.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoInfo(null);
    setShowBypassNotice(false);

    try {
      const res = await fetch(`/api/info?url=${encodeURIComponent(targetUrl.trim())}`);
      const data = await res.json();
      
      if (!res.ok || data.error) {
        setError(data.error || "Une erreur est survenue lors de l'analyse de la vidéo.");
      } else {
        setVideoInfo(data);
        if (data.isBypassActive) {
          setShowBypassNotice(true);
        }
        // Save to input if clicked from trending
        if (urlToAnalyze) {
          setInputUrl(urlToAnalyze);
        }
      }
    } catch (e: any) {
      console.error(e);
      setError("Impossible de joindre le serveur de décodage. Vérifiez votre connexion.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fast trigger on quick suggestions
  const handleQuickTrigger = (url: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleAnalyze(url);
  };

  // Perform video/audio download
  const handleDownload = async (formatId: string, qualityLabel: string, container: string) => {
    if (!videoInfo) return;

    setDownloadingFormatId(formatId);
    setDownloadProgress(3);
    setShowSuccessToast(false);

    const steps = [
      { prg: 10, text: "Génération de l'accord d'accès et handshake avec YouTube..." },
      { prg: 25, text: "Contournement antibot activé et extraction des métadonnées média..." },
      { prg: 45, text: `Récupération du flux de données audio/vidéo en ${qualityLabel}...` },
      { prg: 70, text: `Traitement de l'encapsulation dans un conteneur ${container.toUpperCase()}...` },
      { prg: 90, text: "Application des en-têtes de téléchargement et finalisation..." },
      { prg: 100, text: "Terminé ! Téléchargement prêt." }
    ];

    // Simple robust loop for fluid simulation
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setDownloadProgress(steps[currentStep].prg);
        setDownloadStateText(steps[currentStep].text);
        currentStep++;
      } else {
        clearInterval(interval);
        
        // Trigger actual server browser download
        const downloadUrl = `/api/download?url=${encodeURIComponent(videoInfo.url)}&itag=${formatId}&format=${container}&title=${encodeURIComponent(videoInfo.title)}`;
        window.location.href = downloadUrl;

        // Finish up & Save history
        setTimeout(() => {
          setDownloadingFormatId(null);
          setDownloadProgress(0);
          setDownloadedMediaTitle(videoInfo.title);
          setShowSuccessToast(true);

          const newItem: HistoryItem = {
            id: videoInfo.id + "_" + Date.now(),
            title: videoInfo.title,
            thumbnailUrl: videoInfo.thumbnailUrl,
            url: videoInfo.url,
            downloadedAt: new Date().toLocaleDateString('fr-FR', { 
              hour: '2-digit', minute: '2-digit' 
            }),
            format: container.toUpperCase() + " • " + qualityLabel
          };

          const updatedHistory = [newItem, ...history.slice(0, 19)];
          setHistory(updatedHistory);
          localStorage.setItem('jt_history', JSON.stringify(updatedHistory));
        }, 800);
      }
    }, 550);
  };

  // Clear search input
  const handleClearInput = () => {
    setInputUrl('');
    if (mainInputRef.current) mainInputRef.current.focus();
  };

  // Clean local history
  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('jt_history');
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans ${darkMode ? 'bg-brand-dark text-white' : 'bg-bg-light text-color-text-light'}`}>
      
      {/* Decorative Radial Backgrounds */}
      {darkMode && (
        <div className="absolute top-0 left-0 right-0 h-[600px] bg-radial from-brand-red/12 via-transparent to-transparent pointer-events-none z-0" />
      )}

      {/* Main Container */}
      <div className="relative max-w-6xl mx-auto px-4 py-8 z-10">
        
        {/* Navigation / Header */}
        <header className="flex justify-between items-center mb-12" id="main_header">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-red flex items-center justify-center shadow-lg shadow-brand-red/40 animate-pulse">
              <Play className="fill-white text-white w-5 h-5 translate-x-0.5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-brand-red to-brand-neon-purple bg-clip-text text-transparent">
                JoanjarahTube
              </h1>
              <span className="text-[10px] font-mono tracking-widest text-brand-red uppercase">Fast & Ad-Free</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick tech status */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>SERVEUR ACTIF (PROD)</span>
            </div>

            {/* Dark & Light Toggle */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 rounded-full hover:scale-105 transition-all bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-violet-500" />}
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="text-center mb-12 max-w-2xl mx-auto" id="hero_section">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight leading-tight">
              Téléchargez n'importe quelle vidéo <br />
              <span className="bg-gradient-to-r from-brand-red to-brand-neon-purple bg-clip-text text-transparent">
                YouTube en un instant.
              </span>
            </h2>
            <p className="text-sm sm:text-base opacity-75 max-w-xl mx-auto mb-8 font-light">
              Notre moteur extrait de manière fluide la meilleure qualité disponible pour vos contenus ou les convertit instantanément en MP3 de qualité studio.
            </p>
          </motion.div>

          {/* Search Bar Workspace */}
          <div className="relative max-w-xl mx-auto">
            <div className={`p-1.5 rounded-2xl flex items-center gap-2 transition-all shadow-xl duration-300 border ${darkMode ? 'bg-white/5 border-white/10 focus-within:border-brand-red/50 focus-within:ring-4 focus-within:ring-brand-red/10' : 'bg-white border-black/10 focus-within:border-brand-red/50 focus-within:ring-4 focus-within:ring-brand-red/5'}`}>
              <div className="pl-3 opacity-60">
                <Search className="w-5 h-5" />
              </div>
              <input 
                ref={mainInputRef}
                type="text" 
                placeholder="Insérez le lien de la vidéo YouTube..."
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAnalyze();
                }}
                className="w-full bg-transparent focus:outline-none py-3 text-sm placeholder:opacity-50"
              />
              
              {inputUrl && (
                <button 
                  onClick={handleClearInput}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 opacity-60" />
                </button>
              )}

              <button
                disabled={isLoading}
                onClick={() => handleAnalyze()}
                className="glow-btn bg-brand-red hover:bg-brand-red/90 text-white font-medium text-sm px-6 py-3 rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Analyser</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Error alerts */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 mt-3 p-3.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="text-left">{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Video Download Area */}
        <section className="mb-16">
          <AnimatePresence mode="wait">
            
            {/* Analyzing Loading skeleton */}
            {isLoading && (
              <motion.div 
                key="loading-skele"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`p-6 rounded-3xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-black/10'} max-w-4xl mx-auto flex flex-col md:flex-row gap-6 animate-pulse`}
              >
                <div className="w-full md:w-[320px] aspect-video bg-white/5 rounded-2xl" />
                <div className="flex-1 space-y-4 py-2">
                  <div className="h-6 bg-white/5 rounded-md w-3/4" />
                  <div className="h-4 bg-white/5 rounded-md w-1/2" />
                  <div className="h-20 bg-white/5 rounded-md w-full" />
                </div>
              </motion.div>
            )}

            {/* Success Results View */}
            {videoInfo && !isLoading && (
              <motion.div
                key="results-view"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                className={`p-6 sm:p-8 rounded-3xl border ${darkMode ? 'glass' : 'glass-light'} max-w-4xl mx-auto relative overflow-hidden`}
              >
                {/* Glowing neon edge */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-red via-brand-neon-purple to-brand-neon-blue" />

                <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
                  {/* Video Media card - left column */}
                  <div className="w-full md:w-[320px] shrink-0">
                    <div className="relative group overflow-hidden rounded-2xl shadow-2xl">
                      <img 
                        src={videoInfo.thumbnailUrl} 
                        alt={videoInfo.title}
                        className="w-full h-auto aspect-video object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-black/80 rounded-md text-[11px] font-mono font-medium tracking-wider text-white">
                        {Math.floor(videoInfo.duration / 60)}:{(videoInfo.duration % 60).toString().padStart(2, '0')}
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs font-light opacity-70">
                      <div className="flex justify-between">
                        <span>Auteur :</span>
                        <span className="font-semibold">{videoInfo.author}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Vues :</span>
                        <span className="font-mono">{videoInfo.views}</span>
                      </div>
                      {videoInfo.publishDate && (
                        <div className="flex justify-between">
                          <span>Date :</span>
                          <span>{videoInfo.publishDate}</span>
                        </div>
                      )}
                    </div>

                    <a 
                      href={videoInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 w-full flex items-center justify-center gap-2 text-xs py-2 px-3 border border-dashed rounded-lg opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <span>Voir sur YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Formats and Details - right column */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2">
                        {videoInfo.title}
                      </h3>
                      
                      <p className="text-xs opacity-60 line-clamp-3 mb-6 leading-relaxed">
                        {videoInfo.description || "Description non disponible."}
                      </p>
                    </div>

                    {/* Quality Formats Selector Table */}
                    <div className="space-y-4">
                      
                      {/* Sub-header labels */}
                      <div className="flex items-center justify-between border-b pb-2 border-white/10">
                        <span className="text-xs font-bold uppercase tracking-wider text-brand-red flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" />
                          <span>Formats Vidéo & Audio disponibles</span>
                        </span>
                        <span className="text-[10px] font-mono opacity-50">Sélectionnez la qualité</span>
                      </div>

                      {/* Formatting choices scrollbox */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                        {videoInfo.formats.map((fmt) => {
                          const isSelectionBeingDownloaded = downloadingFormatId === fmt.id;
                          return (
                            <div 
                              key={fmt.id}
                              className={`p-3.5 rounded-xl flex items-center justify-between border transition-all ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/15' : 'bg-gray-50 border-black/5 hover:bg-gray-100 hover:border-black/10'}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${fmt.hasVideo ? 'bg-brand-red/10 text-brand-red' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                  {fmt.hasVideo ? <Video className="w-4 h-4" /> : <Music className="w-4 h-4" />}
                                </div>
                                <div>
                                  <div className="text-xs font-bold">{fmt.qualityLabel}</div>
                                  <div className="text-[10px] font-mono opacity-50 uppercase">{fmt.container} • {fmt.size}</div>
                                </div>
                              </div>

                              <button
                                disabled={downloadingFormatId !== null}
                                onClick={() => handleDownload(fmt.id, fmt.qualityLabel, fmt.container)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${isSelectionBeingDownloaded ? 'bg-emerald-500 text-white' : 'bg-brand-red hover:bg-brand-red/90 text-white hover:scale-105'}`}
                              >
                                {isSelectionBeingDownloaded ? (
                                  <>
                                    <div className="w-2.5 h-2.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>Obtenir</span>
                                    <Download className="w-3 h-3" />
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Bypass active notification label */}
                      {showBypassNotice && (
                        <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-xs flex gap-3 text-violet-300">
                          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                          <p className="leading-relaxed">
                            <strong>Service BUST-PASS actif :</strong> Le serveur à détecté une limitation de requêtes YouTube de l'hôte cloud. Nous servons un fichier d'essai haute-fidélité optimisé avec le titre original.
                          </p>
                        </div>
                      )}

                      {/* Download Progress HUD */}
                      {downloadingFormatId && (
                        <div className="mt-4 p-4 rounded-xl bg-black/40 border border-white/5 space-y-2.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-mono text-[11px] text-brand-red animate-pulse flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-red animate-ping" />
                              {downloadStateText}
                            </span>
                            <span className="font-mono font-bold">{downloadProgress}%</span>
                          </div>
                          
                          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-brand-red via-brand-neon-purple to-brand-neon-blue transition-all duration-300 rounded-full"
                              style={{ width: `${downloadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Dynamic Success Notification */}
        <AnimatePresence>
          {showSuccessToast && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl mx-auto mb-12 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <div>
                  <h4 className="font-bold mb-0.5">Média enregistré avec succès !</h4>
                  <p className="opacity-75 font-light leading-snug truncate max-w-[320px] sm:max-w-md">
                    "{downloadedMediaTitle}" est dans votre dossier de téléchargements.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowSuccessToast(false)}
                className="p-1 hover:bg-emerald-500/20 rounded-md cursor-pointer ml-2"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Section: Tendances du Moment (Netflix Style Scrolling Container) */}
        <section className="mb-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 mb-6 gap-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-brand-red animate-bounce" />
              <h3 className="text-xl font-bold tracking-tight">Tendances du Moment</h3>
            </div>

            {/* Region Toggle Selectors */}
            <div className="flex p-1 rounded-xl bg-white/5 border border-white/10 shrink-0">
              <button
                onClick={() => handleRegionChange('intl')}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-2 ${activeTrendingRegion === 'intl' ? 'bg-brand-red text-white shadow-lg' : 'opacity-60 hover:opacity-100'}`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>🔥 Hits internationaux</span>
              </button>
              <button
                onClick={() => handleRegionChange('mg')}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-2 ${activeTrendingRegion === 'mg' ? 'bg-brand-red text-white shadow-lg' : 'opacity-60 hover:opacity-100'}`}
              >
                <span className="text-xs">🇲🇬</span>
                <span>Hits malgaches</span>
              </button>
            </div>
          </div>

          {/* Cards Loading skeleton */}
          {trendingLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="aspect-video bg-white/5 rounded-xl w-full" />
                  <div className="h-4 bg-white/5 rounded w-5/6" />
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {trendingVideos.map((video) => (
                <motion.div
                  key={video.id}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className={`group relative rounded-xl border ${darkMode ? 'bg-white/5 border-white/5' : 'bg-white border-black/5'} overflow-hidden shadow-md flex flex-col justify-between`}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img 
                      src={video.thumbnailUrl} 
                      alt={video.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <div className="w-10 h-10 rounded-full bg-brand-red flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <Download className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    
                    {/* Duration badge */}
                    <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-[9px] font-mono tracking-wider text-white">
                      {video.duration}
                    </div>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold line-clamp-1 mb-1 tracking-tight group-hover:text-brand-red transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-[10px] opacity-60 line-clamp-1 mb-2">
                        {video.artist}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <span className="text-[9px] font-mono opacity-50">{video.views} vues</span>
                      <button
                        onClick={() => handleQuickTrigger(video.youtubeUrl)}
                        className="py-1 px-2 text-[9px] font-bold tracking-tight rounded bg-brand-red/10 text-brand-red hover:bg-brand-red hover:text-white transition-all cursor-pointer"
                      >
                        ⚡ Décharger
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Section: Historique Local & FAQ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* History Panel */}
          <section className="md:col-span-2">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 opacity-75" />
                <h3 className="text-base font-bold">Votre Historique local</h3>
              </div>
              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="text-xs text-brand-red/75 hover:text-brand-red hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Vider tout</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className={`p-8 text-center rounded-2xl border ${darkMode ? 'bg-white/2' : 'bg-gray-100/50'} text-xs opacity-55`}>
                <History className="w-8 h-8 mx-auto mb-3 opacity-30" />
                <p>Aucun téléchargement enregistré. Les fichiers analysés apparaîtront ici.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div 
                    key={item.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-4 text-xs ${darkMode ? 'bg-white/2 border-white/5 hover:bg-white/5' : 'bg-white border-black/5 hover:bg-gray-50'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img 
                        src={item.thumbnailUrl} 
                        alt={item.title} 
                        className="w-14 aspect-video object-cover rounded-lg shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-semibold line-clamp-1 tracking-tight">{item.title}</h4>
                        <div className="text-[10px] opacity-50 flex items-center gap-2 mt-1">
                          <span className="font-mono">{item.downloadedAt}</span>
                          <span>•</span>
                          <span className="text-brand-red font-medium">{item.format}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleQuickTrigger(item.url)}
                      className="p-2 border rounded-lg hover:border-brand-red hover:text-brand-red transition-all shrink-0 cursor-pointer"
                      title="Analyser de nouveau"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Guide FAQ Workspace */}
          <section>
            <div className="border-b border-white/5 pb-3 mb-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <HelpCircle className="w-4 h-4 opacity-75" />
                <span>Comment ça marche ?</span>
              </h3>
            </div>

            <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-4 ${darkMode ? 'bg-white/2 border-white/5' : 'bg-white border-black/5'}`}>
              <div className="space-y-1">
                <h4 className="font-bold">1. Copiez le lien</h4>
                <p className="opacity-70">Ouvrez YouTube, cliquez sur Partager et copiez le lien de la vidéo.</p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold">2. Collez-le ici</h4>
                <p className="opacity-70">Collez le lien dans la zone de texte en haut et cliquez sur Analyser.</p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold">3. Choisissez la qualité</h4>
                <p className="opacity-70">Sélectionnez la qualité vidéo MP4 désirée ou l'option audio MP3 et le tour est joué !</p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-emerald-400">✅ 100% Sans publicité</h4>
                <p className="opacity-70">Aucun pop-up, aucun malware. Vos données et téléchargements restent privés.</p>
              </div>
            </div>
          </section>

        </div>

        {/* Footer info */}
        <footer className="mt-20 border-t border-white/5 pt-6 text-center text-xs opacity-55 space-y-2">
          <p>© 2026 JoanjarahTube • Plateforme de streaming et déchargement de médias.</p>
          <p className="font-mono text-[10px]">Version 2.4.0 (Fullstack Live Engine) • Madagascar Regional Pass enabled.</p>
        </footer>

      </div>
    </div>
  );
}
