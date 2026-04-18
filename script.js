const characters = document.querySelectorAll('.character');
const charactersStage = document.querySelector('.characters-stage');
const passwordInput = document.getElementById('passwordInput');
const passwordWrapper = document.querySelector('.password-wrapper');
const emailInput = document.getElementById('emailInput');
const loginBtn = document.getElementById('loginBtn');
const togglePw = document.getElementById('togglePw');
const orangeChar = document.getElementById('orangeChar');
const orangeMouth = orangeChar.querySelector('.mouth');
const yellowChar = document.getElementById('yellowChar');
const yellowMouth = yellowChar.querySelector('.mouth');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let isPasswordFocused = false;
let isPasswordHovered = false;
let isLoginHovered = false;
let showPassword = false;
let targetMouseX = mouseX;
let targetMouseY = mouseY;

characters.forEach((character) => {
  character.addEventListener('animationend', function handler(event) {
    if (['fallFromTop', 'fallFromLeft', 'fallFromRight', 'fallFromBottom'].includes(event.animationName)) {
      character.style.animation = 'none';
      character.removeEventListener('animationend', handler);
    }
  });
});

document.addEventListener('mousemove', (event) => {
  targetMouseX = event.clientX;
  targetMouseY = event.clientY;
});

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function updateYellowMouthDirection(direction) {
  const mouthLeft = direction >= 0 ? 54 : -2;

  yellowMouth.style.left = `${mouthLeft}px`;
}

function getYellowMouthDirection(characterRect) {
  const isCursorOverYellowChar =
    mouseX >= characterRect.left &&
    mouseX <= characterRect.right &&
    mouseY >= characterRect.top &&
    mouseY <= characterRect.bottom;

  if (isCursorOverYellowChar) {
    return 1;
  }

  const stageRect = charactersStage.getBoundingClientRect();
  const stageCenterX = stageRect.left + stageRect.width / 2;

  return mouseX < stageCenterX ? -1 : 1;
}

function shouldLookAway() {
  return !isLoginHovered && !showPassword && (isPasswordFocused || isPasswordHovered);
}

function syncCharacterAttention() {
  const lookAway = shouldLookAway();

  characters.forEach((character) => {
    character.classList.toggle('looking-away', lookAway);
  });

  if (lookAway) {
    updateYellowMouthDirection(-1);
    orangeMouth.style.setProperty('--orange-mouth-offset-x', '-4px');
    orangeMouth.style.setProperty('--orange-mouth-height', '8px');
  }
}

function updateOrangeMouth(characterRect) {
  const characterCenterX = characterRect.left + characterRect.width / 2;
  const characterCenterY = characterRect.top + characterRect.height / 2;
  const mouthOffsetX = Math.max(-6, Math.min(6, (mouseX - characterCenterX) * 0.025));
  const mouthHeight = Math.max(8, Math.min(13, 10 + (characterCenterY - mouseY) * 0.015));

  orangeMouth.style.setProperty('--orange-mouth-offset-x', `${mouthOffsetX.toFixed(2)}px`);
  orangeMouth.style.setProperty('--orange-mouth-height', `${mouthHeight.toFixed(2)}px`);
}

function updateEyes() {
  mouseX = lerp(mouseX, targetMouseX, 0.15);
  mouseY = lerp(mouseY, targetMouseY, 0.15);

  if (shouldLookAway()) {
    requestAnimationFrame(updateEyes);
    return;
  }

  characters.forEach((character) => {
    const eyes = character.querySelector('.eyes');
    const pupils = character.querySelectorAll('.pupil');
    const characterRect = character.getBoundingClientRect();
    const characterCenterX = characterRect.left + characterRect.width / 2;
    const eyesMaxShift = Math.min(5, characterRect.width * 0.04);
    const eyesOffsetX = Math.max(
      -eyesMaxShift,
      Math.min(eyesMaxShift, (mouseX - characterCenterX) * 0.03)
    );

    eyes.style.setProperty('--eyes-offset-x', `${eyesOffsetX.toFixed(2)}px`);

    if (character === orangeChar) {
      updateOrangeMouth(characterRect);
    }

    pupils.forEach((pupil) => {
      const eye = pupil.parentElement;
      const eyeRect = eye.getBoundingClientRect();
      const eyeCenterX = eyeRect.left + eyeRect.width / 2;
      const eyeCenterY = eyeRect.top + eyeRect.height / 2;

      const dx = mouseX - eyeCenterX;
      const dy = mouseY - eyeCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxMove = eye.offsetWidth * 0.28;

      const moveX = (dx / Math.max(dist, 1)) * Math.min(maxMove, dist * 0.04);
      const moveY = (dy / Math.max(dist, 1)) * Math.min(maxMove, dist * 0.04);

      pupil.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;

      if (character === yellowChar) {
        updateYellowMouthDirection(getYellowMouthDirection(characterRect));
      }
    });
  });

  requestAnimationFrame(updateEyes);
}

