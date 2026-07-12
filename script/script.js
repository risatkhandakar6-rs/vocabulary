

const createElement = (arr) => {
  const htmlElements = arr.map((el) => `<span class="btn">${el}</span>`);
  return htmlElements.join(" ");
}
function pronounceWord(word) {
  if (!window.speechSynthesis) {
    console.log("এই ব্রাউজারে speechSynthesis সাপোর্ট নেই");
    return;
  }

  const speakNow = () => {
    // আগের কোনো কথা বলা চলতে থাকলে থামিয়ে দিন
    window.speechSynthesis.cancel();

    const voices = window.speechSynthesis.getVoices();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";

    const englishVoice = voices.find(v => v.lang === "en-US") 
      || voices.find(v => v.lang.startsWith("en"));
    if (englishVoice) utterance.voice = englishVoice;

    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.addEventListener("voiceschanged", speakNow, { once: true });
  } else {
    speakNow();
  }
}

const manageSpinner = (status) => {
  if (status == true) {
    document.getElementById('spinner').classList.remove('hidden');
    document.getElementById('words-container').classList.add('hidden');

  } else {
    document.getElementById('words-container').classList.remove('hidden');
    document.getElementById('spinner').classList.add('hidden');
  }
}


const loadLessons = () => {
  fetch('https://openapi.programming-hero.com/api/levels/all')
    .then((res) => res.json())
     .then((json)=>readLessons(json.data))
}
const removeActive = () => {
  const lessonbBtns = document.querySelectorAll('.lesson-btn')
  // console.log(lessonbBtns)
  lessonbBtns.forEach(btn => btn.classList.remove('active'))
}

const loadWord = (id) => {
  manageSpinner(true);
  const url = `https://openapi.programming-hero.com/api/level/${id}`;
  fetch(url)
    .then((res) => res.json())
    .then((json) => {
      removeActive();
      const clickBtn = document.getElementById(`lesson-btn-${id}`);
      clickBtn.classList.add('active')
      displayWord(json.data)
    });
}
const loadDetails = async (id) => {
  const url = `https://openapi.programming-hero.com/api/word/${id}`
  
  const res = await fetch(url);
  const details = await res.json();
  displayDetails(details.data)
}
const displayDetails = (word) => {
  const detailsBox = document.getElementById('details-container')
  detailsBox.innerHTML = `<div>
        <h2 class="font-bold">${word.word}(<i class="fa-solid fa-microphone-lines"></i> : ${word.pronunciation})</h2>
    
      </div>
      <div>
        <h2 class="font-bold">Meaning</h2>
        <p class="font-bangla">${word.meaning}</p>
    
    
      </div>
      <div>
        <h2 class="font-bold">Example</h2>
        <p class="">${word.sentence}</p>
    
    
      </div>
      <div class="space-y-2">
        <h4 class=" font-bold">Synonyms
        </h4>
    
        <div class="">${createElement(word.synonyms)}
        
      </div>`;
  document.getElementById('my_modal_5').showModal();
}


  

const displayWord = (words) => {
  const card = document.getElementById('words-container');
  card.innerHTML = "";

  if (words.length == 0) {
    card.innerHTML = `<div class="text-center bg-sky-100 col-span-full rounded py-10 space-y-4">
    <img class="mx-auto" src="./assets/alert-error.png"/>
    <p class="font-bold text-1xl font-bangla text-gray-500">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
    <h2 class="font-semibold text-4xl font-bangla text-gray-600">নেক্সট Lesson এ যান</h2>
  </div>`;
    manageSpinner(false);

    return;
  }

  words.forEach((word) => {
    
    const wordDiv = document.createElement('div');
    wordDiv.innerHTML=`<div class=" bg-white text-center rounded-xl py-20 px-5 space-y-4">
    <h2 class="font-bold text-2xl">${word.word? word.word:'শব্দ পাওয়া জায়নি'}</h2>
    <p class="font-semibold">Meaning /Pronounciation</p>
    <div class="text-2xl font-medium font-bangla">"${word.meaning ? word.meaning : "অর্থ পাওয়া জায়নি"}/ ${word.pronunciation ? word.pronunciation :'উচ্চারন পাওয়া জায়নি '}"</div>
    <div class="flex justify-between items-center">
      <button onclick="loadDetails(${word.id})" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-circle-info"></i></button>
      <button onclick=" pronounceWord('${word.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-volume-high"></i></button>
    </div>
  </div>`
   card.append(wordDiv)
  })
  manageSpinner(false);

}
const readLessons = (lessons) => {
  // step - 1
  const lessonsContainer = document.getElementById('lessons-container');
  
  // step-2
  for (const lesson of lessons) {
    // step-3
    
    const btnDiv = document.createElement('div');
    btnDiv.innerHTML = `<button id="lesson-btn-${lesson.level_no}" onclick="loadWord(${lesson.level_no})" class="btn btn-outline btn-primary lesson-btn"> <i class="fa-regular fa-circle-question"></i>Lesson - ${lesson.level_no} </button>`;
    // step-4


    lessonsContainer.append(btnDiv);
  }
}
loadLessons();
document.getElementById('btn-search').addEventListener("click", () => {
  removeActive();
  const input = document.getElementById('input-search');
  const seachValue = input.value.trim().toLowerCase();
  console.log(seachValue)

  fetch('https://openapi.programming-hero.com/api/words/all')
    .then((res) => res.json())
    .then((data) => {
      const allword = data.data;
      const filterwords = allword.filter((word) => word.word.toLowerCase().includes(seachValue));
      displayWord(filterwords)
  })
})