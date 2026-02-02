// @ts-nocheck
const dropdowns = document.querySelectorAll('.dropdown');

dropdowns.forEach(dropdown => {
  const menu = dropdown.querySelector('.menu');
  const select = dropdown.querySelector('.select');
  const caret = dropdown.querySelector('.caret');
  const options = dropdown.querySelectorAll(".menu li");
  const selected = dropdown.querySelector('.dropdowns-sub .selected');

  select?.addEventListener("click", () => {
    menu.classList.toggle("menu-open");
    caret.classList.toggle('caret-rotate');
    select.classList.toggle('select-clicked');
  });

  options.forEach(option => {
    option.addEventListener("click", () => {
      selected.innerText = option.innerText;
      menu.classList.remove("menu-open");
      caret.classList.remove('caret-rotate');
      select.classList.remove('select-clicked');

      options.forEach(o => o.classList.remove("active"));
      option.classList.add('active');
    });
  })
})

// start typing

const StartBtn = document.querySelector(".start-typing-btn");
const resultRestartBtn = document.querySelector(".result-restart-btn");

const DifficultyOptions = document.querySelector(".difficulty-options").querySelectorAll("span");

const ModeOptions = document.querySelector(".difficulty-mode").querySelectorAll("span");

DifficultyOptions.forEach((option) => {
  option.addEventListener("click", () => {
    DifficultyOptions.forEach(op => op.classList.remove("selected"));
    option.classList.add("selected");
    checkDifficulty();
  });
});

ModeOptions.forEach((option) => {
  option.addEventListener("click", () => {
    ModeOptions.forEach(op => op.classList.remove("selected"));
    option.classList.add("selected");
    checkMode();
  });
})




// typing test Started 


const textarea = document.querySelector(".text");
const restartBtn = document.querySelector(".restart-btn");
const $wpm = document.querySelector(".wpm");
const $accuracy = document.querySelector(".accuracy");
const TypingTestWindow = document.querySelector(".Typing-test-window");
const firstresultWindow = document.querySelector(".result-window");
const resultWpm = document.querySelector(".result-wpm");
const resultAccuracy = document.querySelector(".result-accuracy");
const resultCorrectchars = document.querySelector(".correct-char");
const resultIncorrectchars = document.querySelector(".Incorrect-char");
const reusltImg = document.querySelector(".reuslt-img");
const resultHeading = document.querySelector(".result-heading");
const resultDecs = document.querySelector(".result-decs");
const resultbBtnText = document.querySelector(".result-btn-text");
const $bestScore = document.querySelector('.best-score');
const confetti = document.querySelector(".confetti");


let wpm = 0;
let accuracy = 0;
let isStarted = false;
let StopTest = false;
let isTimer = false;
let firstResult = Boolean(localStorage.getItem("firstResult")) || true;
let bestScore = 0;
let LastbestScore = 0;
let chars;
let charsSpans = [];
let currentCharsIndex = 0;
let lastCharsIndex = 0;
let totalCharsInPara = 0;
let correctCharsCount = 0;
let IncorrectCharsCount = 0;
let elapsedTimeInSeconds = 0;
let difficultyMode = '';
let totalTyped = correctCharsCount + IncorrectCharsCount;
const Time = document.querySelector(".time");
bestScore = Number(localStorage.getItem("bestScore")) || 0;
LastbestScore = Number(localStorage.getItem("LastbestScore")) || bestScore;
$bestScore.innerText = `${bestScore.toFixed(0)}WPM`;
let startingMinutes = 1;
let timer = startingMinutes * 60;
let intervalId;
let startTime = null;
let endTime = null;

function updateTimer() {
  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;
  Time.innerText = `${minutes}:${seconds}`;
  timer--;
  elapsedTimeInSeconds = startingMinutes * 60 - timer;
  if (timer < 0) {
    clearInterval(intervalId);
    StopTest = true;
  }
}


function startTimer() {
  if (!isTimer) return;
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    updateTimer();
  }, 1000);
}

async function GetData() {
  const response = await fetch("../../data.json", {
    method: "GET"
  });

  const result = await response.json();
  return result;
}

function GetParagraphData() {
  GetData().then((result) => {
    const list =
      difficultyMode === "easy"
        ? result.easy
        : difficultyMode === "medium"
          ? result.medium
          : result.hard;
    const randomIndex = Math.floor(Math.random() * list.length);
    GetParagraph(list[randomIndex]);
    charsSpans[0].classList.add("indicator");
  });
}



function GetParagraph(para) {
  chars = para.text.trim();
  textarea.innerHTML = '';
  for (let i = 0; i < chars.length; i++) {
    const span = document.createElement("span");
    if (chars[i] === ' ') {
      span.classList.add("space");
    } else {
      span.classList.add("char")
    }
    span.innerText = chars[i];
    textarea.appendChild(span)
  }
  charsSpans = textarea.querySelectorAll("span");
}



