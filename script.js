/**
 * TINAT – script.js
 * Created by Bereket Kasahun
 * Interactive features and functionality
 */

/* =============================================
   SCROLL DETECTION: Header + Reveal Animations
   ============================================= */
const header = document.getElementById('header');
const revealEls = document.querySelectorAll('.reveal');

const observerOpts = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

// Intersection observer for scroll-reveal
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, parseInt(delay));
            revealObserver.unobserve(entry.target);
        }
    });
}, observerOpts);

revealEls.forEach(el => revealObserver.observe(el));

// Sticky header
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
});

/* =============================================
   ANIMATED COUNTERS (Hero Stats)
   ============================================= */
const counterEls = document.querySelectorAll('.stat-num');
let countersStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        counterEls.forEach(el => {
            const target = parseInt(el.dataset.target);
            const duration = 1800;
            const start = performance.now();

            function update(time) {
                const elapsed = time - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.floor(eased * target).toLocaleString();
                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        });
    }
}, { threshold: 0.5 });

if (counterEls.length) counterObserver.observe(counterEls[0].closest('.hero-stats'));

/* =============================================
   DARK / LIGHT MODE TOGGLE
   ============================================= */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');

// Load saved preference
const savedTheme = localStorage.getItem('tinat-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '◐' : '○';

themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    themeIcon.textContent = next === 'dark' ? '◐' : '○';
    localStorage.setItem('tinat-theme', next);
});

/* =============================================
   MOBILE MENU
   ============================================= */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

// Close on nav link click
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
    });
});

/* =============================================
   STRATEGY BARS ANIMATION
   ============================================= */
const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.bar-fill').forEach(bar => {
                setTimeout(() => bar.classList.add('animated'), 300);
            });
        }
    });
}, { threshold: 0.3 });

document.querySelectorAll('.strategy-item').forEach(item => barObserver.observe(item));

/* =============================================
   DAILY PRODUCTIVITY TIP GENERATOR
   ============================================= */
const tips = [
    "Start your day by drinking a full glass of water before checking your phone.",
    "Use the '2-minute rule': if a task takes less than 2 minutes, do it now.",
    "Schedule your most important task as the FIRST thing you do each morning.",
    "Take a 10-minute walk between study sessions to reset your brain.",
    "Write your to-do list the night before — it programs your subconscious.",
    "Use noise-canceling headphones or white noise to create focus on demand.",
    "Study the same subject at the same time each day to build a habit loop.",
    "Turn your phone face-down and in another room during deep work sessions.",
    "Review your notes within 24 hours to dramatically improve retention.",
    "Set a 'worry time' — 15 minutes per day to address anxieties, not during study.",
    "Use the Feynman technique: explain what you learned in simple words.",
    "Eat a protein-rich breakfast to fuel sustained mental energy.",
    "Stand up and stretch every 45 minutes — your spine and focus will thank you.",
    "End every study session with a 5-minute brain dump of what you learned.",
    "Batch your distractions: check social media only twice a day at set times.",
];

const tipEl = document.getElementById('dailyTip');
const tipBtn = document.getElementById('tipBtn');
let tipIdx = Math.floor(Math.random() * tips.length);

if (tipEl && tipBtn) {
    tipEl.textContent = tips[tipIdx];

    tipBtn.addEventListener('click', () => {
        tipEl.style.opacity = '0';
        tipEl.style.transform = 'translateY(8px)';
        setTimeout(() => {
            tipIdx = (tipIdx + 1) % tips.length;
            tipEl.textContent = tips[tipIdx];
            tipEl.style.opacity = '1';
            tipEl.style.transform = 'translateY(0)';
        }, 300);
        tipEl.style.transition = 'opacity 0.3s, transform 0.3s';
    });
}

/* =============================================
   POMODORO TIMER
   ============================================= */
const timerDisplay = document.getElementById('timerDisplay');
const timerLabel = document.getElementById('timerLabel');
const timerStart = document.getElementById('timerStart');
const timerReset = document.getElementById('timerReset');
const ringProgress = document.getElementById('ringProgress');
const sessionCount = document.getElementById('sessionCount');
const modeBtns = document.querySelectorAll('.mode-btn');

const RING_CIRCUMFERENCE = 2 * Math.PI * 100; // r=100

let timerState = {
    minutes: 25,
    seconds: 0,
    totalSeconds: 25 * 60,
    elapsed: 0,
    running: false,
    interval: null,
    isBreak: false,
    session: 1,
    workDuration: 25,
    breakDuration: 5,
};

function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function updateRing(elapsed, total) {
    const progress = elapsed / total;
    const offset = RING_CIRCUMFERENCE * (1 - progress);
    ringProgress.style.strokeDashoffset = offset;
}

