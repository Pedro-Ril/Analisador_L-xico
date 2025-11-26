const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
const words = [];
let transitionMatrix = {};
let finalStates = new Set();

const wordInput = document.getElementById('wordInput');
const addWordButton = document.getElementById('addWord');
const wordList = document.getElementById('wordList');
const inputField = document.getElementById('input');
const acceptedList = document.getElementById('acceptedList');
const rejectedList = document.getElementById('rejectedList');
const wordsHeader = document.getElementById('wordsHeader');

function addWord() {
  const word = wordInput.value.trim().toLowerCase();
  if (word && !words.includes(word)) {
    words.push(word);
    wordInput.value = '';
    updateTransitionMatrix();
    renderWordList();
    renderStateTable();

    wordsHeader.style.display = 'block';
  }
}

wordInput.addEventListener('keypress', (event) => {
  if (event.key === 'Enter') {
    addWord();
  }
});

addWordButton.addEventListener('click', addWord);

function renderWordList() {
  wordList.innerHTML = '';

  words.forEach((word) => {
    const wordItem = document.createElement('span');
    wordItem.textContent = word;

    const removeButton = document.createElement('button');
    removeButton.classList.add('remove-btn');
    
    const trashIcon = document.createElement('i');
    trashIcon.classList.add('fa-solid', 'fa-trash');

    removeButton.appendChild(trashIcon);
    removeButton.addEventListener('click', () => removeWord(word));

    wordItem.appendChild(removeButton);
    wordList.appendChild(wordItem);
    wordList.appendChild(document.createElement('br'));
  });
}

function removeWord(index) {
  words.splice(index, 1);
  updateTransitionMatrix();
  renderWordList();
  renderStateTable();
}

function updateTransitionMatrix() {
  transitionMatrix = {};
  finalStates.clear();
  let state = 0;

  words.forEach((word) => {
    let currentState = 0;
    for (let char of word) {
      if (!transitionMatrix[currentState]) transitionMatrix[currentState] = {};
      if (!transitionMatrix[currentState][char]) {
        state++;
        transitionMatrix[currentState][char] = state;
      }
      currentState = transitionMatrix[currentState][char];
    }
    finalStates.add(currentState);
  });

  for (let i = 0; i <= state; i++) {
    if (!transitionMatrix[i]) {
      transitionMatrix[i] = {};
    }
  }
}

function renderStateTable() {
  const headerRow = document.getElementById('headerRow');
  const tbody = stateTable.querySelector('tbody');
  tbody.innerHTML = '';
  headerRow.innerHTML = '<th>δ</th>';

  alphabet.forEach((char) => {
    const th = document.createElement('th');
    th.textContent = char;
    headerRow.appendChild(th);
  });

  Object.keys(transitionMatrix).forEach((state) => {
    const row = document.createElement('tr');
    row.id = `stateRow-${state}`;
    const stateCell = document.createElement('td');

    stateCell.textContent = `q${state}${finalStates.has(Number(state)) ? '*' : ''}`;
    row.appendChild(stateCell);

    alphabet.forEach((char) => {
      const cell = document.createElement('td');
      cell.id = `cell-q${state}-${char}`;
      const nextState = transitionMatrix[state][char];
      cell.textContent = nextState !== undefined ? `q${nextState}` : '-';
      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });
}

inputField.addEventListener('keypress', (event) => {
  const token = inputField.value.trim().toLowerCase();
  if (event.key === 'Enter') {
    const recognized = checkToken(token);

    const listItem = document.createElement('li');
    listItem.textContent = token;
    listItem.className = recognized ? 'accepted' : 'rejected';

    if (recognized) {
      acceptedList.appendChild(listItem);
    } else {
      rejectedList.appendChild(listItem);
    }

    inputField.value = '';
    highlightCurrentCell('');
  } else {
    highlightCurrentCell(token + event.key);
  }
});

function checkToken(token) {
  let currentState = 0;
  for (let char of token) {
    if (!transitionMatrix[currentState] || !transitionMatrix[currentState][char]) {
      return false;
    }
    currentState = transitionMatrix[currentState][char];
  }
  return finalStates.has(currentState);
}

function highlightCurrentCell(token) {
  let currentState = 0;

  const cells = document.querySelectorAll('td');
  cells.forEach((cell) => {
    cell.classList.remove('highlight-valid', 'highlight-invalid');
  });

  if (!token) return;

  for (let i = 0; i < token.length; i++) {
    const char = token[i];
    const cellId = `cell-q${currentState}-${char}`;
    const cell = document.getElementById(cellId);

    if (transitionMatrix[currentState] && transitionMatrix[currentState][char]) {
      if (cell) {
        cell.classList.add('highlight-valid');
      }
      currentState = transitionMatrix[currentState][char];
    } else {
      if (cell) {
        cell.classList.add('highlight-invalid');
      }
      break;
    }
  }
}

renderStateTable();