window.addEventListener("keydown", (event) => {
  if (StopTest) { return }
  if (!isStarted) return;
  if (event.key.length > 1) return;
   
   if(!startTime){
    startTime = Date.now();
   }

  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
  }

  charsSpans.forEach(charS => {
    charS.classList.remove("indicator");
  });

  if (currentCharsIndex === chars.length - 1) {
    charsSpans[currentCharsIndex].classList.add("indicator");
  } else {
    charsSpans[currentCharsIndex + 1].classList.add("indicator")
  }

  if (event.key === chars[currentCharsIndex]) {
    charsSpans[currentCharsIndex].classList.add("correct");
    lastCharsIndex = currentCharsIndex;
    correctCharsCount++;
    currentCharsIndex++;
  } else {
    charsSpans[currentCharsIndex].classList.add("incorrect");
    charsSpans[currentCharsIndex].classList.add("indicator-incorrect");
    lastCharsIndex = currentCharsIndex;
    IncorrectCharsCount++;
    currentCharsIndex++;
  }
  CalculateWPM();
  CalculateAccuracy();
  if (currentCharsIndex >= chars.length) {
    endTime = Date.now();
    calculateWPM_Passage();
    if (wpm > bestScore) {
      LastbestScore = bestScore;
      bestScore = wpm;
      localStorage.setItem("LastbestScore", LastbestScore);
      localStorage.setItem("bestScore", bestScore);
      $bestScore.innerText = `${bestScore.toFixed(0)}WPM`;     
    }
    clearInterval(intervalId);
    intervalId = null;
    setTimeout(() => {
      isStarted = false;
      showFirstResultWindow();
    }, 1000);
  }
})




StartBtn.addEventListener("click", () => {
  document.querySelector(".overlay").classList.remove("active");
  checkDifficulty();
  checkMode();
  GetParagraphData();
  startTimer();
  isStarted = true;
});

restartBtn.addEventListener("click", () => {
  RestartTest();
});

resultRestartBtn.addEventListener("click", () => {
  firstresultWindow.classList.remove("active");
  TypingTestWindow.classList.add("active");
  RestartTest();
});

function checkDifficulty() {
  if (window.innerWidth < 768) {
    difficultyMode = document.querySelector(".dropdown:nth-child(1) .selected").textContent.toLowerCase();
  } else {
    difficultyMode = document.querySelector(".difficulty-options .selected").textContent.toLowerCase();
  }

}

function checkMode() {
  if (window.innerWidth < 768) {
    isTimer = document.querySelector(".dropdown:nth-child(2) .selected").innerText === "Timed(60s)" ? true : false;
  } else {
    isTimer = document.querySelector(".difficulty-mode .selected").innerText === "Timed(60s)" ? true : false;
  }
}


function RestartTest() {
  // 1️⃣ Stop previous timer completely
  clearInterval(intervalId);
  intervalId = null;

  // 2️⃣ Reset typing state
  currentCharsIndex = 0;
  lastCharsIndex = 0;
  chars = [];
  charsSpans = [];
  totalCharsInPara = 0;
  correctCharsCount = 0;
  IncorrectCharsCount = 0;
  StopTest = false;
  wpm = 0
  accuracy = 0
  CalculateAccuracy();
  CalculateWPM();
  $wpm.innerText = '0';
  // 3️⃣ Re-check selected difficulty and mode
  checkDifficulty();
  checkMode();

  // 4️⃣ Reset timer value
  timer = startingMinutes * 60;
  Time.innerText = `${Math.floor(timer / 60)}:${timer % 60}`;

  // 5️⃣ Load new paragraph
  GetParagraphData();
  isStarted = true;
  // 6️⃣ Start timer if timed mode is active
  startTimer();
}

function CalculateWPM() {
  if(!isTimer) return;
  let totalCharsTyped = correctCharsCount;
  let timeInMinutes = elapsedTimeInSeconds / 60;

  if (elapsedTimeInSeconds < 5 && isTimer) return 0;
  if (totalCharsTyped + IncorrectCharsCount < 5) return 0;
  wpm = Math.round(totalCharsTyped / 5) / timeInMinutes;
  $wpm.innerText = `${wpm.toFixed(0)}`;
}

function calculateWPM_Passage() {
  const elapsedTimeInSeconds = (endTime - startTime) / 1000;
  const elapsedTimeInMinutes = elapsedTimeInSeconds / 60;

  const totalTypedChars = correctCharsCount + IncorrectCharsCount;

  // 🛑 Prevent fake WPM
  if (elapsedTimeInSeconds < 5 || totalTypedChars < 10) {
    $wpm.innerText = "0";
    return;
  }

  wpm = Math.round((correctCharsCount / 5) / elapsedTimeInMinutes);
  $wpm.innerText = wpm;
}


function CalculateAccuracy() {
  totalTyped = correctCharsCount + IncorrectCharsCount;
  accuracy = totalTyped === 0 ? 0 : (correctCharsCount / totalTyped) * 100;
  $accuracy.innerText = `${accuracy.toFixed(0)}%`;
}


function showFirstResultWindow() {
  TypingTestWindow.classList.remove("active");
  resultWpm.innerText = `${wpm.toFixed(0)}`;
  resultAccuracy.innerText = `${accuracy.toFixed(0)}%`;
  resultCorrectchars.innerText = `${correctCharsCount}`;
  resultIncorrectchars.innerText = `${IncorrectCharsCount}`;
  if (firstResult) {
    firstResult = false;
    localStorage.setItem("firstResult", firstResult);
    firstresultWindow.classList.add("active");
  } else if (bestScore  > LastbestScore ) {
    reusltImg.src = "./assets/images/icon-new-pb.svg";
    reusltImg.classList.remove("active");
    resultHeading.innerText = "High Score smashed!";
    resultDecs.innerText = "You're getting faster. That was incredible typing.";
    resultbBtnText.innerText = "Beat This Score"
    confetti.classList.add("active");
    firstresultWindow.classList.add("active");
  }
  else {
    reusltImg.src = "./assets/images/icon-completed.svg";
    reusltImg.classList.add("active");
    resultHeading.innerText = "Test Complete!";
    resultDecs.innerText = "Solid run. keep pushing to beat your High Score";
    resultbBtnText.innerText = "Go Again"
    confetti.classList.remove("active");
    firstresultWindow.classList.add("active");
  }
}

