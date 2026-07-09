function StartScreen({ totalQuestions, onStart }) {
  return (
    <div className="start-screen">
      <div className="start-icon">🧠</div>
      <h1 className="app-title">Quiz Challenge</h1>
      <p className="start-description">
        Test your knowledge across science, geography, history, and more!
      </p>
      <div className="quiz-info">
        <div className="info-item">
          <span className="info-value">{totalQuestions}</span>
          <span className="info-label">Questions</span>
        </div>
        <div className="info-item">
          <span className="info-value">1 pt</span>
          <span className="info-label">Per Question</span>
        </div>
        <div className="info-item">
          <span className="info-value">MCQ</span>
          <span className="info-label">Format</span>
        </div>
      </div>
      <button className="btn btn-primary" onClick={onStart}>
        Start Quiz
      </button>
    </div>
  );
}

export default StartScreen;
