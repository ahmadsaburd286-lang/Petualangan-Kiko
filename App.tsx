
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Level, StudentProfile, AssessmentResult, Proficiency } from './types';
import { LEVEL_1_WORDS, LEVEL_2_SENTENCES, LEVEL_3_PARAGRAPH } from './constants';
import { analyzeReading } from './services/geminiService';
import Mascot from './components/Mascot';

// Recognition setup (Browser native)
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const App: React.FC = () => {
  const [screen, setScreen] = useState<'intro' | 'form' | 'game' | 'summary'>('intro');
  const [profile, setProfile] = useState<StudentProfile>({ name: '', className: '2A', parentName: '' });
  const [currentLevel, setCurrentLevel] = useState<Level>(Level.WORDS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  // FIX: Add 'passed' property to the feedback state type to allow checking feedback?.passed
  const [feedback, setFeedback] = useState<{msg: string, type: 'success' | 'error' | 'info', passed?: boolean} | null>(null);
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [interimText, setInterimText] = useState('');

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'id-ID';

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInterimText(transcript);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const handleStartRecording = () => {
    if (recognitionRef.current) {
      setInterimText('');
      setFeedback(null);
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const handleStopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      processResult();
    }
  };

  const processResult = async () => {
    if (!interimText) {
      setFeedback({ msg: "Wah, suaranya tidak terdengar. Coba lagi ya!", type: 'error', passed: false });
      return;
    }

    setIsProcessing(true);
    const target = getCurrentReading();
    const analysis = await analyzeReading(target.text, interimText, currentLevel);
    setIsProcessing(false);

    const newResult: AssessmentResult = {
      level: currentLevel,
      accuracy: analysis.accuracy,
      feedback: analysis.feedback,
      passed: analysis.passed,
      transcription: interimText
    };

    setResults(prev => [...prev, newResult]);
    // FIX: Include analysis.passed in the setFeedback call
    setFeedback({ msg: analysis.feedback, type: analysis.passed ? 'success' : 'info', passed: analysis.passed });

    if (analysis.passed) {
      // Logic for moving forward
      if (currentLevel === Level.WORDS && currentIdx < LEVEL_1_WORDS.length - 1) {
        // Continue word list
        setTimeout(() => {
            setCurrentIdx(prev => prev + 1);
            setFeedback(null);
            setInterimText('');
        }, 2000);
      } else {
        // Level complete
      }
    }
  };

  const nextLevel = () => {
    setFeedback(null);
    setInterimText('');
    setCurrentIdx(0);
    if (currentLevel === Level.WORDS) setCurrentLevel(Level.SENTENCES);
    else if (currentLevel === Level.SENTENCES) setCurrentLevel(Level.PARAGRAPH);
    else setScreen('summary');
  };

  const getCurrentReading = () => {
    if (currentLevel === Level.WORDS) return LEVEL_1_WORDS[currentIdx];
    if (currentLevel === Level.SENTENCES) return LEVEL_2_SENTENCES[currentIdx];
    return LEVEL_3_PARAGRAPH[0];
  };

  const getProficiency = (): Proficiency => {
    const passedLevels = new Set(results.filter(r => r.passed).map(r => r.level));
    if (passedLevels.has(Level.PARAGRAPH)) return Proficiency.MAHIR;
    if (passedLevels.has(Level.SENTENCES)) return Proficiency.CAKAP;
    return Proficiency.BIMBINGAN;
  };

  // UI Components
  if (screen === 'intro') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-blue-50">
        <Mascot expression="wave" message="Halo teman-teman! Aku Kiko. Yuk kita bermain sambil membaca!" />
        <h1 className="text-4xl font-kids font-bold text-blue-600 mt-8 mb-4 text-center">Petualangan Membaca Kiko</h1>
        <button 
          onClick={() => setScreen('form')}
          className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-extrabold text-2xl py-4 px-12 rounded-full shadow-[0_8px_0_0_#d97706] active:translate-y-1 active:shadow-none transition-all"
        >
          AYO MULAI!
        </button>
      </div>
    );
  }

  if (screen === 'form') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-xl border-4 border-blue-200">
          <h2 className="text-2xl font-kids font-bold text-blue-700 mb-6 text-center">Kenalan Dulu Yuk!</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Nama Siswa</label>
              <input 
                type="text" 
                value={profile.name}
                onChange={e => setProfile({...profile, name: e.target.value})}
                placeholder="Tulis namamu di sini..."
                className="w-full p-4 rounded-xl border-2 border-blue-100 focus:border-blue-400 outline-none text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Kelas</label>
              <select 
                value={profile.className}
                onChange={e => setProfile({...profile, className: e.target.value})}
                className="w-full p-4 rounded-xl border-2 border-blue-100 focus:border-blue-400 outline-none text-lg bg-white"
              >
                <option value="2A">2A</option>
                <option value="2B">2B</option>
                <option value="2C">2C</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Nama Orang Tua</label>
              <input 
                type="text" 
                value={profile.parentName}
                onChange={e => setProfile({...profile, parentName: e.target.value})}
                placeholder="Nama Ayah / Ibu..."
                className="w-full p-4 rounded-xl border-2 border-blue-100 focus:border-blue-400 outline-none text-lg"
              />
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-200 mt-4">
              <p className="text-sm text-orange-700 font-semibold italic text-center">
                "Mohon orang tua mendampingi dan memastikan anak membaca sendiri."
              </p>
            </div>
            <button 
              disabled={!profile.name || !profile.parentName}
              onClick={() => setScreen('game')}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-bold text-xl py-4 rounded-2xl shadow-lg mt-4 transition-all"
            >
              Mulai Bermain!
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'game') {
    const reading = getCurrentReading();
    const isLevelLastItem = (currentLevel === Level.WORDS && currentIdx === LEVEL_1_WORDS.length - 1) ||
                           (currentLevel === Level.SENTENCES && currentIdx === LEVEL_2_SENTENCES.length - 1) ||
                           (currentLevel === Level.PARAGRAPH);

    return (
      <div className="min-h-screen flex flex-col items-center p-6 bg-blue-50">
        <div className="w-full max-w-2xl flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span className="bg-blue-600 text-white font-bold px-4 py-1 rounded-full text-sm">LEVEL {currentLevel}</span>
            <div className="h-4 w-32 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-green-400 transition-all" style={{ width: `${(currentLevel / 3) * 100}%` }}></div>
            </div>
          </div>
          <div className="text-blue-800 font-bold">
            Poin: {results.filter(r => r.passed).length * 10}
          </div>
        </div>

        <Mascot 
          expression={isProcessing ? 'thinking' : (feedback?.type === 'success' ? 'happy' : (feedback?.type === 'error' ? 'sad' : 'wave'))} 
          message={feedback?.msg || "Baca teks di bawah ini ya!"} 
        />

        <div className="mt-8 mb-12 w-full max-w-2xl bg-white p-10 rounded-[3rem] shadow-2xl border-b-8 border-blue-100 flex flex-col items-center justify-center min-h-[300px] text-center">
          <h3 className={`font-kids font-bold text-blue-900 mb-4 ${currentLevel === Level.WORDS ? 'text-7xl' : (currentLevel === Level.SENTENCES ? 'text-4xl' : 'text-3xl leading-relaxed')}`}>
            {reading.text}
          </h3>
          
          {interimText && (
            <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-gray-500 italic text-sm">Kiko dengar: <span className="text-blue-600 font-bold">"{interimText}"</span></p>
            </div>
          )}
        </div>

        <div className="fixed bottom-10 left-0 right-0 flex flex-col items-center gap-4">
          {!feedback?.passed ? (
             <button 
                onMouseDown={handleStartRecording}
                onMouseUp={handleStopRecording}
                onTouchStart={handleStartRecording}
                onTouchEnd={handleStopRecording}
                disabled={isProcessing}
                className={`${isRecording ? 'bg-red-500 scale-110 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'} disabled:bg-gray-400 text-white w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all border-4 border-white`}
              >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
             </button>
          ) : (
            isLevelLastItem ? (
                <button 
                  onClick={nextLevel}
                  className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-bold text-2xl py-4 px-12 rounded-full shadow-lg flex items-center gap-2 animate-bounce"
                >
                  {currentLevel === Level.PARAGRAPH ? "LIHAT HASIL AKHIR 🏆" : "LANJUT KE LEVEL BERIKUTNYA ✨"}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
            ) : (
                <div className="text-green-600 font-bold text-xl bg-white px-6 py-2 rounded-full shadow-md">
                   Bagus! Menuju kata selanjutnya...
                </div>
            )
          )}
          
          <p className="text-blue-800 font-bold text-sm bg-white/50 px-4 py-1 rounded-full">
            {isRecording ? "Sedang mendengarkan... Lepas jika selesai" : "Tekan dan tahan tombol untuk bicara"}
          </p>
        </div>
      </div>
    );
  }

  if (screen === 'summary') {
    const proficiency = getProficiency();

    return (
      <div className="min-h-screen bg-white p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl bg-white border-4 border-dashed border-blue-400 p-8 rounded-[2rem] shadow-sm mt-8">
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">🏆</div>
              <h1 className="text-3xl font-kids font-bold text-blue-900">Sertifikat Membaca Kiko</h1>
              <p className="text-gray-500">Diberikan kepada petualang hebat:</p>
              <h2 className="text-4xl font-kids font-bold text-orange-500 underline mt-2">{profile.name}</h2>
              <p className="mt-1 font-bold text-gray-700">Kelas: {profile.className}</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-2xl">
                <div className={`text-4xl ${proficiency === Proficiency.MAHIR ? 'grayscale-0' : 'grayscale'}`}>🥇</div>
                <div>
                  <h3 className="font-bold text-blue-900">Kategori Penilaian:</h3>
                  <p className={`text-xl font-bold ${proficiency === Proficiency.MAHIR ? 'text-green-600' : (proficiency === Proficiency.CAKAP ? 'text-yellow-600' : 'text-red-600')}`}>
                    {proficiency === Proficiency.MAHIR ? '🟢 MAHIR' : (proficiency === Proficiency.CAKAP ? '🟡 CAKAP' : '🔴 PERLU BIMBINGAN')}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="font-bold text-gray-800 mb-2">Deskripsi Kemampuan:</h3>
                <p className="text-gray-700 leading-relaxed">
                  {proficiency === Proficiency.MAHIR && `${profile.name} sudah sangat lancar membaca kata, kalimat, hingga paragraf pendek dengan intonasi yang baik.`}
                  {proficiency === Proficiency.CAKAP && `${profile.name} sudah lancar membaca kata dan kalimat, namun masih perlu sedikit berlatih untuk membaca paragraf yang lebih panjang.`}
                  {proficiency === Proficiency.BIMBINGAN && `${profile.name} sudah berani mencoba membaca kata-kata. Mari kita terus berlatih bersama Ayah/Ibu setiap hari ya!`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-blue-100 p-4 rounded-xl text-center">
                    <p className="text-xs text-blue-800 font-bold uppercase tracking-wider">Level Tertinggi</p>
                    <p className="text-2xl font-black text-blue-900">{currentLevel === Level.FINISHED ? 3 : currentLevel}</p>
                 </div>
                 <div className="bg-green-100 p-4 rounded-xl text-center">
                    <p className="text-xs text-green-800 font-bold uppercase tracking-wider">Total Bintang</p>
                    <p className="text-2xl font-black text-green-900">{'⭐'.repeat(proficiency === Proficiency.MAHIR ? 3 : (proficiency === Proficiency.CAKAP ? 2 : 1))}</p>
                 </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
               <div>
                  <p>Pendamping: <span className="font-bold">{profile.parentName}</span></p>
                  <p>Tanggal: {new Date().toLocaleDateString('id-ID')}</p>
               </div>
               <div className="text-right">
                  <p className="italic text-xs">Petualangan Membaca Kiko</p>
                  <p className="font-bold text-blue-600">AI Powered Assessment</p>
               </div>
            </div>
        </div>

        <div className="flex gap-4 mt-8">
            <button 
              onClick={() => window.print()}
              className="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
              </svg>
              Simpan Hasil
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="bg-gray-200 text-gray-700 font-bold py-3 px-8 rounded-xl"
            >
              Main Lagi
            </button>
        </div>
      </div>
    );
  }

  return null;
};

export default App;
