function QuestionCard({ question, questionNumber, totalQuestions, selectedOption, onSelect }) {
  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">Question {questionNumber} of {totalQuestions}</span>
      </div>
      <h2 className="question-text">{question.question}</h2>
      <div className="options-grid">
        {question.options.map((option, index) => {
          const letter = ["A", "B", "C", "D"][index];
          const isSelected = selectedOption === option;
          return (
            <button
              key={option}
              className={`option-btn ${isSelected ? "selected" : ""}`}
              onClick={() => onSelect(option)}
            >
              <span className="option-letter">{letter}</span>
              <span className="option-text">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default QuestionCard;
