import questions from "../data/questions";

function ScoreReport({ answers, onRestart }) {
  const score = answers.filter((a) => a.selected === a.answer).length;
  const total = answers.length;
  const percentage = Math.round((score / total) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { label: "Excellent!", color: "#22c55e", emoji: "🏆" };
    if (percentage >= 70) return { label: "Good Job!", color: "#3b82f6", emoji: "🎯" };
    if (percentage >= 50) return { label: "Not Bad!", color: "#f59e0b", emoji: "📚" };
    return { label: "Keep Practicing!", color: "#ef4444", emoji: "💪" };
  };

  const grade = getGrade();

  return (
    <div className="score-report">
      <div className="score-header">
        <div className="score-emoji">{grade.emoji}</div>
        <h2 className="score-title">Quiz Complete!</h2>
        <p className="score-grade" style={{ color: grade.color }}>{grade.label}</p>
      </div>

      <div className="score-summary">
        <div className="score-circle" style={{ borderColor: grade.color }}>
          <span className="score-number" style={{ color: grade.color }}>{score}</span>
          <span className="score-divider">/{total}</span>
        </div>
        <p className="score-percentage">{percentage}% correct</p>
      </div>

      <div className="score-stats">
        <div className="stat correct">
          <span className="stat-count">{score}</span>
          <span className="stat-label">Correct</span>
        </div>
        <div className="stat incorrect">
          <span className="stat-count">{total - score}</span>
          <span className="stat-label">Incorrect</span>
        </div>
      </div>

      <div className="answers-review">
        <h3 className="review-title">Answer Review</h3>
        {answers.map((a, index) => {
          const isCorrect = a.selected === a.answer;
          return (
            <div key={a.id} className={`review-item ${isCorrect ? "correct" : "incorrect"}`}>
              <div className="review-question-row">
                <span className="review-num">Q{index + 1}</span>
                <span className="review-status">{isCorrect ? "✓" : "✗"}</span>
              </div>
              <p className="review-question">{a.question}</p>
              {!isCorrect && (
                <p className="review-your-answer">
                  Your answer: <span>{a.selected || "Not answered"}</span>
                </p>
              )}
              <p className="review-correct-answer">
                Correct answer: <span>{a.answer}</span>
              </p>
            </div>
          );
        })}
      </div>

      <button className="btn btn-primary restart-btn" onClick={onRestart}>
        Restart Quiz
      </button>
    </div>
  );
}

export default ScoreReport;
