import React, { useState } from 'react';
import {
  X,
  User,
  LogIn,
  LogOut,
  UserPlus,
  Mail,
  Lock,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Calendar,
  Clock,
  Download,
  Upload,
  Globe,
  Award,
} from 'lucide-react';
import { UserProfile, ProgressMap } from '../types';
import {
  loginWithEmail,
  registerWithEmail,
  quickSocialLogin,
  logoutUser,
  getUserProgressKey,
} from '../lib/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onUserChange: (user: UserProfile | null) => void;
  completedCount: number;
  totalCount: number;
  currentCourseId: string;
  onImportProgress?: (progressMap: ProgressMap) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  completedCount,
  totalCount,
  currentCourseId,
  onImportProgress,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'profile'>(
    currentUser ? 'profile' : 'login'
  );

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPassConfirm, setRegPassConfirm] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const res = loginWithEmail(loginEmail, loginPass);
    if (res.success && res.user) {
      setSuccessMessage(res.message);
      onUserChange(res.user);
      setTimeout(() => {
        onClose();
      }, 600);
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (regPass !== regPassConfirm) {
      setErrorMessage('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    const res = registerWithEmail(regName, regEmail, regPass);
    if (res.success && res.user) {
      setSuccessMessage(res.message);
      onUserChange(res.user);
      setTimeout(() => {
        setActiveTab('profile');
      }, 600);
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'kakao' | 'guest') => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const user = quickSocialLogin(provider);
    onUserChange(user);
    setSuccessMessage(
      provider === 'guest'
        ? '게스트 계정으로 접근했습니다.'
        : `${provider === 'google' ? 'Google' : '카카오'} 계정으로 연동 로그인되었습니다.`
    );
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleLogout = () => {
    logoutUser();
    onUserChange(null);
    setActiveTab('login');
    setSuccessMessage('성공적으로 로그아웃 되었습니다.');
  };

  const handleExportBackup = () => {
    try {
      const key = getUserProgressKey(currentUser?.id, currentCourseId);
      const rawData = localStorage.getItem(key) || '{}';
      const blob = new Blob([rawData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `language_study_backup_${currentUser?.id || 'guest'}_${currentCourseId}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('백업 파일 다운로드 중 오류가 발생했습니다.');
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object') {
          if (onImportProgress) {
            onImportProgress(parsed);
            alert('학습 진도 데이터를成功적으로 복원했습니다.');
          }
        }
      } catch (err) {
        alert('올바르지 않은 백업 파일 형식입니다.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {currentUser ? '내 학습 프로필 & 계정' : '학습자 로그인 / 회원가입'}
              </h2>
              <p className="text-xs text-slate-400">
                {currentUser ? '학습 데이터 관리 및 상태' : '계정에 로그인하여 진도를 안전하게 저장하세요'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-1.5 gap-1 text-xs font-semibold">
          {currentUser ? (
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              내 프로필 정보
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setActiveTab('login');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'login'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                로그인
              </button>
              <button
                onClick={() => {
                  setActiveTab('register');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'register'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                회원가입
              </button>
            </>
          )}
        </div>

        {/* Alert Messages */}
        {errorMessage && (
          <div className="mx-5 mt-4 p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs flex items-center gap-2">
            <X className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mx-5 mt-4 p-3 bg-emerald-950/60 border border-emerald-800/80 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* TAB 1: LOGIN */}
          {activeTab === 'login' && !currentUser && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" /> 이메일 주소
                </label>
                <input
                  type="email"
                  required
                  placeholder="example@learning.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> 비밀번호
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                로그인 시작하기
              </button>

              <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800" />
                </div>
                <span className="relative bg-slate-900 px-3 text-[11px] text-slate-500 font-medium">
                  또는 간편 연동
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-xl text-xs text-slate-200 font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  Google 로그인
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('kakao')}
                  className="py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl text-xs text-amber-300 font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  카카오 로그인
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSocialLogin('guest')}
                className="w-full py-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                비회원 게스트로 플레이어 계속 사용
              </button>
            </form>
          )}

          {/* TAB 2: REGISTER */}
          {activeTab === 'register' && !currentUser && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">성함 / 닉네임</label>
                <input
                  type="text"
                  required
                  placeholder="홍길동"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">이메일 주소</label>
                <input
                  type="email"
                  required
                  placeholder="user@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">비밀번호</label>
                <input
                  type="password"
                  required
                  placeholder="최소 4자 이상"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">비밀번호 확인</label>
                <input
                  type="password"
                  required
                  placeholder="비밀번호 다시 입력"
                  value={regPassConfirm}
                  onChange={(e) => setRegPassConfirm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
              >
                <UserPlus className="w-4 h-4" />
                회원가입 완료 및 로그인
              </button>
            </form>
          )}

          {/* TAB 3: LOGGED-IN USER PROFILE & STATS */}
          {currentUser && (
            <div className="space-y-4">
              {/* User Identity Card */}
              <div className="flex items-center gap-3.5 p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl">
                <img
                  src={
                    currentUser.avatar ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
                  }
                  alt={currentUser.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-amber-500 shadow-md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-100 truncate">{currentUser.name}</h3>
                    <span className="px-2 py-0.5 text-[10px] rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {currentUser.provider === 'email'
                        ? '이메일 회원'
                        : currentUser.provider === 'google'
                        ? 'Google 연동'
                        : currentUser.provider === 'kakao'
                        ? '카카오 연동'
                        : '게스트'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{currentUser.email}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      가입: {new Date(currentUser.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Learning Stats Overview */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">현재 코스 학습 완료</p>
                    <p className="text-sm font-bold text-slate-100">
                      {completedCount} <span className="text-xs font-normal text-slate-400">/ {totalCount} 유닛</span>
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">계정 보안 상태</p>
                    <p className="text-sm font-bold text-emerald-400">안전 및 동기화됨</p>
                  </div>
                </div>
              </div>

              {/* Data Backup & Restore */}
              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  학습 진도 백업 및 복원
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  현재 계정의 어학 공부 진도와 유닛 반복 설정을 내보내거나 백업 파일에서 불러올 수 있습니다.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    진도 내보내기 (.json)
                  </button>
                  <label className="flex-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    백업 불러오기
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 bg-red-950/50 hover:bg-red-900/60 text-red-300 border border-red-800/60 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                로그아웃 (계정 세션 종료)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
