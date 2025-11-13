const slides = [
    {
        image: '../assets/img/onboarding1.png',
        title: 'Encontre sua melhor rota',
        description: 'Planeje seus trajetos utilizando o transporte público de forma rápida e prática.'
    },
    {
        image: '../assets/img/onboarding2.png',
        title: 'Saiba quando seu transporte chega',
        description: 'Confira os horários do seu transporte.'
    },
    {
        image: '../assets/img/onboarding3.png',
        title: 'Converse com outros passageiros',
        description: 'Compartilhe informações e receba dicas sobre sua linha.'
    },
    {
        image: '../assets/img/onboarding4.png',
        title: 'Dê sua opinião',
        description: 'Avalie e ajude a melhorar o transporte da sua cidade.'
    }
];

let currentSlide = 0;

const imageElement = document.getElementById('onboarding-image');
const titleElement = document.getElementById('onboarding-title');
const descriptionElement = document.getElementById('onboarding-description');
const dots = document.querySelectorAll('.dot');
const nextBtn = document.getElementById('next-btn');
const skipBtn = document.getElementById('skip-btn');

function updateSlide() {
    const slide = slides[currentSlide];
    
    imageElement.src = slide.image;
    titleElement.textContent = slide.title;
    descriptionElement.textContent = slide.description;
    
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
    
    if (currentSlide === slides.length - 1) {
        nextBtn.innerHTML = '<span>✓</span>';
        skipBtn.textContent = 'Começar';
    } else {
        nextBtn.innerHTML = '<span>→</span>';
        skipBtn.textContent = 'Pular';
    }
}

function nextSlide() {
    if (currentSlide < slides.length - 1) {
        currentSlide++;
        updateSlide();
    } else {
        finishOnboarding();
    }
}

function finishOnboarding() {
    window.location.href = 'login.html';
}

nextBtn.addEventListener('click', nextSlide);
skipBtn.addEventListener('click', finishOnboarding);

dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentSlide = index;
        updateSlide();
    });
});

updateSlide();