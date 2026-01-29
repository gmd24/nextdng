document.addEventListener('DOMContentLoaded', () => {
    const approvedLoansCounter = document.getElementById('approvedLoansCounter');
    let currentLoans = 1547890; 
    
    function updateLoanCounter() {
        const increment = Math.floor(Math.random() * 5) + 1;
        currentLoans += increment;
        approvedLoansCounter.textContent = currentLoans.toLocaleString('ru-RU');
    }

    setInterval(updateLoanCounter, 3000);

    const amountSlider = document.getElementById('amountSlider');
    const amountValue = document.getElementById('amountValue');
    const termSlider = document.getElementById('termSlider');
    const termValue = document.getElementById('termValue');

    const receivedAmountDisplay = document.getElementById('receivedAmount');
    const returnAmountDisplay = document.getElementById('returnAmount');
    const dailyPaymentDisplay = document.getElementById('dailyPayment');

    const dailyInterestRate = 0.01; 

    function calculateLoan() {
        const amount = parseInt(amountSlider.value);
        const term = parseInt(termSlider.value);

        const receivedAmount = amount; 

        const interest = amount * dailyInterestRate * term;
        const returnAmount = amount + interest;

        const dailyPayment = returnAmount / term;

        amountValue.textContent = amount.toLocaleString('ru-RU') + ' ₽';
        termValue.textContent = term + ' дней';

        receivedAmountDisplay.textContent = receivedAmount.toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ₽';
        returnAmountDisplay.textContent = returnAmount.toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ₽';
        dailyPaymentDisplay.textContent = dailyPayment.toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ₽';
    }

    amountSlider.addEventListener('input', calculateLoan);
    termSlider.addEventListener('input', calculateLoan);

    calculateLoan();

    const burgerMenu = document.getElementById('burgerMenu');
    const mobileMenu = document.getElementById('mobileMenu');

    burgerMenu.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        burgerMenu.querySelector('i').classList.toggle('fa-bars');
        burgerMenu.querySelector('i').classList.toggle('fa-times');
    });

    mobileMenu.addEventListener('click', (event) => {
        if (event.target.tagName === 'A' || event.target.classList.contains('mobile-menu')) {
            mobileMenu.classList.remove('active');
            burgerMenu.querySelector('i').classList.remove('fa-times');
            burgerMenu.querySelector('i').classList.add('fa-bars');
        }
    });

    const callbackForm = document.getElementById('loanApplicationForm'); // Используем новый ID
    if (callbackForm) {
        callbackForm.addEventListener('submit', async (event) => { // Добавляем async
            event.preventDefault();
            
            const name = document.getElementById('loanName').value; // Получаем значения по ID
            const phone = document.getElementById('loanPhone').value;
            const amount = document.getElementById('loanAmount').value;

            try {
                const response = await fetch('/submit-loan-application', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, phone, amount })
                });

                const result = await response.json();

                if (response.ok) {
                    alert(`Спасибо, ${name}! ${result.message}`);
                    callbackForm.reset();
                } else {
                    alert(`Ошибка: ${result.message}`);
                }
            } catch (error) {
                console.error('Ошибка при отправке заявки:', error);
                alert('Произошла ошибка при отправке заявки. Попробуйте еще раз.');
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    const quizPopup = document.getElementById('quizPopup');
    const onlineChatBtn = document.getElementById('onlineChatBtn');
    const closeQuizBtn = document.getElementById('closeQuizBtn');
    const quizForm = document.getElementById('quizForm');
    const quizQuestions = document.querySelectorAll('.quiz-question-container');
    const prevQuizBtn = document.getElementById('prevQuizBtn');
    const nextQuizBtn = document.getElementById('nextQuizBtn');
    const submitQuizBtn = document.getElementById('submitQuizBtn');
    const quizThankYou = document.getElementById('quizThankYou');
    const quizStepIndicator = document.getElementById('quizStepIndicator');

    let currentQuizStep = 0;
    const totalQuizSteps = quizQuestions.length;

    function showQuizPopup() {
        quizPopup.classList.add('active');
        currentQuizStep = 0;
        showQuizStep(currentQuizStep);
        quizThankYou.style.display = 'none';
        quizForm.style.display = 'block';
    }

    function hideQuizPopup() {
        quizPopup.classList.remove('active');
    }

    function showQuizStep(stepIndex) {
        quizQuestions.forEach((question, index) => {
            question.classList.remove('active');
            if (index === stepIndex) {
                question.classList.add('active');
            }
        });

        Array.from(quizStepIndicator.children).forEach((indicator, index) => {
            indicator.classList.remove('active');
            if (index === stepIndex) {
                indicator.classList.add('active');
            }
        });

        prevQuizBtn.style.display = stepIndex === 0 ? 'none' : 'inline-block';
        nextQuizBtn.style.display = stepIndex === totalQuizSteps - 1 ? 'none' : 'inline-block';
        submitQuizBtn.style.display = stepIndex === totalQuizSteps - 1 ? 'inline-block' : 'none';
    }

    function goToNextQuizStep() {
        const currentQuestionContainer = quizQuestions[currentQuizStep];
        const radioButtons = currentQuestionContainer.querySelectorAll('input[type="radio"]');
        let isAnswered = false;
        radioButtons.forEach(radio => {
            if (radio.checked) {
                isAnswered = true;
            }
        });

        if (!isAnswered) {
            alert('Пожалуйста, выберите ответ, чтобы продолжить.');
            return;
        }

        if (currentQuizStep < totalQuizSteps - 1) {
            currentQuizStep++;
            showQuizStep(currentQuizStep);
        }
    }

    function goToPrevQuizStep() {
        if (currentQuizStep > 0) {
            currentQuizStep--;
            showQuizStep(currentQuizStep);
        }
    }

    function submitQuiz() {
        const answers = {};
        quizQuestions.forEach((question, index) => {
            const questionName = `q${index + 1}`;
            const selectedOption = question.querySelector(`input[name="${questionName}"]:checked`);
            if (selectedOption) {
                answers[questionName] = selectedOption.value;
            }
        });
        console.log('Quiz Answers:', answers);

        quizForm.style.display = 'none';
        quizThankYou.style.display = 'flex';

        setTimeout(() => {
            hideQuizPopup();
            quizForm.reset();
            showQuizStep(0);
        }, 3000); 
    }

    onlineChatBtn.addEventListener('click', showQuizPopup);
    closeQuizBtn.addEventListener('click', hideQuizPopup);
    nextQuizBtn.addEventListener('click', goToNextQuizStep);
    prevQuizBtn.addEventListener('click', goToPrevQuizStep);
    quizForm.addEventListener('submit', (event) => {
        event.preventDefault();
        submitQuiz();
    });

    setTimeout(showQuizPopup, 10000);
});