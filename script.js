
var storageKey = 'dragonChampionsQuestsV1';
var quests = [];

function loadQuests() {
  var saved = localStorage.getItem(storageKey);
  if (saved !== null) {
    try {
      var list = JSON.parse(saved);
      if (Array.isArray(list)) return list;
    } catch (error) {
      console.log('Could not load saved quests.');
    }
  }
  return [];
}

function saveQuests() {
  localStorage.setItem(storageKey, JSON.stringify(quests));
}

function getEarnedXP() {
  var total = 0;
  for (var i = 0; i < quests.length; i++) {
    if (quests[i].done) total += quests[i].xp;
  }
  return total;
}

function showQuests() {
  var list = document.getElementById('quest-list');
  if (!list) return;
  list.innerHTML = '';
  var completed = 0;

  for (var i = 0; i < quests.length; i++) {
    var quest = quests[i];
    if (quest.done) completed++;

    var card = document.createElement('div');
    card.className = 'quest-circle interactive-quest';
    var label = document.createElement('label');
    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = quest.done;
    checkbox.setAttribute('aria-label', 'Complete ' + quest.name);
    checkbox.dataset.questId = quest.id;
    checkbox.addEventListener('change', changeQuest);

    var heading = document.createElement('span');
    heading.className = 'quest-title';
    heading.textContent = quest.name;
    var description = document.createElement('span');
    description.className = 'quest-description';
    description.textContent = quest.description;
    var points = document.createElement('strong');
    points.textContent = '+' + quest.xp + ' XP';
    label.appendChild(checkbox);
    label.appendChild(heading);
    label.appendChild(description);
    label.appendChild(points);

    var removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-quest';
    removeButton.textContent = 'Delete';
    removeButton.setAttribute('aria-label', 'Delete ' + quest.name);
    removeButton.dataset.questId = quest.id;
    removeButton.addEventListener('click', deleteOneQuest);
    card.appendChild(label);
    card.appendChild(removeButton);
    list.appendChild(card);
  }

  var total = getEarnedXP();
  var bonus = 0;
  if (quests.length > 0 && completed === quests.length) bonus = 250;
  var bonusText = bonus ? ' + 250 Daily Bonus!' : '';
  document.getElementById('xp-total').textContent = 'Earned XP: ' + total + bonusText + ' | Total: ' + (total + bonus);
  document.getElementById('quest-message').textContent = quests.length ? completed + ' of ' + quests.length + ' quests complete' : 'Add a quest to get started.';
}

function changeQuest(event) {
  var id = event.target.dataset.questId;
  for (var i = 0; i < quests.length; i++) {
    if (quests[i].id === id) quests[i].done = event.target.checked;
  }
  saveQuests();
  showQuests();
}

function deleteOneQuest(event) {
  var id = event.target.dataset.questId;
  for (var i = 0; i < quests.length; i++) {
    if (quests[i].id === id) {
      quests.splice(i, 1);
      break;
    }
  }
  saveQuests();
  showQuests();
}

function addQuest() {
  var nameInput = document.getElementById('quest-name');
  var xpInput = document.getElementById('quest-xp');
  var name = nameInput.value.trim();
  var xp = xpInput.value.trim() === '' ? 100 : Number(xpInput.value);
  if (!name || name.length > 60 || !Number.isInteger(xp) || xp < 1 || xp > 1000) {
    document.getElementById('quest-message').textContent = 'Enter a quest name (up to 60 characters) and XP between 1 and 1000.';
    return;
  }
  quests.push({ id: 'quest-' + Date.now() + '-' + Math.random().toString(36).slice(2), name: name, description: 'Custom daily quest', xp: xp, done: false });
  saveQuests();
  showQuests();
  document.getElementById('quest-message').textContent = 'Quest added: ' + name + '!';
  nameInput.value = '';
  xpInput.value = '100';
  nameInput.focus();
}

function deleteCheckedQuest() {
  for (var i = 0; i < quests.length; i++) {
    if (quests[i].done) {
      quests.splice(i, 1);
      saveQuests();
      showQuests();
      return;
    }
  }
  document.getElementById('quest-message').textContent = 'Check a quest first, then click Delete Quest.';
}

