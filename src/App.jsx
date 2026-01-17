import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react';

const App = () => {
  const [screen, setScreen] = useState('setup');
  const [golfCourseName, setGolfCourseName] = useState('');
  const [defaultPar, setDefaultPar] = useState(3);
  const [currentCourse, setCurrentCourse] = useState('A');
  const [currentHole, setCurrentHole] = useState(1);
  const [scores, setScores] = useState({
    A: Array(9).fill(null),
    B: Array(9).fill(null),
    C: Array(9).fill(null),
    D: Array(9).fill(null)
  });

  useEffect(() => {
    const savedData = sessionStorage.getItem('parkGolfData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setGolfCourseName(data.golfCourseName || '');
      setDefaultPar(data.defaultPar || 3);
      setScores(data.scores || scores);
      setCurrentCourse(data.currentCourse || 'A');
      setCurrentHole(data.currentHole || 1);
      if (data.golfCourseName) {
        setScreen('scoring');
      }
    }
  }, []);

  useEffect(() => {
    if (screen !== 'setup') {
      const data = {
        golfCourseName,
        defaultPar,
        scores,
        currentCourse,
        currentHole
      };
      sessionStorage.setItem('parkGolfData', JSON.stringify(data));
    }
  }, [golfCourseName, defaultPar, scores, currentCourse, currentHole, screen]);

  const startGame = () => {
    if (golfCourseName.trim()) {
      setScreen('scoring');
    }
  };

  const recordScore = (score) => {
    const newScores = { ...scores };
    newScores[currentCourse][currentHole - 1] = score;
    setScores(newScores);

    setTimeout(() => {
      if (currentHole < 9) {
        setCurrentHole(currentHole + 1);
      } else if (currentCourse !== 'D') {
        const nextCourse = String.fromCharCode(currentCourse.charCodeAt(0) + 1);
        setCurrentCourse(nextCourse);
        setCurrentHole(1);
      }
    }, 300);
  };

  const previousHole = () => {
    if (currentHole > 1) {
      setCurrentHole(currentHole - 1);
    } else if (currentCourse !== 'A') {
      const prevCourse = String.fromCharCode(currentCourse.charCodeAt(0) - 1);
      setCurrentCourse(prevCourse);
      setCurrentHole(9);
    }
  };

  const nextHole = () => {
    if (currentHole < 9) {
      setCurrentHole(currentHole + 1);
    } else if (currentCourse !== 'D') {
      const nextCourse = String.fromCharCode(currentCourse.charCodeAt(0) + 1);
      setCurrentCourse(nextCourse);
      setCurrentHole(1);
    }
  };

  const switchCourse = () => {
    const courses = ['A', 'B', 'C', 'D'];
    const currentIndex = courses.indexOf(currentCourse);
    const nextIndex = (currentIndex + 1) % 4;
    setCurrentCourse(courses[nextIndex]);
    setCurrentHole(1);
  };

  const calculateTotal = () => {
    return Object.values(scores).flat().filter(s => s !== null).reduce((sum, s) => sum + s, 0);
  };

  const calculateCourseTotal = (course) => {
    return scores[course].filter(s => s !== null).reduce((sum, s) => sum + s, 0);
  };

  const resetGame = () => {
    if (window.confirm('새로운 경기를 시작하시겠습니까? 현재 기록이 삭제됩니다.')) {
      setScores({
        A: Array(9).fill(null),
        B: Array(9).fill(null),
        C: Array(9).fill(null),
        D: Array(9).fill(null)
      });
      setCurrentCourse('A');
      setCurrentHole(1);
      setScreen('setup');
      sessionStorage.removeItem('parkGolfData');
    }
  };

  // Setup Screen
  if (screen === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center p-4 md:p-8">
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl p-6 md:p-12 w-full max-w-4xl">
          <h1 className="text-3xl md:text-5xl font-bold text-green-800 mb-8 md:mb-12 text-center">
            ⛳ 파크골프 스코어보드
          </h1>
          
          <div className="space-y-6 md:space-y-8">
            <div>
              <label className="block text-xl md:text-2xl font-semibold text-gray-700 mb-2 md:mb-3">
                골프장 이름
              </label>
              <input
                type="text"
                value={golfCourseName}
                onChange={(e) => setGolfCourseName(e.target.value)}
                className="w-full px-4 md:px-6 py-3 md:py-4 text-xl md:text-2xl border-2 md:border-4 border-green-300 rounded-lg md:rounded-xl focus:outline-none focus:border-green-500"
                placeholder="예: 서울파크골프장"
              />
            </div>

            <div>
              <label className="block text-xl md:text-2xl font-semibold text-gray-700 mb-2 md:mb-3">
                기본 타수 (Par)
              </label>
              <div className="flex gap-3 md:gap-4">
                {[3, 4, 5].map(par => (
                  <button
                    key={par}
                    onClick={() => setDefaultPar(par)}
                    className={`flex-1 py-4 md:py-6 text-2xl md:text-3xl font-bold rounded-lg md:rounded-xl transition-all ${
                      defaultPar === par
                        ? 'bg-green-600 text-white shadow-lg scale-105'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Par {par}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startGame}
              disabled={!golfCourseName.trim()}
              className="w-full py-5 md:py-8 text-2xl md:text-3xl font-bold bg-green-600 text-white rounded-lg md:rounded-xl hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-lg transition-all"
            >
              경기 시작
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Result Screen
  if (screen === 'result') {
    const today = new Date().toLocaleDateString('ko-KR');
    const totalScore = calculateTotal();

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 p-4 md:p-6">
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl p-4 md:p-8 max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 md:mb-8">
            <h2 className="text-2xl md:text-4xl font-bold text-blue-800">📊 경기 결과</h2>
            <button
              onClick={() => setScreen('scoring')}
              className="w-full md:w-auto px-6 md:px-8 py-3 md:py-4 text-xl md:text-2xl font-bold bg-blue-600 text-white rounded-lg md:rounded-xl hover:bg-blue-700"
            >
              돌아가기
            </button>
          </div>

          <div className="bg-blue-50 p-4 md:p-6 rounded-lg md:rounded-xl mb-6 md:mb-8">
            <p className="text-lg md:text-2xl font-semibold text-center break-words">
              {golfCourseName} | {today} | <span className="text-blue-600">총 타수: {totalScore}</span>
            </p>
          </div>

          <div className="overflow-x-auto -mx-4 md:mx-0">
            <div className="inline-block min-w-full align-middle px-4 md:px-0">
              <table className="w-full border-collapse text-sm md:text-2xl">
                <thead>
                  <tr className="bg-blue-600 text-white">
                    <th className="border border-blue-700 p-2 md:p-4 font-bold sticky left-0 bg-blue-600 z-10">
                      코스
                    </th>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(hole => (
                      <th key={hole} className="border border-blue-700 p-2 md:p-4 font-bold min-w-[40px] md:min-w-[60px]">
                        {hole}
                      </th>
                    ))}
                    <th className="border border-blue-700 p-2 md:p-4 font-bold bg-blue-700 min-w-[50px] md:min-w-[70px]">
                      계
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {['A', 'B', 'C', 'D'].map(course => (
                    <tr key={course} className="hover:bg-blue-50">
                      <td className="border border-gray-300 p-2 md:p-4 font-bold text-center bg-blue-100 sticky left-0 z-10">
                        {course}
                      </td>
                      {scores[course].map((score, idx) => (
                        <td key={idx} className="border border-gray-300 p-2 md:p-4 text-center">
                          {score || '-'}
                        </td>
                      ))}
                      <td className="border border-gray-300 p-2 md:p-4 font-bold text-center bg-blue-100">
                        {calculateCourseTotal(course) || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={resetGame}
            className="w-full mt-6 md:mt-8 py-4 md:py-6 text-xl md:text-2xl font-bold bg-red-600 text-white rounded-lg md:rounded-xl hover:bg-red-700"
          >
            새 경기 시작
          </button>
        </div>
      </div>
    );
  }

  // Scoring Screen
  const currentScore = scores[currentCourse][currentHole - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-700 to-green-900 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-lg p-3 md:p-6">
        <div className="flex justify-between items-center gap-2 md:gap-4 mb-3 md:mb-0">
          <button
            onClick={previousHole}
            className="p-2 md:p-4 bg-green-600 text-white rounded-lg md:rounded-xl hover:bg-green-700 disabled:bg-gray-300 flex-shrink-0"
            disabled={currentCourse === 'A' && currentHole === 1}
          >
            <ChevronLeft size={24} className="md:w-8 md:h-8" />
          </button>

          <div className="text-center flex-1 min-w-0">
            <h2 className="text-2xl md:text-4xl font-bold text-green-800">
              {currentCourse}코스 {currentHole}홀
            </h2>
            <p className="text-sm md:text-xl text-gray-600 mt-1 md:mt-2 truncate">
              {golfCourseName}
            </p>
          </div>

          <button
            onClick={nextHole}
            className="p-2 md:p-4 bg-green-600 text-white rounded-lg md:rounded-xl hover:bg-green-700 disabled:bg-gray-300 flex-shrink-0"
            disabled={currentCourse === 'D' && currentHole === 9}
          >
            <ChevronRight size={24} className="md:w-8 md:h-8" />
          </button>
        </div>

        <div className="flex gap-2 md:gap-4 mt-3">
          <button
            onClick={() => setScreen('result')}
            className="flex-1 p-2 md:p-4 bg-blue-600 text-white rounded-lg md:rounded-xl hover:bg-blue-700 flex items-center justify-center gap-1 md:gap-2"
          >
            <BarChart3 size={20} className="md:w-7 md:h-7" />
            <span className="text-base md:text-xl font-bold">결과보기</span>
          </button>
          <button
            onClick={switchCourse}
            className="px-4 md:px-6 py-2 md:py-4 bg-purple-600 text-white rounded-lg md:rounded-xl hover:bg-purple-700 text-base md:text-2xl font-bold whitespace-nowrap"
          >
            {currentCourse}→{currentCourse === 'D' ? 'A' : String.fromCharCode(currentCourse.charCodeAt(0) + 1)}
          </button>
        </div>
      </div>

      {/* Score Input Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-4 md:p-8 mb-6 md:mb-8 w-full max-w-md">
          <p className="text-white text-xl md:text-3xl font-bold text-center">
            {currentScore ? `현재 타수: ${currentScore}` : '타수를 선택하세요'}
          </p>
        </div>

        <div className="space-y-3 md:space-y-6 w-full max-w-4xl px-2">
          <div className="grid grid-cols-5 gap-2 md:gap-6">
            {[1, 2, 3, 4, 5].map(score => (
              <button
                key={score}
                onClick={() => recordScore(score)}
                className={`aspect-square text-3xl md:text-5xl font-bold rounded-xl md:rounded-2xl shadow-lg transition-all ${
                  currentScore === score
                    ? 'bg-yellow-400 text-gray-900 scale-110'
                    : 'bg-white text-green-800 hover:bg-green-100 active:scale-95'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-2 md:gap-6">
            {[6, 7, 8, 9, 10].map(score => (
              <button
                key={score}
                onClick={() => recordScore(score)}
                className={`aspect-square text-3xl md:text-5xl font-bold rounded-xl md:rounded-2xl shadow-lg transition-all ${
                  currentScore === score
                    ? 'bg-yellow-400 text-gray-900 scale-110'
                    : 'bg-white text-green-800 hover:bg-green-100 active:scale-95'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;