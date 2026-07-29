import React, { useState } from 'react';
import { X, Lock, KeyRound, Check, AlertCircle } from 'lucide-react';

interface InstructorAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const InstructorAuthModal: React.FC<InstructorAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '0410') {
      setError(false);
      setPassword('');
      onSuccess();
      onClose();
    } else {
      setError(true);
    }
  };

  const handleClose = () => {
    setPassword('');
    setError(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#fdfbf7] rounded-3xl max-w-sm w-full border border-[#e5e0d8] shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#f5f2ed] border border-[#e5e0d8] flex items-center justify-center text-[#5a5a40] hover:bg-[#5a5a40] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-3 pt-2">
          <div className="w-12 h-12 rounded-2xl bg-[#f27d26]/10 text-[#f27d26] flex items-center justify-center mx-auto border border-[#f27d26]/20">
            <Lock className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-serif font-bold text-[#5a5a40]">
            강사 빔 모드 인증
          </h3>

          <p className="text-xs text-[#8c8273]">
            수강생 접근 제한 기능입니다.<br />
            강사 전용 비밀번호 4자리를 입력해주세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8c8273] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                maxLength={4}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="비밀번호 4자리"
                autoFocus
                className={`w-full pl-10 pr-4 py-3 bg-white rounded-2xl text-center font-mono text-lg font-bold tracking-widest border transition-all outline-none ${
                  error
                    ? 'border-red-400 ring-2 ring-red-100 text-red-600'
                    : 'border-[#e5e0d8] focus:border-[#5a5a40] text-[#2d2a26]'
                }`}
              />
            </div>

            {error && (
              <p className="text-[11px] font-semibold text-red-500 mt-2 flex items-center justify-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                비밀번호가 올바르지 않습니다.
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 bg-[#f5f2ed] hover:bg-[#e5e0d8] text-[#5a5a40] text-xs font-bold rounded-2xl transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-[#5a5a40] hover:bg-[#4a4a34] text-white text-xs font-bold rounded-2xl shadow-md transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              인증 확인
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