function updateTimerDisplay() {
    const remaining = timerState.totalSeconds - timerState.elapsed;
    timerDisplay.textContent = formatTime(Math.max(0, remaining));
    updateRing(timerState.elapsed, timerState.totalSeconds);
}

function startTimer() {
    if (timerState.running) return;
    timerState.running = true;
    timerStart.textContent = '⏸ Pause';

    timerState.interval = setInterval(() => {
        timerState.elapsed++;
        updateTimerDisplay();

        if (timerState.elapsed >= timerState.totalSeconds) {
            clearInterval(timerState.interval);
            timerState.running = false;

            // Notify
            if (Notification.permission === 'granted') {
                new Notification(timerState.isBreak ? '☕ Break over! Back to work.' : '🎉 Session complete! Take a break.');
            }

            // Switch modes
            if (!timerState.isBreak) {
                timerState.isBreak = true;
                timerState.totalSeconds = timerState.breakDuration * 60;
                timerState.elapsed = 0;
                timerLabel.textContent = 'BREAK';
                ringProgress.classList.add('break-mode');
                timerStart.textContent = '▶ Start Break';
                // Update session counter
                if (timerState.session < 4) timerState.session++;
                sessionCount.textContent = timerState.session;
            } else {
                timerState.isBreak = false;
                timerState.totalSeconds = timerState.workDuration * 60;
                timerState.elapsed = 0;
                timerLabel.textContent = 'FOCUS';
                ringProgress.classList.remove('break-mode');
                timerStart.textContent = '▶ Start';
            }
            updateTimerDisplay();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerState.interval);
    timerState.running = false;
    timerStart.textContent = '▶ Resume';
}

function resetTimer() {
    clearInterval(timerState.interval);
    timerState.running = false;
    timerState.elapsed = 0;
    timerState.isBreak = false;
    timerState.totalSeconds = timerState.workDuration * 60;
    timerLabel.textContent = 'FOCUS';
    ringProgress.classList.remove('break-mode');
    ringProgress.style.strokeDashoffset = 0;
    timerStart.textContent = '▶ Start';
    timerDisplay.textContent = formatTime(timerState.workDuration * 60);
    timerState.session = 1;
    sessionCount.textContent = '1';
}

timerStart.addEventListener('click', () => {
    if (timerState.running) { pauseTimer(); } else { startTimer(); }
});

timerReset.addEventListener('click', resetTimer);

modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        timerState.workDuration = parseInt(btn.dataset.mode);
        timerState.breakDuration = parseInt(btn.dataset.break);
        resetTimer();
    });
});

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Initialize ring
ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;
ringProgress.style.strokeDashoffset = 0;

/* =============================================
   MOTIVATIONAL QUOTES
   ============================================= */
const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "— Mark Twain" },
    { text: "Focus is a matter of deciding what things you're not going to do.", author: "— John Carmack" },
    { text: "An investment in knowledge pays the best interest.", author: "— Benjamin Franklin" },
    { text: "You don't rise to the level of your goals, you fall to the level of your systems.", author: "— James Clear" },
    { text: "Discipline is the bridge between goals and accomplishment.", author: "— Jim Rohn" },
    { text: "The more that you read, the more things you will know.", author: "— Dr. Seuss" },
    { text: "Education is the most powerful weapon you can use to change the world.", author: "— Nelson Mandela" },
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "— Robert Collier" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "— B.B. King" },
    { text: "Push yourself because no one else is going to do it for you.", author: "— Unknown" },
    { text: "Great things never came from comfort zones.", author: "— Unknown" },
    { text: "Dream it. Wish it. Do it.", author: "— Unknown" },
];

const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteBtn = document.getElementById('quoteBtn');
const quoteCard = document.getElementById('quoteCard');

let quoteIdx = 0;

function nextQuote() {
    quoteCard.style.opacity = '0';
    quoteCard.style.transform = 'translateY(12px)';
    quoteCard.style.transition = 'opacity 0.35s, transform 0.35s';

    setTimeout(() => {
        quoteIdx = (quoteIdx + 1) % quotes.length;
        quoteText.textContent = quotes[quoteIdx].text;
        quoteAuthor.textContent = quotes[quoteIdx].author;
        quoteCard.style.opacity = '1';
        quoteCard.style.transform = 'translateY(0)';
    }, 350);
}

if (quoteBtn) quoteBtn.addEventListener('click', nextQuote);

// Auto-rotate quotes every 8 seconds
setInterval(nextQuote, 8000);

/* =============================================
   PRODUCTIVITY QUIZ
   ============================================= */
const quizData = [
    {
        question: "When do you feel most mentally sharp?",
        options: ["Early morning (6–9 AM)", "Late morning (9–12 PM)", "Afternoon (1–5 PM)", "Evening or night"]
    },
    {
        question: "What's your biggest study challenge?",
        options: ["Staying focused & avoiding distractions", "Remembering what I studied", "Managing my time effectively", "Staying motivated & consistent"]
    },
    {
        question: "How do you prefer to process information?",
        options: ["Visually – diagrams, charts, colors", "Through writing – notes, summaries", "Verbally – discussing, explaining", "By doing – practice problems, examples"]
    }
];