requestAnimationFrame(updateEyes);

passwordInput.addEventListener('focus', () => {
  isPasswordFocused = true;
  characters.forEach((character) => character.classList.remove('excited'));
  syncCharacterAttention();
});

passwordInput.addEventListener('blur', () => {
  if (!passwordInput.value) {
    isPasswordFocused = false;
  }

  setTimeout(() => {
    if (document.activeElement !== passwordInput) {
      isPasswordFocused = false;
      syncCharacterAttention();
    }
  }, 150);
});

passwordInput.addEventListener('input', () => {
  if (!isPasswordFocused) {
    isPasswordFocused = true;
  }
  syncCharacterAttention();
});

emailInput.addEventListener('focus', () => {
  if (isPasswordFocused) {
    isPasswordFocused = false;
    syncCharacterAttention();
  }
});

passwordWrapper.addEventListener('mouseenter', () => {
  isPasswordHovered = true;
  syncCharacterAttention();
});

passwordWrapper.addEventListener('mouseleave', () => {
  isPasswordHovered = false;
  syncCharacterAttention();
});

loginBtn.addEventListener('mouseenter', () => {
  isLoginHovered = true;
  characters.forEach((character) => {
    character.classList.add('excited');
    character.classList.remove('looking-away');
  });

  document.getElementById('blueChar').style.animation = 'jiggle 0.5s ease-in-out infinite';
  document.getElementById('blackChar').style.animation = 'jiggle 0.4s ease-in-out 0.1s infinite';
  document.getElementById('orangeChar').style.animation = 'bounce 0.6s ease-in-out infinite';
  document.getElementById('yellowChar').style.animation = 'bounce 0.5s ease-in-out 0.15s infinite';

  const orangeMouth = document.querySelector('.orange-half .mouth');
  orangeMouth.style.width = '28px';
  orangeMouth.style.height = '16px';
  orangeMouth.style.borderRadius = '0 0 16px 16px';

  const blueMouth = document.querySelector('.blue-rect .mouth');
  blueMouth.style.width = '18px';
  blueMouth.style.height = '10px';
  blueMouth.style.borderRadius = '0 0 10px 10px';

  updateOrangeMouth(orangeChar.getBoundingClientRect());
  updateYellowMouthDirection(getYellowMouthDirection(yellowChar.getBoundingClientRect()));

  yellowMouth.style.width = '62px';
  yellowMouth.style.height = '7px';
  yellowMouth.style.borderRadius = '999px';
  yellowMouth.style.transform = 'none';
});

loginBtn.addEventListener('mouseleave', () => {
  isLoginHovered = false;
  characters.forEach((character) => {
    character.classList.remove('excited');
    character.style.animation = 'none';
  });
  syncCharacterAttention();

  const orangeMouth = document.querySelector('.orange-half .mouth');
  orangeMouth.style.width = '';
  orangeMouth.style.height = '';
  orangeMouth.style.borderRadius = '';

  const blueMouth = document.querySelector('.blue-rect .mouth');
  blueMouth.style.width = '';
  blueMouth.style.height = '';
  blueMouth.style.borderRadius = '';

  yellowMouth.style.width = '';
  yellowMouth.style.height = '';
  yellowMouth.style.borderRadius = '';
  yellowMouth.style.transform = '';
});

togglePw.addEventListener('click', () => {
  showPassword = !showPassword;
  passwordInput.type = showPassword ? 'text' : 'password';

  if (showPassword && isPasswordFocused) {
    syncCharacterAttention();

    setTimeout(() => {
      if (isPasswordFocused && !showPassword) {
        syncCharacterAttention();
      }
    }, 800);
  } else if (!showPassword && isPasswordFocused) {
    syncCharacterAttention();
  }

  if (showPassword) {
    togglePw.innerHTML = '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  } else {
    togglePw.innerHTML = '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  }
});

document.addEventListener('click', (event) => {
  if (event.target !== passwordInput && event.target !== togglePw && !togglePw.contains(event.target)) {
    if (isPasswordFocused && document.activeElement !== passwordInput) {
      isPasswordFocused = false;
      syncCharacterAttention();
    }
  }
});
