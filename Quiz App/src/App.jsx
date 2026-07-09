import { useState } from "react";
import questions from "./data/questions";
import StartScreen from "./components/StartScreen";
import QuestionCard from "./components/QuestionCard";
import ProgressBar from "./components/ProgressBar";
import ScoreReport from "./components/ScoreReport";
import "./App.css";

const STAGES = { START: "start", QUIZ: "quiz", RESULT: "result" };

function App() {
  const [stage, setStage] = useState(STAGES.START);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  function handleStart() {
    setStage(STAGES.QUIZ);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
  }

  function handleSelect(option) {
    setSelectedOption(option);
  }

  function handleNext() {
    const updatedAnswers = [
      ...answers,
      {
        id: currentQuestion.id,
        question: currentQuestion.question,
        selected: selectedOption,
        answer: currentQuestion.answer,
      },
    ];
    setAnswers(updatedAnswers);

    if (isLastQuestion) {
      setStage(STAGES.RESULT);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  }

  function handleRestart() {
    setStage(STAGES.START);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
  }

  return (
    <div className="app-wrapper">
      <div className="app-container">
        {stage === STAGES.START && (
          <StartScreen totalQuestions={questions.length} onStart={handleStart} />
        )}

        {stage === STAGES.QUIZ && (
          <div className="quiz-wrapper">
            <ProgressBar current={currentIndex} total={questions.length} />
            <QuestionCard
              question={currentQuestion}
              questionNumber={currentIndex + 1}
              totalQuestions={questions.length}
              selectedOption={selectedOption}
              onSelect={handleSelect}
            />
            <div className="quiz-actions">
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={!selectedOption}
              >
                {isLastQuestion ? "Finish Quiz" : "Next Question"}
              </button>
            </div>
          </div>
        )}

        {stage === STAGES.RESULT && (
          <ScoreReport answers={answers} onRestart={handleRestart} />
        )}
      </div>
    </div>
  );
}

export default App;
