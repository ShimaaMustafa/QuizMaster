/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================**/
"use strict";

let playerName = document.getElementById("playerName");
let categoryMenu = document.getElementById("categorySelect");
let difficultySelect = document.getElementById("difficultySelect");
let questionsNumber = document.getElementById("questionsNumber");
let startQuizBtn = document.getElementById("startQuiz");
let quizOptions = document.getElementById("quizOptions");
let questionsContainer = document.getElementById("questionsContainer");
let loadingOverlay = document.querySelector(".loading-overlay");
let numberBtns = document.querySelectorAll(".number-btn");
let btnRestart = document.querySelector(".btn-restart");
let questionCard = document.querySelector(".question-card");
const MIN =1;
const MAX = 50;
const originalPlaceholder = questionsNumber.placeholder;
const customSelects = document.querySelectorAll(".custom-select");

// -----screen 1----
customSelects.forEach((select) => {
  const trigger = select.querySelector(".custom-select-trigger");
  const text = select.querySelector(".custom-select-text");
  const options = select.querySelectorAll(".custom-select-option");

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();

    
    customSelects.forEach((s) => {
      if (s !== select) s.classList.remove("open");
    });

    select.classList.toggle("open");
  });

  options.forEach((option) => {
    option.addEventListener("click", () => {
      text.innerHTML = option.innerHTML;
      select.dataset.value = option.dataset.value;

      options.forEach((o) => o.classList.remove("selected"));
      option.classList.add("selected");

      select.classList.remove("open");
    });
  });
});
document.addEventListener("click", () => {
  customSelects.forEach((select) => select.classList.remove("open"));
});


function updatePlaceholder(message = null) {
  if (message) {
    questionsNumber.placeholder = message;
  } else {
    questionsNumber.placeholder = originalPlaceholder;
  }
}
numberBtns.forEach((btn)=>{
  btn.addEventListener("click",()=>{
    let currentValue = parseInt(questionsNumber.value)|| MIN;
    const action = btn.dataset.action;
    if (action === "decrement" && currentValue === MIN) {
      questionsNumber.value = "";
      updatePlaceholder();
      return;
    }

    if (action === "increment" && currentValue === MAX) {
      questionsNumber.value = "";
      updatePlaceholder();
      return;
    }
    if (action==="increment")currentValue++;
    if (action=== "decrement") currentValue--;
      questionsNumber.value = currentValue;
  });
});

// ----------------------------------------------


class quizApi {
  baseUrl = "https://opentdb.com/api.php?";
  constructor({ amount, category, difficulty }) {
    this.amount = amount;
    this.category = category;
    this.difficulty = difficulty;
  }
  async fetchData() {
    //   return this.handleApi().then((data)=>{
    //     if (data.results){
    //       return data.results
    //     }else{
    //         return null;
    //     }
    //   });
    // }
    //   async handleApi(){
    //     const params = new URLSearchParams();
    //     params.append("amount",this.amount);
    //     params.append("category", this.category );
    //     params.append("difficulty", this.difficulty);
    //     return (await fetch(`${this.baseUrl}${params}`)).json();
    //   }
    const params = new URLSearchParams();
    params.append("amount", this.amount);
    if (this.category) params.append("category", this.category);
    if (this.difficulty) params.append("difficulty", this.difficulty);

    const res = await fetch(`${this.baseUrl}${params}`);
    const data = await res.json();
    console.log(data.results);
    return data.results;
  }
}

class Quiz extends quizApi {
  constructor({ amount, category, difficulty , playerName}) {
    super({ amount, category, difficulty });
    this.playerName = playerName;
  }
  async handeleQuestions() {
    const data = await this.fetchData();
    this.handeleUi();
    new Questions(data, 0, 0,this.playerName).displayQuestion();
  }
  handeleUi() {
    quizOptions.classList.add("hidden");
    loadingOverlay.classList.remove("hidden");
    setTimeout(() => {
      loadingOverlay.classList.add("hidden");
    }, 2000);
  }
}
function shuffleAnswers(arr) {
  return arr.sort(() => Math.random() - 0.5);
}


let timerInterval = null;
class Questions {
  constructor(questions, index , score, playerName) {
    this.playerName = playerName;
    if (!questions || !questions[index]) {
      console.error("invalid", questions, index);
      return;
    }
    this.questions = questions;
    this.index = index;
    this.difficulty = questions[index].difficulty;
    
    console.log(questions);
    console.log(index);

    this.question = questions[index].question;
    this.correct_answer = questions[index].correct_answer;
    this.answers = shuffleAnswers([
      questions[index].correct_answer,
      ...questions[index].incorrect_answers,
    ]);
    this.score = score
    console.log(this.answers);
  }
  displayQuestion() {
    setTimeout(()=>{
          questionsContainer.innerHTML = `    
    <div class="game-card question-card">
      
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}/${
      this.questions.length
    }</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${((this.index + 1) / this.questions.length) * 100}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>General Knowledge</span>
        </div>
        <div class="stat-badge difficulty easy">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.difficulty}</span>
        </div>
        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">15</span>s
        </div>
        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.questions.length}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        ${this.handeleAnswers()}
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.score}</div>
        </div>
      </div>
    </div>
    `;
    this.startTimer();
    console.log(this.isCorrectedAnswer());
    this.isCorrectedAnswer();
    },2000);
  };
        startTimer() {
  let timeLeft = 15;
  const timerEl = document.querySelector(".timer-value");
  if (!timerEl) return;

  
  if (timerInterval) {
    clearInterval(timerInterval);
  }

  timerEl.textContent = timeLeft;

  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      this.handleTimeOut();
    };
  }, 1000);
        };
