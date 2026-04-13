const characters = document.querySelectorAll('.character');
const passwordInput = document.getElementById('passwordInput');
const emailInput = document.getElementById('emailInput');
const loginBtn = document.getElementById('loginBtn');
const togglePw = document.getElementById('togglePw');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let isPasswordFocused = false;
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

function updateEyes() {
  mouseX = lerp(mouseX, targetMouseX, 0.15);
  mouseY = lerp(mouseY, targetMouseY, 0.15);

  if (isPasswordFocused || isLoginHovered) {
    requestAnimationFrame(updateEyes);
    return;
  }

  characters.forEach((character) => {
    const pupils = character.querySelectorAll('.pupil');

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
    });
  });

  requestAnimationFrame(updateEyes);
}

requestAnimationFrame(updateEyes);

passwordInput.addEventListener('focus', () => {
  isPasswordFocused = true;
  characters.forEach((character) => {
    character.classList.add('looking-away');
    character.classList.remove('excited');
  });
});

passwordInput.addEventListener('blur', () => {
  if (!passwordInput.value) {
    isPasswordFocused = false;
  }

  setTimeout(() => {
    if (document.activeElement !== passwordInput) {
      isPasswordFocused = false;
      characters.forEach((character) => character.classList.remove('looking-away'));
    }
  }, 150);
});

passwordInput.addEventListener('input', () => {
  if (!isPasswordFocused) {
    isPasswordFocused = true;
    characters.forEach((character) => character.classList.add('looking-away'));
  }
});

emailInput.addEventListener('focus', () => {
  if (isPasswordFocused) {
    isPasswordFocused = false;
    characters.forEach((character) => character.classList.remove('looking-away'));
  }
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

  const yellowMouth = document.querySelector('.yellow-dome .mouth');
  yellowMouth.style.width = '22px';
  yellowMouth.style.height = '3px';
  yellowMouth.style.borderRadius = '2px';
  yellowMouth.style.transform = 'translateX(-50%) rotate(8deg)';
});

loginBtn.addEventListener('mouseleave', () => {
  isLoginHovered = false;
  characters.forEach((character) => {
    character.classList.remove('excited');
    character.style.animation = 'none';
  });

  const orangeMouth = document.querySelector('.orange-half .mouth');
  orangeMouth.style.width = '';
  orangeMouth.style.height = '';
  orangeMouth.style.borderRadius = '';

  const blueMouth = document.querySelector('.blue-rect .mouth');
  blueMouth.style.width = '';
  blueMouth.style.height = '';
  blueMouth.style.borderRadius = '';

  const yellowMouth = document.querySelector('.yellow-dome .mouth');
  yellowMouth.style.width = '';
  yellowMouth.style.height = '';
  yellowMouth.style.borderRadius = '';
  yellowMouth.style.transform = '';
});

togglePw.addEventListener('click', () => {
  showPassword = !showPassword;
  passwordInput.type = showPassword ? 'text' : 'password';

  if (showPassword && isPasswordFocused) {
    characters.forEach((character) => {
      character.classList.remove('looking-away');
    });

    setTimeout(() => {
      if (isPasswordFocused && !showPassword) {
        characters.forEach((character) => character.classList.add('looking-away'));
      }
    }, 800);
  } else if (!showPassword && isPasswordFocused) {
    characters.forEach((character) => character.classList.add('looking-away'));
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
      characters.forEach((character) => character.classList.remove('looking-away'));
    }
  }
});