const quizResults = [
    {
        icon: "🌅",
        title: "The Dawn Achiever",
        text: "Your peak hours are in the morning. Schedule your hardest subjects before noon, use active recall for memory challenges, and leverage time-blocking for structure. Start tomorrow with a 90-minute deep work session right after breakfast."
    },
    {
        icon: "🎯",
        title: "The Strategic Learner",
        text: "You thrive with clear systems. Try spaced repetition for memory, the Pomodoro technique for focus, and weekly planning sessions for consistency. Build a non-negotiable study ritual that signals your brain it's time to work."
    },
    {
        icon: "💡",
        title: "The Creative Thinker",
        text: "Visual and verbal processing are your strengths. Use mind mapping, teach concepts aloud (Feynman technique), and create colorful summary sheets. Your memory improves dramatically when you explain material to others."
    },
    {
        icon: "⚡",
        title: "The Night Owl Powerhouse",
        text: "You come alive in the evening. Protect your peak hours from interruptions, use practice testing as your primary study method, and batch similar tasks together. Consistency at set evening times will build powerful study momentum."
    }
];

let quizAnswers = [];
let currentQ = 0;

const quizQuestion = document.getElementById('quizQuestion');
const quizOptions = document.getElementById('quizOptions');
const quizBarFill = document.getElementById('quizBarFill');
const quizStep = document.getElementById('quizStep');
const quizResult = document.getElementById('quizResult');
const retakeBtn = document.getElementById('retakeBtn');
const resultIcon = document.getElementById('resultIcon');
const resultTitle = document.getElementById('resultTitle');
const resultText = document.getElementById('resultText');

function renderQuestion(idx) {
    const q = quizData[idx];
    quizQuestion.textContent = q.question;
    quizOptions.innerHTML = '';
    quizBarFill.style.width = `${(idx / quizData.length) * 100}%`;

    q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt';
        btn.textContent = opt;
        btn.addEventListener('click', () => selectAnswer(i));
        quizOptions.appendChild(btn);
    });
}

function selectAnswer(answerIdx) {
    quizAnswers.push(answerIdx);

    if (currentQ < quizData.length - 1) {
        currentQ++;
        // Fade transition
        quizStep.style.opacity = '0';
        setTimeout(() => {
            renderQuestion(currentQ);
            quizStep.style.opacity = '1';
        }, 250);
        quizStep.style.transition = 'opacity 0.25s';
    } else {
        // Show result
        quizBarFill.style.width = '100%';
        const resultIdx = quizAnswers[0] % quizResults.length;
        const result = quizResults[resultIdx];

        quizStep.classList.add('hidden');
        quizResult.classList.remove('hidden');

        setTimeout(() => {
            resultIcon.textContent = result.icon;
            resultTitle.textContent = result.title;
            resultText.textContent = result.text;
        }, 200);
    }
}

function resetQuiz() {
    quizAnswers = [];
    currentQ = 0;
    quizResult.classList.add('hidden');
    quizStep.classList.remove('hidden');
    quizStep.style.opacity = '1';
    quizBarFill.style.width = '0%';
    renderQuestion(0);
}

if (quizQuestion) {
    renderQuestion(0);
    retakeBtn.addEventListener('click', resetQuiz);
}

/* =============================================
   FAQ ACCORDION
   ============================================= */
document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.contains('open');

        // Close all
        document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));

        // Toggle current
        if (!isOpen) item.classList.add('open');
    });
});

/* =============================================
   TICKER DUPLICATION (seamless loop)
   ============================================= */
const tickerTrack = document.getElementById('tickerTrack');
if (tickerTrack) {
    // Duplicate content for seamless loop
    tickerTrack.innerHTML += tickerTrack.innerHTML;
}

/* =============================================
   SMOOTH SCROLL for anchor links
   ============================================= */
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const offset = 80;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

/* =============================================
   ACTIVE NAV LINK HIGHLIGHTING
   ============================================= */
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinkEls.forEach(link => {
                link.style.color = '';
                if (link.getAttribute('href') === `#${entry.target.id}`) {
                    link.style.color = 'var(--text)';
                }
            });s
        }
    });
}, { threshold: 0.5 });

sections.forEach(sec => navObserver.observe(sec));

/* =============================================
   CONSOLE SIGNATURE
   ============================================= */
console.log('%cTINAT', 'font-size:3rem;font-weight:900;color:#6c63ff;');
console.log('%cCreated by Bereket Kasahun', 'font-size:1rem;color:#7a7a9a;');
console.log('%cMaster Your Mind. Master Your Time.', 'font-size:0.9rem;color:#00d4aa;');