handleTimeOut() {
  setTimeout(() => {
    if (this.index + 1 < this.questions.length) {
      new Questions(this.questions, this.index + 1, this.score , this.playerName).displayQuestion();
    } else {
      this.showResults(this.score);
    }
  }, 500);
}


  handeleAnswers() {
    return this.answers
      .map(
        (answer) => `
  <button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">^-^</span>
          <span class="answer-text">${answer}</span>
        </button>
  `
      )
      .join("");
  }
  isCorrectedAnswer() {
    let answered = false;
    document.querySelectorAll(".answer-btn").forEach((button) => {
      button.addEventListener("click", (e) => {
        // console.log(e.target.innerText);
        if (answered) return;
        answered = true;
        clearInterval(timerInterval);
        // if (
        //   e.target.innerText.trim().toLowerCase() ===
        //   this.correct_answer.trim().toLowerCase()
        // ) {
        //   e.target.classList.add("correct");
        //   console.log("corect");
        // } else {
        //   e.target.classList.add("wrong");
        //   console.log("wrong");
        // }
        let newscore = this.score;
        const selectedAnswer = e.currentTarget.dataset.answer
          .trim()
          .toLowerCase();

        const correctAnswer = this.correct_answer.trim().toLowerCase();

        if (selectedAnswer === correctAnswer) {
          e.currentTarget.classList.add("correct");
          newscore++;
          console.log("correct");
        } else {
          e.currentTarget.classList.add("wrong");
          console.log("wrong");
        }
        setTimeout(() => {
          if (this.index + 1 < this.questions.length) {
            new Questions(this.questions, this.index + 1 , newscore , this.playerName).displayQuestion();
          }else{
              this.showResults(newscore);
                console.log("Erorr");
          }
        }, 2000);
      });
    });
  }

  showResults(finalScore){
    questionsContainer.innerHTML =`
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${finalScore}/${this.questions.length}</p>
      <p class="results-percentage">${((finalScore/this.questions.length)*100)+"%"} Accuracy</p>
      
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
      
      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
          <li class="leaderboard-item gold">
            <span class="leaderboard-rank">#${this.index}</span>
            <span class="leaderboard-name">${this.playerName}</span>
            <span class="leaderboard-score">${((finalScore/this.questions.length)*100)+"%"}</span>
          </li>
          <li class="leaderboard-item silver">
            <span class="leaderboard-rank">#2</span>
            <span class="leaderboard-name">Player</span>
            <span class="leaderboard-score">57%</span>
          </li>
          <li class="leaderboard-item bronze">
            <span class="leaderboard-rank">#3</span>
            <span class="leaderboard-name">Player</span>
            <span class="leaderboard-score">50%</span>
          </li>
        </ul>
      </div>
      
      <div class="action-buttons">
        <button class="btn-restart">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>

    `;
    this.handleRestart();
  }
handleRestart() {
  const restartBtn = document.querySelector(".btn-restart");
  if (!restartBtn) return;

  restartBtn.addEventListener("click", () => {
    quizOptions.classList.remove("hidden");

    questionsContainer.classList.add("hidden");

    questionsContainer.innerHTML = "";
    questionsNumber.value = "10";
    categoryMenu.value = "";
    difficultySelect.value = "";
    playerName.value = "";
  });
}

};

startQuizBtn.addEventListener("click", function () {
  const playerNameValue =
    playerName.value.trim() !== ""
      ? playerName.value.trim()
      : "Player";
  const quizObj = new Quiz({
    amount: questionsNumber.value,
    category: categoryMenu.value,
    difficulty: difficultySelect.value,
    playerName : playerNameValue,
  });quizObj.handeleQuestions();
  
  console.log(quizObj.handeleQuestions());
});





/** This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements Doneeeeeeeeeeeeeeeee
 * - Form validation Doneeeeeeeeeeeeeeeee
 * - Starting the quiz Doneeeeeeeeeeeeeeeee
 * - Loading/error states Doneeeeeeeeeeeeeeeee
 *
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions Doneeeeeeeeeeeeeeeee
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 *
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */

// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()

// ============================================
// TODO: Create variable to store current quiz
// ============================================
// let currentQuiz = null;

// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure

// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay

// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)

// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect

// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null

// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message

// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()
