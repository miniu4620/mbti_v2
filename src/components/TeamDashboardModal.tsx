import React, { useState, useEffect } from 'react';
import { MBTI_FRAGRANCE_LIST } from '../data/mbtiData';
import { SavedRecipeCard, GuestbookEntry } from '../types';
import { subscribeSavedRecipes, subscribeGuestbook } from '../services/firestoreService';
import { X, BarChart3, Users, Sparkles } from 'lucide-react';

interface TeamDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTeamId: number;
}

export const TeamDashboardModal: React.FC<TeamDashboardModalProps> = ({
  isOpen,
  onClose,
  activeTeamId,
}) => {
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipeCard[]>([]);
  const [guestbookEntries, setGuestbookEntries] = useState<GuestbookEntry[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const unsubRecipes = subscribeSavedRecipes((recipes) => {
      setSavedRecipes(recipes);
    });

    const unsubGuestbook = subscribeGuestbook((entries) => {
      setGuestbookEntries(entries);
    });

    return () => {
      unsubRecipes();
      unsubGuestbook();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Aggregate stats per team (Teams 1 through 6)
  const teamMap: Record<number, { count: number; mbtiCounts: Record<string, number> }> = {
    1: { count: 0, mbtiCounts: { ISTJ: 1 } },
    2: { count: 0, mbtiCounts: { ENFP: 1 } },
    3: { count: 0, mbtiCounts: { INTJ: 1 } },
    4: { count: 0, mbtiCounts: { INFJ: 1 } },
    5: { count: 0, mbtiCounts: { ESFP: 1 } },
    6: { count: 0, mbtiCounts: { ESTJ: 1 } },
  };

  // Populate from saved recipes
  savedRecipes.forEach((recipe) => {
    const tid = recipe.teamId || 1;
    if (!teamMap[tid]) {
      teamMap[tid] = { count: 0, mbtiCounts: {} };
    }
    teamMap[tid].count += 1;
    const mbti = recipe.userMBTI || 'ENFP';
    teamMap[tid].mbtiCounts[mbti] = (teamMap[tid].mbtiCounts[mbti] || 0) + 1;
  });

  // Also include guestbook entries
  guestbookEntries.forEach((entry) => {
    const tid = entry.teamId || 1;
    if (!teamMap[tid]) {
      teamMap[tid] = { count: 0, mbtiCounts: {} };
    }
    const mbti = entry.mbti || 'ENFP';
    teamMap[tid].mbtiCounts[mbti] = (teamMap[tid].mbtiCounts[mbti] || 0) + 0.5;
  });

  const teamsData = [1, 2, 3, 4, 5, 6].map((teamNum) => {
    const info = teamMap[teamNum] || { count: 0, mbtiCounts: {} };
    // Find top MBTI
    let topMBTI = teamNum === 1 ? 'ISTJ' : teamNum === 2 ? 'ENFP' : teamNum === 3 ? 'INTJ' : teamNum === 4 ? 'INFJ' : teamNum === 5 ? 'ESFP' : 'ESTJ';
    let maxCount = -1;
    Object.entries(info.mbtiCounts).forEach(([mbti, c]) => {
      if (c > maxCount) {
        maxCount = c;
        topMBTI = mbti;
      }
    });

    const mbtiInfo = MBTI_FRAGRANCE_LIST.find((m) => m.mbti === topMBTI) || MBTI_FRAGRANCE_LIST[0];
    const realCount = Math.max(info.count, Math.round(maxCount));

    return {
      team: teamNum,
      topNote: `${mbtiInfo.mbti} (${mbtiInfo.noteName})`,
      count: realCount,
      leadMBTI: mbtiInfo.mbti,
      emoji: mbtiInfo.emoji,
    };
  });

  // Compute 16 MBTI Fragrance Distribution across all participants
  const totalMbtiStats: Record<string, number> = {};
  MBTI_FRAGRANCE_LIST.forEach((item) => {
    totalMbtiStats[item.mbti] = 0;
  });

  savedRecipes.forEach((r) => {
    if (r.userMBTI && totalMbtiStats[r.userMBTI] !== undefined) {
      totalMbtiStats[r.userMBTI] += 1;
    }
    if (r.recipe10Drops) {
      Object.entries(r.recipe10Drops).forEach(([mbtiKey, drops]) => {
        const dropVal = Number(drops);
        if (totalMbtiStats[mbtiKey] !== undefined && dropVal > 0) {
          totalMbtiStats[mbtiKey] += 0.2;
        }
      });
    }
  });

  guestbookEntries.forEach((g) => {
    if (g.mbti && totalMbtiStats[g.mbti] !== undefined) {
      totalMbtiStats[g.mbti] += 1;
    }
  });

  const mbtiDistributionList = MBTI_FRAGRANCE_LIST.map((item) => {
    const val = Math.round(totalMbtiStats[item.mbti] || 0);
    return {
      ...item,
      count: val,
    };
  }).sort((a, b) => b.count - a.count);

  const maxVal = Math.max(...mbtiDistributionList.map((x) => x.count), 1);
  const totalSubmissions = savedRecipes.length + guestbookEntries.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#fdfbf7] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#e5e0d8] shadow-2xl p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#e5e0d8] pb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#f27d26] animate-ping"></span>
            <h2 className="text-xl md:text-2xl font-serif font-bold text-[#5a5a40]">
              실시간 조별 향 지도 대시보드 (강사용/빔프로젝터 모드)
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f5f2ed] border border-[#e5e0d8] flex items-center justify-center text-[#5a5a40] hover:bg-[#5a5a40] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-[#6e685e] bg-[#f5f2ed] p-3 rounded-2xl border border-[#e5e0d8]">
          <p>
            수강생들이 등록한 레시피와 조별 선택 현황이 실시간 Firestore 동기화로 반영됩니다.
          </p>
          <span className="font-mono font-bold text-[#f27d26] bg-white px-3 py-1 rounded-full border border-[#e5e0d8] flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> 총 {totalSubmissions}건 수집
          </span>
        </div>

        {/* Team Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamsData.map((item) => {
            const isCurrent = item.team === activeTeamId;
            return (
              <div
                key={item.team}
                className={`p-5 rounded-3xl border transition-all ${
                  isCurrent
                    ? 'bg-[#5a5a40] text-white border-[#5a5a40] shadow-lg scale-[1.02]'
                    : 'bg-white text-[#2d2a26] border-[#e5e0d8]'
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      isCurrent ? 'bg-[#f27d26] text-white' : 'bg-[#f5f2ed] text-[#5a5a40]'
                    }`}
                  >
                    {item.team}조 대표
                  </span>

                  <span className="text-xs font-mono font-bold">{item.count}명 선택</span>
                </div>

                <h3
                  className={`text-lg font-serif font-bold flex items-center gap-1.5 ${
                    isCurrent ? 'text-white' : 'text-[#2d2a26]'
                  }`}
                >
                  <span>{item.emoji}</span> {item.topNote}
                </h3>

                <div className="mt-3 w-full h-2 bg-[#f5f2ed] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#f27d26] rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (item.count / Math.max(1, totalSubmissions || 5)) * 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Aggregate Scent Distribution Bar Chart - All 16 MBTI Types */}
        <div className="bg-white p-6 rounded-3xl border border-[#e5e0d8] space-y-4">
          <div className="flex justify-between items-center border-b border-[#f5f2ed] pb-3">
            <h3 className="text-sm font-bold text-[#5a5a40] uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#f27d26]" /> 16가지 MBTI 향 실시간 전체 선택 분포
            </h3>
            <span className="text-[10px] font-mono text-[#8c8273]">실시간 자동 반영</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            {mbtiDistributionList.map((item) => {
              const barWidth = (item.count / maxVal) * 100;
              return (
                <div key={item.mbti} className="flex items-center gap-3 text-xs">
                  <span className="w-20 font-mono font-bold text-[#2d2a26] flex items-center gap-1">
                    <span>{item.emoji}</span> {item.mbti}
                  </span>
                  <div className="flex-1 h-3 bg-[#f5f2ed] rounded-full overflow-hidden border border-[#e5e0d8]">
                    <div
                      className="h-full bg-[#5a5a40] rounded-full transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    ></div>
                  </div>
                  <span className="w-12 text-right font-mono font-bold text-[#f27d26]">
                    {item.count}명
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#1a1a1a] text-white rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-[#333] transition-colors"
          >
            대시보드 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
