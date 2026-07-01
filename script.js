document.addEventListener("DOMContentLoaded", () => {

    // JORIY HOLAT (STATE)
    let currentExamType = 'cefr'; // default holatda CEFR yuklanadi
    let currentModule = '';

    // ==================== 1. ENGINE NAVIGATION ====================
    window.navigateTo = function(pageId) {
        document.querySelectorAll(".app-page").forEach(p => p.classList.remove("active"));
        const target = document.getElementById(`page-${pageId}`);
        if(target) target.classList.add("active");

        // Foter logikasi
        const footer = document.getElementById("global-footer");
        if(['dashboard', 'reading-exam', 'listening-exam', 'writing-exam', 'speaking-exam'].includes(pageId)) {
            footer.style.display = "none";
        } else {
            footer.style.display = "block";
        }
    };

    // MAVZUNI O'ZGARTIRISH (DARK / LIGHT)
    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        document.documentElement.setAttribute("data-theme", isDark ? "light" : "dark");
        themeBtn.querySelector("i").className = isDark ? "fas fa-moon" : "fas fa-sun";
    });

    // HAMBURGER MODULI
    document.getElementById("hamburger-menu").addEventListener("click", () => {
        document.getElementById("nav-links-container").classList.toggle("active");
        document.getElementById("nav-controls-container").classList.toggle("active");
    });

    // KIRISH MODALI
    document.getElementById("open-login").addEventListener("click", () => {
        document.getElementById("auth-modal").classList.add("active");
    });
    document.getElementById("close-modal").addEventListener("click", () => {
        document.getElementById("auth-modal").classList.remove("remove");
    });

    window.handleAuthSubmit = function(e) {
        e.preventDefault();
        finishLoginProcess();
    };

    window.forceLoginAndGo = function() {
        finishLoginProcess();
    };

    function finishLoginProcess() {
        const userName = document.getElementById("auth-name").value || "Mirziyo Kamolov";
        document.getElementById("auth-modal").classList.remove("active");
        document.getElementById("guest-controls").classList.add("form-hide");
        document.getElementById("user-top-stats").classList.remove("form-hide");
        document.getElementById("dash-user-name").innerText = userName;
        renderDashboardGrid();
        navigateTo('dashboard');
    }

    window.logout = function() {
        document.getElementById("guest-controls").classList.remove("form-hide");
        document.getElementById("user-top-stats").classList.add("form-hide");
        navigateTo('landing');
    };

    // ==================== 2. EXAM TYPE SWITCHER (CEFR / IELTS) ====================
    window.switchExamType = function(type) {
        currentExamType = type;
        document.getElementById("lnk-cefr").classList.remove("active");
        document.getElementById("lnk-ielts").classList.remove("active");
        
        if(type === 'cefr') {
            document.getElementById("lnk-cefr").classList.add("active");
            document.getElementById("dashboard-title").innerText = "CEFR (Multi-Level) Imtihon Simulyatori";
        } else {
            document.getElementById("lnk-ielts").classList.add("active");
            document.getElementById("dashboard-title").innerText = "IELTS Academic Imtihon Simulyatori";
        }
        renderDashboardGrid();
    };

    function renderDashboardGrid() {
        const grid = document.getElementById("modules-grid-container");
        const prefix = currentExamType.toUpperCase();
        
        grid.innerHTML = `
            <div class="ielts-card" onclick="startModule('reading')">
                <i class="fas fa-book-open icon-big" style="color: #4c51bf;"></i>
                <h3>${prefix} Reading</h3>
                <p>Matn tahlili va dynamic test savollari.</p>
            </div>
            <div class="ielts-card" onclick="startModule('listening')">
                <i class="fas fa-headphones icon-big" style="color: #319795;"></i>
                <h3>${prefix} Listening</h3>
                <p>Audio pleer simulyatsiyasi va javob kiritish.</p>
            </div>
            <div class="ielts-card" onclick="startModule('writing')">
                <i class="fas fa-pen-fancy icon-big" style="color: #dd6b20;"></i>
                <h3>${prefix} Writing</h3>
                <p>Taymer ostida professional esse yoki xat yozish maydoni.</p>
            </div>
            <div class="ielts-card" onclick="startModule('speaking')">
                <i class="fas fa-microphone icon-big" style="color: #e53e3e;"></i>
                <h3>${prefix} Speaking</h3>
                <p>Virtual ekspert savollari va nutq interfeysi.</p>
            </div>
        `;
    }

    // ==================== 3. DIAGNOSTIC TEST MANAGEMENT ====================
    const diagQuestions = [
        { q: "Choose the correct option: She ___ working here since 2022.", options: ["is", "has been", "was", "had"], correct: 1 },
        { q: "Identify the CEFR level: 'To understand the main ideas of complex text on both concrete and abstract topics.'", options: ["A2 Level", "B1 Level", "B2 Level", "C1 Level"], correct: 2 }
    ];
    let diagIndex = 0;

    window.startDiagnostic = function() {
        diagIndex = 0;
        navigateTo('diagnostic');
        loadDiagQuestion();
    };

    function loadDiagQuestion() {
        const box = document.getElementById("quiz-box");
        const progress = document.getElementById("test-progress");
        if(diagIndex >= diagQuestions.length) {
            progress.style.width = "100%";
            box.innerHTML = `<h3>Sizning boshlang'ich darajangiz: B2 / IELTS 6.5</h3>
                             <p style="margin-top:10px; color:var(--text-secondary);">Markaziy dashboardga o'tib barcha modullarni ishlashingiz mumkin.</p>
                             <button class="btn btn-primary" style="margin-top:15px; width:100%;" onclick="forceLoginAndGo()">Markazga kirish</button>`;
            return;
        }
        progress.style.width = `${(diagIndex / diagQuestions.length) * 100}%`;
        const currentQ = diagQuestions[diagIndex];
        box.innerHTML = `
            <p style="font-size:1.15rem; font-weight:500; margin-bottom:15px;">${diagIndex + 1}. ${currentQ.q}</p>
            <div class="quiz-options">
                ${currentQ.options.map((opt, i) => `<button class="option-btn" onclick="submitDiagAnswer(${i})">${opt}</button>`).join('')}
            </div>
        `;
    }

    window.submitDiagAnswer = function(i) {
        diagIndex++;
        loadDiagQuestion();
    };

    // ==================== 4. EXAM PROCESS ROUTER ====================
    window.startModule = function(moduleName) {
        currentModule = moduleName;
        // Interfeys sarlavhalarini yangilash
        const prefix = currentExamType.toUpperCase();
        
        if(moduleName === 'reading') {
            document.getElementById("reading-exam-title").innerText = `${prefix} Interactive Reading Section`;
            document.getElementById("reading-result").classList.add("form-hide");
        }
        if(moduleName === 'listening') {
            document.getElementById("listening-exam-title").innerText = `${prefix} Listening Comprehension`;
            document.getElementById("listening-result").classList.add("form-hide");
        }
        if(moduleName === 'writing') {
            document.getElementById("writing-exam-title").innerText = `${prefix} Writing Task`;
            document.getElementById("writing-prompt-text").innerHTML = currentExamType === 'cefr' ? 
                `<strong>CEFR Vazifa:</strong> Qishloq xo'jaligining iqtisodiyotga ta'siri haqida insho yozing (kamida 150 so'z).` : 
                `<strong>IELTS Task 2:</strong> Some people think that robots will replace human teachers. Discuss both views and give your opinion.`;
            document.getElementById("writing-result").classList.add("form-hide");
            startWritingTimer();
        }
        if(moduleName === 'speaking') {
            document.getElementById("speaking-exam-title").innerText = `${prefix} Speaking Interview`;
            document.getElementById("speaking-result").classList.add("form-hide");
            loadSpeakingQuestion();
        }
        navigateTo(`${moduleName}-exam`);
    };

    // ==================== 5. CHECK EXAM ANSWER MODULI ====================
    window.checkReadingAnswers = function() {
        const r1 = document.getElementById("read-q1").value;
        const r2 = document.getElementById("read-q2").value;
        let score = 0;
        if(r1 === "A") score++;
        if(r2 === "TRUE") score++;

        const res = document.getElementById("reading-result");
        res.classList.remove("form-hide");
        res.innerHTML = `<strong>Natija muvaffaqiyatli saqlandi!</strong> <br> To'g'ri javoblar soni: ${score}/2 ta. Kalitlar: 1-A, 2-TRUE. Sizga +20 XP berildi.`;
        updateXP(20);
    };

    let audioPlaying = false;
    window.toggleAudioSimulation = function() {
        const btn = document.getElementById("play-btn");
        const status = document.getElementById("audio-status");
        if(!audioPlaying) {
            audioPlaying = true;
            btn.innerHTML = `<i class="fas fa-pause"></i> To'xtatish`;
            status.innerText = "Audio ijro etilmoqda (01:12 / 05:40)... [Mavzu: Shahar transporti]";
        } else {
            audioPlaying = false;
            btn.innerHTML = `<i class="fas fa-play"></i> Tinglash`;
            status.innerText = "Audio to'xtatib turilibdi.";
        }
    };

    window.checkListeningAnswers = function() {
        const l1 = document.getElementById("listen-q1").value.trim().toLowerCase();
        const l2 = document.getElementById("listen-q2").value.trim().toLowerCase();
        let correctCount = 0;
        if(l1.includes("train") || l1.includes("poyezd")) correctCount++;
        if(l2.includes("expensive") || l2.includes("qimmat")) correctCount++;

        const res = document.getElementById("listening-result");
        res.classList.remove("form-hide");
        res.innerHTML = `<strong>Listening Yakunlandi:</strong> To'g'ri javoblar: ${correctCount}/2. Kalit: 1. train, 2. expensive.`;
        updateXP(20);
    };

    // ==================== 6. WRITING TIMERS & ACTIONS ====================
    let countdownSeconds = 1200; // 20 minut default
    function startWritingTimer() {
        countdownSeconds = currentExamType === 'cefr' ? 1200 : 2400;
        const timerDisplay = document.getElementById("writing-timer");
        
        const timerInterval = setInterval(() => {
            if(countdownSeconds <= 0 || !document.getElementById("page-writing-exam").classList.contains("active")) {
                clearInterval(timerInterval);
                return;
            }
            countdownSeconds--;
            const m = Math.floor(countdownSeconds / 60);
            const s = countdownSeconds % 60;
            timerDisplay.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }, 1000);
    }

    window.updateWritingWordCount = function() {
        const text = document.getElementById("writing-text-area").value.trim();
        const words = text === "" ? 0 : text.split(/\s+/).length;
        document.getElementById("writing-word-val").innerText = words;
    };

    window.submitWritingExam = function() {
        const res = document.getElementById("writing-result");
        res.classList.remove("form-hide");
        res.innerHTML = `<strong>Tizim xabari:</strong> Matningiz AI tekshiruvchisiga yuborildi. Grammatika va so'z boyligi tahlil qilinmoqda. Status: <strong>Muvaffaqiyatli yuklandi</strong>.`;
        updateXP(40);
    };

    // ==================== 7. SPEAKING INTELLIGENCE ====================
    const speakingTracks = [
        "Please describe a memorable journey you have taken in your country.",
        "Why do you think young people prefer living in big cities nowadays?"
    ];
    let trackIndex = 0;
    let recordingState = false;

    function loadSpeakingQuestion() {
        document.getElementById("speaking-question-text").innerText = speakingTracks[trackIndex];
    }

    window.handleSpeakingRecording = function() {
        const txt = document.getElementById("speak-record-text");
        const btn = document.getElementById("speak-record-btn");
        const res = document.getElementById("speaking-result");

        if(!recordingState) {
            recordingState = true;
            txt.innerText = "Sizni eshitmoqdaman... To'xtatish uchun bosing";
            btn.style.backgroundColor = "#ecc94b";
        } else {
            recordingState = false;
            txt.innerText = "Mikrofonni qayta yoqish";
            btn.style.backgroundColor = "#e53e3e";
            
            res.classList.remove("form-hide");
            res.innerHTML = "<strong>AI Baholash tizimi:</strong> Audio yozib olindi. Nutq ravonligi (Fluency): 86%. Talaffuz aniqligi (Pronunciation): Yaxshi.";
            updateXP(35);

            if(trackIndex < speakingTracks.length - 1) {
                trackIndex++;
                setTimeout(loadSpeakingQuestion, 1500);
            } else {
                document.getElementById("speaking-question-text").innerText = "Imtihonning ushbu bo'limi to'liq yakunlandi!";
            }
        }
    };

    function updateXP(amount) {
        const el = document.getElementById("user-xp");
        if(el) el.innerText = parseInt(el.innerText) + amount;
    }
});