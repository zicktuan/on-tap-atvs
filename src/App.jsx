import React, { useState, useEffect } from 'react';
import questionsData from './questionsData.json';

export default function App() {
  // State quản lý màn hình và chế độ thi
  const [mode, setMode] = useState('menu'); // 'menu', 'quiz'
  const [examType, setExamType] = useState(''); // 'all' (tổng hợp), 'random' (đề 50 câu)
  const [selectedExamId, setSelectedExamId] = useState(null); // Đề số mấy (1-20)
  
  // State chứa danh sách câu hỏi hiện tại của đề đang làm
  const [currentQuestions, setCurrentQuestions] = useState([]);
  // State lưu đáp án user chọn: { [questionId]: "Nội dung đáp án" }
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 phút = 1800 giây

  // Hàm tạo danh sách câu hỏi cố định cho 20 đề từ file gốc dựa trên ID đề
  // Kỹ thuật này giúp Đề 1, Đề 2... luôn có bộ 50 câu cố định mỗi lần vào
  const generateExamQuestions = (examId, allQuestions) => {
    // Dùng một thuật toán giả lập random dựa trên số thứ tự đề (Seed) để cố định câu hỏi cho từng đề
    const shuffled = [...allQuestions].sort((a, b) => {
      return Math.sin(a.id + examId) - Math.sin(b.id + examId);
    });
    return shuffled.slice(0, 50);
  };

  // Bắt đầu làm bài
  const startQuiz = (type, examId = null) => {
    setExamType(type);
    setSelectedExamId(examId);
    setMode('quiz');
    setIsSubmitted(false);
    setUserAnswers({});
    
    if (type === 'all') {
      setCurrentQuestions(questionsData);
      setTimeLeft(null); // Không giới hạn thời gian
    } else {
      const examQuestions = generateExamQuestions(examId, questionsData);
      setCurrentQuestions(examQuestions);
      setTimeLeft(1800); // Đặt giờ 30 phút
    }
  };

  // Xử lý đếm ngược thời gian
  useEffect(() => {
    if (isSubmitted || timeLeft === null) return;

    if (timeLeft === 0) {
      handleSubmission();
      alert("Hết giờ làm bài! Hệ thống đã tự động nộp bài.");
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  // Chọn đáp án cho câu hỏi
  const handleSelectAnswer = (qId, answerText) => {
    if (isSubmitted) return; // Đã nộp bài thì không cho chọn lại
    setUserAnswers(prev => ({
      ...prev,
      [qId]: answerText
    }));
  };

  // Nộp bài và tính điểm
  const handleSubmission = () => {
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tính toán số câu đúng, sai và tổng điểm
  const getScore = () => {
    let correct = 0;
    let wrong = 0;
    currentQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) correct++;
      else if (userAnswers[q.id]) wrong++;
    });
    return { correct, wrong, total: correct * 2 };
  };

  // Định dạng hiển thị thời gian (mm:ss)
  const formatTime = (seconds) => {
    if (seconds === null) return "Không giới hạn";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans">
      {/* HEADER */}
      <header className="bg-blue-600 text-white shadow-md sticky top-0 z-50 py-4 px-6 flex justify-between items-center">
        <h1 className="text-xl font-bold cursor-pointer" onClick={() => setMode('menu')}>
          Hệ Thống Ôn Tập Lý Thuyết Trắc Nghiệm
        </h1>
        {mode === 'quiz' && (
          <div className="flex items-center space-x-4">
            <span className={`text-lg font-mono font-bold px-3 py-1 rounded ${timeLeft !== null && timeLeft < 300 ? 'bg-red-500 animate-pulse' : 'bg-blue-700'}`}>
              Thời gian: {formatTime(timeLeft)}
            </span>
            {!isSubmitted && (
              <button 
                onClick={handleSubmission}
                className="bg-green-500 hover:bg-green-600 font-bold px-4 py-2 rounded shadow transition"
              >
                Nộp Bài
              </button>
            )}
            <button 
              onClick={() => setMode('menu')}
              className="bg-gray-500 hover:bg-gray-600 text-sm px-3 py-2 rounded transition"
            >
              Thoát
            </button>
          </div>
        )}
      </header>

      {/* MÀN HÌNH CHỌN ĐỀ (MENU) */}
      {mode === 'menu' && (
        <main className="max-w-5xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow p-6 mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Chào mừng bạn đến với trình luyện thi lý thuyết</h2>
            <p className="text-gray-500">Hãy lựa chọn chế độ học tập phù hợp phía dưới.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Cột trái: Đề tổng hợp */}
            <div className="bg-white rounded-lg shadow p-6 flex flex-col justify-between border-t-4 border-orange-500">
              <div>
                <h3 className="text-xl font-bold text-orange-600 mb-3">Đề Ôn Tập Tổng Hợp</h3>
                <p className="text-gray-600 text-sm mb-4">Bao gồm toàn bộ tất cả các câu hỏi có trong hệ thống. Không giới hạn thời gian làm bài, phù hợp để đọc và học thuộc lý thuyết.</p>
              </div>
              <button 
                onClick={() => startQuiz('all')}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded transition"
              >
                Luyện Tập Ngay ({questionsData.length} câu)
              </button>
            </div>

            {/* Cột phải: 20 Đề thi thử */}
            <div className="md:col-span-2 bg-white rounded-lg shadow p-6 border-t-4 border-blue-500">
              <h3 className="text-xl font-bold text-blue-600 mb-2">Danh Sách 20 Đề Thi Thử</h3>
              <p className="text-gray-600 text-sm mb-4">Mỗi đề gồm 50 câu hỏi được trộn ngẫu nhiên. Thời gian làm bài nghiêm túc: 30 phút.</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: 20 }, (_, i) => i + 1).map((examId) => (
                  <button
                    key={examId}
                    onClick={() => startQuiz('random', examId)}
                    className="bg-gray-50 hover:bg-blue-50 hover:text-blue-600 text-gray-700 font-semibold py-3 px-2 border border-gray-200 rounded text-center transition shadow-sm"
                  >
                    Đề số {examId}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* MÀN HÌNH LÀM BÀI TRẮC NGHIỆM */}
      {mode === 'quiz' && (
        <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Cột Nội Dung Câu Hỏi (Rộng) */}
          <div className="lg:col-span-3 space-y-6">
            {isSubmitted && (
              <div className="bg-white rounded-lg shadow p-6 border-l-8 border-green-500">
                <h3 className="text-2xl font-bold text-green-600 mb-2">Kết Quả Bài Thi</h3>
                <p className="text-lg">Bạn đã làm đúng: <span className="font-bold text-2xl text-blue-600">{getScore().correct}</span> / {currentQuestions.length} câu.</p>
                <p className="text-lg">Bạn làm sai: <span className="font-bold text-2xl text-red-600">{getScore().wrong}</span> câu.</p>
                <p className="text-lg">Tổng điểm: <span className="font-bold text-2xl text-green-700">{getScore().total}</span></p>
                <p className="text-gray-500 text-sm mt-1">Xem lại chi tiết các đáp án đúng (bôi xanh) và phương án bạn chọn sai (bôi đỏ) bên dưới.</p>
                <button 
                  onClick={() => setMode('menu')} 
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
                >
                  Quay Lại Trang Chủ
                </button>
              </div>
            )}

            {currentQuestions.map((q, index) => {
              const isUserWrong = isSubmitted && userAnswers[q.id] !== q.correctAnswer;
              
              return (
                <div key={q.id} id={`q-${index + 1}`} className="bg-white rounded-lg shadow p-6 transition">
                  <div className="font-bold text-lg text-gray-800 mb-4 whitespace-pre-wrap">
                    {`Câu ${index + 1}: ${q.content.replace(/^Câu \d+:\s*/i, '')}`}
                  </div>

                  <div className="space-y-3">
                    {q.answers.map((answer, aIdx) => {
                      const isSelected = userAnswers[q.id] === answer;
                      const isCorrectAns = answer === q.correctAnswer;

                      // Thết lập màu sắc tương ứng theo trạng thái nộp bài
                      let optionStyle = "border-gray-200 bg-gray-50 hover:bg-gray-100 cursor-pointer";
                      if (isSelected && !isSubmitted) optionStyle = "border-blue-500 bg-blue-50 font-medium";
                      
                      if (isSubmitted) {
                        optionStyle = "border-gray-100 bg-gray-50 opacity-70 cursor-not-allowed";
                        if (isCorrectAns) optionStyle = "border-green-500 bg-green-100 font-semibold text-green-800 shadow-sm";
                        if (isSelected && !isCorrectAns) optionStyle = "border-red-500 bg-red-100 text-red-800 font-semibold";
                      }

                      return (
                        <div
                          key={aIdx}
                          onClick={() => handleSelectAnswer(q.id, answer)}
                          className={`flex items-start p-3 border rounded-lg transition ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            checked={isSelected}
                            disabled={isSubmitted}
                            onChange={() => handleSelectAnswer(q.id, answer)}
                            className="mt-1 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <span className="text-gray-700">{answer}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* BẢNG ĐIỀU HƯỚNG SIDEBAR (Bên phải - Cố định khi cuộn) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4 sticky top-24 max-h-[80vh] flex flex-col">
              <h4 className="font-bold text-gray-700 mb-3 text-center pb-2 border-b">
                {examType === 'all' ? 'Đề Tổng Hợp' : `Đề Số ${selectedExamId}`}
              </h4>
              
              {/* Lưới ô số câu hỏi */}
              <div className="grid grid-cols-5 gap-2 overflow-y-auto pr-1 flex-grow">
                {currentQuestions.map((q, idx) => {
                  const hasAnswered = !!userAnswers[q.id];
                  const isCorrect = userAnswers[q.id] === q.correctAnswer;
                  
                  let btnStyle = "bg-gray-100 text-gray-700 hover:bg-gray-200";
                  if (hasAnswered && !isSubmitted) btnStyle = "bg-blue-500 text-white font-bold";
                  
                  if (isSubmitted) {
                    btnStyle = isCorrect ? "bg-green-500 text-white font-bold" : "bg-red-500 text-white font-bold";
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        const el = document.getElementById(`q-${idx + 1}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className={`h-9 w-9 rounded text-sm font-semibold transition flex items-center justify-center shadow-sm ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Chú giải ý nghĩa màu sắc */}
              <div className="mt-4 pt-3 border-t text-xs space-y-2 text-gray-500">
                <div className="flex items-center"><div className="w-3 h-3 bg-gray-200 rounded mr-2"></div> Chưa làm</div>
                <div className="flex items-center"><div className="w-3 h-3 bg-blue-500 rounded mr-2"></div> Đã chọn đáp án</div>
                {isSubmitted && (
                  <>
                    <div className="flex items-center"><div className="w-3 h-3 bg-green-500 rounded mr-2"></div> Câu trả lời Đúng</div>
                    <div className="flex items-center"><div className="w-3 h-3 bg-red-500 rounded mr-2"></div> Câu trả lời Sai</div>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}