// Keep the preview description in sync with the selected artwork.
function updateProfilePreview(type, choice) {
  var preview = document.getElementById(type + '-preview');
  var options = document.querySelectorAll('input[name="' + type + '"]');
  preview.src = 'images/' + type + choice + '.png';
  preview.alt = options[Number(choice) - 1].parentElement.querySelector('img').alt;
}

function chooseProfileImage(event) {
  var radio = event.target;
  var type = radio.name;
  var choice = radio.dataset.choice;
  updateProfilePreview(type, choice);
  localStorage.setItem('dragonChampions-' + type, choice);
}

function setupProfileChoice(type) {
  var radios = document.querySelectorAll('input[name="' + type + '"]');
  var selected = Number(localStorage.getItem('dragonChampions-' + type)) || 1;
  if (selected < 1 || selected > 4) selected = 1;
  for (var i = 0; i < radios.length; i++) {
    radios[i].dataset.choice = String(i + 1);
    radios[i].checked = (i + 1 === selected);
    radios[i].addEventListener('change', chooseProfileImage);
  }
  updateProfilePreview(type, selected);
}

// Save a custom Champion name on this browser.
function setupChampionName() {
  var name = document.getElementById('champion-name');
  var edit = document.getElementById('edit-champion-name');
  var form = document.getElementById('champion-name-form');
  var input = document.getElementById('champion-name-input');
  var key = 'dragonChampions-name';
  name.textContent = localStorage.getItem(key) || 'Champion';

  function closeEditor() {
    form.hidden = true;
    edit.hidden = false;
    edit.focus();
  }

  edit.addEventListener('click', function () {
    input.value = name.textContent;
    form.hidden = false;
    edit.hidden = true;
    input.focus();
    input.select();
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var newName = input.value.trim();
    if (!newName) {
      input.focus();
      return;
    }
    localStorage.setItem(key, newName);
    name.textContent = newName;
    closeEditor();
  });
  document.getElementById('cancel-champion-name').addEventListener('click', closeEditor);
}

function startWebsite() {
  quests = loadQuests();
  if (document.getElementById('quest-list')) {
    showQuests();
    document.querySelector('.add-button').addEventListener('click', addQuest);
    document.querySelector('.delete-button').addEventListener('click', deleteCheckedQuest);
  }
  if (document.getElementById('avatar-preview')) {
    setupChampionName();
    setupProfileChoice('avatar');
    setupProfileChoice('dragon');
    var completed = 0;
    for (var i = 0; i < quests.length; i++) {
      if (quests[i].done) completed++;
    }
    document.getElementById('quest-completed').textContent = completed;
    document.getElementById('champion-level').textContent = 'Level ' + (Math.floor(getEarnedXP() / 500) + 1);
  }
}

startWebsite();

if (typeof jQuery !== 'undefined') {
  jQuery(function ($) {
    var dragon = $('#dragonLogo');
    if (dragon.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var dragonCycles = 0;
      function floatDragon() {
        if (dragonCycles++ >= 2) return;
        dragon.animate({ top: '-15px' }, 1200)
              .animate({ top: '0px' }, 1200, floatDragon);
      }
      floatDragon();
    }
  });
}

if (typeof jQuery !== 'undefined') {
  jQuery(function ($) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function floatProfileImage(selector, distance, speed) {
      var picture = $(selector);
      if (!picture.length) return;
      var cycles = 0;
      function floatAgain() {
        if (cycles++ >= 1) return;
        picture.animate({ top: -distance + 'px' }, speed)
               .animate({ top: '0px' }, speed, floatAgain);
      }
      floatAgain();
    }

    floatProfileImage('#avatar-preview', 10, 1400);
    floatProfileImage('#dragon-preview', 14, 1700);
  });
}

// Rewards page: reads the same saved quests as Daily Quest.
function showRewards() {
  var xpElement = document.getElementById('reward-xp');
  if (!xpElement) return;
  var completed = quests.filter(function (quest) { return quest.done; }).length;
  var bonus = quests.length > 0 && completed === quests.length ? 250 : 0;
  xpElement.textContent = getEarnedXP() + bonus;
  document.getElementById('reward-completed').textContent = completed;
  if (completed > 0) {
    document.getElementById('achievement-badge').classList.add('unlocked');
    document.getElementById('badge-title').textContent = 'First Quest Unlocked!';
    document.getElementById('badge-message').textContent = 'You completed your first quest. Keep going, Champion!';
  }
}
showRewards();

// The contact form uses its HTML action and POST method to send messages to Formspree.
